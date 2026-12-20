/**
 * Map a recommendation-engine product to the shape ProductCard / RelatedProduct expect.
 * Client-safe (type-only import from the engine).
 */

import type { RecProduct } from "@/lib/ai/recommendation-engine";

export interface RecCardProduct {
    id: number;
    slug: string | null;
    name: string;
    nameEn: string | null;
    price: number;
    salePrice: number | null;
    originalPrice: number | null;
    isOnSale: boolean;
    image: string | null;
    category: string;
    inventory: number;
    ratingAvg: number;
    ratingCount: number;
    soldCount: number;
}

export function recToCard(p: RecProduct): RecCardProduct {
    const discounted = p.effectivePrice < p.price;
    return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        nameEn: p.nameEn,
        price: p.price,
        salePrice: discounted ? p.effectivePrice : null,
        originalPrice: p.originalPrice,
        isOnSale: discounted,
        image: p.image,
        category: p.category,
        inventory: p.inventory,
        ratingAvg: p.ratingAvg,
        ratingCount: p.ratingCount,
        soldCount: p.soldCount,
    };
}
