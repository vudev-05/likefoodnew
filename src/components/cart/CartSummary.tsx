"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/currency";
import { Truck } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/context";
import { DEFAULT_SHIPPING_FEE_USD, FREE_SHIPPING_THRESHOLD_USD } from "@/lib/commerce";
import PriceDisplay from "@/components/ui/price-display";

interface CartSummaryProps {
    selectedTotal: number;
    couponDiscount: number;
    selectedCount: number;
    canCheckout: boolean;
    hasOutOfStockItems: boolean;
}

export function CartSummary({
    selectedTotal,
    couponDiscount,
    selectedCount,
    canCheckout,
    hasOutOfStockItems,
}: CartSummaryProps) {
    const { t, language } = useLanguage();

    const FREESHIP_THRESHOLD = FREE_SHIPPING_THRESHOLD_USD;
    const progress = Math.min((selectedTotal / FREESHIP_THRESHOLD) * 100, 100);
    const remaining = Math.max(FREESHIP_THRESHOLD - selectedTotal, 0);

    const estimatedDelivery = useMemo(() => {
        const now = new Date();
        const min = new Date(now);
        min.setDate(min.getDate() + 3);
        const max = new Date(now);
        max.setDate(max.getDate() + 5);
        const locale = language === "vi" ? "vi-VN" : "en-US";
        return {
            min: min.toLocaleDateString(locale, { day: "numeric", month: "long" }),
            max: max.toLocaleDateString(locale, { day: "numeric", month: "long" }),
        };
    }, [language]);

    const subtotal = selectedTotal;
    const shipping = selectedTotal >= FREESHIP_THRESHOLD ? 0 : DEFAULT_SHIPPING_FEE_USD;
    const discount = couponDiscount;
    const total = Math.max(subtotal + shipping - discount, 0);

    return (
        <div className="lg:col-span-4 space-y-4">
            {/* Freeship Progress Bar */}
            <div className="bg-white rounded-2xl p-4 md:p-5 border border-slate-100 shadow-sm">
                <div className="flex items-center gap-2.5 mb-2.5">
                    <Truck className={`w-4 h-4 shrink-0 ${progress >= 100 ? 'text-emerald-500' : 'text-slate-400'}`} />
                    {progress >= 100 ? (
                        <p className="text-sm font-bold text-emerald-600">
                            🎉 {t('cart.qualifyForFreeShip')} <span className="font-bold">{t("cart.freeShipping")}!</span>
                        </p>
                    ) : (
                        <p className="text-sm font-medium text-slate-600">
                            {t('cart.addMoreFor').replace('{amount}', formatPrice(remaining))} <span className="font-bold text-emerald-600">{t("cart.freeShipping")}</span>
                        </p>
                    )}
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-500 ease-out ${progress >= 100 ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' : 'bg-gradient-to-r from-emerald-300 to-emerald-500'}`}
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-2xl p-4 md:p-5 border border-slate-100 shadow-sm">
                <h2 className="text-base font-extrabold text-slate-900 mb-4">{t("cart.orderSummary")}</h2>

                <div className="space-y-3 text-sm">
                    <div className="flex justify-between items-center">
                        <span className="text-slate-600">{t('cart.subtotal').replace('{count}', String(selectedCount))}</span>
                        <PriceDisplay currentPrice={subtotal} size="md" showDiscountBadge={false} />
                    </div>

                    <div className="flex justify-between items-center">
                        <span className="text-slate-600">{t("cart.shipping")}</span>
                        <span className="font-bold">
                            {shipping === 0 ? (
                                <span className="text-emerald-600">{t("cart.free")}</span>
                            ) : (
                                <PriceDisplay currentPrice={shipping} size="md" showDiscountBadge={false} />
                            )}
                        </span>
                    </div>

                    {discount > 0 && (
                        <div className="flex justify-between items-center">
                            <span className="text-slate-600">{t("cart.discount")}</span>
                            <span className="font-bold text-emerald-600">-{formatPrice(discount)}</span>
                        </div>
                    )}

                    <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
                        <span className="font-bold text-base text-slate-900">{t("cart.total")}</span>
                        <PriceDisplay currentPrice={total} size="md" />
                    </div>
                </div>

                {/* Estimated Delivery */}
                <div className="mt-4 p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{t('cart.estimatedDelivery')}</p>
                    <p className="text-sm font-semibold text-slate-700">{estimatedDelivery.min} - {estimatedDelivery.max}</p>
                </div>

                {/* Checkout Button */}
                <Link href="/checkout" className="block mt-4">
                    <Button
                        disabled={!canCheckout}
                        className="w-full h-11 rounded-xl font-semibold text-base shadow-sm"
                    >
                        {hasOutOfStockItems
                            ? t('cart.outOfStockItems')
                            : t("cart.checkout")
                        }
                    </Button>
                </Link>
            </div>
        </div>
    );
}
