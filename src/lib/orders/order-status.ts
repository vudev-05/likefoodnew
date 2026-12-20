/**
 * LIKEFOOD - Order status service (server only)
 *
 * One place for every order status / payment status change made by an admin (or the system on
 * the admin's behalf, e.g. refund approval). Enforces the state machines in
 * src/lib/order-state-machine.ts and runs the side effects:
 *   - CANCELLED / REFUNDED: restore stock (only if this order really deducted it), refund Xu
 *     (pointsUsed), give the voucher back (coupon usedCount + uservoucher)
 *   - customer notification, referral events, review invite, Telegram
 *
 * Stock deduction by creation path (verified in code):
 *   /api/orders, /api/orders/guest, /api/orders/pickup, Stripe webhook  -> deduct stock at creation
 *   /api/checkout/create-session (COD, VNPAY, MOMO, MBBANK, FREE, STRIPE_DEMO) -> NO deduction
 * The deducting paths write a creation orderevent with one of ORDER_CREATION_NOTES; create-session
 * writes none. Restorations append STOCK_RESTORED_MARKER so stock is never restored twice.
 */

import type { Prisma, order as OrderRow } from "@/generated/client";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { ORDER_STATUS, ORDER_STATUS_VALUES, normalizeOrderStatus, type OrderStatus } from "@/lib/commerce";
import { isValidOrderTransition, isValidPaymentTransition, PAYMENT_STATUSES } from "@/lib/order-state-machine";
import { createOrderNotification } from "@/lib/notifications";
import { onOrderCompleted, onOrderRefunded } from "@/lib/referral/events.service";
import { notifyOrderStatusChange } from "@/lib/telegram";
import { sendReviewInviteForOrder } from "@/lib/reviews/invite";
import { tr, type Lang } from "@/lib/i18n/server";

type Tx = Prisma.TransactionClient;

/** Notes of the creation orderevent written by the order-creation paths that DEDUCT stock. */
export const ORDER_CREATION_NOTES = {
    /** /api/orders */
    STANDARD: "Order created",
    /** /api/orders/guest */
    GUEST: "Guest order created",
    /** /api/orders/pickup */
    PICKUP: "Đơn hàng nhận tại cửa hàng đã được tạo — chờ khách đến nhận",
    /** /api/webhooks/stripe (checkout.session.completed) */
    STRIPE: "Đơn hàng được tạo sau khi thanh toán Stripe thành công",
} as const;

/** Optional explicit marker a creation path can put in its event note when it deducts stock. */
export const STOCK_DEDUCTED_MARKER = "[STOCK_DEDUCTED]";
export const STOCK_RESTORED_MARKER = "[STOCK_RESTORED]";
export const POINTS_REFUNDED_MARKER = "[POINTS_REFUNDED]";
export const VOUCHER_RESTORED_MARKER = "[VOUCHER_RESTORED]";

const CREATION_NOTE_PREFIXES = [
    ORDER_CREATION_NOTES.STANDARD,
    ORDER_CREATION_NOTES.GUEST,
    // Prefix match tolerates small wording changes after the dash
    "Đơn hàng nhận tại cửa hàng đã được tạo",
    "Đơn hàng được tạo sau khi thanh toán Stripe",
];

export type RestorableOrder = {
    id: number;
    userId: number;
    pointsUsed: number | null;
    couponId: number | null;
    couponCode: string | null;
    orderItems: Array<{ productId: number; variantId: number | null; quantity: number }>;
};

export type RestoreSummary = {
    stockRestored: boolean;
    pointsRefunded: number;
    voucherRestored: boolean;
};

/** Inspect the order's timeline: did creation deduct stock, and was anything already restored? */
async function readRestoreState(tx: Tx, orderId: number) {
    const events = await tx.orderevent.findMany({ where: { orderId }, select: { note: true } });
    let deducted = false;
    let stockRestored = false;
    let pointsRefunded = false;
    let voucherRestored = false;
    for (const { note } of events) {
        const n = note ?? "";
        if (n.includes(STOCK_DEDUCTED_MARKER) || CREATION_NOTE_PREFIXES.some((p) => n.startsWith(p))) deducted = true;
        if (n.includes(STOCK_RESTORED_MARKER)) stockRestored = true;
        if (n.includes(POINTS_REFUNDED_MARKER)) pointsRefunded = true;
        if (n.includes(VOUCHER_RESTORED_MARKER)) voucherRestored = true;
    }
    return { deducted, stockRestored, pointsRefunded, voucherRestored };
}

/** True if creating this order deducted stock and it has not been restored yet. */
export async function wasStockDeducted(orderId: number, tx: Tx = prisma): Promise<boolean> {
    const s = await readRestoreState(tx, orderId);
    return s.deducted && !s.stockRestored;
}

/**
 * Give back what the order consumed (stock, Xu, voucher) and write ONE orderevent for the
 * status change, with restore markers appended to its note. Must run inside a transaction.
 * Idempotent: each resource is restored at most once per order.
 */
export async function restoreOrderResources(
    tx: Tx,
    order: RestorableOrder,
    event: { status: string; note: string },
    lang: Lang = "vi"
): Promise<RestoreSummary> {
    const state = await readRestoreState(tx, order.id);
    const markers: string[] = [];
    const details: string[] = [];
    const summary: RestoreSummary = { stockRestored: false, pointsRefunded: 0, voucherRestored: false };

    // 1. Stock — only when this order's creation path actually deducted it
    if (state.deducted && !state.stockRestored && order.orderItems.length > 0) {
        for (const item of order.orderItems) {
            const qty = Math.max(0, Math.floor(item.quantity));
            if (qty === 0) continue;
            // soldCount never goes below 0
            const dec = await tx.product.updateMany({
                where: { id: item.productId, soldCount: { gte: qty } },
                data: { inventory: { increment: qty }, soldCount: { decrement: qty } },
            });
            if (dec.count === 0) {
                await tx.product.updateMany({
                    where: { id: item.productId },
                    data: { inventory: { increment: qty }, soldCount: 0 },
                });
            }
            if (item.variantId) {
                await tx.productvariant.updateMany({
                    where: { id: item.variantId },
                    data: { stock: { increment: qty } },
                });
            }
        }
        summary.stockRestored = true;
        markers.push(STOCK_RESTORED_MARKER);
        details.push(tr(lang, "đã hoàn kho", "stock restored"));
    }

    // 2. Xu (points) spent on the order
    const pointsUsed = Math.max(0, Math.floor(order.pointsUsed ?? 0));
    if (pointsUsed > 0 && !state.pointsRefunded) {
        const already = await tx.pointtransaction.findFirst({
            where: { orderId: order.id, type: "REFUND" },
            select: { id: true },
        });
        if (!already) {
            await tx.user.update({ where: { id: order.userId }, data: { points: { increment: pointsUsed } } });
            await tx.pointtransaction.create({
                data: {
                    userId: order.userId,
                    orderId: order.id,
                    amount: pointsUsed,
                    type: "REFUND",
                    description: `Hoàn ${pointsUsed} Xu từ đơn hàng #${order.id}`,
                },
            });
            summary.pointsRefunded = pointsUsed;
            markers.push(POINTS_REFUNDED_MARKER);
            details.push(tr(lang, `đã hoàn ${pointsUsed} Xu`, `refunded ${pointsUsed} Xu`));
        }
    }

    // 3. Voucher: give the customer's voucher back and release one coupon use
    if ((order.couponId || order.couponCode) && !state.voucherRestored) {
        const coupon = order.couponId
            ? await tx.coupon.findUnique({ where: { id: order.couponId }, select: { id: true } })
            : await tx.coupon.findUnique({ where: { code: String(order.couponCode).trim().toUpperCase() }, select: { id: true } });
        if (coupon) {
            const released = await tx.uservoucher.updateMany({
                where: { userId: order.userId, couponId: coupon.id, status: "USED" },
                data: { status: "CLAIMED", usedAt: null },
            });
            // Only count the use back if this customer's voucher was really consumed
            if (released.count > 0) {
                await tx.coupon.updateMany({
                    where: { id: coupon.id, usedCount: { gt: 0 } },
                    data: { usedCount: { decrement: 1 } },
                });
                summary.voucherRestored = true;
                markers.push(VOUCHER_RESTORED_MARKER);
                details.push(tr(lang, "đã trả lại voucher", "voucher returned"));
            }
        }
    }

    const note = [event.note, details.length ? `(${details.join(", ")})` : "", markers.join(" ")]
        .filter(Boolean)
        .join(" ");
    await tx.orderevent.create({ data: { orderId: order.id, status: event.status, note } });

    return summary;
}

// ─── Status change ───────────────────────────────────────────

export type ChangeOrderStatusInput = {
    orderId: number;
    /** New order status; omit (or send the current one) to change payment / tracking only. */
    status?: string | null;
    paymentStatus?: string | null;
    trackingCode?: string | null;
    carrier?: string | null;
    /** Free-text note: appended to order.notes (timestamped) and used as the timeline note. */
    note?: string | null;
    /** Overrides the timeline note without touching order.notes. */
    eventNote?: string | null;
    lang?: Lang;
    /** Used in referral / log messages, e.g. "admin", "refund-request #12". */
    actor?: string;
};

export type ChangeOrderStatusResult =
    | {
        ok: true;
        order: OrderRow;
        previousStatus: OrderStatus;
        status: OrderStatus;
        statusChanged: boolean;
        paymentStatusChanged: boolean;
        restored: RestoreSummary | null;
    }
    | { ok: false; httpStatus: number; error: string };

class OrderConflictError extends Error {}

const RESTORING_STATUSES: OrderStatus[] = [ORDER_STATUS.CANCELLED, ORDER_STATUS.REFUNDED];

export async function changeOrderStatus(input: ChangeOrderStatusInput): Promise<ChangeOrderStatusResult> {
    const lang: Lang = input.lang ?? "vi";
    const orderId = Number(input.orderId);
    if (!Number.isInteger(orderId) || orderId <= 0) {
        return { ok: false, httpStatus: 400, error: tr(lang, "Mã đơn hàng không hợp lệ", "Invalid order ID") };
    }

    const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: { orderItems: { select: { productId: true, variantId: true, quantity: true } } },
    });
    if (!order) {
        return { ok: false, httpStatus: 404, error: tr(lang, "Đơn hàng không tồn tại", "Order not found") };
    }

    const previousStatus = normalizeOrderStatus(order.status);
    const requested = typeof input.status === "string" && input.status.trim() ? normalizeOrderStatus(input.status) : null;
    if (requested && !ORDER_STATUS_VALUES.includes(requested)) {
        return {
            ok: false,
            httpStatus: 400,
            error: tr(
                lang,
                `Trạng thái không hợp lệ. Chỉ chấp nhận: ${ORDER_STATUS_VALUES.join(", ")}`,
                `Invalid status. Allowed: ${ORDER_STATUS_VALUES.join(", ")}`
            ),
        };
    }
    const status = requested ?? previousStatus;
    const statusChanged = status !== previousStatus;

    if (statusChanged) {
        const transition = isValidOrderTransition(previousStatus, status);
        if (!transition.valid) {
            return {
                ok: false,
                httpStatus: 400,
                error: tr(
                    lang,
                    transition.reason || "Không thể chuyển trạng thái đơn hàng",
                    `Cannot change the order from ${previousStatus} to ${status}`
                ),
            };
        }
    }

    // Payment status (own state machine; a payment-only change never trips the order state machine)
    const previousPayment = (order.paymentStatus || "UNPAID").toUpperCase();
    let paymentStatus = typeof input.paymentStatus === "string" && input.paymentStatus.trim()
        ? input.paymentStatus.trim().toUpperCase()
        : null;
    if (paymentStatus && !(PAYMENT_STATUSES as readonly string[]).includes(paymentStatus)) {
        return {
            ok: false,
            httpStatus: 400,
            error: tr(
                lang,
                `Trạng thái thanh toán không hợp lệ. Chỉ chấp nhận: ${PAYMENT_STATUSES.join(", ")}`,
                `Invalid payment status. Allowed: ${PAYMENT_STATUSES.join(", ")}`
            ),
        };
    }
    // A refunded order that had been paid is refunded on the payment side too
    if (!paymentStatus && statusChanged && status === ORDER_STATUS.REFUNDED
        && (previousPayment === "PAID" || previousPayment === "PARTIALLY_REFUNDED")) {
        paymentStatus = "REFUNDED";
    }
    const paymentStatusChanged = !!paymentStatus && paymentStatus !== previousPayment;
    if (paymentStatusChanged) {
        const pt = isValidPaymentTransition(previousPayment, paymentStatus!);
        if (!pt.valid) {
            return {
                ok: false,
                httpStatus: 400,
                error: tr(
                    lang,
                    pt.reason || "Không thể đổi trạng thái thanh toán",
                    `Cannot change the payment status from ${previousPayment} to ${paymentStatus}`
                ),
            };
        }
    }

    const trackingCode = input.trackingCode?.trim() || null;
    const carrier = input.carrier?.trim() || null;
    const note = input.note?.trim() || "";

    if (!statusChanged && !paymentStatusChanged && !trackingCode && !carrier && !note) {
        return {
            ok: false,
            httpStatus: 400,
            error: tr(
                lang,
                `Đơn hàng đã ở trạng thái "${previousStatus}" — không có gì để cập nhật`,
                `The order is already "${previousStatus}" — nothing to update`
            ),
        };
    }

    const data: Prisma.orderUncheckedUpdateManyInput = {};
    if (statusChanged) {
        data.status = status;
        if (status === ORDER_STATUS.SHIPPING) data.shippedAt = order.shippedAt || new Date();
        if (status === ORDER_STATUS.DELIVERED || status === ORDER_STATUS.COMPLETED) {
            data.deliveredAt = order.deliveredAt || new Date();
        }
    }
    if (paymentStatusChanged) data.paymentStatus = paymentStatus!;
    if (trackingCode) data.trackingCode = trackingCode;
    if (carrier) data.carrier = carrier;
    if (note) {
        const stamped = `[${new Date().toISOString()}] ${note}`;
        data.notes = order.notes ? `${order.notes}\n${stamped}` : stamped;
    }

    const defaultStatusNote = tr(
        lang,
        `Trạng thái đổi từ ${previousStatus} sang ${status}`,
        `Status changed from ${previousStatus} to ${status}`
    );
    const eventNote = input.eventNote?.trim() || note || defaultStatusNote;

    let restored: RestoreSummary | null = null;
    try {
        await prisma.$transaction(async (tx) => {
            // Optimistic lock: fail if someone else changed the order meanwhile
            const updated = await tx.order.updateMany({
                where: { id: orderId, status: order.status, paymentStatus: order.paymentStatus },
                data,
            });
            if (updated.count === 0) throw new OrderConflictError();

            if (statusChanged && RESTORING_STATUSES.includes(status)) {
                restored = await restoreOrderResources(tx, order, { status, note: eventNote }, lang);
            } else if (statusChanged) {
                await tx.orderevent.create({ data: { orderId, status, note: eventNote } });
            }

            if (paymentStatusChanged) {
                await tx.orderevent.create({
                    data: {
                        orderId,
                        status,
                        note: tr(
                            lang,
                            `Thanh toán: ${previousPayment} → ${paymentStatus}`,
                            `Payment: ${previousPayment} → ${paymentStatus}`
                        ),
                    },
                });
            }

            if (!statusChanged && !paymentStatusChanged && (trackingCode || carrier)) {
                await tx.orderevent.create({
                    data: {
                        orderId,
                        status,
                        note: tr(
                            lang,
                            `Cập nhật vận chuyển${carrier ? `: ${carrier}` : ""}${trackingCode ? ` — mã vận đơn ${trackingCode}` : ""}`,
                            `Shipping updated${carrier ? `: ${carrier}` : ""}${trackingCode ? ` — tracking ${trackingCode}` : ""}`
                        ),
                    },
                });
            }
        });
    } catch (error) {
        if (error instanceof OrderConflictError) {
            return {
                ok: false,
                httpStatus: 409,
                error: tr(
                    lang,
                    "Đơn hàng vừa được cập nhật bởi người khác. Vui lòng tải lại và thử lại.",
                    "The order was just updated by someone else. Please reload and try again."
                ),
            };
        }
        throw error;
    }

    const updatedOrder = (await prisma.order.findUnique({ where: { id: orderId } }))!;

    if (statusChanged) {
        await runStatusSideEffects({
            orderId,
            userId: order.userId,
            total: order.total,
            previousStatus,
            status,
            actor: input.actor || "admin",
        });
    }

    return {
        ok: true,
        order: { ...updatedOrder, status: normalizeOrderStatus(updatedOrder.status) },
        previousStatus,
        status,
        statusChanged,
        paymentStatusChanged,
        restored,
    };
}

/** Post-commit side effects of a status change. Never throws. */
async function runStatusSideEffects(p: {
    orderId: number;
    userId: number;
    total: number;
    previousStatus: OrderStatus;
    status: OrderStatus;
    actor: string;
}) {
    const { orderId, userId, total, previousStatus, status, actor } = p;

    try {
        await createOrderNotification(userId, orderId, status, total);
    } catch (e) {
        logger.error("Failed to send order notification", e as Error, { context: "order-status", orderId });
    }

    // Referral: commissions on completion, voided on cancel/refund (both idempotent)
    try {
        if (status === ORDER_STATUS.COMPLETED) {
            await onOrderCompleted(orderId);
        } else if (status === ORDER_STATUS.CANCELLED || status === ORDER_STATUS.REFUNDED) {
            await onOrderRefunded(orderId, `Order ${status.toLowerCase()} by ${actor}`);
        }
    } catch (e) {
        logger.error("Referral event processing failed", e as Error, { context: "referral-event", orderId });
    }

    // Review invite once, when the order first becomes DELIVERED (fire-and-forget, never throws)
    if (status === ORDER_STATUS.DELIVERED) {
        void sendReviewInviteForOrder(orderId);
    }

    try {
        const customer = await prisma.user.findUnique({ where: { id: userId }, select: { name: true, email: true } });
        notifyOrderStatusChange({
            orderId,
            oldStatus: previousStatus,
            newStatus: status,
            customerName: customer?.name || undefined,
            customerEmail: customer?.email || undefined,
        }).catch(() => {});
    } catch {
        // Telegram is best-effort
    }
}
