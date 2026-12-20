"use client";

/**
 * ActiveFiltersBar — Displays active filter chips with individual clear buttons
 * Sub-component of Products listing page
 */

import { Search, X, Star, Package, Truck } from "lucide-react";
import { formatPrice } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";

interface ActiveFiltersBarProps {
    searchQuery: string;
    selectedCategory: string;
    minPrice: string;
    maxPrice: string;
    minRating: number;
    inStockOnly: boolean;
    freeShippingOnly: boolean;
    sort: string;
    sortOptions: { value: string; label: string }[];
    /** Additional URL-driven filters (featured, tags) shown as removable chips */
    extraFilters?: { key: string; label: string; onClear: () => void }[];
    // Callbacks
    onSearchClear: () => void;
    onCategoryClear: () => void;
    onPriceClear: () => void;
    onRatingClear: () => void;
    onInStockClear: () => void;
    onFreeShippingClear: () => void;
    onSortClear: () => void;
    onClearAll: () => void;
}

export default function ActiveFiltersBar({
    searchQuery,
    selectedCategory,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
    freeShippingOnly,
    sort,
    sortOptions,
    extraFilters = [],
    onSearchClear,
    onCategoryClear,
    onPriceClear,
    onRatingClear,
    onInStockClear,
    onFreeShippingClear,
    onSortClear,
    onClearAll,
}: ActiveFiltersBarProps) {
    const { t, language } = useLanguage();

    return (
        <div className="flex flex-wrap items-center gap-2 mb-4 p-3 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider shrink-0">{t("shopPage.filtering")}</span>

            {searchQuery && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 text-slate-700 rounded-full border border-slate-200">
                    <Search className="w-3 h-3 text-slate-400" />
                    <span className="text-xs font-semibold">&quot;{searchQuery}&quot;</span>
                    <button onClick={onSearchClear} className="hover:bg-slate-200 rounded-full p-0.5 transition-colors text-slate-400 hover:text-slate-900"><X className="w-3 h-3" /></button>
                </div>
            )}

            {selectedCategory !== t("shopPage.allCategories") && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-primary/10 text-primary rounded-full border border-primary/20">
                    <Package className="w-3 h-3" />
                    <span className="text-xs font-semibold">{selectedCategory}</span>
                    <button onClick={onCategoryClear} className="hover:bg-primary/20 rounded-full p-0.5 transition-colors"><X className="w-3 h-3" /></button>
                </div>
            )}

            {extraFilters.map((f) => (
                <div key={f.key} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
                    <span className="text-xs font-semibold">{f.label}</span>
                    <button onClick={f.onClear} aria-label={language === "vi" ? "Bỏ lọc" : "Remove filter"} className="hover:bg-emerald-200 rounded-full p-0.5 transition-colors"><X className="w-3 h-3" /></button>
                </div>
            ))}

            {(minPrice || maxPrice) && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 text-slate-700 rounded-full border border-slate-200">
                    <span className="text-xs font-semibold">
                        {t("shopPage.priceLabel")} {minPrice ? formatPrice(Number(minPrice)) : "0"} – {maxPrice ? formatPrice(Number(maxPrice)) : "∞"}
                    </span>
                    <button onClick={onPriceClear} className="hover:bg-slate-200 rounded-full p-0.5 transition-colors text-slate-400 hover:text-slate-900"><X className="w-3 h-3" /></button>
                </div>
            )}



            {minRating > 0 && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-700 rounded-full border border-amber-200">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span className="text-xs font-semibold">{minRating}+</span>
                    <button onClick={onRatingClear} className="hover:bg-amber-200 rounded-full p-0.5 transition-colors"><X className="w-3 h-3" /></button>
                </div>
            )}

            {inStockOnly && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
                    <span className="text-xs font-semibold">{language === "vi" ? "Còn hàng" : "In stock"}</span>
                    <button onClick={onInStockClear} className="hover:bg-emerald-200 rounded-full p-0.5 transition-colors"><X className="w-3 h-3" /></button>
                </div>
            )}

            {freeShippingOnly && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-sky-50 text-sky-700 rounded-full border border-sky-200">
                    <Truck className="w-3 h-3" />
                    <span className="text-xs font-semibold">{language === "vi" ? "Miễn ship" : "Free ship"}</span>
                    <button onClick={onFreeShippingClear} className="hover:bg-sky-200 rounded-full p-0.5 transition-colors"><X className="w-3 h-3" /></button>
                </div>
            )}

            {sort !== "newest" && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-violet-50 text-violet-700 rounded-full border border-violet-200">
                    <span className="text-xs font-semibold">{sortOptions.find(o => o.value === sort)?.label}</span>
                    <button onClick={onSortClear} className="hover:bg-violet-200 rounded-full p-0.5 transition-colors"><X className="w-3 h-3" /></button>
                </div>
            )}

            <button
                onClick={onClearAll}
                className="ml-auto h-8 px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl border border-rose-100 hover:border-rose-200 transition-colors"
            >
                {t("shopPage.clearAll")}
            </button>
        </div>
    );
}
