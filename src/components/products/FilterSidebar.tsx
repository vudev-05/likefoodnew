"use client";

import { memo } from "react";

/**
 * FilterSidebar — Category, price range, tags, rating, stock/freeship filters
 * Sub-component of Products listing page
 */

import { SlidersHorizontal } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

interface FilterSidebarProps {
    /** value = category slug ("" = all categories), label = localized name */
    categories: { value: string; label: string }[];
    // State values
    selectedCategory: string;
    minPrice: string;
    maxPrice: string;
    minRating: number;
    inStockOnly: boolean;
    freeShippingOnly: boolean;
    hasActiveFilters: boolean;
    // Setters
    onCategoryChange: (cat: string) => void;
    onMinPriceChange: (val: string) => void;
    onMaxPriceChange: (val: string) => void;
    onRatingChange: (rating: number) => void;
    onInStockChange: (val: boolean) => void;
    onFreeShippingChange: (val: boolean) => void;
    onClearFilters: () => void;
    onPageReset: () => void;
}

function FilterSidebarInner({
    categories,
    selectedCategory,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
    freeShippingOnly,
    hasActiveFilters,
    onCategoryChange,
    onMinPriceChange,
    onMaxPriceChange,
    onRatingChange,
    onInStockChange,
    onFreeShippingChange,
    onClearFilters,
    onPageReset,
}: FilterSidebarProps) {
    const { t } = useLanguage();

    return (
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm lg:sticky lg:top-24">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-emerald-50 flex items-center justify-center">
                        <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    {t("shopPage.filters")}
                </h3>
                {hasActiveFilters && (
                    <button
                        onClick={onClearFilters}
                        className="text-xs font-semibold text-rose-600 hover:bg-rose-50 px-2.5 py-1.5 rounded-xl transition-all"
                    >
                        {t("shopPage.clearFilters")}
                    </button>
                )}
            </div>

            <div className="space-y-4">
                {/* Categories */}
                <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 px-1">
                        {t("shopPage.productCategories")}
                    </h4>
                    <div className="flex flex-col gap-0.5">
                        {categories.map((cat) => {
                            const isActive = selectedCategory === cat.value;
                            return (
                                <button
                                    key={cat.value || "all"}
                                    onClick={() => onCategoryChange(cat.value)}
                                    aria-pressed={isActive}
                                    className={`text-left px-3 py-2 rounded-xl text-sm transition-all duration-200 border ${isActive
                                        ? "bg-emerald-50 border-emerald-200 text-emerald-700 font-semibold"
                                        : "bg-white border-transparent text-slate-600 hover:bg-slate-50 hover:text-emerald-700 font-medium"
                                        }`}
                                >
                                    {cat.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Price Range */}
                <div className="pt-3 border-t border-slate-100">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 px-1">
                        {t("shopPage.priceRange")}
                    </h4>
                    <div className="grid grid-cols-2 gap-1.5">
                        <input
                            type="number"
                            placeholder={t("shopPage.priceFrom")}
                            value={minPrice}
                            onChange={(e) => onMinPriceChange(e.target.value)}
                            className="w-full h-9 bg-white px-3 rounded-xl text-sm border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                        />
                        <input
                            type="number"
                            placeholder={t("shopPage.priceTo")}
                            value={maxPrice}
                            onChange={(e) => onMaxPriceChange(e.target.value)}
                            className="w-full h-9 bg-white px-3 rounded-xl text-sm border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                        />
                    </div>
                </div>



                {/* Rating */}
                <div className="pt-3 border-t border-slate-100">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 px-1">
                        {t("shopPage.rating")}
                    </h4>
                    <button
                        onClick={() => onRatingChange(minRating === 4 ? 0 : 4)}
                        className={`flex items-center gap-1.5 h-9 px-3 rounded-xl font-semibold text-sm transition-all duration-200 ${minRating === 4
                            ? "bg-amber-50 text-amber-700 border border-amber-200 shadow-sm"
                            : "text-slate-600 hover:bg-slate-50 bg-white border border-slate-100"
                            }`}
                    >
                        <span className="text-amber-400">⭐</span> {t("shopPage.ratingAbove4")}
                    </button>
                </div>

                {/* Stock & Free Shipping */}
                <div className="pt-3 border-t border-slate-100 space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer group">
                        <input
                            type="checkbox"
                            checked={inStockOnly}
                            onChange={(e) => { onInStockChange(e.target.checked); onPageReset(); }}
                            className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500/30 transition-all"
                        />
                        <span className="text-xs font-semibold text-slate-600 group-hover:text-slate-900 transition-colors">
                            {t("shopPage.inStockOnly")}
                        </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                        <input
                            type="checkbox"
                            checked={freeShippingOnly}
                            onChange={(e) => { onFreeShippingChange(e.target.checked); onPageReset(); }}
                            className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500/30 transition-all"
                        />
                        <span className="text-xs font-semibold text-slate-600 group-hover:text-slate-900 transition-colors">
                            {t("shopPage.freeShippingOnly")}
                        </span>
                    </label>
                </div>
            </div>
        </div>
    );
}

const FilterSidebar = memo(FilterSidebarInner);
export default FilterSidebar;
