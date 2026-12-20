/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { getServerLanguage, tr } from "@/lib/i18n/server";

// GET user's price alerts (wishlist products with price tracking)
export async function GET() {
    const lang = await getServerLanguage();
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
        return NextResponse.json({ error: tr(lang, "Vui lòng đăng nhập", "Unauthorized") }, { status: 401 });
    }

    try {
        // Get user's wishlist products
        const wishlist = await prisma.wishlist.findMany({
            where: { userId: Number(session.user.id) },
            include: {
                product: {
                    select: {
                        id: true,
                        name: true,
                        nameEn: true,
                        slug: true,
                        price: true,
                        salePrice: true,
                        originalPrice: true,
                        image: true,
                        isOnSale: true,
                        saleStartAt: true,
                        saleEndAt: true,
                    },
                },
            },
        });

        // Check for price drops
        const alerts = wishlist
            .filter(item => {
                const product = item.product;
                const currentPrice = product.salePrice || product.price;
                const originalPrice = product.originalPrice || product.price;
                
                // Price drop if current price is lower than original
                return currentPrice < originalPrice;
            })
            .map(item => {
                const product = item.product;
                const currentPrice = product.salePrice || product.price;
                const originalPrice = product.originalPrice || product.price;
                const dropPercent = Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
                
                return {
                    productId: product.id,
                    productName: product.name,
                    productNameEn: product.nameEn,
                    productSlug: product.slug,
                    productImage: product.image,
                    originalPrice,
                    currentPrice,
                    dropPercent,
                };
            });

        return NextResponse.json({ alerts });
    } catch (error) {
        logger.error("Failed to fetch price alerts", error as Error, { context: "user-price-alerts-api" });
        return NextResponse.json({ error: tr(lang, "Không thể tải thông báo giá", "Failed to fetch price alerts") }, { status: 500 });
    }
}
