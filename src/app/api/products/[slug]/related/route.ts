/**
 * LIKEFOOD - Related products for the product detail page
 * GET /api/products/<id|slug>/related → array of ProductCard-shaped products (similar products, no AI call)
 */

import { NextResponse } from "next/server";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { VISIBLE_PRODUCT_WHERE } from "@/lib/ai/catalog";
import { getSimilarProducts } from "@/lib/ai/recommendation-engine";
import { recToCard } from "@/lib/recommendations/to-card";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
    const lang = getRequestLanguage(req);
    try {
        const { slug: identifier } = await params;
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
        const similar = await getSimilarProducts(product.id, 4);
        return NextResponse.json(similar.map(recToCard));
    } catch (error) {
        logger.error("Related products error", error as Error, { context: "products-slug-related-api" });
        return NextResponse.json({ error: tr(lang, "Không thể tải sản phẩm liên quan", "Failed to fetch related products") }, { status: 500 });
    }
}
