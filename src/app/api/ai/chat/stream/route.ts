/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * AI Chat SSE Stream API — OPTIMIZED VERSION
 * 
 * TỐI ƯU CHO:
 * - Latency thấp nhất (parallel queries, early response)
 * - Data đầy đủ nhất (products, orders, reviews, blog, etc.)
 * - Streaming real-time cho UX mượt mà
 * 
 * Copyright (c) 2026 LIKEFOOD Team
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { trackChatbotMessage } from "@/lib/analytics/behavior";
import { applyRateLimit, aiChatRateLimit, AI_RATE_LIMITS, getRateLimitIdentifier } from "@/lib/ratelimit";
import prisma from "@/lib/prisma";
import { getRequestLanguage } from "@/lib/i18n/server";
import { MAX_HISTORY, runShopAgent, type AgentHistoryItem } from "@/lib/ai/shop-agent";
import { detectLanguage } from "@/lib/text-utils";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ─── Helpers ─────────────────────────────────────────────────

function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}

function createSSEChunk(type: string, data: unknown): string {
  return `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`;
}

// ─── Main POST Handler ──────────────────────────────────────

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  let chatSessionId = generateSessionId();

  try {
    // Identity comes from the server session only — never trust a client-sent userId
    const session = await getServerSession(authOptions).catch(() => null);
    const userId = Number((session?.user as { id?: number | string } | undefined)?.id) || undefined;

    // Rate limiting: own bucket for chat (not shared with other APIs / review summaries)
    const identifier = getRateLimitIdentifier(req, userId);
    const rateLimitResult = await applyRateLimit(identifier, aiChatRateLimit, AI_RATE_LIMITS.chat);

    if (!rateLimitResult.success) {
      return new Response(
        createSSEChunk("error", { message: "Too many requests. Please try again later." }),
        {
          status: 429,
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
          },
        }
      );
    }

    // Parse body
    let body;
    try {
      body = await req.json();
    } catch {
      body = {};
    }
    
    const { message, sessionId, anonymousId, messages: msgArray, history } = body ?? {};
    // Analytics SDK ids (lf_sid / lf_aid) — only used to personalise suggestions
    const cleanId = (v: unknown) => (typeof v === "string" && /^[\w.:-]{6,100}$/.test(v.trim()) ? v.trim() : undefined);
    const shopperAnonymousId = cleanId(anonymousId);
    let chatMessage = message;

    chatSessionId = cleanId(sessionId) ?? generateSessionId();

    // Support both "message" and "messages" array formats
    if (!chatMessage && Array.isArray(msgArray) && msgArray.length > 0) {
      const lastMessage = msgArray[msgArray.length - 1];
      chatMessage = typeof lastMessage?.content === "string" ? lastMessage.content : "";
    }

    // Handle history format (from frontend)
    if (!chatMessage && Array.isArray(history) && history.length > 0) {
      const lastHistory = history[history.length - 1];
      chatMessage = typeof lastHistory?.content === "string" ? lastHistory.content : "";
    }

    // Validate message
    if (!chatMessage || typeof chatMessage !== "string") {
      return new Response(
        createSSEChunk("error", { message: "Invalid message. Please send a valid message." }),
        {
          status: 400,
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
          },
        }
      );
    }

    const trimmedMessage = chatMessage.trim();
    if (trimmedMessage.length === 0) {
      return new Response(
        createSSEChunk("error", { message: "Message cannot be empty." }),
        {
          status: 400,
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
          },
        }
      );
    }

    if (trimmedMessage.length > 2000) {
      return new Response(
        createSSEChunk("error", { message: "Tin nhắn không được quá 2000 ký tự." }),
        {
          status: 400,
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
          },
        }
      );
    }

    // Very short unaccented messages ("ok", "hi", "thanks") are ambiguous → use the site language
    const isShortAmbiguous = trimmedMessage.split(/\s+/).length <= 2 && !/[^\x00-\x7F]/.test(trimmedMessage);
    // Conversation history → proper chat turns (frontend uses role "model" for AI)
    const historySource: unknown[] = Array.isArray(history) ? history : Array.isArray(msgArray) ? msgArray.slice(0, -1) : [];
    const conversationHistory: AgentHistoryItem[] = historySource
      .map((m) => m as { role?: string; content?: unknown })
      .filter((m) => typeof m?.content === "string" && (m.content as string).trim())
      // Drop UI-only lines: italic status text ("_Đang tìm sản phẩm…_") and the welcome card
      .filter((m) => !/^_[^_]+_$/.test((m.content as string).trim()) && !/^(Xin chào! 👋 Mình là \*\*LIKEFOOD AI|Hello! 👋 I'm \*\*LIKEFOOD AI)/.test((m.content as string).trim()))
      .map((m) => ({ role: (m.role === "user" ? "user" : "assistant") as "user" | "assistant", content: m.content as string }))
      .slice(-MAX_HISTORY);
    // Drop the current message if the client already appended it to history
    if (conversationHistory.at(-1)?.role === "user" && conversationHistory.at(-1)?.content.trim() === trimmedMessage) {
      conversationHistory.pop();
    }

    // A short reply such as "mua he" or "cheaper" keeps the language of the conversation
    const previousQuestion = conversationHistory.filter((h) => h.role === "user" && h.content.trim().split(/\s+/).length > 2).at(-1);
    const language = !isShortAmbiguous
      ? detectLanguage(trimmedMessage)
      : previousQuestion ? detectLanguage(previousQuestion.content) : getRequestLanguage(req);

    // Create streaming response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // 1. Send session info
          controller.enqueue(encoder.encode(createSSEChunk("session", { sessionId: chatSessionId })));

          // 2. Send "thinking" indicator
          const thinkingMsg = language === "vi" 
            ? "🤔 LIKEFOOD AI đang tìm kiếm thông tin..." 
            : "🔍 LIKEFOOD AI is searching for information...";
          controller.enqueue(encoder.encode(createSSEChunk("thinking", { message: thinkingMsg })));

          // 3. Agent: model reads the database through read-only tools, then streams the answer
          const result = await runShopAgent(
            trimmedMessage,
            conversationHistory,
            { userId, language, sessionId: chatSessionId, anonymousId: shopperAnonymousId },
            {
              onStatus: (msg) => controller.enqueue(encoder.encode(createSSEChunk("thinking", { message: msg }))),
              onDelta: (full) => controller.enqueue(encoder.encode(createSSEChunk("chunk", { content: full }))),
            }
          );
          const fullResponse = result.text;

          // 4. Final complete message
          controller.enqueue(encoder.encode(createSSEChunk("done", {
            response: fullResponse,
            content: fullResponse,
            role: "model",
            intent: "AI_SHOP_AGENT",
            confidence: 1,
            language,
            sessionId: chatSessionId,
            source: result.provider,
            model: result.model,
            toolsUsed: result.toolsUsed,
            tokens: result.usage?.total_tokens,
            latencyMs: Date.now() - startTime,
          })));

          // 5. Analytics + server-side conversation log (non-blocking, never delays the answer)
          trackChatbotMessage(chatSessionId, userId, trimmedMessage, "AI_SHOP_AGENT", fullResponse).catch(() => {});
          prisma.conversationHistory
            .createMany({
              data: [
                { userId: userId ?? null, sessionId: chatSessionId, role: "user", message: trimmedMessage, intent: result.toolsUsed[0] ?? null },
                { userId: userId ?? null, sessionId: chatSessionId, role: "assistant", message: fullResponse.slice(0, 20_000), intent: result.model },
              ],
            })
            .catch((e: unknown) => logger.warn("[AI_CHAT] conversation log failed", { error: e instanceof Error ? e.message : String(e) }));

          logger.info(`[AI_CHAT] Complete in ${Date.now() - startTime}ms`);

        } catch (error) {
          logger.error("[AI_CHAT_SSE] Stream error", error as Error, { context: "ai-chat-sse" });
          controller.enqueue(encoder.encode(createSSEChunk("error", {
            message: language === "vi" 
              ? "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau nhé!" 
              : "Sorry, an error occurred. Please try again later!",
          })));
        } finally {
          controller.close();
        }
      },
    });

    return new NextResponse(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });

  } catch (error) {
    logger.error("[AI_CHAT_SSE] Critical error", error as Error, { context: "ai-chat-sse" });
    return new Response(
      createSSEChunk("error", { 
        message: "Mình đang xử lý, bạn thử gửi lại nhé! 😊" 
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      }
    );
  }
}
