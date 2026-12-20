"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * VoucherPickerModal – Lựa chọn voucher & Nhập mã thủ công
 */

import { useState, useEffect, useCallback } from "react";
import { X, Ticket, Check, AlertCircle, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SPRING_PANEL } from "@/lib/motion";
import { toast } from "sonner";
import { logger } from "@/lib/logger";
import { useLanguage } from "@/lib/i18n/context";
import { useFocusTrap } from "@/hooks/useFocusTrap";

interface Voucher {
    id: number;
    code: string;
    discountType: "PERCENTAGE" | "FIXED";
    discountValue: number;
    discountAmount?: number;
    minOrderValue?: number | null;
    maxDiscount?: number | null;
    category?: string;
    canUse?: boolean;
    reason?: string;
    expiresAt?: Date | null;
}

interface VoucherPickerModalProps {
    isOpen: boolean;
    onClose: () => void;
    orderTotal: number;
    selectedVoucher: Voucher | null;
    onSelectVoucher: (voucher: Voucher | null) => void;
}

export default function VoucherPickerModal({
    isOpen,
    onClose,
    orderTotal,
    selectedVoucher,
    onSelectVoucher,
}: VoucherPickerModalProps) {
    const [vouchers, setVouchers] = useState<Voucher[]>([]);
    const [manualCode, setManualCode] = useState("");
    const [loading, setLoading] = useState(true);
    const [isValidating, setIsValidating] = useState(false);
    const { language, t } = useLanguage();
    const trapRef = useFocusTrap(isOpen);

    const fetchVouchers = useCallback(async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/vouchers/checkout?orderTotal=${orderTotal}`);
            if (res.ok) {
                const data = await res.json();
                setVouchers(data.vouchers || []);
            }
        } catch (error) {
            logger.error("Failed to fetch vouchers", error as Error, { context: 'voucher-picker-modal' });
        } finally {
            setLoading(false);
        }
    }, [orderTotal]);

    useEffect(() => {
        if (isOpen) {
            fetchVouchers();
        }
    }, [isOpen, fetchVouchers]);

    const handleSelect = (voucher: Voucher) => {
        if (!voucher.canUse) {
            toast.error(voucher.reason || t('checkout.voucherNotApplicable'));
            return;
        }
        onSelectVoucher(voucher);
        toast.success(`${t('checkout.appliedCode')} ${voucher.code}`);
        onClose();
    };

    const handleApplyManual = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!manualCode.trim()) return;

        try {
            setIsValidating(true);
            const res = await fetch(`/api/vouchers/validate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code: manualCode, orderTotal }),
            });
            const data = await res.json();

            if (res.ok && data.voucher) {
                onSelectVoucher(data.voucher);
                toast.success(`${t('checkout.appliedCode')} ${data.voucher.code}`);
                onClose();
            } else {
                toast.error(data.error || t('checkout.invalidVoucherCode'));
            }
        } catch (error) {
            toast.error(t('checkout.systemError'));
        } finally {
            setIsValidating(false);
        }
    };

    const formatDiscount = (voucher: Voucher) => {
        if (voucher.discountType === "PERCENTAGE") {
            return `${voucher.discountValue}%`;
        }
        return `$${voucher.discountValue.toFixed(2)}`;
    };

    const getCategoryColor = (category?: string) => {
        switch (category) {
            case "shipping": return "from-blue-500 to-indigo-500";
            case "flash": return "from-amber-500 to-orange-600";
            case "new": return "from-emerald-500 to-emerald-600";
            default: return "from-primary to-slate-900";
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
                    />
                    
                    <motion.div
                        ref={trapRef}
                        initial={{ opacity: 0, y: 12, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 12, scale: 0.96 }}
                        transition={SPRING_PANEL}
                        className="bg-white rounded-2xl shadow-lg w-full max-w-lg relative z-10 overflow-hidden flex flex-col max-h-[85vh]"
                    >
                        {/* Header */}
                        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-20">
                            <div>
                                <h2 className="text-lg font-extrabold text-slate-900">
                                    {t('checkout.yourVouchers')}
                                </h2>
                                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mt-0.5">
                                    {t('checkout.selectCodeToSave')}
                                </p>
                            </div>
                            <button
                                onClick={onClose}
                                className="w-9 h-9 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-900 transition-all active:scale-95"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-5 space-y-5">
                            {/* Manual Entry */}
                            <div>
                                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 block">
                                    {t('checkout.enterManualCode')}
                                </label>
                                <form onSubmit={handleApplyManual} className="relative group">
                                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors">
                                        <Ticket className="w-4 h-4" />
                                    </div>
                                    <input
                                        type="text"
                                        value={manualCode}
                                        onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                                        placeholder={t('checkout.discountCode')}
                                        className="w-full h-11 bg-white border border-slate-200 rounded-xl pl-10 pr-24 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!manualCode.trim() || isValidating}
                                        className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-primary text-white h-8 px-3 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-all active:scale-[0.98] disabled:opacity-30"
                                    >
                                        {isValidating ? (
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        ) : (
                                            t('checkout.apply')
                                        )}
                                    </button>
                                </form>
                            </div>

                            {/* Applied Voucher Status */}
                            {selectedVoucher && (
                                <motion.div
                                    initial={{ opacity: 0, x: -12 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-between gap-3"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-sm">
                                            <Check className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 mb-0.5">
                                                {t('checkout.currentlyApplied')}
                                            </p>
                                            <p className="font-bold text-base text-emerald-900 leading-none">{selectedVoucher.code}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => onSelectVoucher(null)}
                                        className="px-3 py-1.5 text-sm font-semibold text-rose-600 hover:text-rose-700 transition-colors"
                                    >
                                        {t('checkout.remove')}
                                    </button>
                                </motion.div>
                            )}

                            {/* Available Vouchers List */}
                            <div className="space-y-3">
                                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-2">
                                    <span className="w-4 h-[1px] bg-slate-200" />
                                    {t('checkout.availableForYou')}
                                </label>
                                
                                {loading ? (
                                    <div className="space-y-3">
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="h-20 bg-slate-50 animate-pulse rounded-2xl" />
                                        ))}
                                    </div>
                                ) : vouchers.length === 0 ? (
                                    <div className="py-10 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3"><Ticket className="w-6 h-6 text-slate-400" /></div>
                                        <p className="text-sm text-slate-500">
                                            {t('checkout.noOtherVouchers')}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {vouchers.map((voucher) => (
                                            <motion.button
                                                key={voucher.id}
                                                layout
                                                onClick={() => handleSelect(voucher)}
                                                disabled={!voucher.canUse}
                                                className={`w-full group relative text-left transition-all ${
                                                    selectedVoucher?.id === voucher.id ? "" : ""
                                                }`}
                                            >
                                                <div className={`p-4 rounded-2xl border transition-all flex items-center gap-3 ${
                                                    selectedVoucher?.id === voucher.id
                                                        ? "border-emerald-500 bg-emerald-50/60 ring-1 ring-emerald-500"
                                                        : voucher.canUse
                                                            ? "border-slate-200 hover:border-emerald-200 bg-white"
                                                            : "border-slate-50 bg-slate-50/50 opacity-60 grayscale cursor-not-allowed"
                                                }`}>
                                                    <div className={`w-11 h-11 shrink-0 rounded-xl bg-gradient-to-br ${getCategoryColor(voucher.category)} flex items-center justify-center text-white shadow-sm`}>
                                                        <Sparkles className="w-5 h-5" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <p className="font-bold text-base text-slate-900">{voucher.code}</p>
                                                            {selectedVoucher?.id === voucher.id && (
                                                                <span className="bg-primary text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">
                                                                    {t('checkout.selected')}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-3 mt-1">
                                                            <span className="text-base font-extrabold text-rose-600">{formatDiscount(voucher)} OFF</span>
                                                            <span className="text-xs font-medium text-slate-500">
                                                                Min. ${voucher.minOrderValue?.toFixed(0) || "0"}
                                                            </span>
                                                        </div>
                                                        {!voucher.canUse && voucher.reason && (
                                                            <p className="text-[10px] text-red-500 font-bold mt-2 flex items-center gap-1.5">
                                                                <AlertCircle className="w-3 h-3" /> {voucher.reason}
                                                            </p>
                                                        )}
                                                    </div>
                                                    {voucher.canUse && (
                                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${selectedVoucher?.id === voucher.id ? "border-primary bg-primary text-white" : "border-slate-200 text-transparent"}`}>
                                                            <Check className="w-3.5 h-3.5" />
                                                        </div>
                                                    )}
                                                </div>
                                                {/* Left/Right Dot Design */}
                                                <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 w-4 h-4 rounded-full bg-white border-r-2 border-slate-100 z-20 group-hover:scale-[1.03] transition-transform" />
                                                <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 w-4 h-4 rounded-full bg-white border-l-2 border-slate-100 z-20 group-hover:scale-[1.03] transition-transform" />
                                            </motion.button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-center">
                            <button
                                onClick={onClose}
                                className="text-sm font-semibold text-slate-500 hover:text-emerald-700 transition-colors"
                            >
                                {t('checkout.viewAllVouchers')}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
