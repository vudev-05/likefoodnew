"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useCart } from "@/contexts/CartContext";
import { formatPrice } from "@/lib/currency";
import { X, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import ImageWithFallback from "@/components/shared/ImageWithFallback";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { EASE_OUT } from "@/lib/motion";
import { createPortal } from "react-dom";
import QuantitySelector from "@/components/ui/quantity-selector";
import EmptyState from "@/components/ui/empty-state";
import PriceDisplay from "@/components/ui/price-display";
import { useLanguage } from "@/lib/i18n/context";

interface MiniCartProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function MiniCart({ isOpen, onClose }: MiniCartProps) {
    const { items, removeItem, updateQuantity, totalPrice } = useCart();
    const { t, language } = useLanguage();

    const cartContent = (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
                        onClick={onClose}
                    />

                    {/* Cart Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 12 }}
                        transition={{ duration: 0.3, ease: EASE_OUT }}
                        className="relative w-full max-w-lg bg-white rounded-2xl shadow-lg z-[9999] flex flex-col max-h-[85vh] overflow-hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-slate-100">
                            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2.5">
                                <div className="w-9 h-9 bg-emerald-50 rounded-xl flex items-center justify-center">
                                    <ShoppingBag className="w-4 h-4 text-emerald-600" />
                                </div>
                                {t("common.cart")}
                                <span className="bg-primary text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full ml-1">
                                    {items.length}
                                </span>
                            </h2>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-900 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Cart Items */}
                        <div className="flex-1 overflow-y-auto p-5 scrollbar-thin scrollbar-thumb-slate-200">
                            {items.length === 0 ? (
                                <EmptyState
                                    icon={ShoppingBag}
                                    title={t("cart.emptyCart")}
                                    description={t("cart.emptyCartDesc")}
                                    action={
                                        <button
                                            onClick={onClose}
                                            className="mt-2 inline-flex items-center h-10 px-4 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/90 transition-colors"
                                        >
                                            {t("shop.continueShopping")}
                                        </button>
                                    }
                                    className="py-10 bg-transparent border-0 shadow-none"
                                />
                            ) : (
                                <div className="space-y-3">
                                    {items.map((item, idx) => (
                                        <motion.div
                                            key={item.id || `cart-item-${idx}`}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: idx * 0.05 }}
                                            className="flex gap-3 p-3 bg-white rounded-2xl border border-slate-100 relative group hover:border-emerald-200 transition-all duration-300"
                                        >
                                            {/* Image */}
                                            <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-white shrink-0 border border-slate-100">
                                                <ImageWithFallback src={item.image} alt={(language === "en" && item.nameEn) || item.name} fill className="object-cover" sizes="80px" />
                                            </div>

                                            {/* Details */}
                                            <div className="flex-1 flex flex-col justify-between py-0.5 min-w-0">
                                                <div className="pr-7">
                                                    <h3 className="font-bold text-slate-900 text-sm leading-tight line-clamp-2 mb-1">
                                                        {(language === "en" && item.nameEn) || item.name}
                                                    </h3>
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

                                                {/* Quantity Control */}
                                                <div className="flex items-center justify-between mt-1.5">
                                                    <QuantitySelector
                                                        value={item.quantity}
                                                        onChange={(newQty) => updateQuantity(String(item.id), newQty)}
                                                        size="sm"
                                                        max={item.inventory || 99}
                                                    />
                                                    <span className="text-xs font-semibold text-slate-500">
                                                        {formatPrice(item.price * item.quantity)}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Remove Button */}
                                            <button
                                                onClick={() => removeItem(String(item.id))}
                                                className="absolute top-2.5 right-2.5 p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        {items.length > 0 && (
                            <div className="bg-white border-t border-slate-100 p-5">
                                {/* Subtotal */}
                                <div className="flex items-center justify-between mb-4">
                                    <span className="font-semibold text-slate-500 uppercase tracking-wider text-xs">{t("common.total")}</span>
                                    <PriceDisplay currentPrice={totalPrice} size="md" />
                                </div>

                                {/* Buttons */}
                                <div className="grid grid-cols-2 gap-3">
                                    <Link
                                        href="/cart"
                                        onClick={onClose}
                                        className="flex items-center justify-center h-10 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-all"
                                    >
                                        {t("shop.details")}
                                    </Link>
                                    <Link
                                        href="/checkout"
                                        onClick={onClose}
                                        className="flex items-center justify-center gap-1.5 h-10 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/90 transition-all group"
                                    >
                                        {t("common.checkout")}
                                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                                    </Link>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );

    // Portal to body to escape navbar stacking context
    if (typeof document === "undefined") return null;
    return createPortal(cartContent, document.body);
}
