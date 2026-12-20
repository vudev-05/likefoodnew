/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { isAdminRole } from "@/lib/roles";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { normalizeOrderStatus } from "@/lib/commerce";
import { decryptForDisplay } from "@/lib/encryption";
import { changeOrderStatus } from "@/lib/orders/order-status";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

function buildVariantLabel(variant: { weight?: string | null; flavor?: string | null; sku?: string | null } | null | undefined) {
    if (!variant) return null;

    const parts = [variant.weight, variant.flavor].filter(Boolean);
    const name = parts.length > 0 ? parts.join(" / ") : variant.sku || null;

    return {
        ...variant,
        name,
    };
}

// GET order detail (admin)
export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);
    const resolvedParams = await params;
    const id = resolvedParams.id;

    if (!session || (!isAdminRole(session.user.role))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const order = await prisma.order.findUnique({
            where: { id: Number(id) },
            include: {
                orderItems: {
                    include: {
                        product: {
                            select: {
                                id: true,
                                slug: true,
                                name: true,
                                image: true,
                                price: true,
                            },
                        },
                        variant: {
                            select: {
                                id: true,
                                weight: true,
                                flavor: true,
                                sku: true,
                            },
                        },
                    },
                },
                events: {
                    orderBy: {
                        createdAt: "asc",
                    },
                },
                user: {
                    select: { id: true, email: true, name: true, phone: true },
                },
            },
        });

        if (!order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        const orderItems = order.orderItems.map((item) => ({
            ...item,
            product: {
                ...item.product,
                slug: item.product.slug ?? item.product.id,
            },
            variant: buildVariantLabel(item.variant),
        }));

        return NextResponse.json({
            ...order,
            shippingAddress: decryptForDisplay(order.shippingAddress),
            shippingPhone: decryptForDisplay(order.shippingPhone),
            status: normalizeOrderStatus(order.status),
            orderItems,
            items: orderItems,
            user: order.user ? { ...order.user, phone: decryptForDisplay(order.user.phone) } : order.user,
            events: order.events.map((event) => ({
                ...event,
                status: normalizeOrderStatus(event.status),
            })),
        });
    } catch (error) {
        logger.error("Order fetch error", error as Error, { context: "admin-orders-api-get", orderId: Number(id) });
        return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
    }
}

// PUT update order (admin)
// Body: { notes?, status?, paymentStatus?, trackingCode?, carrier? }
// `notes` replaces the order's internal notes. Status / payment changes are NOT applied directly:
// they go through changeOrderStatus (same state machine + side effects as PATCH .../status).
export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const lang = getRequestLanguage(req);
    const session = await getServerSession(authOptions);
    const resolvedParams = await params;
    const id = resolvedParams.id;

    if (!session || !isAdminRole(session.user.role)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json().catch(() => ({}));
        const { status, notes, paymentStatus, trackingCode, carrier } = body as Record<string, unknown>;

        const existing = await prisma.order.findUnique({ where: { id: Number(id) }, select: { status: true } });
        if (!existing) {
            return NextResponse.json({ error: tr(lang, "Đơn hàng không tồn tại", "Order not found") }, { status: 404 });
        }

        const str = (v: unknown) => (typeof v === "string" && v.trim() !== "" ? v : null);
        // Sending the current status back (e.g. a form that always posts it) is not a status change
        const requestedStatus = str(status) && normalizeOrderStatus(str(status)) !== normalizeOrderStatus(existing.status)
            ? str(status)
            : null;
        if (requestedStatus || str(paymentStatus) || str(trackingCode) || str(carrier)) {
            const result = await changeOrderStatus({
                orderId: Number(id),
                status: requestedStatus,
                paymentStatus: str(paymentStatus),
                trackingCode: str(trackingCode),
                carrier: str(carrier),
                eventNote: str(notes),
                lang,
                actor: "admin",
            });
            if (!result.ok) {
                return NextResponse.json({ error: result.error }, { status: result.httpStatus });
            }
        }

        if (notes !== undefined) {
            await prisma.order.update({
                where: { id: Number(id) },
                data: { notes: notes === null ? null : String(notes).slice(0, 10000) },
            });
        }

        const order = await prisma.order.findUnique({
            where: { id: Number(id) },
            include: {
                orderItems: {
                    include: {
                        product: {
                            select: {
                                id: true,
                                slug: true,
                                name: true,
                                image: true,
                                price: true,
                            },
                        },
                        variant: {
                            select: {
                                id: true,
                                weight: true,
                                flavor: true,
                                sku: true,
                            },
                        },
                    },
                },
                user: {
                    select: {
                        id: true,
                        email: true,
                        name: true,
                        phone: true,
                    },
                },
            },
        });
        if (!order) {
            return NextResponse.json({ error: tr(lang, "Đơn hàng không tồn tại", "Order not found") }, { status: 404 });
        }

        const orderItems = order.orderItems.map((item) => ({
            ...item,
            product: {
                ...item.product,
                slug: item.product.slug ?? item.product.id,
            },
            variant: buildVariantLabel(item.variant),
        }));

        return NextResponse.json({
            ...order,
            shippingAddress: decryptForDisplay(order.shippingAddress),
            shippingPhone: decryptForDisplay(order.shippingPhone),
            user: order.user ? { ...order.user, phone: decryptForDisplay(order.user.phone) } : order.user,
            status: normalizeOrderStatus(order.status),
            items: orderItems,
            orderItems,
        });
    } catch (error) {
        logger.error("Order update error", error as Error, { context: "admin-orders-api-put", orderId: Number(id) });
        return NextResponse.json({ error: tr(lang, "Không thể cập nhật đơn hàng", "Failed to update order") }, { status: 500 });
    }
}
