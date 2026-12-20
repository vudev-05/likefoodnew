"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import Link from "next/link";
import ImageWithFallback from "@/components/shared/ImageWithFallback";
import { Button } from "@/components/ui/button";
import { ShoppingBag, X } from "lucide-react";
import PriceDisplay from "@/components/ui/price-display";
import { useLanguage } from "@/lib/i18n/context";

export interface SavedItem {
    id: string | number;
    name: string;
    nameEn?: string | null;
    slug?: string;
    price: number;
    originalPrice?: number;
    salePrice?: number;
    isOnSale?: boolean;
    quantity?: number;
    image?: string;
    inventory?: number;
    productId: number;
}

interface SavedItemsListProps {
    items: SavedItem[];
    onMoveToCart: (item: SavedItem) => void;
    onRemove: (id: string) => void;
}

export function SavedItemsList({ items, onMoveToCart, onRemove }: SavedItemsListProps) {
    const { t, language } = useLanguage();

    if (items.length === 0) {
        return (
            <div className="text-center py-10 bg-white rounded-2xl border border-slate-100 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3"><ShoppingBag className="w-6 h-6 text-slate-400" /></div>
                <p className="text-sm text-slate-500">{t('cart.savedItemsEmpty')}</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {items.map((item) => (
                <div
                    key={item.id}
                    className="flex gap-3 md:gap-4 p-3 md:p-4 bg-white rounded-2xl border border-slate-100 shadow-sm"
                >
                    <Link
                        href={`/products/${item.slug || item.id}`}
                        className="w-20 h-20 md:w-24 md:h-24 bg-white rounded-xl overflow-hidden flex-shrink-0 border border-slate-100 relative"
                    >
                        <ImageWithFallback src={item.image} alt={(language === "en" && item.nameEn) || item.name} fill className="object-cover" sizes="96px" />
                    </Link>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                            <Link href={`/products/${item.slug || item.id}`} prefetch={true}>
                                <h3 className="font-semibold text-sm md:text-base text-slate-800 hover:text-emerald-700 transition-colors line-clamp-2">{(language === "en" && item.nameEn) || item.name}</h3>
                            </Link>
                            <PriceDisplay
                                currentPrice={item.price}
                                originalPrice={item.originalPrice}
                                salePrice={item.salePrice}
                                isOnSale={item.isOnSale || (item.originalPrice != null && item.originalPrice > item.price)}
                                size="sm"
                                className="mt-1"
                                showDiscountBadge={false}
                            />
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                            <Button
                                onClick={() => onMoveToCart({ ...item, productId: Number(item.productId || item.id) })}
                                className="flex-1 h-9 rounded-xl bg-primary hover:bg-primary/90 text-white text-sm font-semibold"
                            >
                                {t("shop.addToCart")}
                            </Button>
                            <button
                                onClick={() => onRemove(String(item.id))}
                                className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
