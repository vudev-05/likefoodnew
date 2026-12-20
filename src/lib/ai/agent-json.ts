/**
 * LIKEFOOD — Non-streaming wrapper around the shop agent, for the legacy JSON chat
 * endpoints (/api/ai/chat, /api/chat). Same prompt, tools, guards and rate limit as
 * the streaming chat; identity comes only from the server session.
 */

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { applyRateLimit, aiChatRateLimit, AI_RATE_LIMITS, getRateLimitIdentifier } from "@/lib/ratelimit";
import { detectLanguage } from "@/lib/text-utils";
import { getRequestLanguage } from "@/lib/i18n/server";
import { runShopAgent, type AgentHistoryItem, type AgentResult } from "@/lib/ai/shop-agent";

export type AgentJsonResult =
  | { ok: true; result: AgentResult; language: "vi" | "en"; sessionId: string }
  | { ok: false; status: number; error: string; language: "vi" | "en" };

export async function answerChatJson(
  req: Request,
  body: { message?: unknown; history?: unknown; sessionId?: unknown; anonymousId?: unknown }
): Promise<AgentJsonResult> {
  const siteLang = getRequestLanguage(req);
  const session = await getServerSession(authOptions).catch(() => null);
  const userId = Number((session?.user as { id?: number | string } | undefined)?.id) || undefined;

  const rl = await applyRateLimit(getRateLimitIdentifier(req, userId), aiChatRateLimit, AI_RATE_LIMITS.chat);
  if (!rl.success) {
    return { ok: false, status: 429, language: siteLang, error: siteLang === "en" ? "Too many messages. Please wait a moment." : "Bạn gửi quá nhiều tin nhắn. Vui lòng chờ một lúc rồi thử lại." };
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) return { ok: false, status: 400, language: siteLang, error: siteLang === "en" ? "Message content is missing" : "Thiếu nội dung tin nhắn" };
  if (message.length > 2000) return { ok: false, status: 400, language: siteLang, error: siteLang === "en" ? "Message cannot exceed 2000 characters." : "Tin nhắn không được vượt quá 2000 ký tự." };

  const language = detectLanguage(message);
  const cleanId = (v: unknown) => (typeof v === "string" && /^[\w.:-]{6,100}$/.test(v.trim()) ? v.trim() : undefined);
  const sessionId = cleanId(body.sessionId) ?? `session_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
  const history: AgentHistoryItem[] = (Array.isArray(body.history) ? body.history : [])
    .map((m) => m as { role?: string; content?: unknown })
    .filter((m) => typeof m?.content === "string" && m.content.trim() && !/^_[^_]+_$/.test(m.content.trim()))
    .map((m) => ({ role: (m.role === "user" ? "user" : "assistant") as "user" | "assistant", content: m.content as string }))
    .slice(-10);
  if (history.at(-1)?.role === "user" && history.at(-1)?.content.trim() === message) history.pop();

  const result = await runShopAgent(message, history, { userId, language, sessionId, anonymousId: cleanId(body.anonymousId) }, { onDelta: () => {} });
  return { ok: true, result, language, sessionId };
}
