/**
 * LIKEFOOD - Related products for a product id
 * GET /api/recommendations/related/12?type=similar|frequently_bought_together&limit=8
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import { getSimilarProducts, getFrequentlyBoughtTogether } from "@/lib/ai/recommendation-engine";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const lang = getRequestLanguage(req);
    try {
        const { id } = await params;
        const productId = Number(id);
        if (!Number.isInteger(productId) || productId <= 0) {
            return NextResponse.json({ error: tr(lang, "ID sản phẩm không hợp lệ", "Invalid product ID") }, { status: 400 });
        }
        const { searchParams } = new URL(req.url);
        const type = searchParams.get("type") === "frequently_bought_together" ? "frequently_bought_together" : "similar";
        const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "8", 10) || 8, 1), 24);

        const products = type === "similar"
            ? await getSimilarProducts(productId, limit)
            : await getFrequentlyBoughtTogether(productId, limit);

        return NextResponse.json({ success: true, type, products });
    } catch (error) {
        logger.error("Error getting related products", error as Error, { context: "recommendations-related-id-api" });
        return NextResponse.json({ error: tr(lang, "Không thể tải sản phẩm liên quan", "Failed to load related products") }, { status: 500 });
    }
}
