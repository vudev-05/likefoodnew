/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { isAdminRole } from "@/lib/roles";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { Prisma } from "../../../../generated/client";
import { decryptForDisplay } from "@/lib/encryption";
import { NON_PURCHASE_ORDER_STATUSES } from "@/lib/ai/catalog";

// GET all customers (admin)
export async function GET(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session || (!isAdminRole(session.user.role))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const search = searchParams.get("search") || "";
        const page = Math.max(1, parseInt(searchParams.get("page") || "1") || 1);
        const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20") || 20));
        const skip = (page - 1) * limit;

        const where: Prisma.userWhereInput = {};
        if (search) {
            where.OR = [
                { name: { contains: search } },
                { email: { contains: search } },
            ];
        }

        const [customers, total] = await Promise.all([
            prisma.user.findMany({
                where: {
                    ...where,
                    role: "USER",
                },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    phone: true,
                    createdAt: true,
                    _count: {
                        select: {
                            reviews: true,
                            wishlists: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: "desc",
                },
                skip,
                take: limit,
            }),
            prisma.user.count({
                where: {
                    ...where,
                    role: "USER",
                },
            }),
        ]);

        // Get order stats in a single query each (avoid N+1).
        // orderCount = all orders; totalSpent / purchaseCount exclude cancelled/refunded/failed orders.
        const ids = customers.map((c) => c.id);
        const [orderCounts, purchaseStats] = await Promise.all([
            prisma.order.groupBy({
                by: ["userId"],
                where: { userId: { in: ids } },
                _count: { _all: true },
            }),
            prisma.order.groupBy({
                by: ["userId"],
                where: { userId: { in: ids }, status: { notIn: NON_PURCHASE_ORDER_STATUSES } },
                _count: { _all: true },
                _sum: { total: true },
            }),
        ]);
        const countMap = new Map(orderCounts.map((s) => [s.userId, s._count._all]));
        const spendMap = new Map(
            purchaseStats.map((s) => [s.userId, { count: s._count._all, total: s._sum.total ?? 0 }])
        );
        const customersWithStats = customers.map((customer) => ({
            ...customer,
            phone: decryptForDisplay(customer.phone),
            totalSpent: spendMap.get(customer.id)?.total ?? 0,
            purchaseCount: spendMap.get(customer.id)?.count ?? 0,
            orderCount: countMap.get(customer.id) ?? 0,
        }));

        return NextResponse.json({
            customers: customersWithStats,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        logger.error("Customers fetch error", error as Error, { context: "admin-customers-api" });
        return NextResponse.json({ error: "Failed to fetch customers" }, { status: 500 });
    }
}
