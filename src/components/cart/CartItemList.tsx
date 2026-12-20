"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { Trash2, CheckSquare, Square } from "lucide-react";
import Link from "next/link";
import ImageWithFallback from "@/components/shared/ImageWithFallback";
import { useSession } from "next-auth/react";
import { useLanguage } from "@/lib/i18n/context";
import QuantitySelector from "@/components/ui/quantity-selector";
import PriceDisplay from "@/components/ui/price-display";

export interface CartItem {
    id: string | number;
    name: string;
    nameEn?: string | null;
    slug?: string;
    price: number;
    originalPrice?: number;
    salePrice?: number;
    isOnSale?: boolean;
    quantity: number;
    image?: string;
    inventory?: number;
    productId: number;
}

interface CartItemListProps {
    items: CartItem[];
    selectedIds: Set<string>;
    onToggleSelect: (id: string) => void;
    onToggleAll: () => void;
    allSelected: boolean;
    someSelected: boolean;
    onRemoveItem: (id: string) => void;
    onUpdateQuantity: (id: string, quantity: number) => void;
    onRemoveSelected: (ids: Set<string>) => void;
    onSaveForLater: (item: CartItem) => void;
}

export function CartItemList({
    items,
    selectedIds,
    onToggleSelect,
    onToggleAll,
    allSelected,
    someSelected,
    onRemoveItem,
    onUpdateQuantity,
    onRemoveSelected,
    onSaveForLater,
}: CartItemListProps) {
  const { t } = useLanguage();
    const { language } = useLanguage();
    const session = useSession();

    return (
        <div className="space-y-3">
            {/* Select All Bar */}
            <div className="flex items-center justify-between bg-white rounded-2xl px-4 py-3 border border-slate-100 shadow-sm">
                <button
                    onClick={onToggleAll}
                    className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 hover:text-emerald-700 transition-colors"
                >
                    {allSelected ? (
                        <CheckSquare className="w-5 h-5 text-primary" />
                    ) : someSelected ? (
                        <div className="relative">
                            <Square className="w-5 h-5 text-primary" />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-2.5 h-0.5 bg-primary rounded" />
                            </div>
                        </div>
                    ) : (
                        <Square className="w-5 h-5 text-slate-300" />
                    )}
                    {t('cart.selectAll')} ({items.length} {t('cart.items')})
                </button>
                {selectedIds.size > 0 && (
                    <button
                        onClick={() => onRemoveSelected(selectedIds)}
                        className="flex items-center gap-1.5 text-sm font-semibold text-rose-600 hover:text-rose-700 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                        {t('cart.removeItem')} ({selectedIds.size})
                    </button>
                )}
            </div>

            {/* Cart Items */}
            {items.map((item) => (
                <div
                    key={item.id}
                    className={`flex gap-3 md:gap-4 p-3 md:p-4 bg-white rounded-2xl border transition-all ${selectedIds.has(String(item.id)) ? 'border-emerald-200 shadow-sm' : 'border-slate-100 shadow-sm'
                        }`}
                >
                    {/* Checkbox */}
                    <button
                        onClick={() => onToggleSelect(String(item.id))}
                        className="flex-shrink-0 self-center p-1.5 -ml-1"
                    >
                        {selectedIds.has(String(item.id)) ? (
                            <CheckSquare className="w-5 h-5 text-primary" />
                        ) : (
                            <Square className="w-5 h-5 text-slate-300 hover:text-slate-400 transition-colors" />
                        )}
                    </button>

                    {/* Image */}
                    <Link
                        href={`/products/${item.slug || item.id}`}
                        className="w-20 h-20 md:w-24 md:h-24 bg-white rounded-xl overflow-hidden flex-shrink-0 border border-slate-100 flex items-center justify-center group/img relative"
                    >
                        <ImageWithFallback
                            src={item.image}
                            alt={(language === "en" && item.nameEn) || item.name}
                            fill
                            className="object-cover transition-transform duration-500 group-hover/img:scale-[1.03]"
                            sizes="128px"
                        />
                    </Link>

                    {/* Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start">
                                <Link href={`/products/${item.slug || item.id}`}>
                                    <h3 className="font-semibold text-sm md:text-base text-slate-800 hover:text-emerald-700 transition-colors line-clamp-2">{(language === "en" && item.nameEn) || item.name}</h3>
                                </Link>
                                <button
                                    onClick={() => onRemoveItem(String(item.id))}
                                    className="w-9 h-9 flex-shrink-0 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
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
                        <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center gap-2">
                                <QuantitySelector
                                    value={item.quantity}
                                    min={1}
                                    max={item.inventory || 99}
                                    onChange={(newQty) => onUpdateQuantity(String(item.id), newQty)}
                                    size="sm"
                                />
                                {session.data?.user ? (
                                    <button
                                        onClick={() => onSaveForLater(item)}
                                        className="px-3 py-1.5 text-sm font-semibold text-slate-500 hover:text-emerald-700 transition-colors"
                                    >
                                        {t('cart.saveForLater')}
                                    </button>
                                ) : null}
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
