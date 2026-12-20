/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { validateProductPricing } from "@/lib/products/price-rules";
import { isAdminRole } from "@/lib/roles";
import { VISIBLE_PRODUCT_WHERE, effectivePrice, type FlashPrice } from "@/lib/ai/catalog";
import { NextRequest, NextResponse } from 'next/server';
import { getRequestLanguage, getServerLanguage, tr } from "@/lib/i18n/server";
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { logger } from '@/lib/logger';

// GET /api/products/flash-sale - Get products currently on flash sale
// Sources: (1) products with isOnSale=true, (2) active FlashSaleCampaign entries from admin
export async function GET() {
    const lang = await getServerLanguage();
    try {
        const now = new Date();

        // Source 1: products with isOnSale flag set directly on the product
        const saleProducts = await prisma.product.findMany({
            where: {
                isOnSale: true,
                salePrice: { not: null },
                saleStartAt: { lte: now },
                saleEndAt: { gte: now },
                inventory: { gt: 0 },
                ...VISIBLE_PRODUCT_WHERE,
            },
            include: {
                productImages: {
                    orderBy: { order: "asc" },
                    take: 1,
                    select: { imageUrl: true }
                },
                categoryRel: { select: { nameEn: true } }
            },
            orderBy: [{ saleStartAt: 'desc' }, { createdAt: 'desc' }],
            take: 20
        });

        // Source 2: active FlashSaleCampaign records created via admin panel
        const activeCampaigns = await prisma.flashsalecampaign.findMany({
            where: {
                isActive: true,
                startAt: { lte: now },
                endAt: { gte: now }
            },
            include: {
                products: {
            where: { product: VISIBLE_PRODUCT_WHERE },
            include: { product: { include: { productImages: { orderBy: { order: "asc" }, take: 1, select: { imageUrl: true } }, categoryRel: { select: { nameEn: true } } } } }
                }
            }
        });

        // Build a map of productId → flash sale info from campaigns (flash sale price + campaign end)
        type CampaignEntry = { flashSalePrice: number; endAt: Date; soldCount: number; stockLimit: number | null };
        const campaignMap = new Map<string, CampaignEntry>();
        for (const campaign of activeCampaigns) {
            for (const fp of campaign.products) {
                if (fp.product.inventory > 0 && !campaignMap.has(String(fp.productId))) {
                    campaignMap.set(String(fp.productId), {
                        flashSalePrice: fp.flashSalePrice,
                        endAt: campaign.endAt,
                        soldCount: fp.soldCount,
                        stockLimit: fp.stockLimit
                    });
                }
            }
        }

        // Same price rule as the product page / cart / checkout: the customer pays the lowest of the
        // active flash price (if stock remains) and the in-window sale price. originalPrice = regular price.
        const flashFor = (productId: number): FlashPrice | null => {
            const c = campaignMap.get(String(productId));
            if (!c) return null;
            return {
                flashSalePrice: c.flashSalePrice,
                endAt: c.endAt,
                remaining: c.stockLimit == null ? null : Math.max(0, c.stockLimit - c.soldCount),
                campaignName: "",
                campaignNameEn: null,
            };
        };

        const seenIds = new Set<number>();
        const merged: Array<{
            id: number; slug: string; name: string; nameEn: string | null; originalPrice: number;
            salePrice: number | null; discount: number; image: string | null;
            category: string; categoryEn: string | null; inventory: number; soldCount: number;
            badgeText: string | null; badgeTextEn: string | null; saleEndAt: Date | null; isHot: boolean;
            isFlashSale: boolean;
        }> = [];

        type ProductLike = (typeof saleProducts)[number];
        const pushProduct = (p: ProductLike) => {
            if (seenIds.has(p.id) || p.inventory <= 0) return;
            seenIds.add(p.id);
            const flash = flashFor(p.id);
            const current = effectivePrice(p, flash, now);
            if (!(current < p.price)) return; // no real discount right now
            const isFlashSale = !!flash && current === flash.flashSalePrice;
            const discount = p.price > 0 ? Math.round(((p.price - current) / p.price) * 100) : 0;
            merged.push({
                id: p.id, slug: p.slug || String(p.id), name: p.name, nameEn: p.nameEn,
                originalPrice: p.price, salePrice: current, discount,
                image: p.image || p.productImages?.[0]?.imageUrl || null, category: p.category, categoryEn: p.categoryRel?.nameEn ?? null,
                inventory: p.inventory,
                soldCount: campaignMap.get(String(p.id))?.soldCount ?? 0,
                badgeText: p.badgeText, badgeTextEn: p.badgeTextEn,
                saleEndAt: isFlashSale ? flash!.endAt : p.saleEndAt,
                isHot: discount >= 30,
                isFlashSale,
            });
        };

        for (const p of saleProducts) pushProduct(p);
        for (const campaign of activeCampaigns) {
            for (const fp of campaign.products) pushProduct(fp.product as ProductLike);
        }

        // Earliest end time among all flash sale products for the countdown
        const endTimes = [
            ...saleProducts.filter(p => p.saleEndAt).map(p => p.saleEndAt!.getTime()),
            ...activeCampaigns.map(c => c.endAt.getTime())
        ];
        const nextEndTime = endTimes.length > 0 ? Math.min(...endTimes) : null;

        return NextResponse.json({
            products: merged.slice(0, 40),
            countdown: nextEndTime ? new Date(nextEndTime).toISOString() : null,
            total: merged.length
        });

    } catch (error) {
        logger.error('Flash sale error', error as Error, { context: 'flash-sale-get' });
        return NextResponse.json(
            { error: tr(lang, "Có lỗi xảy ra khi lấy sản phẩm flash sale", "Something went wrong while loading flash sale products") },
            { status: 500 }
        );
    }
}

// POST /api/products/flash-sale - Set flash sale for a product (Admin only)
export async function POST(request: NextRequest) {
    const lang = getRequestLanguage(request);
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user || (!isAdminRole(session.user.role))) {
            return NextResponse.json({ error: tr(lang, "Bạn không có quyền thực hiện thao tác này", "Unauthorized") }, { status: 401 });
        }

        const { productId, salePrice, saleStartAt, saleEndAt, badgeText } = await request.json();

        if (!productId || salePrice === undefined) {
            return NextResponse.json(
                { error: tr(lang, "productId và salePrice là bắt buộc", "productId and salePrice are required") },
                { status: 400 }
            );
        }

        const current = await prisma.product.findUnique({
            where: { id: Number(productId) },
            select: { price: true },
        });
        if (!current) {
            return NextResponse.json({ error: tr(lang, "Không tìm thấy sản phẩm", "Product not found") }, { status: 404 });
        }
        const salePriceNumber = salePrice === null || salePrice === "" || Number(salePrice) === 0 ? null : Number(salePrice);
        const startAt = saleStartAt ? new Date(saleStartAt) : new Date();
        const endAt = saleEndAt ? new Date(saleEndAt) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days default
        if (salePriceNumber !== null) {
            const priceError = Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())
                ? tr(lang, "Thời gian khuyến mãi không hợp lệ", "Invalid sale time")
                : Number.isFinite(salePriceNumber)
                    ? validateProductPricing({ price: current.price, salePrice: salePriceNumber, saleStartAt: startAt, saleEndAt: endAt }, lang)
                    : tr(lang, "Giá khuyến mãi không hợp lệ", "Invalid sale price");
            if (priceError) {
                return NextResponse.json({ error: priceError }, { status: 400 });
            }
        }

        const product = await prisma.product.update({
            where: { id: Number(productId) },
            data: {
                salePrice: salePriceNumber,
                saleStartAt: startAt,
                saleEndAt: endAt,
                isOnSale: salePriceNumber !== null,
                badgeText: badgeText || null
            }
        });

        return NextResponse.json({
            success: true,
            product: {
                id: product.id,
                name: product.name,
                salePrice: product.salePrice,
                isOnSale: product.isOnSale,
                saleStartAt: product.saleStartAt,
                saleEndAt: product.saleEndAt
            }
        });

    } catch (error) {
        logger.error('Set flash sale error', error as Error, { context: 'flash-sale-post' });
        return NextResponse.json(
            { error: tr(lang, "Có lỗi xảy ra khi thiết lập flash sale", "Something went wrong while setting up the flash sale") },
            { status: 500 }
        );
    }
}

