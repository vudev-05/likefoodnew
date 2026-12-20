/**
 * LIKEFOOD - MBBank Payment Verification via thueapi.pro
 *
 * GET  /api/payments/mbbank-verify?orderId=X  (order owner or admin) – polls the bank history.
 * POST /api/payments/mbbank-verify            (thueapi.pro webhook)   – the body is only a hint:
 *      the order id is read from it, then the transfer is re-checked against the bank history
 *      with the server's own token, so a forged request cannot mark an order as paid.
 *
 * An order is confirmed only when a transfer's description names that order
 * ("LIKEFOOD <id>") and its amount covers the order total (see lib/payments/mbbank-match.ts).
 */

import { isAdminRole } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { confirmMbbankOrder, fetchMbbankTransactions, getMbbankConfig } from "@/lib/payments/mbbank";
import { expectedVndAmount, extractOrderId } from "@/lib/payments/mbbank-match";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

export async function GET(req: NextRequest) {
    const lang = getRequestLanguage(req);
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const orderId = Number(new URL(req.url).searchParams.get("orderId"));
        if (!Number.isInteger(orderId) || orderId <= 0) {
            return NextResponse.json({ error: "orderId is required" }, { status: 400 });
        }

        const order = await prisma.order.findUnique({
            where: { id: orderId },
            select: { id: true, userId: true, total: true, paymentStatus: true },
        });
        const isAdmin = isAdminRole((session.user as { role?: string }).role);
        if (!order || (order.userId !== Number(session.user.id) && !isAdmin)) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        if (order.paymentStatus === "PAID") {
            return NextResponse.json({ status: "PAID", orderId, message: tr(lang, "Đơn hàng đã được thanh toán", "This order has already been paid") });
        }

        const { token, rate } = await getMbbankConfig();
        const expectedAmount = expectedVndAmount(order.total, rate);
        const expectedContent = `LIKEFOOD ${orderId}`;

        if (!token) {
            logger.warn("thueapi_token not configured", { context: "mbbank-verify" });
            return NextResponse.json({
                status: "NOT_CONFIGURED",
                message: tr(lang, "Chưa cấu hình API token thueapi.pro", "The thueapi.pro API token is not configured"),
                expectedAmount,
                expectedContent,
            });
        }

        let transactions;
        try {
            transactions = await fetchMbbankTransactions(token);
        } catch (fetchError) {
            logger.error("Failed to call thueapi.pro", fetchError as Error, { context: "mbbank-verify" });
            return NextResponse.json({
                status: "API_ERROR",
                message: tr(lang, "Không thể kết nối tới thueapi.pro. Vui lòng thử lại.", "Could not connect to thueapi.pro. Please try again."),
                expectedAmount,
                expectedContent,
            }, { status: 503 });
        }

        const result = transactions ? await confirmMbbankOrder(orderId, transactions, rate) : null;
        if (result?.status === "PAID") {
            return NextResponse.json({
                status: "PAID",
                orderId,
                transactionId: result.transactionId,
                amount: result.amount,
                message: tr(lang, "Thanh toán thành công!", "Payment successful!"),
            });
        }

        return NextResponse.json({
            status: "PENDING",
            message: tr(lang, "Chưa nhận được thanh toán. Vui lòng chuyển khoản đúng số tiền và nội dung.", "Payment not received yet. Please transfer the exact amount with the exact transfer description."),
            expectedAmount,
            expectedContent,
        });
    } catch (error) {
        logger.error("MBBank verify error", error as Error, { context: "mbbank-verify" });
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// POST: Webhook from thueapi.pro (push notification when payment arrives)
export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}));
        const { description, type } = body as { description?: string; type?: string };
        logger.info("thueapi.pro webhook received", { type, description, context: "mbbank-webhook" });

        if (type !== "IN" || !description) {
            return NextResponse.json({ received: true });
        }

        const orderId = extractOrderId(description);
        if (!orderId) {
            return NextResponse.json({ received: true, message: "No order ID found in description" });
        }

        const { token, rate } = await getMbbankConfig();
        if (!token) {
            return NextResponse.json({ received: true, message: "thueapi token not configured" });
        }

        // Never trust the webhook body: re-read the bank history with our own token.
        const transactions = await fetchMbbankTransactions(token);
        const result = transactions ? await confirmMbbankOrder(orderId, transactions, rate) : null;

        return NextResponse.json({
            received: true,
            message: result?.status === "PAID" ? "Payment confirmed" : "No matching transfer yet",
        });
    } catch (error) {
        logger.error("MBBank webhook error", error as Error, { context: "mbbank-webhook" });
        return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
    }
}
