/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { isAdminRole } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { normalizeOrderStatus } from "@/lib/commerce";
import { decryptForDisplay } from "@/lib/encryption";
import { changeOrderStatus } from "@/lib/orders/order-status";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

type SessionUser = {
    role?: string;
    id?: number;
};

function buildVariantLabel(variant: { weight?: string | null; flavor?: string | null; sku?: string | null } | null | undefined) {
    if (!variant) return null;

    const parts = [variant.weight, variant.flavor].filter(Boolean);
    const name = parts.length > 0 ? parts.join(" / ") : variant.sku || null;

    return {
        ...variant,
        name,
    };
}

// PATCH /api/admin/orders/[id]/status - Update order status and/or payment status
// Body: { status?, paymentStatus?, trackingCode?, carrier?, notes? }
// All rules + side effects live in changeOrderStatus (src/lib/orders/order-status.ts).
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const lang = getRequestLanguage(request);
    try {
        const session = await getServerSession(authOptions);
        const role = (session?.user as SessionUser)?.role;

        if (!session?.user || !isAdminRole(role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json().catch(() => ({}));

        const result = await changeOrderStatus({
            orderId: Number(id),
            status: typeof body.status === "string" ? body.status : null,
            paymentStatus: typeof body.paymentStatus === "string" ? body.paymentStatus : null,
            trackingCode: typeof body.trackingCode === "string" ? body.trackingCode : null,
            carrier: typeof body.carrier === "string" ? body.carrier : null,
            note: typeof body.notes === "string" ? body.notes : null,
            lang,
            actor: "admin",
        });

        if (!result.ok) {
            return NextResponse.json({ error: result.error }, { status: result.httpStatus });
        }

        return NextResponse.json({
            success: true,
            message: result.statusChanged
                ? tr(lang, `Đã cập nhật trạng thái thành ${result.status}`, `Status updated to ${result.status}`)
                : tr(lang, "Đã cập nhật đơn hàng", "Order updated"),
            order: result.order,
            statusChanged: result.statusChanged,
            paymentStatusChanged: result.paymentStatusChanged,
            restored: result.restored,
        });
    } catch (error) {
        logger.error("Update order status error", error as Error, { context: "order-status" });
        return NextResponse.json({ error: tr(lang, "Có lỗi xảy ra khi cập nhật đơn hàng", "Failed to update the order") }, { status: 500 });
    }
}

// GET /api/admin/orders/[id]/status - Get order with full details
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const lang = getRequestLanguage(request);
    try {
        const session = await getServerSession(authOptions);
        const role = (session?.user as SessionUser)?.role;

        if (!session?.user || !isAdminRole(role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        const order = await prisma.order.findUnique({
            where: { id: Number(id) },
            include: {
                orderItems: {
                    include: {
                        product: {
                            select: { id: true, name: true, image: true, slug: true },
                        },
                        variant: {
                            select: { id: true, weight: true, flavor: true, sku: true },
                        },
                    },
                },
                events: {
                    orderBy: {
                        createdAt: "asc",
                    },
                },
            },
        });

        if (!order) {
            return NextResponse.json({ error: tr(lang, "Đơn hàng không tồn tại", "Order not found") }, { status: 404 });
        }

        const user = await prisma.user.findUnique({
            where: { id: order.userId },
            select: { id: true, name: true, email: true, phone: true },
        });

        const orderItems = order.orderItems.map((item) => ({
            ...item,
            product: {
                ...item.product,
                slug: item.product.slug ?? item.product.id,
            },
            variant: buildVariantLabel(item.variant),
        }));

        return NextResponse.json({
            order: {
                ...order,
                shippingAddress: decryptForDisplay(order.shippingAddress),
                shippingPhone: decryptForDisplay(order.shippingPhone),
                status: normalizeOrderStatus(order.status),
                orderItems,
                items: orderItems,
                events: order.events.map((event) => ({
                    ...event,
                    status: normalizeOrderStatus(event.status),
                })),
            },
            user: user ? { ...user, phone: decryptForDisplay(user.phone) } : user,
        });
    } catch (error) {
        logger.error("Get order status detail error", error as Error, { context: "order-status-get" });
        return NextResponse.json({ error: tr(lang, "Có lỗi xảy ra", "Something went wrong") }, { status: 500 });
    }
}


