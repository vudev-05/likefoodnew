"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useState, useMemo, useEffect } from "react";
import { useCart } from "@/contexts/CartContext";
import { useCartReprice } from "@/hooks/useCartReprice";
import { CartRepriceNotice } from "@/components/cart/CartRepriceNotice";
import { ShoppingBag, ArrowLeft, Bookmark } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import ProductCard from "@/components/product/ProductCard";
import { analytics } from "@/lib/analytics/sdk";
import { recToCard, type RecCardProduct } from "@/lib/recommendations/to-card";
import type { RecProduct } from "@/lib/ai/recommendation-engine";
import { logger } from "@/lib/logger";
import { useLanguage } from "@/lib/i18n/context";
import { CartItemList, CartSummary, CouponSection, SavedItemsList } from "@/components/cart";
import { CartItem } from "@/components/cart/CartItemList";
import { SavedItem } from "@/components/cart/SavedItemsList";
import EmptyState from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

export default function CartPage() {
    const { items, removeItem, updateQuantity, addItem, applyItemUpdates } = useCart();
    const { t, language } = useLanguage();
    // Re-price stored lines against the server (sale windows, flash sales, stock)
    const { notice: repriceNotice, dismissNotice: dismissRepriceNotice } = useCartReprice(items, applyItemUpdates, language);
    const [couponCode, setCouponCode] = useState("");
    const [couponApplied, setCouponApplied] = useState(false);
    const [couponDiscount, setCouponDiscount] = useState(0);
    const [appliedCouponCode, setAppliedCouponCode] = useState("");
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set(items.map(i => String(i.id))));

    // Keep selectedIds in sync when items change (e.g. item removed externally)
    useEffect(() => {
        setSelectedIds(prev => new Set([...prev].filter(id => items.some(i => String(i.id) === id))));
    }, [items]);

    const [savedForLater, setSavedForLater] = useState<typeof items>([]);
    const [showSavedTab, setShowSavedTab] = useState(false);

    // Load savedForLater from localStorage after hydration (avoids SSR mismatch)
    useEffect(() => {
        try {
            const saved = localStorage.getItem('savedForLater');
            if (saved) setSavedForLater(JSON.parse(saved));
        } catch { /* ignore */ }
    }, []);

    // Persist savedForLater to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('savedForLater', JSON.stringify(savedForLater));
    }, [savedForLater]);

    // Selected items calculation
    const allSelected = items.length > 0 && selectedIds.size === items.length;
    const someSelected = selectedIds.size > 0 && selectedIds.size < items.length;

    const selectedTotal = useMemo(() => {
        return items
            .filter(item => selectedIds.has(String(item.id)))
            .reduce((sum, item) => sum + item.price * item.quantity, 0);
    }, [items, selectedIds]);

    const selectedCount = useMemo(() => {
        return items.filter(item => selectedIds.has(String(item.id))).reduce((sum, item) => sum + item.quantity, 0);
    }, [items, selectedIds]);

    // Stable key of cart product ids so the suggestions only refetch when the cart contents change
    const cartProductKey = useMemo(() =>
        [...new Set(items.map(i => i.productId))].sort((a, b) => a - b).join(","),
        [items]
    );

    const toggleSelect = (id: string) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            const strId = String(id);
            if (next.has(strId)) next.delete(strId);
            else next.add(strId);
            return next;
        });
    };

    const toggleAll = () => {
        if (allSelected) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(items.map(i => String(i.id))));
        }
    };

    const removeSelected = (ids: Set<string>) => {
        ids.forEach(id => removeItem(String(id)));
        setSelectedIds(new Set());
        toast.success(t('cart.removedItems').replace('{count}', String(ids.size)));
    };

    const saveForLater = (item: CartItem) => {
        setSavedForLater(prev => {
            if (prev.some(i => i.id === item.id)) return prev;
            return [...prev, { ...item, productId: item.productId }];
        });
        removeItem(String(item.id));
        toast.success(t('cart.savedForLater').replace('{name}', (language === "en" && item.nameEn) || item.name));
    };

    const moveToCart = (item: SavedItem) => {
        if (!item.productId) return;
        addItem(item);
        setSavedForLater(prev => prev.filter(i => i.id !== item.id));
        toast.success(t('cart.addedToCart').replace('{name}', (language === "en" && item.nameEn) || item.name));
    };

    const removeSaved = (id: string) => {
        setSavedForLater(prev => prev.filter(i => String(i.id) !== String(id)));
        toast.success(t('cart.removedFromSaved'));
    };

    // Check for out-of-stock items among selected items only
    const hasOutOfStockItems = items.filter(item => selectedIds.has(String(item.id))).some(item => (item.inventory ?? 0) <= 0);
    const canCheckout = selectedIds.size > 0 && !hasOutOfStockItems;

    if (items.length === 0) {
        const quickLinks = [
            { label: t('navbar.driedFish'), href: "/products?category=ca-kho" },
            { label: t('navbar.shrimpSquid'), href: "/products?category=tom-muc-kho" },
            { label: t('navbar.spices'), href: "/products?category=gia-vi-viet" },
            { label: t('shopPage.tagGift'), href: "/products?category=gifts" },
        ];
        return (
            <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <EmptyState
                    icon={ShoppingBag}
                    title={t("cart.emptyCart")}
                    description={t("cart.emptyCartDesc")}
                    action={
                        <div className="flex flex-col items-center gap-4">
                            <Link href="/products" prefetch={true}>
                                <Button className="h-11 px-5 text-base font-semibold rounded-xl shadow-sm">
                                    {t("cart.shopNow")}
                                </Button>
                            </Link>

                            <div className="flex flex-wrap justify-center gap-2">
                                {quickLinks.map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        prefetch={true}
                                        className="px-3.5 py-1.5 rounded-full border border-slate-200 text-sm font-medium text-slate-600 hover:border-emerald-200 hover:text-emerald-700 transition-colors bg-white"
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    }
                />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pb-24 lg:pb-12">
            {/* Page header */}
            <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6">
                <nav className="mb-3 flex items-center gap-1.5 text-xs text-slate-500" aria-label="Breadcrumb">
                    <Link href="/" className="hover:text-emerald-700 transition-colors">{t("common.home")}</Link>
                    <span className="text-slate-300">/</span>
                    <span className="text-slate-700 font-medium">{t("common.cart")}</span>
                </nav>
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
                            {t("cart.yourCart")} <span className="text-emerald-600">({items.length})</span>
                        </h1>
                        <Link href="/products" prefetch={true} className="mt-1 inline-flex items-center text-sm text-slate-500 hover:text-emerald-700 transition-colors group">
                            <ArrowLeft className="w-3.5 h-3.5 mr-1 group-hover:-translate-x-1 transition-transform" /> {t("shop.continueShopping")}
                        </Link>
                    </div>

                    <div className="inline-flex gap-1 p-1 bg-white border border-slate-100 rounded-xl shadow-sm self-start md:self-auto">
                        <button
                            onClick={() => setShowSavedTab(false)}
                            className={`h-9 px-4 rounded-lg font-semibold text-sm transition-all ${!showSavedTab
                                ? "bg-primary text-white shadow-sm"
                                : "text-slate-600 hover:bg-slate-50"
                                }`}
                        >
                            <ShoppingBag className="w-4 h-4 inline mr-1.5 -mt-0.5" />
                            {t("common.cart")} ({items.length})
                        </button>
                        <button
                            onClick={() => setShowSavedTab(true)}
                            className={`h-9 px-4 rounded-lg font-semibold text-sm transition-all ${showSavedTab
                                ? "bg-primary text-white shadow-sm"
                                : "text-slate-600 hover:bg-slate-50"
                                }`}
                        >
                            <Bookmark className="w-4 h-4 inline mr-1.5 -mt-0.5" />
                            {t('cart.savedItems')} ({savedForLater.length})
                        </button>
                    </div>
                </div>
            </div>

            <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 mt-4 md:mt-6">
                <div className="lg:grid lg:grid-cols-12 lg:gap-6">
                <div className="lg:col-span-8">
                    {!showSavedTab && (
                        <CartRepriceNotice notice={repriceNotice} onDismiss={dismissRepriceNotice} className="mb-3" />
                    )}
                    {showSavedTab ? (
                        <SavedItemsList
                            items={savedForLater}
                            onMoveToCart={moveToCart}
                            onRemove={removeSaved}
                        />
                    ) : (
                        <CartItemList
                            items={items}
                            selectedIds={selectedIds}
                            onToggleSelect={toggleSelect}
                            onToggleAll={toggleAll}
                            allSelected={allSelected}
                            someSelected={someSelected}
                            onRemoveItem={removeItem}
                            onUpdateQuantity={updateQuantity}
                            onRemoveSelected={removeSelected}
                            onSaveForLater={saveForLater}
                        />
                    )}
                </div>

                <div className="lg:col-span-4 mt-4 lg:mt-0 space-y-4 lg:sticky lg:top-24 lg:self-start">
                    <CouponSection
                        couponCode={couponCode}
                        setCouponCode={setCouponCode}
                        couponApplied={couponApplied}
                        setCouponApplied={setCouponApplied}
                        couponDiscount={couponDiscount}
                        setCouponDiscount={setCouponDiscount}
                        appliedCouponCode={appliedCouponCode}
                        setAppliedCouponCode={setAppliedCouponCode}
                        selectedTotal={selectedTotal}
                    />
                    <CartSummary
                        selectedTotal={selectedTotal}
                        couponDiscount={couponDiscount}
                        selectedCount={selectedCount}
                        canCheckout={canCheckout}
                        hasOutOfStockItems={hasOutOfStockItems}
                    />
                </div>
            </div>
            </div>

            {/* Related Products Suggestions */}
            {items.length > 0 && (
                <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 mt-6 md:mt-8">
                    <h2 className="text-lg md:text-xl font-extrabold uppercase tracking-wide text-slate-800 mb-4">{t('cart.youMayAlsoLike')}</h2>
                    <RelatedProductsSection cartProductKey={cartProductKey} />
                </div>
            )}
        </div>
    );
}

/** Personalized complements for the cart (bought-together with cart items, behavior, trending fallback). */
function RelatedProductsSection({ cartProductKey }: { cartProductKey: string }) {
    const [products, setProducts] = useState<RecCardProduct[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const controller = new AbortController();
        const fetchRelated = async () => {
            try {
                const { anonymousId, sessionId } = analytics.getIdentity();
                const params = new URLSearchParams({ limit: '6' });
                if (cartProductKey) params.set('exclude', cartProductKey);
                if (anonymousId) params.set('anonymousId', anonymousId);
                if (sessionId) params.set('sessionId', sessionId);
                const res = await fetch(`/api/recommendations/personalized?${params}`, { cache: 'no-store', signal: controller.signal });
                const data: { products?: RecProduct[] } = await res.json();
                setProducts((data.products ?? []).slice(0, 4).map(recToCard));
            } catch (error) {
                if ((error as Error).name === 'AbortError') return;
                logger.warn('Failed to load related products', { context: 'cart-page' });
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };
        fetchRelated();
        return () => controller.abort();
    }, [cartProductKey]);

    if (loading) return <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3"><div className="aspect-[3/4] bg-slate-100 rounded-2xl animate-pulse" /><div className="aspect-[3/4] bg-slate-100 rounded-2xl animate-pulse" /></div>;

    if (products.length === 0) return null;

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {products.map((product) => (
                <ProductCard key={product.id} product={product} />
            ))}
        </div>
    );
}
