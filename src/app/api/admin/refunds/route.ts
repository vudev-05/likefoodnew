/**
 * LIKEFOOD - Admin refund requests
 * GET /api/admin/refunds?status=PENDING|APPROVED|PROCESSING|COMPLETED|REJECTED|CANCELLED|all&page=1&limit=20&search=
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { Prisma } from "@/generated/client";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { isAdminRole } from "@/lib/roles";
import { normalizeOrderStatus } from "@/lib/commerce";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

const REFUND_STATUSES = ["PENDING", "APPROVED", "PROCESSING", "COMPLETED", "REJECTED", "CANCELLED"] as const;

export async function GET(req: Request) {
    const lang = getRequestLanguage(req);
    const session = await getServerSession(authOptions);
    if (!session?.user || !isAdminRole(session.user.role)) {
        return NextResponse.json({ error: tr(lang, "Không có quyền truy cập", "Unauthorized") }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
        const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("limit") || "20", 10) || 20));
        const status = (searchParams.get("status") || "all").trim().toUpperCase();
        const search = (searchParams.get("search") || "").trim();

        const where: Prisma.refundrequestWhereInput = {};
        if (status !== "ALL") {
            if (!(REFUND_STATUSES as readonly string[]).includes(status)) {
                return NextResponse.json({ error: tr(lang, "Trạng thái không hợp lệ", "Invalid status") }, { status: 400 });
            }
            where.status = status;
        }
        if (search) {
            const asId = Number(search.replace(/^#/, ""));
            where.OR = [
                ...(Number.isInteger(asId) && asId > 0 ? [{ orderId: asId }, { id: asId }] : []),
                { user: { email: { contains: search } } },
                { user: { name: { contains: search } } },
            ];
        }

        const [rows, total, grouped] = await Promise.all([
            prisma.refundrequest.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * limit,
                take: limit,
                include: {
                    user: { select: { id: true, name: true, email: true } },
                    order: {
                        select: {
                            id: true,
                            status: true,
                            paymentStatus: true,
                            paymentMethod: true,
                            total: true,
                            createdAt: true,
                        },
                    },
                },
            }),
            prisma.refundrequest.count({ where }),
            prisma.refundrequest.groupBy({ by: ["status"], _count: { _all: true } }),
        ]);

        // Item details for partial (single item) refunds
        const itemIds = rows.map((r) => r.orderItemId).filter((v): v is number => typeof v === "number");
        const items = itemIds.length
            ? await prisma.orderitem.findMany({
                where: { id: { in: itemIds } },
                select: { id: true, nameSnapshot: true, quantity: true, price: true, product: { select: { name: true } } },
            })
            : [];
        const itemMap = new Map(items.map((i) => [i.id, i]));

        const counts: Record<string, number> = {};
        for (const g of grouped) counts[g.status] = g._count._all;

        return NextResponse.json({
            refunds: rows.map((r) => {
                const item = r.orderItemId ? itemMap.get(r.orderItemId) : undefined;
                return {
                    id: r.id,
                    status: r.status,
                    amount: r.amount,
                    reason: r.reason,
                    adminNote: r.adminNote,
                    refundMethod: r.refundMethod,
                    bankName: r.bankName,
                    bankAccount: r.bankAccount,
                    processedAt: r.processedAt,
                    createdAt: r.createdAt,
                    updatedAt: r.updatedAt,
                    isPartial: r.orderItemId != null,
                    orderItem: item
                        ? {
                            id: item.id,
                            name: item.nameSnapshot || item.product?.name || null,
                            quantity: item.quantity,
                            price: item.price,
                        }
                        : null,
                    user: r.user,
                    order: r.order ? { ...r.order, status: normalizeOrderStatus(r.order.status) } : null,
                };
            }),
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
            counts,
        });
    } catch (error) {
        logger.error("Admin refunds list error", error as Error, { context: "admin-refunds-get" });
        return NextResponse.json({ error: tr(lang, "Không thể tải danh sách hoàn tiền", "Failed to load refund requests") }, { status: 500 });
    }
}
