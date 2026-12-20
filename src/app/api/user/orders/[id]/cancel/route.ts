/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { createOrderNotification } from "@/lib/notifications";
import prisma from "@/lib/prisma";
import { ORDER_STATUS, normalizeOrderStatus } from "@/lib/commerce";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import { restoreOrderResources } from "@/lib/orders/order-status";
import { onOrderRefunded } from "@/lib/referral/events.service";

// POST cancel order (only pending/confirmed/processing)
export async function POST(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const lang = getRequestLanguage(req);
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return NextResponse.json({ error: tr(lang, "Vui lòng đăng nhập", "Please sign in") }, { status: 401 });
    }

    try {
        const { id } = await params;
        const body = await req.json().catch(() => ({}));
        const reason = typeof body.reason === "string" && body.reason.trim()
            ? body.reason.trim().slice(0, 500)
            : tr(lang, "Khách hàng hủy đơn", "Cancelled by customer");

        const order = await prisma.order.findFirst({
            where: { id: Number(id), userId: Number(session.user.id) },
            include: {
                orderItems: { select: { productId: true, variantId: true, quantity: true } },
            },
        });

        if (!order) {
            return NextResponse.json({ error: tr(lang, "Đơn hàng không tồn tại", "Order not found") }, { status: 404 });
        }

        const normalizedStatus = normalizeOrderStatus(order.status);
        const cancellableStatuses: string[] = [ORDER_STATUS.PENDING, ORDER_STATUS.CONFIRMED, ORDER_STATUS.PROCESSING];
        if (!cancellableStatuses.includes(normalizedStatus)) {
            return NextResponse.json(
                { error: tr(lang, "Chỉ có thể hủy đơn hàng đang chờ xử lý hoặc đang chuẩn bị", "Only pending or processing orders can be cancelled") },
                { status: 400 }
            );
        }

        const cancelled = await prisma.$transaction(async (tx) => {
            // Optimistic lock: the status must not have changed since we read it
            const updated = await tx.order.updateMany({
                where: { id: order.id, status: order.status },
                data: { status: ORDER_STATUS.CANCELLED },
            });
            if (updated.count === 0) return false;

            // Restores stock only if this order deducted it, refunds Xu, returns the voucher
            await restoreOrderResources(tx, order, { status: ORDER_STATUS.CANCELLED, note: reason }, lang);
            return true;
        });

        if (!cancelled) {
            return NextResponse.json(
                { error: tr(lang, "Đơn hàng vừa được cập nhật, vui lòng tải lại trang", "The order was just updated, please reload the page") },
                { status: 409 }
            );
        }

        onOrderRefunded(order.id, "Order cancelled by customer").catch((e) =>
            logger.error("Referral void failed", e as Error, { context: "user-orders-id-cancel-api" })
        );

        try {
            await createOrderNotification(session.user.id, Number(id), ORDER_STATUS.CANCELLED, order.total);
        } catch (e) {
            logger.error("Failed to create cancel notification", e as Error, { context: "user-orders-id-cancel-api" });
        }

        return NextResponse.json({ message: tr(lang, "Đơn hàng đã được hủy thành công", "Order cancelled successfully") });
    } catch (error) {
        logger.error("Order cancel error", error as Error, { context: "user-orders-id-cancel-api" });
        return NextResponse.json({ error: tr(lang, "Lỗi khi hủy đơn hàng", "Error cancelling the order") }, { status: 500 });
    }
}
