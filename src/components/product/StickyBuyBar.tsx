"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 *
 * Mobile/tablet buy bar. Appears once the main purchase buttons scroll out of view
 * and sits above the mobile bottom navigation while visible.
 */

import { useState, useEffect } from "react";
import { ShoppingCart, Zap } from "lucide-react";

import { formatPrice } from "@/lib/currency";

interface StickyBuyBarProps {
    productName: string;
    price: number;
    originalPrice?: number;
    inStock: boolean;
    isAddingToCart: boolean;
    onAddToCart: () => void;
    onBuyNow: () => void;
    t: (key: string) => string;
    /** id of the element whose visibility hides the bar (the main CTA row). */
    watchElementId?: string;
}

export default function StickyBuyBar({
    productName,
    price,
    originalPrice,
    inStock,
    isAddingToCart,
    onAddToCart,
    onBuyNow,
    t,
    watchElementId,
}: StickyBuyBarProps) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const update = () => {
            const target = watchElementId ? document.getElementById(watchElementId) : null;
            // Show once the main CTA has scrolled above the viewport (fallback: after 500px).
            setIsVisible(target ? target.getBoundingClientRect().bottom < 0 : window.scrollY > 500);
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, [watchElementId]);

    const showCompare = originalPrice != null && originalPrice > price;

    return (
        <div
            aria-hidden={!isVisible}
            className={`fixed inset-x-0 bottom-0 z-[60] lg:hidden transition-transform duration-300 ease-out motion-reduce:transition-none ${
                isVisible ? "translate-y-0" : "pointer-events-none translate-y-full"
            }`}
        >
            <div className="border-t border-slate-200 bg-white/95 px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_-12px_rgba(15,23,42,0.25)] backdrop-blur-sm">
                <div className="mx-auto flex max-w-3xl items-center gap-3">
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-xs text-slate-500">{productName}</p>
                        <p className="flex items-baseline gap-2">
                            <span className="text-lg font-extrabold text-rose-600">{formatPrice(price)}</span>
                            {showCompare && (
                                <span className="text-xs text-slate-400 line-through">{formatPrice(originalPrice!)}</span>
                            )}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onAddToCart}
                        disabled={!inStock || isAddingToCart}
                        tabIndex={isVisible ? 0 : -1}
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-40"
                        aria-label={t("shop.addToCart")}
                    >
                        {isAddingToCart ? (
                            <span className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
                        ) : (
                            <ShoppingCart className="h-5 w-5" />
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={onBuyNow}
                        disabled={!inStock}
                        tabIndex={isVisible ? 0 : -1}
                        className="flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white shadow-sm transition active:scale-[0.98] hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:opacity-40"
                    >
                        <Zap className="h-4 w-4 fill-amber-300 text-amber-300" aria-hidden />
                        {t("shop.buyNow")}
                    </button>
                </div>
            </div>
        </div>
    );
}
