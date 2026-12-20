/**
 * LIKEFOOD - Product price rules (server side validation for admin saves)
 *
 *  - price > 0
 *  - salePrice (when set) > 0 and < price
 *  - sale window: saleEndAt after saleStartAt (both optional / nullable)
 *  - variant: price + priceAdjustment (and salePrice + priceAdjustment) must stay > 0
 *  - flash sale price: > 0 and < product price
 */

import type { Prisma } from "@/generated/client";
import prisma from "@/lib/prisma";
import { tr, type Lang } from "@/lib/i18n/server";

type Db = Prisma.TransactionClient | typeof prisma;

/** Parse a number from JSON input. undefined = not provided, null = explicitly cleared ("" or null). */
export function parseOptionalNumber(val: unknown): number | null | undefined | "invalid" {
    if (val === undefined) return undefined;
    if (val === null || (typeof val === "string" && val.trim() === "")) return null;
    const n = typeof val === "number" ? val : typeof val === "string" ? Number(val.trim()) : NaN;
    return Number.isFinite(n) ? n : "invalid";
}

/** Parse a date from JSON input. undefined = not provided, null = cleared ("" or null). */
export function parseOptionalDate(val: unknown): Date | null | undefined | "invalid" {
    if (val === undefined) return undefined;
    if (val === null || (typeof val === "string" && val.trim() === "")) return null;
    if (typeof val !== "string" && typeof val !== "number") return "invalid";
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? "invalid" : d;
}

export type PricingState = {
    price: number;
    salePrice: number | null;
    saleStartAt: Date | null;
    saleEndAt: Date | null;
};

/** Returns an error message, or null if the resulting pricing is valid. */
export function validateProductPricing(p: PricingState, lang: Lang): string | null {
    if (!(p.price > 0)) {
        return tr(lang, "Giá bán phải lớn hơn 0", "Price must be greater than 0");
    }
    if (p.salePrice !== null) {
        if (!(p.salePrice > 0)) {
            return tr(lang, "Giá khuyến mãi phải lớn hơn 0", "Sale price must be greater than 0");
        }
        if (p.salePrice >= p.price) {
            return tr(
                lang,
                `Giá khuyến mãi (${p.salePrice}) phải nhỏ hơn giá bán (${p.price})`,
                `Sale price (${p.salePrice}) must be lower than the price (${p.price})`
            );
        }
    }
    if (p.saleStartAt && p.saleEndAt && p.saleEndAt <= p.saleStartAt) {
        return tr(lang, "Thời gian kết thúc khuyến mãi phải sau thời gian bắt đầu", "The sale end time must be after the start time");
    }
    return null;
}

/** price + adjustment (and salePrice + adjustment) must stay > 0. */
export function validateVariantAdjustment(
    adjustment: number,
    product: { price: number; salePrice: number | null },
    lang: Lang
): string | null {
    const lowestBase = product.salePrice !== null && product.salePrice > 0
        ? Math.min(product.price, product.salePrice)
        : product.price;
    if (lowestBase + adjustment <= 0) {
        return tr(
            lang,
            `Điều chỉnh giá ${adjustment} làm giá biến thể ≤ 0 (giá thấp nhất của sản phẩm: ${lowestBase})`,
            `Price adjustment ${adjustment} makes the variant price ≤ 0 (lowest product price: ${lowestBase})`
        );
    }
    return null;
}

/** Check every existing variant of a product against a (new) price / sale price. */
export async function validateExistingVariants(
    productId: number,
    product: { price: number; salePrice: number | null },
    lang: Lang,
    db: Db = prisma
): Promise<string | null> {
    const lowest = await db.productvariant.findFirst({
        where: { productId },
        orderBy: { priceAdjustment: "asc" },
        select: { priceAdjustment: true },
    });
    if (!lowest) return null;
    return validateVariantAdjustment(lowest.priceAdjustment, product, lang);
}

/** Flash sale price: > 0 and < product price. */
export function validateFlashPrice(flashPrice: number, productPrice: number, lang: Lang): string | null {
    if (!(flashPrice > 0)) {
        return tr(lang, "Giá Flash Sale phải lớn hơn 0", "Flash Sale price must be greater than 0");
    }
    if (flashPrice >= productPrice) {
        return tr(
            lang,
            `Giá Flash Sale (${flashPrice}) phải nhỏ hơn giá sản phẩm (${productPrice})`,
            `Flash Sale price (${flashPrice}) must be lower than the product price (${productPrice})`
        );
    }
    return null;
}
