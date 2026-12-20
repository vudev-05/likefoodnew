/**
 * LIKEFOOD - Product recommendations
 * GET /api/recommendations/products?type=trending|new_arrivals|similar|frequently_bought_together&productId=&category=&limit=
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import {
    getTrendingProducts,
    getNewArrivals,
    getSimilarProducts,
    getFrequentlyBoughtTogether,
    type RecProduct,
} from "@/lib/ai/recommendation-engine";

export async function GET(req: NextRequest) {
    const lang = getRequestLanguage(req);
    try {
        const { searchParams } = new URL(req.url);
        const type = searchParams.get("type") || "trending";
        const productId = Number(searchParams.get("productId"));
        const category = searchParams.get("category");
        const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "10", 10) || 10, 1), 40);
        const needsProduct = type === "similar" || type === "frequently_bought_together";

        if (needsProduct && !(Number.isInteger(productId) && productId > 0)) {
            return NextResponse.json({ error: tr(lang, "Thiếu productId", "productId is required") }, { status: 400 });
        }

        let products: RecProduct[];
        switch (type) {
            case "trending":
                products = await getTrendingProducts(limit, category);
                break;
            case "new_arrivals":
                products = await getNewArrivals(limit, category);
                break;
            case "similar":
                products = await getSimilarProducts(productId, limit);
                break;
            case "frequently_bought_together":
                products = await getFrequentlyBoughtTogether(productId, limit);
                break;
            default:
                return NextResponse.json({ error: tr(lang, "Loại gợi ý không hợp lệ", "Invalid recommendation type") }, { status: 400 });
        }

        return NextResponse.json({ success: true, type, products });
    } catch (error) {
        logger.error("Error getting recommendations", error as Error, { context: "recommendations-products-api" });
        return NextResponse.json({ error: tr(lang, "Không thể tải gợi ý", "Failed to load recommendations") }, { status: 500 });
    }
}
