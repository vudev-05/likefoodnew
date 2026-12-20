/**
 * LIKEFOOD - Shared catalog helpers for every AI / recommendation feature.
 *
 * One place for: "which products may be shown" and "what does this product cost right now"
 * (sale window + active flash sale), so the chatbot, recommendations, combos and marketing
 * emails never disagree with the product page or checkout.
 */

import prisma from "@/lib/prisma";
import type { Prisma } from "@/generated/client";

/** Products that may be shown/recommended to shoppers. */
export const VISIBLE_PRODUCT_WHERE: Prisma.productWhereInput = {
    isDeleted: false,
    isVisible: true,
};

/** Visible and in stock. */
export const SELLABLE_PRODUCT_WHERE: Prisma.productWhereInput = {
    ...VISIBLE_PRODUCT_WHERE,
    inventory: { gt: 0 },
};

/** Order statuses that do NOT count as a real purchase signal. */
export const NON_PURCHASE_ORDER_STATUSES = ["CANCELLED", "REFUNDED", "FAILED", "PAYMENT_FAILED"];

export interface PriceFields {
    price: number;
    salePrice: number | null;
    isOnSale: boolean;
    saleStartAt?: Date | null;
    saleEndAt?: Date | null;
}

export interface FlashPrice {
    flashSalePrice: number;
    endAt: Date;
    remaining: number | null;
    campaignName: string;
    campaignNameEn: string | null;
}

/** Regular sale price, respecting the sale window. */
export function regularEffectivePrice(p: PriceFields, now = new Date()): number {
    const inWindow = (!p.saleStartAt || p.saleStartAt <= now) && (!p.saleEndAt || p.saleEndAt >= now);
    if (p.isOnSale && p.salePrice != null && p.salePrice > 0 && p.salePrice < p.price && inWindow) return p.salePrice;
    return p.price;
}

/** Price the customer pays now: lowest of active flash price and regular effective price. */
export function effectivePrice(p: PriceFields, flash?: FlashPrice | null, now = new Date()): number {
    const regular = regularEffectivePrice(p, now);
    if (flash && flash.flashSalePrice > 0 && flash.flashSalePrice < regular && (flash.remaining == null || flash.remaining > 0)) {
        return flash.flashSalePrice;
    }
    return regular;
}

/** Active flash-sale prices for the given products (or all, when ids omitted). */
export async function getActiveFlashPrices(productIds?: number[], now = new Date()): Promise<Map<number, FlashPrice>> {
    const map = new Map<number, FlashPrice>();
    if (productIds && productIds.length === 0) return map;
    const rows = await prisma.flashsaleproduct.findMany({
        where: {
            ...(productIds ? { productId: { in: productIds } } : {}),
            campaign: { isActive: true, startAt: { lte: now }, endAt: { gte: now } },
        },
        select: {
            productId: true,
            flashSalePrice: true,
            stockLimit: true,
            soldCount: true,
            campaign: { select: { endAt: true, name: true, nameEn: true } },
        },
    });
    for (const r of rows) {
        const remaining = r.stockLimit == null ? null : Math.max(0, r.stockLimit - r.soldCount);
        const prev = map.get(r.productId);
        if (prev && prev.flashSalePrice <= r.flashSalePrice) continue;
        map.set(r.productId, {
            flashSalePrice: r.flashSalePrice,
            endAt: r.campaign.endAt,
            remaining,
            campaignName: r.campaign.name,
            campaignNameEn: r.campaign.nameEn,
        });
    }
    return map;
}

/** Pick the localized product name. */
export function productName(p: { name: string; nameEn?: string | null }, lang: "vi" | "en"): string {
    return lang === "en" && p.nameEn ? p.nameEn : p.name;
}

/** Canonical storefront URL. */
export function productPath(p: { slug: string | null; id: number }): string {
    return p.slug ? `/products/${p.slug}` : `/products/${p.id}`;
}
