/**
 * LIKEFOOD - Admin: one customer's orders (paginated)
 * GET /api/admin/customers/[id]/orders?page=1&limit=20&status=all|PENDING|...|SHIPPING
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { Prisma } from "@/generated/client";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { isAdminRole } from "@/lib/roles";
import { ORDER_STATUS_VALUES, getOrderStatusFilter, normalizeOrderStatus } from "@/lib/commerce";
import { NON_PURCHASE_ORDER_STATUSES } from "@/lib/ai/catalog";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const lang = getRequestLanguage(req);
    const session = await getServerSession(authOptions);
    if (!session?.user || !isAdminRole(session.user.role)) {
        return NextResponse.json({ error: tr(lang, "Không có quyền truy cập", "Unauthorized") }, { status: 401 });
    }

    const { id } = await params;
    const userId = Number(id);
    if (!Number.isInteger(userId) || userId <= 0) {
        return NextResponse.json({ error: tr(lang, "Mã khách hàng không hợp lệ", "Invalid customer ID") }, { status: 400 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
        const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("limit") || "20", 10) || 20));
        const status = (searchParams.get("status") || "all").trim();

        const customer = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
        if (!customer) {
            return NextResponse.json({ error: tr(lang, "Khách hàng không tồn tại", "Customer not found") }, { status: 404 });
        }

        const where: Prisma.orderWhereInput = { userId };
        if (status.toLowerCase() !== "all") {
            const normalized = normalizeOrderStatus(status);
            if (!ORDER_STATUS_VALUES.includes(normalized)) {
                return NextResponse.json({ error: tr(lang, "Trạng thái không hợp lệ", "Invalid status") }, { status: 400 });
            }
            where.status = { in: getOrderStatusFilter(normalized) };
        }

        const [orders, total, spend] = await Promise.all([
            prisma.order.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * limit,
                take: limit,
                select: {
                    id: true,
                    status: true,
                    paymentStatus: true,
                    paymentMethod: true,
                    subtotal: true,
                    shippingFee: true,
                    discount: true,
                    total: true,
                    couponCode: true,
                    pointsUsed: true,
                    trackingCode: true,
                    carrier: true,
                    createdAt: true,
                    orderItems: {
                        select: {
                            id: true,
                            quantity: true,
                            price: true,
                            nameSnapshot: true,
                            product: { select: { id: true, name: true, image: true, slug: true } },
                        },
                    },
                },
            }),
            prisma.order.count({ where }),
            prisma.order.aggregate({
                where: { userId, status: { notIn: NON_PURCHASE_ORDER_STATUSES } },
                _sum: { total: true },
                _count: { id: true },
            }),
        ]);

        return NextResponse.json({
            orders: orders.map((o) => ({ ...o, status: normalizeOrderStatus(o.status), items: o.orderItems })),
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
            summary: {
                totalSpent: spend._sum.total ?? 0,
                purchaseCount: spend._count.id ?? 0,
            },
        });
    } catch (error) {
        logger.error("Admin customer orders error", error as Error, { context: "admin-customer-orders", userId });
        return NextResponse.json({ error: tr(lang, "Không thể tải đơn hàng của khách", "Failed to load the customer's orders") }, { status: 500 });
    }
}
