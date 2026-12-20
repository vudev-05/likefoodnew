/**
 * LIKEFOOD - MB Bank (thueapi.pro) payment confirmation, server-side only.
 */

import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { POINTS_PER_DOLLAR } from "@/lib/commerce";
import { expectedVndAmount, findMatchingTransfer, type BankTransaction } from "@/lib/payments/mbbank-match";

const THUEAPI_BASE = "https://thueapi.pro";

export async function getMbbankConfig() {
    const settings = await prisma.systemsetting.findMany({
        where: { key: { in: ["thueapi_token", "usd_to_vnd_rate"] } },
    });
    const map = Object.fromEntries(settings.map((s) => [s.key, s.value]));
    return {
        token: (map.thueapi_token || process.env.THUEAPI_TOKEN || "").trim(),
        rate: Number(map.usd_to_vnd_rate || process.env.USD_TO_VND_RATE || "25000"),
    };
}

/** Fetch recent MB Bank transactions from thueapi.pro. Throws on network/HTTP errors. */
export async function fetchMbbankTransactions(token: string): Promise<BankTransaction[] | null> {
    const res = await fetch(`${THUEAPI_BASE}/historyapimbbankv2/${token}`, {
        headers: { Accept: "application/json" },
        cache: "no-store",
    });
    if (!res.ok) throw new Error(`thueapi.pro returned ${res.status}`);
    const data = (await res.json()) as { status?: string; transactions?: BankTransaction[] };
    if (data.status !== "success" || !Array.isArray(data.transactions)) return null;
    return data.transactions;
}

export type ConfirmResult =
    | { status: "PAID"; transactionId?: string | number; amount?: number; alreadyPaid?: boolean }
    | { status: "PENDING"; expectedVnd: number }
    | { status: "NOT_FOUND" };

/**
 * Look the order's transfer up in the bank history and, if found, mark the order PAID and award
 * loyalty points (same rule as webhooks/bank and the Stripe webhook). Idempotent.
 */
export async function confirmMbbankOrder(
    orderId: number,
    transactions: BankTransaction[],
    rate: number
): Promise<ConfirmResult> {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) return { status: "NOT_FOUND" };
    if (order.paymentStatus === "PAID") return { status: "PAID", alreadyPaid: true };

    const expectedVnd = expectedVndAmount(order.total, rate);
    const matched = findMatchingTransfer(transactions, orderId, expectedVnd);
    if (!matched) return { status: "PENDING", expectedVnd };

    const reference = `MBBANK_${matched.transactionID}`;
    const applied = await prisma.$transaction(async (tx) => {
        // The same bank transfer must never pay two orders
        const used = await tx.transaction.findUnique({ where: { reference } });
        if (used) return false;

        const updated = await tx.order.updateMany({
            where: { id: orderId, paymentStatus: { not: "PAID" } },
            data: { paymentStatus: "PAID", status: "CONFIRMED", paymentIntentId: reference },
        });
        if (updated.count === 0) return false;

        await tx.transaction.create({
            data: {
                userId: order.userId,
                amount: matched.amount,
                type: "PURCHASE",
                status: "SUCCESS",
                method: "MBBANK",
                reference,
                note: `Payment for Order #${orderId}`,
            },
        });
        await tx.orderevent.create({
            data: { orderId, status: "CONFIRMED", note: `Thanh toán MB Bank thành công. Ref: ${reference}` },
        });

        const earnedPoints = Math.floor(order.subtotal * POINTS_PER_DOLLAR);
        if (earnedPoints > 0) {
            await tx.user.update({ where: { id: order.userId }, data: { points: { increment: earnedPoints } } });
            await tx.pointtransaction.create({
                data: {
                    userId: order.userId,
                    orderId,
                    amount: earnedPoints,
                    type: "EARN",
                    description: `Tích lũy từ đơn hàng #${orderId}`,
                },
            });
        }
        return true;
    });

    if (!applied) {
        const fresh = await prisma.order.findUnique({ where: { id: orderId }, select: { paymentStatus: true } });
        return fresh?.paymentStatus === "PAID" ? { status: "PAID", alreadyPaid: true } : { status: "PENDING", expectedVnd };
    }

    logger.info("MBBank payment verified", { orderId, transactionId: matched.transactionID, amount: matched.amount, context: "mbbank-verify" });

    try {
        const { createOrderNotification } = await import("@/lib/notifications");
        await createOrderNotification(order.userId, orderId, "CONFIRMED", order.total);
    } catch (e) {
        logger.error("MBBank: order notification failed", e as Error, { orderId });
    }

    return { status: "PAID", transactionId: matched.transactionID, amount: matched.amount };
}
