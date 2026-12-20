"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, X, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { useChatOpen } from "@/contexts/ChatOpenContext";
import { useLanguage } from "@/lib/i18n/context";

interface SaleNotification {
    id: string | number;
    userName: string;
    location: string;
    productName: string;
    productImage?: string;
    timeAgo: string;
}

/** Khoảng thời gian giữa các lần hiện thông báo: ~10 phút (ms) */
const NOTIFICATION_INTERVAL_MS = 10 * 60 * 1000;
/** Độ lệch ngẫu nhiên ±1 phút để tránh quá đều */
const INTERVAL_JITTER_MS = 60 * 1000;
/** Lần hiện đầu tiên sau khi vào trang */
const FIRST_DELAY_MS = 45 * 1000;

interface RecentSale {
    id: number;
    productName: string;
    productNameEn?: string | null;
    productImage?: string | null;
    city?: string | null;
    createdAt: string;
}

function timeAgo(iso: string, en: boolean): string {
    const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (mins < 60) return en ? `${mins} min ago` : `${mins} phút trước`;
    const hours = Math.round(mins / 60);
    if (hours < 24) return en ? `${hours} h ago` : `${hours} giờ trước`;
    const days = Math.round(hours / 24);
    return en ? `${days} d ago` : `${days} ngày trước`;
}

export default function LiveSalesPopup() {
    const { isChatOpen } = useChatOpen();
    const { t, language } = useLanguage();
    const [currentSale, setCurrentSale] = useState<SaleNotification | null>(null);
    const [isVisible, setIsVisible] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const pathname = usePathname();
    const isAdminRoute = pathname?.startsWith('/admin');

    const isEn = language === "en";
    const [recentSales, setRecentSales] = useState<RecentSale[]>([]);
    const indexRef = useRef(0);

    // Only real orders from the last 72 hours (no names). Nothing to show -> no popup.
    useEffect(() => {
        if (isAdminRoute) return;
        let cancelled = false;
        fetch("/api/public/recent-sales")
            .then((r) => (r.ok ? r.json() : { sales: [] }))
            .then((d: { sales?: RecentSale[] }) => { if (!cancelled) setRecentSales(d.sales || []); })
            .catch(() => {});
        return () => { cancelled = true; };
    }, [isAdminRoute]);

    useEffect(() => {
        if (isAdminRoute || isChatOpen || recentSales.length === 0) {
            if (timerRef.current) clearTimeout(timerRef.current);
            return;
        }

        const getNextDelay = () =>
            NOTIFICATION_INTERVAL_MS + (Math.random() * 2 - 1) * INTERVAL_JITTER_MS;

        const showNextSale = () => {
            const sale = recentSales[indexRef.current % recentSales.length];
            indexRef.current += 1;
            setCurrentSale({
                id: sale.id,
                userName: isEn ? "A customer" : "Một khách hàng",
                location: sale.city || (isEn ? "USA" : "Mỹ"),
                productName: (isEn && sale.productNameEn) ? sale.productNameEn : sale.productName,
                productImage: sale.productImage || undefined,
                timeAgo: timeAgo(sale.createdAt, isEn),
            });
            setIsVisible(true);

            setTimeout(() => {
                setIsVisible(false);
                timerRef.current = setTimeout(showNextSale, getNextDelay());
            }, 6000);
        };

        timerRef.current = setTimeout(showNextSale, FIRST_DELAY_MS);
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [isAdminRoute, isChatOpen, recentSales, isEn]);

    if (isAdminRoute) {
        return null;
    }

    return (
        <AnimatePresence>
            {isVisible && !isChatOpen && currentSale && (
                <motion.div
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="fixed left-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] lg:left-6 lg:bottom-6 z-[1000] w-[calc(100%-6rem)] max-w-[320px]"
                >
                    <div className="bg-white border border-slate-100 rounded-2xl p-3.5 shadow-lg flex items-center gap-4 relative overflow-hidden group">
                        {/* Status bar */}
                        <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-primary to-emerald-500 w-full" />

                        {/* Product Image / Icon */}
                        <div className="w-12 h-12 bg-slate-50 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden border border-slate-100 shadow-inner">
                            {currentSale.productImage ? (
                                <Image
                                    src={currentSale.productImage}
                                    alt={currentSale.productName}
                                    width={48}
                                    height={48}
                                    className="object-cover"
                                />
                            ) : (
                                <div className="bg-primary/10 w-full h-full flex items-center justify-center">
                                    <ShoppingBag className="w-6 h-6 text-primary" />
                                </div>
                            )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0 pr-4">
                            <div className="flex items-center gap-1.5 mb-0.5">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-primary">{t("liveSales.newOrder")}</span>
                                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            </div>
                            <p className="text-[13px] leading-tight text-slate-900 font-bold mb-0.5">
                                {currentSale.userName} <span className="font-medium text-slate-500 text-[11px]">({currentSale.location})</span>
                            </p>
                            <p className="text-[12px] text-slate-600 line-clamp-1 font-medium">
                                {t("liveSales.bought")} &quot;{currentSale.productName}&quot;
                            </p>
                            <span className="text-[10px] text-slate-400 mt-1 block">{currentSale.timeAgo}</span>
                        </div>

                        {/* Close button */}
                        <button
                            onClick={() => setIsVisible(false)}
                            aria-label={isEn ? "Close" : "Đóng"}
                            className="absolute top-2.5 right-2.5 p-1 hover:bg-slate-100 rounded-full transition-colors text-slate-300 hover:text-slate-500"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>

                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
