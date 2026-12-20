/**
 * LIKEFOOD - Admin: suggested quick replies for a live chat.
 * POST { chatId } → { suggestions: string[], lang, source }
 * Suggestions only fill the input box; the admin sends them with the normal "Gửi" button.
 */

import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { logger } from "@/lib/logger";
import { applyRateLimit, aiMiscRateLimit, AI_RATE_LIMITS } from "@/lib/ratelimit";
import { suggestLiveChatReplies } from "@/lib/ai/reply-drafts";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
    const auth = await requireAdmin();
    if (!auth.authorized) return auth.error!;
    const adminId = Number(auth.session?.user?.id) || undefined;

    const rl = await applyRateLimit(`admin-ai:${adminId ?? "unknown"}`, aiMiscRateLimit, AI_RATE_LIMITS.misc);
    if (!rl.success) return NextResponse.json({ error: "Quá nhiều yêu cầu, thử lại sau ít phút." }, { status: 429 });

    try {
        const body = await req.json().catch(() => ({}));
        const chatId = Number(body?.chatId);
        if (!Number.isInteger(chatId) || chatId <= 0) return NextResponse.json({ error: "Thiếu chatId" }, { status: 400 });

        const result = await suggestLiveChatReplies(chatId, adminId);
        if (!result) return NextResponse.json({ error: "Không tìm thấy phiên chat" }, { status: 404 });
        return NextResponse.json(result);
    } catch (error) {
        logger.error("Live chat suggest error", error as Error, { context: "admin-live-chat-suggest" });
        return NextResponse.json({ error: "Không thể tạo gợi ý" }, { status: 500 });
    }
}
