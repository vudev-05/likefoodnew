/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { isAdminRole } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import { isDemoEmail } from "@/lib/reviews/demo";
import { withVerifiedPurchase } from "@/lib/reviews/verified";
import { buildDuplicateIndex, computeReviewFlags } from "@/lib/ai/review-moderation";

/** How many recent reviews the "Cần kiểm duyệt" (FLAGGED) view scans, besides every pending one. */
const FLAGGED_SCAN_LIMIT = 600;

// GET /api/admin/reviews - List reviews (pending moderation or all)
export async function GET(request: NextRequest) {
    const lang = getRequestLanguage(request);
    const session = await getServerSession(authOptions);
    if (!session?.user || (!isAdminRole(session.user.role))) {
        return NextResponse.json({ error: tr(lang, "Bạn không có quyền thực hiện thao tác này", "Unauthorized") }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? "PENDING"; // default: show pending
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "20")));
    const skip = (page - 1) * limit;

    try {
        const include = {
            user: { select: { id: true, name: true, email: true } },
            product: { select: { id: true, name: true, slug: true } },
            media: { orderBy: { order: "asc" as const } },
        };
        const duplicates = await buildDuplicateIndex();

        // "Cần kiểm duyệt": reviews with at least one moderation flag, pending ones first.
        if (status === "FLAGGED") {
            const candidates = await prisma.review.findMany({
                where: { OR: [{ status: "PENDING" }, { id: { in: await recentReviewIds(FLAGGED_SCAN_LIMIT) } }] },
                include,
                orderBy: { createdAt: "desc" },
            });
            const flaggedAll = candidates
                .map((r) => ({ r, moderation: computeReviewFlags(r, duplicates) }))
                .filter((x) => x.moderation.needsReview)
                .sort((a, b) =>
                    (a.r.status === "PENDING" ? 0 : 1) - (b.r.status === "PENDING" ? 0 : 1)
                    || b.moderation.score - a.moderation.score
                    || b.r.createdAt.getTime() - a.r.createdAt.getTime());
            const total = flaggedAll.length;
            const pageItems = flaggedAll.slice(skip, skip + limit);
            const verified = await withVerifiedPurchase(pageItems.map((x) => x.r));
            const reviews = verified.map((r, i) => ({ ...r, isDemo: isDemoEmail(r.user.email), moderation: pageItems[i].moderation }));
            return NextResponse.json({
                reviews,
                pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
                flaggedPending: flaggedAll.filter((x) => x.r.status === "PENDING").length,
            });
        }

        const where = status === "ALL" ? {} : { status };

        const [reviews, total] = await Promise.all([
            prisma.review.findMany({
                where,
                include,
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma.review.count({ where }),
        ]);

        const flagged = (await withVerifiedPurchase(reviews)).map((r) => ({
            ...r,
            // Seeded demo review (local testing only) — never shown on the storefront in production.
            isDemo: isDemoEmail(r.user.email),
            // Deterministic moderation hints (advisory only — nothing is hidden automatically).
            moderation: computeReviewFlags(r, duplicates),
        }));

        return NextResponse.json({
            reviews: flagged,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    } catch (error) {
        logger.error("Admin reviews fetch error", error as Error, { context: "admin-reviews-get" });
        return NextResponse.json({ error: tr(lang, "Không thể tải danh sách đánh giá", "Failed to fetch reviews") }, { status: 500 });
    }
}

async function recentReviewIds(take: number): Promise<number[]> {
    const rows = await prisma.review.findMany({ select: { id: true }, orderBy: { createdAt: "desc" }, take });
    return rows.map((r) => r.id);
}
