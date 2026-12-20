"use client";

/**
 * LIKEFOOD - keep cart/checkout prices in step with the server.
 *
 * The cart is stored in localStorage with the price from the moment an item was added, so a
 * sale ending (or a flash sale starting) makes the summary disagree with what checkout charges.
 * This hook asks /api/cart/reprice for the current unit price and availability of every line
 * on load and whenever the set of lines changes, hands the corrections to `apply`, and reports
 * which lines changed price or became unavailable so the page can show a notice.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CartItemPriceUpdate } from "@/contexts/CartContext";

export interface RepriceableItem {
    id: string | number;
    productId: number;
    variantId?: number | null;
    name: string;
    nameEn?: string | null;
    price: number;
}

interface RepriceRow {
    productId: number;
    variantId: number | null;
    available: boolean;
    price: number | null;
    originalPrice: number | null;
    isOnSale: boolean;
    inventory: number;
}

export interface RepriceNotice {
    /** Display names of lines whose unit price changed. */
    priceChanged: string[];
    /** Display names of lines that can no longer be bought. */
    unavailable: string[];
}

const lineKey = (productId: number | string, variantId?: number | string | null) =>
    `${Number(productId)}_${variantId ? Number(variantId) : ""}`;

export function useCartReprice<T extends RepriceableItem>(
    items: T[],
    apply: (updates: Record<string, CartItemPriceUpdate>) => void,
    language: string,
) {
    const [notice, setNotice] = useState<RepriceNotice | null>(null);
    const [isRepricing, setIsRepricing] = useState(false);
    const itemsRef = useRef(items);
    const applyRef = useRef(apply);
    const languageRef = useRef(language);
    useEffect(() => {
        itemsRef.current = items;
        applyRef.current = apply;
        languageRef.current = language;
    });

    // Refetch only when the set of lines changes (not on quantity or price edits).
    const linesKey = useMemo(
        () => [...new Set(items.map((i) => lineKey(i.productId || i.id, i.variantId)))].sort().join(","),
        [items],
    );

    useEffect(() => {
        if (!linesKey) return;
        const controller = new AbortController();
        const lines = linesKey.split(",").map((k) => {
            const [productId, variantId] = k.split("_");
            return { productId: Number(productId), variantId: variantId ? Number(variantId) : null };
        });
        setIsRepricing(true);
        fetch("/api/cart/reprice", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: lines }),
            cache: "no-store",
            signal: controller.signal,
        })
            .then((res) => (res.ok ? res.json() : null))
            .then((data: { items?: RepriceRow[] } | null) => {
                if (!data?.items || controller.signal.aborted) return;
                const rows = new Map(data.items.map((r) => [lineKey(r.productId, r.variantId), r]));
                const updates: Record<string, CartItemPriceUpdate> = {};
                const priceChanged: string[] = [];
                const unavailable: string[] = [];
                const displayName = (i: T) => (languageRef.current === "en" && i.nameEn) || i.name;
                for (const item of itemsRef.current) {
                    const row = rows.get(lineKey(item.productId || item.id, item.variantId));
                    if (!row) continue;
                    if (!row.available) {
                        unavailable.push(displayName(item));
                        updates[String(item.id)] = { inventory: 0 };
                        continue;
                    }
                    const patch: CartItemPriceUpdate = { inventory: row.inventory };
                    if (row.price != null) {
                        if (Math.abs(row.price - item.price) >= 0.005) priceChanged.push(displayName(item));
                        patch.price = row.price;
                        patch.isOnSale = row.isOnSale;
                        if (row.originalPrice != null) patch.originalPrice = row.originalPrice;
                        patch.salePrice = row.isOnSale ? row.price : undefined;
                    }
                    updates[String(item.id)] = patch;
                }
                applyRef.current(updates);
                setNotice(priceChanged.length || unavailable.length ? { priceChanged, unavailable } : null);
            })
            .catch(() => { /* network error: keep stored prices, server re-prices at checkout anyway */ })
            .finally(() => {
                if (!controller.signal.aborted) setIsRepricing(false);
            });
        return () => controller.abort();
    }, [linesKey]);

    const dismissNotice = useCallback(() => setNotice(null), []);

    return { notice, isRepricing, dismissNotice };
}
