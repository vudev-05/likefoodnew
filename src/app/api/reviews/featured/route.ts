/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { NextRequest, NextResponse } from "next/server";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { excludeDemoReviewsWhere } from "@/lib/reviews/demo";
import { withVerifiedPurchase } from "@/lib/reviews/verified";
import { applyRateLimit, apiRateLimit, getRateLimitIdentifier } from "@/lib/ratelimit";

export async function GET(req: NextRequest) {
    const lang = getRequestLanguage(req);
    const identifier = getRateLimitIdentifier(req);
    const rl = await applyRateLimit(identifier, apiRateLimit, { windowMs: 60 * 1000, maxRequests: 30 });
    if (!rl.success) return NextResponse.json({ error: tr(lang, "Quá nhiều yêu cầu, vui lòng thử lại sau", "Too many requests") }, { status: 429 });

    try {
        const reviews = await prisma.review.findMany({
            where: {
                status: "APPROVED",
                rating: {
                    gte: 4
                },
                comment: { not: null },
                // Demo reviews (seed users @demo.likefood.test) are never shown in production.
                ...excludeDemoReviewsWhere(),
            },
            take: 8,
            orderBy: {
                createdAt: 'desc'
            },
            include: {
                user: {
                    select: {
                        name: true,
                        image: true,
                    }
                }
            }
        });

        // Map to format suitable for CustomerReviews component
        const verified = await withVerifiedPurchase(reviews);
        const formattedReviews = verified.map(r => ({
            id: r.id,
            name: r.user.name || tr(lang, "Khách hàng", "Customer"),
            location: "USA", // Default location
            rating: r.rating,
            quote: r.comment || "",
            isVerifiedPurchase: r.isVerifiedPurchase,
            avatar: r.user.image || (r.user.name ? r.user.name[0].toUpperCase() : "👤")
        }));

        const res = NextResponse.json(formattedReviews);
        // Featured reviews rất ít đổi → cache 10 phút
        res.headers.set(
            "Cache-Control",
            "public, s-maxage=600, stale-while-revalidate=1200"
        );
        return res;
    } catch (error) {
        logger.error("Error fetching featured reviews", error as Error, { context: "reviews-featured-api" });
        return NextResponse.json({ error: tr(lang, "Lỗi máy chủ", "Internal Server Error") }, { status: 500 });
    }
}
