"use client";

/**
 * ProductGrid — Grid/List product rendering with loading, error, empty states
 * Sub-component of Products listing page
 */

import { memo } from "react";
import ProductCard from "@/components/product/ProductCard";
import { ProductGridSkeleton } from "@/components/ui/product-skeleton";
import { useLanguage } from "@/lib/i18n/context";
import type { Product } from "@/types/product";

interface ProductGridProps {
    products: Product[];
    isLoading: boolean;
    error: string | null;
    viewMode: "grid" | "list";
    debouncedSearch: string;
    hasActiveFilters: boolean;
    voucherFlags: { hasVoucher: boolean; hasFreeship: boolean };
    // Pagination
    page: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    // Actions
    onRetry: () => void;
    onClearFilters: () => void;
    onSearchChange: (q: string) => void;
    onCategoryReset: () => void;
    onPageReset: () => void;
}

function ProductGridInner({
    products,
    isLoading,
    error,
    viewMode,
    debouncedSearch,
    hasActiveFilters,
    voucherFlags,
    page,
    totalPages,
    onPageChange,
    onRetry,
    onClearFilters,
    onSearchChange,
    onCategoryReset,
    onPageReset,
}: ProductGridProps) {
    const { t, language } = useLanguage();

    // Loading State
    if (isLoading) {
        return <ProductGridSkeleton count={12} />;
    }

    // Error State
    if (error) {
        return (
            <div className="bg-white border border-rose-100 rounded-2xl shadow-sm py-10 px-6 text-center">
                <p className="text-sm text-rose-600 font-semibold">{error}</p>
                <button
                    onClick={onRetry}
                    className="mt-4 h-10 px-4 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors"
                >
                    {t("shopPage.tryAgain")}
                </button>
            </div>
        );
    }

    // Empty State
    if (products.length === 0) {
        return (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm py-10 px-6 text-center">
                <p className="text-base font-bold text-slate-800 mb-1">
                    {t("shopPage.noProductsFound")}
                </p>
                <p className="text-sm text-slate-500 mb-5">
                    {t("shopPage.noResultsFor")}&nbsp;
                    {debouncedSearch ? (
                        <span className="font-semibold text-slate-900">
                            &ldquo;{debouncedSearch}&rdquo;
                        </span>
                    ) : (
                        t("shopPage.currentFilters")
                    )}
                    .
                </p>

                {/* Quick suggestions */}
                <div className="mb-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                        {t("shopPage.quickSuggestions")}
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                        {(language === "vi"
                            ? ["cá khô", "mực", "tôm khô", "trái cây sấy"]
                            : ["dried fish", "squid", "dried shrimp", "dried fruits"]
                        ).map((suggest) => (
                            <button
                                key={suggest}
                                onClick={() => {
                                    onSearchChange(suggest);
                                    onCategoryReset();
                                    onPageReset();
                                }}
                                className="px-3 py-1.5 rounded-full bg-slate-50 border border-slate-100 text-sm font-medium text-slate-600 hover:border-emerald-200 hover:text-emerald-700"
                            >
                                {suggest}
                            </button>
                        ))}
                    </div>
                </div>

                {hasActiveFilters && (
                    <button
                        onClick={onClearFilters}
                        className="h-10 px-4 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-all"
                    >
                        {t("shopPage.clearFilters")}
                    </button>
                )}
            </div>
        );
    }

    // Product grid + pagination
    return (
        <>
            <div className={`transition-all duration-300 ${viewMode === "grid"
                ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3"
                : "flex flex-col gap-3"
                }`}>
                {products.map((product, index) => (
                    <div
                        key={product.id}
                        className="w-full animate-in fade-in slide-in-from-bottom-2"
                        style={{ animationDelay: `${Math.min(index * 15, 200)}ms`, animationFillMode: "both", animationDuration: "200ms" }}
                    >
                        <ProductCard
                            product={{
                                ...product,
                                onSale: product.isOnSale,
                                hasVoucher: voucherFlags.hasVoucher,
                                hasFreeship: voucherFlags.hasFreeship,
                            }}
                            viewMode={viewMode}
                        />
                    </div>
                ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="mt-6 md:mt-8 flex flex-col sm:flex-row items-center justify-center gap-2">
                    <button
                        onClick={() => onPageChange(Math.max(1, page - 1))}
                        disabled={page === 1}
                        className="h-10 px-4 bg-white border border-slate-200 text-slate-700 text-sm font-semibold rounded-xl hover:bg-slate-50 hover:border-emerald-200 hover:text-emerald-700 transition-all disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-slate-700 disabled:hover:border-slate-200 disabled:cursor-not-allowed"
                    >
                        {t("shopPage.prevPage")}
                    </button>

                    <div className="flex items-center gap-1.5">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                            let pageNum;
                            if (totalPages <= 5) {
                                pageNum = i + 1;
                            } else if (page <= 3) {
                                pageNum = i + 1;
                            } else if (page >= totalPages - 2) {
                                pageNum = totalPages - 4 + i;
                            } else {
                                pageNum = page - 2 + i;
                            }

                            return (
                                <button
                                    key={pageNum}
                                    onClick={() => onPageChange(pageNum)}
                                    className={`w-10 h-10 rounded-xl font-semibold transition-all text-sm ${page === pageNum
                                        ? "bg-primary text-white shadow-sm"
                                        : "bg-white border border-slate-200 text-slate-600 hover:border-emerald-200 hover:text-emerald-700"
                                        }`}
                                >
                                    {pageNum}
                                </button>
                            );
                        })}
                    </div>

                    <button
                        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                        disabled={page === totalPages}
                        className="h-10 px-4 bg-white border border-slate-200 text-slate-700 text-sm font-semibold rounded-xl hover:bg-slate-50 hover:border-emerald-200 hover:text-emerald-700 transition-all disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-slate-700 disabled:hover:border-slate-200 disabled:cursor-not-allowed"
                    >
                        {t("shopPage.nextPage")}
                    </button>
                </div>
            )}
        </>
    );
}

const ProductGrid = memo(ProductGridInner);
export default ProductGrid;
