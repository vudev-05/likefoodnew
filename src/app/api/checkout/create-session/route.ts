/**
 * LIKEFOOD - Checkout Session API
 *
 * Every payment method charges exactly what the checkout summary shows:
 *   total = subtotal + shipping - voucher - Xu (points), computed server-side in cents
 *   by src/lib/checkout-pricing.ts.
 * - Voucher: validated with the same rules as /api/vouchers/validate, consumed atomically
 *   (Stripe: consumed by the webhook after payment).
 * - Xu: balance checked and deducted atomically (Stripe: reserved now, restored by the
 *   webhook when the session expires).
 */

import { NextRequest, NextResponse } from "next/server";
import { getRequestLanguage, tr, type Lang } from "@/lib/i18n/server";
import { getServerSession } from "next-auth";
import type { Prisma } from "@/generated/client";
import { authOptions } from "@/lib/auth";
import { getStripe } from "@/lib/stripe";
import prisma from "@/lib/prisma";
import { effectivePrice, getActiveFlashPrices } from "@/lib/ai/catalog";
import { logger } from "@/lib/logger";
import { getShippingFeeUsd } from "@/lib/commerce";
import { checkoutRateLimit, getRateLimitIdentifier, applyRateLimit } from "@/lib/ratelimit";
import { createVNPayUrl } from "@/lib/payments/vnpay";
import { createMoMoRequest } from "@/lib/payments/momo";
import {
    buildStripeAmounts,
    CheckoutError,
    chunkForMetadata,
    computeCheckoutTotals,
    computeCouponDiscount,
    STRIPE_MIN_CHARGE_CENTS,
    type PricedLine,
} from "@/lib/checkout-pricing";

const MAX_QTY_PER_LINE = 999;

interface CheckoutItem {
    productId: string | number;
    variantId?: string | number | null;
    quantity: number;
}

export async function POST(req: NextRequest) {
    const lang = getRequestLanguage(req);
    try {
        const authSession = await getServerSession(authOptions);
        if (!authSession?.user?.id) {
            return NextResponse.json({ error: tr(lang, "Vui lòng đăng nhập để thanh toán", "Please sign in to check out") }, { status: 401 });
        }

        const identifier = getRateLimitIdentifier(req, String(authSession.user.id));
        const rateResult = await applyRateLimit(identifier, checkoutRateLimit);
        if (!rateResult.success && rateResult.error) return rateResult.error;

        const body = await req.json();
        const {
            items, shippingAddress, shippingCity, shippingZipCode, shippingPhone,
            shippingMethod = "standard", paymentMethod = "STRIPE", fullName,
            couponCode, pointsToUse = 0, notes,
        } = body as {
            items: CheckoutItem[]; shippingAddress?: string; shippingCity?: string; shippingZipCode?: string;
            shippingPhone?: string; shippingMethod?: string; paymentMethod?: string; fullName?: string;
            couponCode?: string | null; pointsToUse?: number; notes?: string;
        };

        const userId = Number(authSession.user.id);
        logger.info("Checkout request received", { paymentMethod, userId, itemCount: items?.length });

        if (!items || !Array.isArray(items) || items.length === 0) return NextResponse.json({ error: tr(lang, "Giỏ hàng trống", "Your cart is empty") }, { status: 400 });
        if (!shippingPhone) return NextResponse.json({ error: tr(lang, "Vui lòng nhập số điện thoại", "Please enter your phone number") }, { status: 400 });
        for (const item of items) {
            const qty = Number(item?.quantity);
            if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_LINE || !Number.isInteger(Number(item?.productId))) {
                return NextResponse.json({ error: tr(lang, "Số lượng sản phẩm không hợp lệ", "Invalid product quantity") }, { status: 400 });
            }
        }

        // ── 1. Price every line from the DB (never trust client prices) ──
        const productIds = [...new Set(items.map((i) => Number(i.productId)))];
        const products = await prisma.product.findMany({ where: { id: { in: productIds }, isDeleted: false } });
        const productMap = new Map(products.map((p) => [p.id, p]));
        const variantIds = items.map((i) => (i.variantId ? Number(i.variantId) : null)).filter((v): v is number => !!v);
        const variants = variantIds.length
            ? await prisma.productvariant.findMany({ where: { id: { in: variantIds } } })
            : [];
        const variantMap = new Map(variants.map((v) => [v.id, v]));
        const flashPrices = await getActiveFlashPrices(products.map((p) => p.id));

        const now = new Date();
        const lines: PricedLine[] = [];
        for (const item of items) {
            const product = productMap.get(Number(item.productId));
            if (!product) {
                return NextResponse.json({ error: tr(lang, `Sản phẩm #${item.productId} không còn bán`, `Product #${item.productId} is no longer available`) }, { status: 400 });
            }
            const variant = item.variantId ? variantMap.get(Number(item.variantId)) : null;
            if (item.variantId && (!variant || variant.productId !== product.id || !variant.isActive)) {
                return NextResponse.json({ error: tr(lang, `Phân loại của "${product.name}" không hợp lệ`, `Invalid option for "${product.name}"`) }, { status: 400 });
            }
            // Same rule as /api/cart and the product page: active flash price, else sale price
            // inside its window (open-ended bounds allowed), else the regular price.
            const basePrice = effectivePrice(product, flashPrices.get(product.id), now);
            const variantLabel = variant ? [variant.weight, variant.flavor].filter(Boolean).join(" / ") : "";
            lines.push({
                productId: product.id,
                variantId: variant ? variant.id : null,
                quantity: Number(item.quantity),
                // Same rule as /api/cart and /api/orders: base (or sale) price + variant adjustment
                unitPrice: basePrice + (variant?.priceAdjustment ?? 0),
                name: variantLabel ? `${product.name} - ${variantLabel}` : product.name,
            });
        }

        const subtotalUsd = lines.reduce((s, l) => s + Math.round(l.unitPrice * 100) * l.quantity, 0) / 100;
        const shippingFeeUsd = getShippingFeeUsd(subtotalUsd, shippingMethod);

        // ── 2. Voucher (same rules as /api/vouchers/validate) ──
        let coupon: { id: number; code: string } | null = null;
        let couponDiscount = 0;
        if (couponCode && typeof couponCode === "string" && couponCode.trim()) {
            const found = await prisma.coupon.findUnique({ where: { code: couponCode.trim().toUpperCase() } });
            if (!found) throw new CheckoutError(tr(lang, "Mã giảm giá không tồn tại", "Coupon code not found"));
            couponDiscount = computeCouponDiscount(found, subtotalUsd, now, lang);
            const userVoucher = await prisma.uservoucher.findUnique({
                where: { userId_couponId: { userId, couponId: found.id } },
            });
            if (!userVoucher) throw new CheckoutError(tr(lang, "Bạn chưa lưu mã giảm giá này", "You haven't saved this coupon"));
            if (userVoucher.status === "USED") throw new CheckoutError(tr(lang, "Bạn đã sử dụng mã giảm giá này rồi", "You have already used this coupon"));
            coupon = { id: found.id, code: found.code };
        }

        // ── 3. Xu (points) balance ──
        const pointsRequested = Math.floor(Number(pointsToUse) || 0);
        let pointsBalance = 0;
        if (pointsRequested !== 0) {
            const u = await prisma.user.findUnique({ where: { id: userId }, select: { points: true } });
            pointsBalance = u?.points ?? 0;
        }

        const totals = computeCheckoutTotals({
            lines,
            shippingFee: shippingFeeUsd,
            couponDiscount,
            pointsRequested,
            pointsBalance,
        }, lang);

        const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

        const createOrder = (opts: {
            status: string; paymentMethod: string; paymentStatus: string;
            consumeVoucher: boolean; deductPoints: boolean; clearCart: boolean;
        }) =>
            prisma.$transaction(async (tx) => {
                if (opts.deductPoints && totals.pointsUsed > 0) {
                    await deductPoints(tx, userId, totals.pointsUsed, lang);
                }
                if (opts.consumeVoucher && coupon) {
                    await consumeVoucher(tx, userId, coupon.id, lang);
                }
                const order = await tx.order.create({
                    data: {
                        userId,
                        status: opts.status,
                        subtotal: totals.subtotal,
                        shippingFee: totals.shippingFee,
                        discount: totals.discount,
                        pointsUsed: totals.pointsUsed > 0 ? totals.pointsUsed : null,
                        pointsDiscount: totals.pointsDiscount > 0 ? totals.pointsDiscount : null,
                        total: totals.total,
                        couponId: coupon?.id ?? null,
                        couponCode: coupon?.code ?? null,
                        paymentMethod: opts.paymentMethod,
                        paymentStatus: opts.paymentStatus,
                        shippingAddress, shippingCity, shippingZipCode, shippingPhone, shippingMethod,
                        notes: notes || null,
                        orderItems: {
                            create: lines.map((l) => ({
                                productId: l.productId,
                                variantId: l.variantId,
                                quantity: l.quantity,
                                price: l.unitPrice,
                                nameSnapshot: l.name,
                            })),
                        },
                    },
                });
                if (opts.deductPoints && totals.pointsUsed > 0) {
                    await tx.pointtransaction.create({
                        data: {
                            userId,
                            orderId: order.id,
                            amount: -totals.pointsUsed,
                            type: "SPEND",
                            description: `Sử dụng cho đơn hàng #${order.id}`,
                        },
                    });
                }
                if (opts.clearCart) {
                    await tx.cartitem.deleteMany({ where: { cart: { userId } } });
                }
                return order;
            });

        // ── Free order (fully covered by voucher / Xu) ──
        if (totals.totalCents <= 0) {
            const order = await createOrder({
                status: "CONFIRMED", paymentMethod: "FREE", paymentStatus: "PAID",
                consumeVoucher: true, deductPoints: true, clearCart: true,
            });
            return NextResponse.json({ url: `${appUrl}/order-success?orderId=${order.id}`, free: true });
        }

        // ── Offline / redirect payment methods: order is created now ──
        if (paymentMethod === "COD") {
            const order = await createOrder({
                status: "PENDING", paymentMethod, paymentStatus: "UNPAID",
                consumeVoucher: true, deductPoints: true, clearCart: true,
            });
            return NextResponse.json({ url: `${appUrl}/order-success?orderId=${order.id}&method=${paymentMethod}` });
        }

        if (paymentMethod === "VNPAY") {
            const order = await createOrder({
                status: "PENDING", paymentMethod, paymentStatus: "UNPAID",
                consumeVoucher: true, deductPoints: true, clearCart: false,
            });
            const ipAddr = req.headers.get("x-forwarded-for") || "127.0.0.1";
            const vnpayUrl = createVNPayUrl(String(order.id), totals.total, `Thanh toan don hang ${order.id}`, `${appUrl}/api/checkout/vnpay-return`, ipAddr);
            return NextResponse.json({ url: vnpayUrl });
        }

        if (paymentMethod === "MOMO") {
            const order = await createOrder({
                status: "PENDING", paymentMethod, paymentStatus: "UNPAID",
                consumeVoucher: true, deductPoints: true, clearCart: false,
            });
            const momoUrl = await createMoMoRequest(String(order.id), totals.total, `Thanh toan don hang ${order.id}`, `${appUrl}/api/checkout/momo-return`, `${appUrl}/api/checkout/momo-ipn`);
            return NextResponse.json({ url: momoUrl || `${appUrl}/order-success?orderId=${order.id}&method=MOMO_FAIL` });
        }

        if (paymentMethod === "MBBANK") {
            const order = await createOrder({
                status: "PENDING", paymentMethod: "MBBANK", paymentStatus: "UNPAID",
                consumeVoucher: true, deductPoints: true, clearCart: false,
            });
            logger.info("MBBank order created, redirecting to payment page", { orderId: order.id, total: totals.total });
            return NextResponse.json({ url: `${appUrl}/mbbank-payment?orderId=${order.id}` });
        }

        // ── Stripe ──
        const stripeKey = process.env.STRIPE_SECRET_KEY || "";
        const isPlaceholder = stripeKey.includes("placeholder") || stripeKey === "" || stripeKey.includes("sk_test_...");

        if (isPlaceholder && process.env.NODE_ENV === "development") {
            logger.info("Demo Mode Active: Redirecting to success page", { userId });
            const order = await createOrder({
                status: "CONFIRMED", paymentMethod: "STRIPE_DEMO", paymentStatus: "PAID",
                consumeVoucher: true, deductPoints: true, clearCart: true,
            });
            return NextResponse.json({ url: `${appUrl}/order-success?orderId=${order.id}&method=STRIPE&demo=true` });
        }

        if (totals.totalCents < STRIPE_MIN_CHARGE_CENTS) {
            throw new CheckoutError(tr(lang, "Thanh toán thẻ yêu cầu tối thiểu $0.50. Vui lòng dùng ít Xu hơn hoặc chọn phương thức khác.", "Card payments require at least $0.50. Please use fewer Xu or choose another payment method."));
        }

        const stripeClient = await getStripe();
        const { lineItems, discountCents, chargeCents } = buildStripeAmounts(lines, totals, shippingLabel(shippingMethod));

        // Reserve Xu now so they cannot be spent twice; the webhook restores them if the session expires.
        let pointsTxId: number | null = null;
        if (totals.pointsUsed > 0) {
            pointsTxId = await prisma.$transaction(async (tx) => {
                await deductPoints(tx, userId, totals.pointsUsed, lang);
                const ptx = await tx.pointtransaction.create({
                    data: { userId, amount: -totals.pointsUsed, type: "SPEND", description: "Giữ Xu cho thanh toán Stripe" },
                });
                return ptx.id;
            });
        }

        try {
            let discounts: { coupon: string }[] | undefined;
            if (discountCents > 0) {
                const label = [
                    coupon ? `Voucher ${coupon.code}` : null,
                    totals.pointsUsed > 0 ? `${totals.pointsUsed} Xu` : null,
                ].filter(Boolean).join(" + ");
                const stripeCoupon = await stripeClient.coupons.create({
                    amount_off: discountCents,
                    currency: "usd",
                    duration: "once",
                    max_redemptions: 1,
                    name: label.slice(0, 40),
                });
                discounts = [{ coupon: stripeCoupon.id }];
            }

            const itemsJson = JSON.stringify(lines.map((l) => ({ pid: l.productId, vid: l.variantId, qty: l.quantity, price: l.unitPrice, name: l.name })));

            const session = await stripeClient.checkout.sessions.create({
                mode: "payment",
                line_items: lineItems,
                ...(discounts ? { discounts } : {}),
                // Shortest lifetime Stripe allows, so reserved Xu come back quickly when the customer abandons.
                expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
                success_url: `${appUrl}/order-success?session_id={CHECKOUT_SESSION_ID}`,
                cancel_url: `${appUrl}/checkout`,
                metadata: {
                    userId: String(userId),
                    fullName: (fullName || "").slice(0, 200),
                    shippingAddress: (shippingAddress || "").slice(0, 490),
                    shippingCity: shippingCity || "",
                    shippingZipCode: shippingZipCode || "",
                    shippingPhone: shippingPhone || "",
                    shippingMethod: shippingMethod || "standard",
                    notes: (notes || "").slice(0, 490),
                    subtotal: String(totals.subtotal),
                    shippingFee: String(totals.shippingFee),
                    discount: String(totals.discount),
                    couponCode: coupon?.code || "",
                    pointsToUse: String(totals.pointsUsed),
                    pointsDiscount: String(totals.pointsDiscount),
                    pointsReserved: totals.pointsUsed > 0 ? "1" : "0",
                    pointsTxId: pointsTxId ? String(pointsTxId) : "",
                    total: String(totals.total),
                    chargeCents: String(chargeCents),
                    ...chunkForMetadata(itemsJson),
                },
            });

            logger.info("Checkout session created", { paymentMethod, sessionId: session.id, chargeCents });
            return NextResponse.json({ url: session.url });
        } catch (stripeErr) {
            // Give reserved Xu back if Stripe never got a session
            if (totals.pointsUsed > 0) {
                await refundPoints(userId, totals.pointsUsed, "Hoàn Xu do không tạo được phiên thanh toán Stripe").catch((e) =>
                    logger.error("Failed to restore reserved points", e as Error, { userId })
                );
            }
            throw stripeErr;
        }
    } catch (error: any) {
        if (error instanceof CheckoutError) {
            return NextResponse.json({ error: error.message }, { status: error.status });
        }
        const isStripeError = error?.type?.startsWith("Stripe");
        const errorMessage = isStripeError
            ? `Stripe Configuration Error: ${error.message}. Please check your API keys in .env or Admin Dashboard.`
            : (error?.message || tr(lang, "Đã xảy ra lỗi khi thanh toán", "Internal server error during checkout"));

        logger.error("Checkout error", error, { message: error?.message, stack: error?.stack });

        return NextResponse.json({
            error: isStripeError ? tr(lang, "Lỗi cấu hình thanh toán", "Payment Configuration Error") : tr(lang, "Thanh toán thất bại", "Checkout failed"),
            message: errorMessage,
            code: error?.code || "INTERNAL_ERROR",
        }, { status: isStripeError ? 400 : 500 });
    }
}

function shippingLabel(method: string | undefined) {
    switch (method) {
        case "express": return "Shipping (Express)";
        case "overnight": return "Shipping (Overnight)";
        default: return "Shipping (Standard)";
    }
}

/** Atomic check-and-decrement: fails if the balance dropped below `points` meanwhile. */
async function deductPoints(tx: Prisma.TransactionClient, userId: number, points: number, lang: Lang = "vi") {
    const updated = await tx.user.updateMany({
        where: { id: userId, points: { gte: points } },
        data: { points: { decrement: points } },
    });
    if (updated.count === 0) throw new CheckoutError(tr(lang, "Số dư LIKEFOOD Xu không đủ", "Not enough LIKEFOOD Xu"));
}

/** Mark the user's voucher USED (once only) and count one use on the coupon, respecting usageLimit. */
async function consumeVoucher(tx: Prisma.TransactionClient, userId: number, couponId: number, lang: Lang = "vi") {
    const marked = await tx.uservoucher.updateMany({
        where: { userId, couponId, status: { not: "USED" } },
        data: { status: "USED", usedAt: new Date() },
    });
    if (marked.count === 0) throw new CheckoutError(tr(lang, "Bạn đã sử dụng mã giảm giá này rồi", "You have already used this coupon"));
    const c = await tx.coupon.findUnique({ where: { id: couponId }, select: { usageLimit: true } });
    const bumped = await tx.coupon.updateMany({
        where: c?.usageLimit ? { id: couponId, usedCount: { lt: c.usageLimit } } : { id: couponId },
        data: { usedCount: { increment: 1 } },
    });
    if (bumped.count === 0) throw new CheckoutError(tr(lang, "Mã giảm giá đã hết lượt sử dụng", "This coupon has reached its usage limit"));
}

async function refundPoints(userId: number, points: number, description: string) {
    await prisma.$transaction([
        prisma.user.update({ where: { id: userId }, data: { points: { increment: points } } }),
        prisma.pointtransaction.create({ data: { userId, amount: points, type: "EARN", description } }),
    ]);
}
