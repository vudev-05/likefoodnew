/**
 * LIKEFOOD - Cart reprice API
 *
 * POST /api/cart/reprice { items: [{ productId, variantId? }] }
 * The storefront cart lives in localStorage and keeps the price from the moment an item
 * was added. This endpoint returns the price the customer pays *now* (same rule as
 * /api/checkout/create-session: active flash price, else sale price inside its window,
 * else the regular price, plus the variant's priceAdjustment) and whether the line is
 * still purchasable, so the cart and checkout summary never drift from the charged amount.
 */

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { effectivePrice, getActiveFlashPrices } from "@/lib/ai/catalog";
import { logger } from "@/lib/logger";

const MAX_ITEMS = 100;

interface RepriceInput {
    productId?: unknown;
    variantId?: unknown;
}

export interface RepriceResult {
    productId: number;
    variantId: number | null;
    available: boolean;
    reason?: "NOT_FOUND" | "HIDDEN" | "OUT_OF_STOCK" | "VARIANT_UNAVAILABLE";
    price: number | null;
    originalPrice: number | null;
    isOnSale: boolean;
    isFlashSale: boolean;
    inventory: number;
}

function toId(v: unknown): number | null {
    const n = Number(v);
    return Number.isInteger(n) && n > 0 ? n : null;
}

export async function POST(req: NextRequest) {
    try {
        const body = (await req.json().catch(() => null)) as { items?: RepriceInput[] } | null;
        const raw = Array.isArray(body?.items) ? body!.items.slice(0, MAX_ITEMS) : [];
        const items = raw
            .map((i) => ({ productId: toId(i?.productId), variantId: i?.variantId == null ? null : toId(i.variantId) }))
            .filter((i): i is { productId: number; variantId: number | null } => i.productId !== null);

        if (items.length === 0) return NextResponse.json({ items: [] });

        const productIds = [...new Set(items.map((i) => i.productId))];
        const variantIds = [...new Set(items.map((i) => i.variantId).filter((v): v is number => v !== null))];

        const [products, variants, flashPrices] = await Promise.all([
            prisma.product.findMany({
                where: { id: { in: productIds } },
                select: {
                    id: true, price: true, salePrice: true, isOnSale: true, saleStartAt: true, saleEndAt: true,
                    inventory: true, isVisible: true, isDeleted: true,
                },
            }),
            prisma.productvariant.findMany({
                where: { id: { in: variantIds } },
                select: { id: true, productId: true, priceAdjustment: true, isActive: true },
            }),
            getActiveFlashPrices(productIds),
        ]);
        const productMap = new Map(products.map((p) => [p.id, p]));
        const variantMap = new Map(variants.map((v) => [v.id, v]));
        const now = new Date();

        const results: RepriceResult[] = items.map(({ productId, variantId }) => {
            const product = productMap.get(productId);
            const base = { productId, variantId, isOnSale: false, isFlashSale: false };
            if (!product || product.isDeleted) {
                return { ...base, available: false, reason: "NOT_FOUND", price: null, originalPrice: null, inventory: 0 };
            }
            const flash = flashPrices.get(productId);
            const unit = effectivePrice(product, flash, now);
            const variant = variantId ? variantMap.get(variantId) : null;
            const adjustment = variant?.priceAdjustment ?? 0;
            const price = Math.round((unit + adjustment) * 100) / 100;
            const originalPrice = Math.round((product.price + adjustment) * 100) / 100;
            const isFlashSale = !!flash && unit === flash.flashSalePrice && unit < product.price;
            const priced = {
                ...base,
                price,
                originalPrice,
                isOnSale: unit < product.price,
                isFlashSale,
            };
            if (!product.isVisible) return { ...priced, available: false, reason: "HIDDEN", inventory: 0 };
            if (variantId && (!variant || variant.productId !== productId || !variant.isActive)) {
                return { ...priced, available: false, reason: "VARIANT_UNAVAILABLE", inventory: 0 };
            }
            const inventory = Math.max(0, product.inventory ?? 0);
            if (inventory <= 0) return { ...priced, available: false, reason: "OUT_OF_STOCK", inventory: 0 };
            return { ...priced, available: true, inventory };
        });

        return NextResponse.json({ items: results }, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        logger.error("Cart reprice failed", error as Error, { context: "cart-reprice" });
        return NextResponse.json({ error: "Reprice failed" }, { status: 500 });
    }
}
