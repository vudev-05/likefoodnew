/**
 * LIKEFOOD - Checkout money math (pure, no DB access).
 *
 * All amounts are computed in integer cents so the stored order total,
 * the Stripe charge and the checkout summary shown to the customer agree.
 * 100 LIKEFOOD Xu = $1, i.e. 1 Xu = 1 cent.
 */

import { POINTS_TO_DOLLAR_RATIO } from "@/lib/commerce";
import { tr, type Lang } from "@/lib/i18n/server";

export const toCents = (usd: number) => Math.round(usd * 100);
export const fromCents = (cents: number) => cents / 100;
export const roundUsd = (amount: number) => Math.round(amount * 100) / 100;

/** Stripe refuses USD charges below $0.50. */
export const STRIPE_MIN_CHARGE_CENTS = 50;

export interface CouponLike {
    code: string;
    discountType: string;
    discountValue: number;
    minOrderValue: number | null;
    maxDiscount: number | null;
    isActive: boolean;
    startDate: Date;
    endDate: Date;
    usageLimit: number | null;
    usedCount: number;
}

export class CheckoutError extends Error {
    constructor(message: string, public status = 400) {
        super(message);
        this.name = "CheckoutError";
    }
}

/**
 * Same rules as /api/vouchers/validate and /api/vouchers/checkout:
 * active, inside its date window, usage limit not reached, subtotal >= minOrderValue;
 * PERCENTAGE is capped by maxDiscount, and the discount never exceeds the subtotal.
 * Throws CheckoutError when the coupon cannot be used. Returns the discount in USD.
 */
export function computeCouponDiscount(coupon: CouponLike, subtotal: number, now = new Date(), lang: Lang = "vi"): number {
    const orderTotal = roundUsd(subtotal);
    if (!coupon.isActive) throw new CheckoutError(tr(lang, "Mã giảm giá đã hết hiệu lực", "This coupon is no longer active"));
    if (now < coupon.startDate || now > coupon.endDate) throw new CheckoutError(tr(lang, "Mã giảm giá đã hết hạn", "This coupon has expired"));
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        throw new CheckoutError(tr(lang, "Mã giảm giá đã hết lượt sử dụng", "This coupon has reached its usage limit"));
    }
    if (coupon.minOrderValue && orderTotal < coupon.minOrderValue) {
        throw new CheckoutError(tr(lang, `Mã giảm giá yêu cầu đơn hàng tối thiểu $${coupon.minOrderValue.toFixed(2)}`, `This coupon requires a minimum order of $${coupon.minOrderValue.toFixed(2)}`));
    }

    let discount: number;
    if (coupon.discountType === "PERCENTAGE") {
        discount = roundUsd((orderTotal * coupon.discountValue) / 100);
        if (coupon.maxDiscount) discount = Math.min(discount, roundUsd(coupon.maxDiscount));
    } else {
        discount = roundUsd(coupon.discountValue);
    }
    return Math.max(0, Math.min(discount, orderTotal));
}

export interface PricedLine {
    productId: number;
    variantId: number | null;
    quantity: number;
    unitPrice: number; // USD
    name: string;
}

export interface CheckoutTotals {
    subtotalCents: number;
    shippingCents: number;
    couponDiscountCents: number;
    pointsUsed: number;
    pointsDiscountCents: number;
    totalCents: number;
    subtotal: number;
    shippingFee: number;
    discount: number;
    pointsDiscount: number;
    total: number;
}

/**
 * Totals exactly as the checkout summary (useCheckout) shows them:
 * total = subtotal + shipping - voucher - points, points capped at (subtotal - voucher).
 * Throws when the user asks for more Xu than they own.
 */
export function computeCheckoutTotals(input: {
    lines: PricedLine[];
    shippingFee: number;
    couponDiscount: number;
    pointsRequested: number;
    pointsBalance: number;
}, lang: Lang = "vi"): CheckoutTotals {
    const subtotalCents = input.lines.reduce((sum, l) => sum + toCents(l.unitPrice) * l.quantity, 0);
    const shippingCents = toCents(input.shippingFee);
    const couponDiscountCents = Math.min(toCents(input.couponDiscount), subtotalCents);

    const requested = Math.floor(Number(input.pointsRequested) || 0);
    if (requested < 0) throw new CheckoutError(tr(lang, "Số Xu không hợp lệ", "Invalid Xu amount"));
    if (requested > input.pointsBalance) throw new CheckoutError(tr(lang, "Số dư LIKEFOOD Xu không đủ", "Not enough LIKEFOOD Xu"));

    // 1 Xu = 100 / POINTS_TO_DOLLAR_RATIO cents (= 1 cent at the current 100 Xu = $1)
    const centsPerPoint = 100 / POINTS_TO_DOLLAR_RATIO;
    const maxPointsCents = subtotalCents - couponDiscountCents;
    const pointsUsed = Math.min(requested, Math.floor(maxPointsCents / centsPerPoint));
    const pointsDiscountCents = Math.round(pointsUsed * centsPerPoint);

    const totalCents = Math.max(0, subtotalCents + shippingCents - couponDiscountCents - pointsDiscountCents);

    return {
        subtotalCents,
        shippingCents,
        couponDiscountCents,
        pointsUsed,
        pointsDiscountCents,
        totalCents,
        subtotal: fromCents(subtotalCents),
        shippingFee: fromCents(shippingCents),
        discount: fromCents(couponDiscountCents),
        pointsDiscount: fromCents(pointsDiscountCents),
        total: fromCents(totalCents),
    };
}

export interface StripeLineItem {
    quantity: number;
    price_data: {
        currency: "usd";
        unit_amount: number;
        product_data: { name: string };
    };
}

/**
 * Stripe Checkout amounts for an order: product lines + a shipping line, and the
 * voucher + Xu discount as one amount_off (in cents) for a one-off Stripe coupon.
 * Invariant: sum(line_items) - discountCents === totals.totalCents.
 */
export function buildStripeAmounts(lines: PricedLine[], totals: CheckoutTotals, shippingLabel = "Shipping") {
    const lineItems: StripeLineItem[] = lines.map((l) => ({
        quantity: l.quantity,
        price_data: { currency: "usd", unit_amount: toCents(l.unitPrice), product_data: { name: l.name } },
    }));
    if (totals.shippingCents > 0) {
        lineItems.push({
            quantity: 1,
            price_data: { currency: "usd", unit_amount: totals.shippingCents, product_data: { name: shippingLabel } },
        });
    }
    const grossCents = lineItems.reduce((s, li) => s + li.price_data.unit_amount * li.quantity, 0);
    const discountCents = totals.couponDiscountCents + totals.pointsDiscountCents;
    if (grossCents - discountCents !== totals.totalCents) {
        throw new Error(`Stripe amount mismatch: ${grossCents} - ${discountCents} != ${totals.totalCents}`);
    }
    return { lineItems, discountCents, chargeCents: grossCents - discountCents };
}

/** Split a string into chunks that fit Stripe's 500-char metadata value limit. */
export function chunkForMetadata(value: string, size = 490): Record<string, string> {
    if (value.length <= size) return { items: value };
    const out: Record<string, string> = {};
    let i = 0;
    for (let pos = 0; pos < value.length; pos += size, i++) out[`items_${i}`] = value.slice(pos, pos + size);
    out.itemChunks = String(i);
    return out;
}
