/**
 * LIKEFOOD - Admin: AI reply draft for a contact message.
 * POST { id } → { draft: { subject, body, lang, source, orderIds, unmatchedOrderRefs } }
 * The draft is never sent automatically; the admin edits it and sends it from the page.
 */

import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { logger } from "@/lib/logger";
import { applyRateLimit, aiMiscRateLimit, AI_RATE_LIMITS } from "@/lib/ratelimit";
import { draftContactReply } from "@/lib/ai/reply-drafts";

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
        const id = Number(body?.id);
        if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ error: "Thiếu id tin nhắn" }, { status: 400 });

        const draft = await draftContactReply(id, adminId);
        if (!draft) return NextResponse.json({ error: "Không tìm thấy tin nhắn" }, { status: 404 });
        return NextResponse.json({ draft });
    } catch (error) {
        logger.error("Contact AI draft error", error as Error, { context: "admin-contact-ai-draft" });
        return NextResponse.json({ error: "Không thể soạn bản nháp" }, { status: 500 });
    }
}
