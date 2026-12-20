"use client";

/**
 * LIKEFOOD - notice shown when /api/cart/reprice corrected cart prices or found
 * lines that can no longer be bought.
 */

import { AlertTriangle, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import type { RepriceNotice } from "@/hooks/useCartReprice";

const joinNames = (names: string[], max = 3) =>
    names.length > max ? `${names.slice(0, max).join(", ")} +${names.length - max}` : names.join(", ");

export function CartRepriceNotice({ notice, onDismiss, className = "" }: {
    notice: RepriceNotice | null;
    onDismiss?: () => void;
    className?: string;
}) {
    const { isVietnamese } = useLanguage();
    if (!notice) return null;
    return (
        <div role="status" className={`flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900 ${className}`}>
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-600" aria-hidden="true" />
            <div className="flex-1 space-y-0.5">
                {notice.priceChanged.length > 0 && (
                    <p>
                        {isVietnamese
                            ? `Giá đã được cập nhật theo giá hiện tại: ${joinNames(notice.priceChanged)}.`
                            : `Prices were updated to the current price: ${joinNames(notice.priceChanged)}.`}
                    </p>
                )}
                {notice.unavailable.length > 0 && (
                    <p>
                        {isVietnamese
                            ? `Không còn bán hoặc đã hết hàng: ${joinNames(notice.unavailable)}. Vui lòng xóa khỏi giỏ để tiếp tục.`
                            : `No longer available or out of stock: ${joinNames(notice.unavailable)}. Please remove to continue.`}
                    </p>
                )}
            </div>
            {onDismiss && (
                <button
                    type="button"
                    onClick={onDismiss}
                    aria-label={isVietnamese ? "Đóng thông báo" : "Dismiss notice"}
                    className="p-1 -m-1 rounded-full text-amber-700 hover:bg-amber-100 transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>
            )}
        </div>
    );
}
