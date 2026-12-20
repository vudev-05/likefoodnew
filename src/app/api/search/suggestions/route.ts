/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { SELLABLE_PRODUCT_WHERE, effectivePrice, getActiveFlashPrices } from "@/lib/ai/catalog";
import { applyRateLimit, apiRateLimit, getRateLimitIdentifier } from "@/lib/ratelimit";

// GET /api/search/suggestions?q=abc — Returns product name suggestions for autocomplete
export async function GET(request: NextRequest) {
    try {
        const identifier = getRateLimitIdentifier(request);
        const rl = await applyRateLimit(identifier, apiRateLimit, { windowMs: 60000, maxRequests: 30 });
        if (!rl.success) return rl.error as unknown as NextResponse;

        const q = request.nextUrl.searchParams.get("q")?.trim();
        if (!q || q.length < 2) {
            return NextResponse.json([]);
        }
        // Prevent extremely long queries
        if (q.length > 100) {
            return NextResponse.json([]);
        }



        // Prisma `contains` uses the column collation (case/accent-insensitive), so
        // "ca kho" also matches "Cá khô". Visible, in-stock products only.
        const now = new Date();
        const products = await prisma.product.findMany({
            where: {
                ...SELLABLE_PRODUCT_WHERE,
                OR: [{ name: { contains: q } }, { nameEn: { contains: q } }],
            },
            orderBy: { soldCount: "desc" },
            take: 8,
            select: {
                id: true, name: true, nameEn: true, slug: true, category: true, image: true,
                price: true, salePrice: true, isOnSale: true, saleStartAt: true, saleEndAt: true,
            },
        });
        const flash = await getActiveFlashPrices(products.map((p) => p.id), now);

        const suggestions = products.map((p) => ({
            id: p.id,
            name: p.name,
            nameEn: p.nameEn,
            slug: p.slug,
            category: p.category,
            price: effectivePrice(p, flash.get(p.id), now),
            image: p.image || null,
        }));

        const res = NextResponse.json(suggestions);
        res.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=120");
        return res;
    } catch (error) {
        logger.error("Search suggestions error", error as Error, { context: "search-suggestions-api" });
        return NextResponse.json([], { status: 500 });
    }
}
