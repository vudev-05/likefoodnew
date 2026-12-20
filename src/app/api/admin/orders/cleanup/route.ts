/**
 * LIKEFOOD - Admin Order Cleanup API
 * Cancels stale unpaid orders and gives back what they consumed (stock only if the order's
 * creation path deducted it, Xu, voucher) via restoreOrderResources.
 * Copyright (c) 2026 LIKEFOOD Team
 */

import { isAdminRole } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { restoreOrderResources } from "@/lib/orders/order-status";
import { createOrderNotification } from "@/lib/notifications";

// Hours after which unpaid orders are cancelled
const UNPAID_ORDER_TIMEOUT_HOURS = 24;

// Pay-later methods are legitimately UNPAID until delivery / pickup — never auto-cancel them
const PAY_LATER_METHODS = ["COD", "PICKUP"];
const notPayLater = { OR: [{ paymentMethod: null }, { paymentMethod: { notIn: PAY_LATER_METHODS } }] };

/**
 * POST - Run cleanup manually (admin only)
 * Note: some creation paths (/api/orders, guest, pickup) deduct stock at creation even though the
 * order is still unpaid; create-session (COD/MBBANK/...) does not. restoreOrderResources only
 * restores stock for orders that actually deducted it, and also refunds Xu + returns the voucher.
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user || (!isAdminRole(session.user.role))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const requestedHours = Number(body.hours);
    // At least 1 hour so a fresh order can never be cancelled by accident
    const hours = Number.isFinite(requestedHours) && requestedHours >= 1 ? requestedHours : UNPAID_ORDER_TIMEOUT_HOURS;
    
    const cutoffDate = new Date(Date.now() - hours * 60 * 60 * 1000);

    // Find unpaid orders older than cutoff
    const unpaidOrders = await prisma.order.findMany({
      where: {
        status: "PENDING",
        paymentStatus: { in: ["UNPAID", "PENDING"] },
        createdAt: { lt: cutoffDate },
        ...notPayLater,
      },
      include: {
        orderItems: { select: { productId: true, variantId: true, quantity: true } },
      },
    });

    if (unpaidOrders.length === 0) {
      return NextResponse.json({
        message: "No unpaid orders to clean up",
        cleaned: 0,
      });
    }

    // Process each order
    let cleaned = 0;
    for (const order of unpaidOrders) {
      try {
        const done = await prisma.$transaction(async (tx) => {
          // Optimistic lock: skip if the order was paid / changed meanwhile
          const updated = await tx.order.updateMany({
            where: { id: order.id, status: "PENDING", paymentStatus: { in: ["UNPAID", "PENDING"] } },
            data: { status: "CANCELLED" },
          });
          if (updated.count === 0) return false;

          await restoreOrderResources(tx, order, {
            status: "CANCELLED",
            note: `Tự động hủy do chưa thanh toán sau ${hours} giờ`,
          });
          return true;
        });
        if (!done) continue;

        createOrderNotification(order.userId, order.id, "CANCELLED", order.total).catch(() => {});
        cleaned++;
        logger.info(`[CLEANUP] Cancelled unpaid order ${order.id}`);
      } catch (orderError) {
        logger.error(`[CLEANUP] Failed to cancel order ${order.id}`, orderError as Error);
      }
    }

    return NextResponse.json({
      message: `Cleaned up ${cleaned} unpaid orders`,
      cleaned,
      totalFound: unpaidOrders.length,
    });
  } catch (error) {
    logger.error("Order cleanup error", error as Error, { context: "cleanup-api" });
    return NextResponse.json({ error: "Cleanup failed" }, { status: 500 });
  }
}

/**
 * GET - Get cleanup status and info
 */
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user || (!isAdminRole(session.user.role))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const hours = UNPAID_ORDER_TIMEOUT_HOURS;
    const cutoffDate = new Date(Date.now() - hours * 60 * 60 * 1000);

    const unpaidCount = await prisma.order.count({
      where: {
        status: "PENDING",
        paymentStatus: { in: ["UNPAID", "PENDING"] },
        createdAt: { lt: cutoffDate },
        ...notPayLater,
      },
    });

    const totalPending = await prisma.order.count({
      where: {
        status: "PENDING",
        paymentStatus: { in: ["UNPAID", "PENDING"] },
        ...notPayLater,
      },
    });

    return NextResponse.json({
      unpaidTimeoutHours: hours,
      cutoffDate: cutoffDate.toISOString(),
      unpaidOrdersOlderThanCutoff: unpaidCount,
      totalPendingOrders: totalPending,
    });
  } catch (error) {
    logger.error("Cleanup status error", error as Error, { context: "cleanup-status" });
    return NextResponse.json({ error: "Failed to get status" }, { status: 500 });
  }
}
