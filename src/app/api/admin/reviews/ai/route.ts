/**
 * LIKEFOOD - Admin: AI help for product reviews.
 * POST { action: "draft-reply", reviewId } → { draft: { reply, lang, source } }
 * POST { action: "explain", reviewId }     → { moderation: { flags, score, explanation, recommendation, source } }
 * Nothing is saved, hidden or deleted here — the admin decides on the reviews page.
 */

import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { logger } from "@/lib/logger";
import { applyRateLimit, aiMiscRateLimit, AI_RATE_LIMITS } from "@/lib/ratelimit";
import { draftReviewReply } from "@/lib/ai/reply-drafts";
import { explainReviewModeration } from "@/lib/ai/review-moderation";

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
        const reviewId = Number(body?.reviewId);
        if (!Number.isInteger(reviewId) || reviewId <= 0) return NextResponse.json({ error: "Thiếu reviewId" }, { status: 400 });

        if (body?.action === "draft-reply") {
            const draft = await draftReviewReply(reviewId, adminId);
            if (!draft) return NextResponse.json({ error: "Không tìm thấy đánh giá" }, { status: 404 });
            return NextResponse.json({ draft });
        }
        if (body?.action === "explain") {
            const moderation = await explainReviewModeration(reviewId, adminId);
            if (!moderation) return NextResponse.json({ error: "Không tìm thấy đánh giá" }, { status: 404 });
            return NextResponse.json({ moderation });
        }
        return NextResponse.json({ error: "action không hợp lệ" }, { status: 400 });
    } catch (error) {
        logger.error("Review AI error", error as Error, { context: "admin-reviews-ai" });
        return NextResponse.json({ error: "Không thể xử lý yêu cầu AI" }, { status: 500 });
    }
}
