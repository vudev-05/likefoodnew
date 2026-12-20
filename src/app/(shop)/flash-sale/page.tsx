"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useState, useEffect, useCallback } from "react";
import { useCountdownTo } from "@/hooks/useCountdownTo";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Clock, Grid2X2, List, ChevronDown, Flame, ShoppingCart, Heart, AlertTriangle, Sparkles, Gift, Star, ArrowRight, Package } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { logger } from "@/lib/logger";
import { useLanguage } from "@/lib/i18n/context";
import PriceDisplay from "@/components/ui/price-display";
import { pickLang } from "@/lib/i18n/localized";

interface FlashProduct {
    id: number;
    slug: string;
    name: string;
    nameEn?: string | null;
    originalPrice: number;
    salePrice: number;
    discount: number;
    image: string | null;
    category: string;
    categoryEn?: string | null;
    inventory: number;
    soldCount: number;
    badgeText: string | null;
    badgeTextEn?: string | null;
    saleEndAt: string | null;
    isHot: boolean;
}

export default function FlashSalePage() {
    const { t, language, isVietnamese } = useLanguage();
    const { addItem } = useCart();

    const flashT = (key: string, viText: string, enText: string) => {
        const value = t(`flashSale.${key}`);
        return value === `flashSale.${key}` || value.includes(".") ? (isVietnamese ? viText : enText) : value;
    };

    const shopT = (key: string, viText: string, enText: string) => {
        const value = t(`shop.${key}`);
        return value === `shop.${key}` || value.includes(".") ? (isVietnamese ? viText : enText) : value;
    };

    const sortOptions = [
        { value: "popular", label: shopT("sortPopular", "Phổ biến nhất", "Most popular") },
        { value: "discount", label: shopT("sortDiscount", "Giảm giá mạnh", "Biggest discount") },
        { value: "price-asc", label: shopT("sortPriceAscShort", "Giá tăng dần", "Price low to high") },
        { value: "price-desc", label: shopT("sortPriceDescShort", "Giá giảm dần", "Price high to low") },
    ];
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [sortBy, setSortBy] = useState("popular");
    const [products, setProducts] = useState<FlashProduct[]>([]);
    const [loading, setLoading] = useState(true);
    // Real end time of the soonest-ending flash sale / sale window (null = no countdown)
    const [countdown, setCountdown] = useState<string | null>(null);

    // Fetch flash sale products from API
    const fetchFlashProducts = useCallback(async () => {
        try {
            const res = await fetch('/api/products/flash-sale', { cache: 'no-store' });
            if (!res.ok) throw new Error('Failed to fetch flash sale products');
            const data = await res.json();

            setProducts(Array.isArray(data.products) ? data.products : []);
            setCountdown(data.countdown || null);
        } catch (error) {
            logger.error('Failed to fetch flash sale products', error as Error, { context: 'flash-sale-page' });
            toast.error(language === "vi" ? 'Không thể tải sản phẩm Flash Sale' : 'Failed to load Flash Sale products');
        } finally {
            setLoading(false);
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        fetchFlashProducts();
    }, [fetchFlashProducts]);

    // Count down to the campaign end; when it is reached, reload (prices/products change)
    const timeLeft = useCountdownTo(countdown, fetchFlashProducts);

    const handleAddToCart = (product: FlashProduct) => {
        if (product.inventory <= 0) {
            toast.error(flashT("productOutOfStock", "Sản phẩm đã hết hàng", "Product is out of stock"));
            return;
        }
        const hasDiscount = product.originalPrice > product.salePrice;
        addItem({
            productId: product.id,
            slug: product.slug || undefined,
            name: product.name,
            nameEn: product.nameEn || null,
            price: product.salePrice,
            originalPrice: hasDiscount ? product.originalPrice : undefined,
            salePrice: hasDiscount ? product.salePrice : undefined,
            isOnSale: hasDiscount,
            image: product.image || undefined,
            inventory: product.inventory,
            category: pickLang(product.category, product.categoryEn, language) || undefined,
        });
    };

    const sortedProducts = [...products].sort((a, b) => {
        switch (sortBy) {
            case "discount": return b.discount - a.discount;
            case "price-asc": return a.salePrice - b.salePrice;
            case "price-desc": return b.salePrice - a.salePrice;
            default: return b.soldCount - a.soldCount;
        }
    });

    return (
        <div className="min-h-screen bg-slate-50 pb-12">
            <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6">
                {/* Breadcrumb */}
                <nav className="text-xs text-slate-500 mb-3" aria-label="Breadcrumb">
                    <Link href="/" className="hover:text-emerald-700 transition-colors">
                        {isVietnamese ? "Trang chủ" : "Home"}
                    </Link>
                    <span className="mx-1.5">/</span>
                    <span className="text-slate-700 font-medium">Flash Sale</span>
                </nav>

                {/* Page header + countdown */}
                <motion.section
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 md:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                >
                    <div className="min-w-0">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 text-rose-600 rounded-full text-xs font-semibold uppercase tracking-wider mb-2">
                            <Zap className="w-3.5 h-3.5" />
                            {flashT("exclusiveMemberOffers", "Ưu đãi độc quyền", "Exclusive offers")}
                        </span>
                        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
                            Flash <span className="text-rose-600">Sale</span>
                        </h1>
                        <p className="text-sm md:text-base text-slate-500 mt-1">
                            {shopT("flashSaleSubtitle", "Ưu đãi chớp nhoáng, số lượng có hạn!", "Flash deals, limited quantity!")}
                        </p>
                    </div>

                    {/* Countdown (only when there is a real end time) */}
                    {timeLeft && (
                    <div className="flex items-center gap-3 rounded-xl bg-rose-50 border border-rose-100 px-4 py-3 self-start md:self-auto">
                        <div className="flex items-center gap-1.5 text-rose-600">
                            <Clock className="w-4 h-4" />
                            <span className="text-xs font-semibold uppercase tracking-wider">
                                {flashT("endsIn", "Kết thúc sau", "Ends in")}
                            </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            {[
                                { value: timeLeft.hours, label: flashT("hrs", "Giờ", "Hrs") },
                                { value: timeLeft.minutes, label: flashT("min", "Phút", "Min") },
                                { value: timeLeft.seconds, label: flashT("sec", "Giây", "Sec") },
                            ].map((unit, i) => (
                                <div key={i} className="flex items-center gap-1.5">
                                    <div className="flex flex-col items-center">
                                        <div className="w-11 h-11 bg-white rounded-xl flex items-center justify-center border border-rose-100 shadow-sm">
                                            <AnimatePresence mode="popLayout">
                                                <motion.span
                                                    key={unit.value}
                                                    initial={{ y: -6, opacity: 0 }}
                                                    animate={{ y: 0, opacity: 1 }}
                                                    exit={{ y: 6, opacity: 0 }}
                                                    transition={{ duration: 0.2 }}
                                                    className="text-lg font-extrabold text-slate-800 tabular-nums"
                                                >
                                                    {String(unit.value).padStart(2, "0")}
                                                </motion.span>
                                            </AnimatePresence>
                                        </div>
                                        <span className="text-[10px] font-semibold text-rose-500 uppercase tracking-wider mt-1">{unit.label}</span>
                                    </div>
                                    {i < 2 && <span className="text-rose-300 font-bold -mt-4">:</span>}
                                </div>
                            ))}
                        </div>
                    </div>
                    )}
                </motion.section>

                {/* Feature badges */}
                <section className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                    {[
                        { icon: Zap, text: isVietnamese ? "Giảm đến 50%" : "Up to 50% off", bg: "bg-rose-50", iconColor: "text-rose-600" },
                        { icon: Package, text: isVietnamese ? "Freeship từ $500" : "Free ship $500+", bg: "bg-emerald-50", iconColor: "text-emerald-600" },
                        { icon: Gift, text: isVietnamese ? "Quà tặng kèm" : "Free gifts", bg: "bg-amber-50", iconColor: "text-amber-600" },
                        { icon: Star, text: isVietnamese ? "Hàng chính hãng" : "100% authentic", bg: "bg-sky-50", iconColor: "text-sky-600" },
                    ].map((badge, i) => (
                        <div
                            key={i}
                            className="flex items-center gap-3 px-4 py-3 bg-white rounded-2xl border border-slate-100 shadow-sm"
                        >
                            <div className={`w-9 h-9 rounded-xl ${badge.bg} flex items-center justify-center flex-shrink-0`}>
                                <badge.icon className={`w-4 h-4 ${badge.iconColor}`} />
                            </div>
                            <span className="text-sm font-semibold text-slate-700">{badge.text}</span>
                        </div>
                    ))}
                </section>
            </div>

            {/* ═══════════════════════════════════════════════════════
                PRODUCTS SECTION
            ═══════════════════════════════════════════════════════ */}
            <section className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 mt-6 md:mt-8">
                {/* Toolbar */}
                <div className="flex items-center justify-between gap-3 mb-4 bg-white rounded-2xl p-3 border border-slate-100 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-rose-50 flex items-center justify-center">
                            <Flame className="w-4 h-4 text-rose-600" />
                        </div>
                        <div className="text-sm">
                            <span className="font-bold text-slate-800">
                                {products.length} {shopT("productsCount", "sản phẩm", "products")}
                            </span>
                            <span className="text-rose-600 font-medium ml-1">
                                {flashT("productsOnSale", "đang giảm giá", "on sale")}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Sort */}
                        <div className="relative hidden sm:block">
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="appearance-none h-9 pl-3 pr-9 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 outline-none cursor-pointer focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
                            >
                                {sortOptions.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        </div>

                        {/* View Mode */}
                        <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-100">
                            <button
                                onClick={() => setViewMode("grid")}
                                aria-label="Grid"
                                className={`p-1.5 rounded-lg transition-all ${viewMode === "grid" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                            >
                                <Grid2X2 className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setViewMode("list")}
                                aria-label="List"
                                className={`p-1.5 rounded-lg transition-all ${viewMode === "list" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                            >
                                <List className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
                {/* Loading State */}
                {loading && (
                    <div className="flex flex-col items-center justify-center py-16">
                        <div className="w-10 h-10 border-2 border-rose-100 border-t-rose-500 rounded-full animate-spin mb-4" />
                        <p className="text-slate-400 font-medium text-sm">
                            {flashT("loadingProducts", "Đang tải sản phẩm Flash Sale...", "Loading flash sale products...")}
                        </p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && products.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-2xl bg-white border border-slate-100 shadow-sm py-10 px-6 text-center"
                    >
                        <div className="inline-flex items-center justify-center w-12 h-12 bg-slate-100 rounded-2xl mb-3">
                            <Zap className="w-6 h-6 text-rose-500" />
                        </div>

                        <h3 className="text-base font-bold text-slate-800 mb-1">
                            {flashT("noProductsYet", "Chương trình sắp bắt đầu!", "Coming soon!")}
                        </h3>
                        <p className="text-sm text-slate-500 mb-5 max-w-sm mx-auto">
                            {flashT("comeBackLater", "Các ưu đãi Flash Sale sẽ sớm xuất hiện. Đừng bỏ lỡ nhé!", "Flash Sale deals are coming soon. Stay tuned!")}
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                            <Link
                                href="/products"
                                className="inline-flex items-center gap-2 h-10 px-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold text-sm transition-colors"
                            >
                                <Sparkles className="w-4 h-4" />
                                {flashT("viewAllProducts", "Xem tất cả sản phẩm", "View all products")}
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                            <Link
                                href="/products?sale=true"
                                className="inline-flex items-center gap-2 h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl font-semibold text-sm transition-colors"
                            >
                                <Gift className="w-4 h-4" />
                                {flashT("viewAllPromos", "Xem ưu đãi khác", "View other deals")}
                            </Link>
                        </div>
                    </motion.div>
                )}

                {/* Products Grid */}
                {!loading && products.length > 0 && (
                    <div className={viewMode === "grid"
                        ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3"
                        : "space-y-3"
                    }>
                        {sortedProducts.map((product, index) => {
                            const totalStock = product.inventory + product.soldCount;
                            const soldPercent = totalStock > 0 ? (product.soldCount / totalStock) * 100 : 0;
                            const isAlmostSoldOut = soldPercent >= 80 || product.inventory <= 5;

                            return (
                                <motion.div
                                    key={product.id}
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.04 }}
                                    className={`group bg-white rounded-2xl border border-slate-100 hover:border-rose-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden ${viewMode === "list" ? "flex" : ""}`}
                                >
                                    {/* Image */}
                                    <Link
                                        href={`/products/${product.slug}`}
                                        className={viewMode === "list" ? "w-32 sm:w-44 flex-shrink-0" : "block"}
                                    >
                                        <div className={`relative bg-gradient-to-br from-slate-50 to-rose-50/30 overflow-hidden ${viewMode === "list" ? "h-full" : "aspect-square"}`}>
                                            {product.image ? (
                                                <Image
                                                    src={product.image}
                                                    alt={language === "en" && product.nameEn ? product.nameEn : product.name}
                                                    fill
                                                    className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <div className="text-center">
                                                        <div className="text-3xl mb-2">🔥</div>
                                                        <span className="text-sm font-medium text-slate-300">{pickLang(product.category, product.categoryEn, language)}</span>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Discount Badge */}
                                            <div className="absolute top-2 left-2">
                                                <div className="px-2 py-0.5 bg-rose-600 text-white text-xs font-bold rounded-lg">
                                                    -{product.discount}%
                                                </div>
                                            </div>

                                            {/* Hot Badge */}
                                            {product.isHot && (
                                                <div className="absolute top-2 right-2 w-7 h-7 bg-gradient-to-br from-amber-300 to-orange-400 rounded-full flex items-center justify-center shadow-sm">
                                                    <Flame className="w-3.5 h-3.5 text-white" />
                                                </div>
                                            )}

                                            {/* Badge Text */}
                                            {product.badgeText && !product.isHot && (
                                                <div className="absolute top-2 right-2 px-2 py-0.5 bg-amber-500 text-white text-[10px] font-bold rounded-lg">
                                                    {pickLang(product.badgeText, product.badgeTextEn, language)}
                                                </div>
                                            )}

                                            {/* Wishlist Button */}
                                            <button className="absolute bottom-2 right-2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center text-slate-300 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100">
                                                <Heart className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </Link>

                                    {/* Content */}
                                    <div className={`p-3 ${viewMode === "list" ? "flex-1 flex flex-col justify-between" : ""}`}>
                                        <div>
                                            <div className="mb-1.5">
                                                <span className="px-2 py-0.5 bg-rose-50 text-rose-600 text-[10px] font-semibold uppercase tracking-wider rounded-full">
                                                    {pickLang(product.category, product.categoryEn, language)}
                                                </span>
                                            </div>

                                            <Link href={`/products/${product.slug}`}>
                                                <h3 className="font-semibold text-sm text-slate-800 group-hover:text-emerald-700 transition-colors line-clamp-2 mb-2.5 leading-snug">
                                                    {language === "en" && product.nameEn ? product.nameEn : product.name}
                                                </h3>
                                            </Link>

                                            {/* Price */}
                                            <div className="mb-3">
                                                <PriceDisplay
                                                    currentPrice={product.salePrice}
                                                    originalPrice={product.originalPrice}
                                                    salePrice={product.salePrice}
                                                    isOnSale={product.originalPrice > product.salePrice}
                                                    size="sm"
                                                    showDiscountBadge={false}
                                                />
                                            </div>

                                            {/* Stock Progress */}
                                            <div className="mb-3.5">
                                                <div className="flex items-center justify-between text-[11px] font-medium mb-1">
                                                    <span className={isAlmostSoldOut ? "text-rose-500" : "text-slate-400"}>
                                                        {isAlmostSoldOut && <AlertTriangle className="w-3 h-3 inline mr-0.5" />}
                                                        {isAlmostSoldOut ? flashT("lowStock", "Sắp hết hàng", "Low stock") : shopT("inStock", "Còn hàng", "In stock")}
                                                    </span>
                                                    <span className={isAlmostSoldOut ? "text-rose-600" : "text-slate-500"}>
                                                        {Math.round(soldPercent)}% {shopT("sold", "Đã bán", "Sold")}
                                                    </span>
                                                </div>
                                                <div className="h-1.5 bg-rose-50 rounded-full overflow-hidden">
                                                    <motion.div
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${soldPercent}%` }}
                                                        transition={{ delay: index * 0.04 + 0.3, duration: 0.4 }}
                                                        className={`h-full rounded-full ${isAlmostSoldOut
                                                            ? "bg-rose-500"
                                                            : "bg-rose-300"
                                                            }`}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Add to Cart */}
                                        <button
                                            onClick={() => handleAddToCart(product)}
                                            disabled={product.inventory <= 0}
                                            className="w-full h-9 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <ShoppingCart className="w-4 h-4" />
                                            {product.inventory > 0 ? shopT("addToCart", "Thêm vào giỏ", "Add to cart") : shopT("outOfStock", "Hết hàng", "Out of stock")}
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}

                {/* View All link */}
                {!loading && products.length > 0 && (
                    <div className="text-center mt-6">
                        <Link
                            href="/products?sale=true"
                            className="inline-flex items-center gap-2 h-10 px-4 bg-white border border-slate-200 hover:border-emerald-200 hover:text-emerald-700 text-slate-700 rounded-xl font-semibold text-sm transition-colors"
                        >
                            <Sparkles className="w-4 h-4" />
                            {flashT("viewAllPromos", "Xem tất cả ưu đãi", "View all promos")}
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                )}
            </section>
        </div>
    );
}
