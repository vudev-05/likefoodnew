/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 *
 * POST /api/ai/chat — legacy non-streaming chat endpoint (the storefront uses /api/ai/chat/stream).
 * Kept for API compatibility; answers come from the same shop agent (verified store facts,
 * read-only DB tools, scope guard), and the user is resolved from the server session only.
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { trackChatbotMessage } from "@/lib/analytics/behavior";
import { answerChatJson } from "@/lib/ai/agent-json";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const out = await answerChatJson(req, body ?? {});
    if (!out.ok) return NextResponse.json({ error: out.error }, { status: out.status });
    const { result, language, sessionId } = out;
    trackChatbotMessage(sessionId, undefined, String(body?.message ?? "").slice(0, 2000), "AI_SHOP_AGENT", result.text).catch(() => {});
    return NextResponse.json({
      response: result.text,
      content: result.text,
      role: "model",
      intent: "AI_SHOP_AGENT",
      confidence: 1,
      language,
      sessionId,
      source: result.provider,
      model: result.model,
      toolsUsed: result.toolsUsed,
      tokens: result.usage?.total_tokens,
    });
  } catch (error) {
    logger.error("[AI_CHAT] Critical error", error as Error, { context: "ai-chat-api" });
    return NextResponse.json({ error: "Chat failed. Please try again." }, { status: 500 });
  }
}
