/**
 * LIKEFOOD - Frequently bought together
 * GET /api/products/recommendations/fbt?product=<id|slug>&limit=4
 * Real order co-occurrence (cancelled/refunded excluded), fallback same-category best sellers.
 */

import { NextRequest, NextResponse } from "next/server";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { applyRateLimit, aiRecommendRateLimit, getRateLimitIdentifier } from "@/lib/ratelimit";
import { VISIBLE_PRODUCT_WHERE } from "@/lib/ai/catalog";
import { getFrequentlyBoughtTogether } from "@/lib/ai/recommendation-engine";
import { recToCard } from "@/lib/recommendations/to-card";

export async function GET(req: NextRequest) {
    const lang = getRequestLanguage(req);
    const rateResult = await applyRateLimit(getRateLimitIdentifier(req), aiRecommendRateLimit, { windowMs: 60 * 1000, maxRequests: 30 });
    if (!rateResult.success) {
        return NextResponse.json({ error: tr(lang, "Quá nhiều yêu cầu, vui lòng thử lại sau", "Too many requests") }, { status: 429 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const identifier = searchParams.get("product");
        const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "4", 10) || 4, 1), 8);
        if (!identifier) {
            return NextResponse.json({ error: tr(lang, "Cần có ID hoặc slug sản phẩm", "Product ID or slug is required") }, { status: 400 });
        }

        const asId = Number(identifier);
        const product = await prisma.product.findFirst({
            where: {
                ...VISIBLE_PRODUCT_WHERE,
                OR: [...(Number.isInteger(asId) && asId > 0 ? [{ id: asId }] : []), { slug: identifier }],
            },
            select: { id: true },
        });
        if (!product) {
            return NextResponse.json({ error: tr(lang, "Không tìm thấy sản phẩm", "Product not found") }, { status: 404 });
        }

        const recs = await getFrequentlyBoughtTogether(product.id, limit);
        return NextResponse.json(recs.map((r) => ({ ...recToCard(r), reason: r.reason })));
    } catch (error) {
        logger.error("Frequently Bought Together Error", error as Error, { context: "fbt-api" });
        return NextResponse.json({ error: tr(lang, "Không thể tải gợi ý sản phẩm", "Failed to fetch recommendations") }, { status: 500 });
    }
}
