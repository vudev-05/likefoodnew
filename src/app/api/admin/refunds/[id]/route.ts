/**
 * LIKEFOOD - Admin refund request processing
 * PATCH /api/admin/refunds/[id]  { action: "approve" | "reject", note?: string }
 *
 * approve (request must be PENDING):
 *   - full refund (no orderItemId): order -> REFUNDED if DELIVERED/COMPLETED, or -> CANCELLED if it
 *     has not been delivered yet; through changeOrderStatus (state machine, restock only if stock was
 *     deducted, Xu refund, voucher back, notifications, referral void). A PAID order gets
 *     paymentStatus REFUNDED.
 *   - partial refund (single item): order status unchanged; PAID -> PARTIALLY_REFUNDED.
 *   - refund request -> APPROVED, a `transaction` row (type REFUND) is recorded, customer notified.
 * reject: request -> REJECTED with the note, customer notified.
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { isAdminRole } from "@/lib/roles";
import { ORDER_STATUS, normalizeOrderStatus } from "@/lib/commerce";
import { changeOrderStatus } from "@/lib/orders/order-status";
import { createNotification } from "@/lib/notifications";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

const PRE_DELIVERY: string[] = [ORDER_STATUS.PENDING, ORDER_STATUS.CONFIRMED, ORDER_STATUS.PROCESSING, ORDER_STATUS.SHIPPING];
const POST_DELIVERY: string[] = [ORDER_STATUS.DELIVERED, ORDER_STATUS.COMPLETED];

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const lang = getRequestLanguage(req);
    const session = await getServerSession(authOptions);
    if (!session?.user || !isAdminRole(session.user.role)) {
        return NextResponse.json({ error: tr(lang, "Không có quyền truy cập", "Unauthorized") }, { status: 401 });
    }

    const { id } = await params;
    const refundId = Number(id);
    if (!Number.isInteger(refundId) || refundId <= 0) {
        return NextResponse.json({ error: tr(lang, "Mã yêu cầu không hợp lệ", "Invalid refund request ID") }, { status: 400 });
    }

    const body = await req.json().catch(() => ({}));
    const action = typeof body?.action === "string" ? body.action.trim().toLowerCase() : "";
    const note = typeof body?.note === "string" ? body.note.trim().slice(0, 2000) : "";
    if (action !== "approve" && action !== "reject") {
        return NextResponse.json({ error: tr(lang, 'action phải là "approve" hoặc "reject"', 'action must be "approve" or "reject"') }, { status: 400 });
    }

    try {
        const refund = await prisma.refundrequest.findUnique({
            where: { id: refundId },
            include: { order: { select: { id: true, status: true, paymentStatus: true, paymentMethod: true, total: true } } },
        });
        if (!refund) {
            return NextResponse.json({ error: tr(lang, "Yêu cầu hoàn tiền không tồn tại", "Refund request not found") }, { status: 404 });
        }
        if (refund.status !== "PENDING") {
            return NextResponse.json(
                { error: tr(lang, `Yêu cầu đã được xử lý (${refund.status})`, `This request has already been processed (${refund.status})`) },
                { status: 409 }
            );
        }

        const orderCode = String(refund.orderId);

        // ── Reject ──
        if (action === "reject") {
            const updated = await prisma.refundrequest.updateMany({
                where: { id: refundId, status: "PENDING" },
                data: { status: "REJECTED", adminNote: note || null, processedAt: new Date() },
            });
            if (updated.count === 0) {
                return NextResponse.json({ error: tr(lang, "Yêu cầu vừa được xử lý bởi người khác", "This request was just processed by someone else") }, { status: 409 });
            }
            await prisma.orderevent.create({
                data: {
                    orderId: refund.orderId,
                    status: "REFUND_REJECTED",
                    note: note ? `Từ chối hoàn tiền: ${note}` : "Từ chối yêu cầu hoàn tiền",
                },
            });
            await createNotification({
                userId: refund.userId,
                type: "order",
                title: "Yêu cầu hoàn tiền bị từ chối",
                message: `Yêu cầu hoàn tiền cho đơn hàng #${orderCode} đã bị từ chối.${note ? ` Lý do: ${note}` : ""}`,
                titleEn: "Refund request declined",
                messageEn: `Your refund request for order #${orderCode} was declined.${note ? ` Reason: ${note}` : ""}`,
                link: "/profile/refunds",
            });
            const fresh = await prisma.refundrequest.findUnique({ where: { id: refundId } });
            return NextResponse.json({ success: true, refund: fresh, order: null });
        }

        // ── Approve ──
        // Claim the request first (PENDING -> PROCESSING) so two admins cannot approve it twice.
        const claimed = await prisma.refundrequest.updateMany({
            where: { id: refundId, status: "PENDING" },
            data: { status: "PROCESSING" },
        });
        if (claimed.count === 0) {
            return NextResponse.json({ error: tr(lang, "Yêu cầu vừa được xử lý bởi người khác", "This request was just processed by someone else") }, { status: 409 });
        }

        const releaseClaim = () =>
            prisma.refundrequest.updateMany({ where: { id: refundId, status: "PROCESSING" }, data: { status: "PENDING" } });

        const order = refund.order;
        const orderStatus = normalizeOrderStatus(order.status);
        const paid = order.paymentStatus === "PAID" || order.paymentStatus === "PARTIALLY_REFUNDED";
        const isPartial = refund.orderItemId != null;
        const eventNote = `Duyệt hoàn tiền (yêu cầu #${refundId})${note ? `: ${note}` : ""}`;

        let orderChange: { status?: string; paymentStatus?: string } | null = null;
        if (isPartial) {
            if (order.paymentStatus === "PAID") orderChange = { paymentStatus: "PARTIALLY_REFUNDED" };
        } else if (POST_DELIVERY.includes(orderStatus)) {
            orderChange = { status: ORDER_STATUS.REFUNDED, ...(paid && { paymentStatus: "REFUNDED" }) };
        } else if (PRE_DELIVERY.includes(orderStatus)) {
            orderChange = { status: ORDER_STATUS.CANCELLED, ...(paid && { paymentStatus: "REFUNDED" }) };
        } else if (paid) {
            // Already CANCELLED / REFUNDED: only the payment side may still need updating
            orderChange = { paymentStatus: "REFUNDED" };
        }

        let updatedOrder = null;
        if (orderChange) {
            let result;
            try {
                result = await changeOrderStatus({
                    orderId: order.id,
                    status: orderChange.status ?? null,
                    paymentStatus: orderChange.paymentStatus ?? null,
                    eventNote,
                    lang,
                    actor: `refund-request #${refundId}`,
                });
            } catch (e) {
                await releaseClaim();
                throw e;
            }
            if (!result.ok) {
                await releaseClaim();
                return NextResponse.json({ error: result.error }, { status: result.httpStatus });
            }
            updatedOrder = result.order;
        }

        await prisma.$transaction(async (tx) => {
            await tx.refundrequest.update({
                where: { id: refundId },
                data: { status: "APPROVED", adminNote: note || null, processedAt: new Date() },
            });
            const reference = `REFUND_REQ_${refundId}`;
            const exists = await tx.transaction.findUnique({ where: { reference } });
            if (!exists) {
                await tx.transaction.create({
                    data: {
                        userId: refund.userId,
                        amount: refund.amount,
                        type: "REFUND",
                        status: "SUCCESS",
                        method: refund.refundMethod || "ORIGINAL",
                        reference,
                        note: `Hoàn tiền đơn hàng #${order.id}${isPartial ? ` (sản phẩm #${refund.orderItemId})` : ""}${order.paymentMethod ? ` — thanh toán gốc: ${order.paymentMethod}` : ""}`,
                    },
                });
            }
            if (!orderChange) {
                await tx.orderevent.create({ data: { orderId: order.id, status: "REFUND_APPROVED", note: eventNote } });
            }
        });

        await createNotification({
            userId: refund.userId,
            type: "order",
            title: "Yêu cầu hoàn tiền đã được duyệt",
            message: `Yêu cầu hoàn tiền $${refund.amount.toFixed(2)} cho đơn hàng #${orderCode} đã được duyệt.${note ? ` Ghi chú: ${note}` : ""}`,
            titleEn: "Refund approved",
            messageEn: `Your refund of $${refund.amount.toFixed(2)} for order #${orderCode} has been approved.${note ? ` Note: ${note}` : ""}`,
            link: "/profile/refunds",
        });

        const fresh = await prisma.refundrequest.findUnique({ where: { id: refundId } });
        return NextResponse.json({ success: true, refund: fresh, order: updatedOrder });
    } catch (error) {
        logger.error("Admin refund processing error", error as Error, { context: "admin-refunds-patch", refundId });
        return NextResponse.json({ error: tr(lang, "Không thể xử lý yêu cầu hoàn tiền", "Failed to process the refund request") }, { status: 500 });
    }
}
