/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 *
 * POST /api/chat — legacy endpoint ({ message, history } → { reply }). No storefront component
 * renders a caller any more (ChatWidget is not mounted); kept for compatibility and served by the
 * same shop agent as /api/ai/chat/stream, with the user resolved from the server session only.
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import { answerChatJson } from "@/lib/ai/agent-json";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const lang = getRequestLanguage(request);
  try {
    const body = await request.json().catch(() => ({}));
    const out = await answerChatJson(request, body ?? {});
    if (!out.ok) return NextResponse.json({ error: out.error }, { status: out.status });
    return NextResponse.json({ reply: out.result.text });
  } catch (error) {
    logger.error("[CHAT_API_POST]", error as Error, { context: "chat-api" });
    return NextResponse.json({ error: tr(lang, "Không thể xử lý chat. Vui lòng thử lại sau.", "Could not process the chat. Please try again later.") }, { status: 500 });
  }
}
