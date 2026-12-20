/**
 * LIKEFOOD - Recent real purchases for the "vừa mua" popup.
 * Only real, non-cancelled orders from the last 72 hours. No names, emails or
 * addresses: just the product, the city and the order time. Empty list when
 * there are no recent orders (the popup then stays hidden).
 */
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { NON_PURCHASE_ORDER_STATUSES, VISIBLE_PRODUCT_WHERE } from "@/lib/ai/catalog";
import { logger } from "@/lib/logger";

export const revalidate = 300;

export async function GET() {
    try {
        const since = new Date(Date.now() - 72 * 60 * 60 * 1000);
        const orders = await prisma.order.findMany({
            where: { createdAt: { gte: since }, status: { notIn: NON_PURCHASE_ORDER_STATUSES } },
            orderBy: { createdAt: "desc" },
            take: 10,
            select: {
                id: true,
                createdAt: true,
                shippingCity: true,
                orderItems: {
                    take: 1,
                    where: { product: VISIBLE_PRODUCT_WHERE },
                    select: { product: { select: { name: true, nameEn: true, image: true, slug: true, id: true } } },
                },
            },
        });
        const sales = orders
            .filter((o) => o.orderItems[0]?.product)
            .map((o) => {
                const p = o.orderItems[0]!.product;
                return {
                    id: o.id,
                    productName: p.name,
                    productNameEn: p.nameEn,
                    productImage: p.image,
                    productPath: `/products/${p.slug || p.id}`,
                    city: (o.shippingCity || "").split(",")[0].trim().slice(0, 40) || null,
                    createdAt: o.createdAt.toISOString(),
                };
            });
        return NextResponse.json({ sales });
    } catch (error) {
        logger.error("recent-sales error", error as Error, { context: "public-recent-sales" });
        return NextResponse.json({ sales: [] });
    }
}
