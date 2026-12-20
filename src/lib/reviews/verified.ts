/**
 * LIKEFOOD - "Verified purchase" flag for reviews.
 *
 * A review is a verified purchase when:
 *  - it is tied to an order item of the same product bought by the same user, or
 *  - its author has an order containing that product with status DELIVERED or COMPLETED.
 * Resolved with a single query for a whole list of reviews.
 */

import prisma from "@/lib/prisma";

const PURCHASED_STATUSES = ["DELIVERED", "COMPLETED"];

type ReviewLike = { userId: number; productId: number; orderItemId: number | null };

export async function withVerifiedPurchase<T extends ReviewLike>(
    reviews: T[]
): Promise<Array<T & { isVerifiedPurchase: boolean }>> {
    if (reviews.length === 0) return [];

    const orderItemIds = [...new Set(reviews.map((r) => r.orderItemId).filter((id): id is number => id != null))];
    const userIds = [...new Set(reviews.map((r) => r.userId))];
    const productIds = [...new Set(reviews.map((r) => r.productId))];

    const items = await prisma.orderitem.findMany({
        where: {
            OR: [
                ...(orderItemIds.length > 0 ? [{ id: { in: orderItemIds } }] : []),
                {
                    productId: { in: productIds },
                    order: { userId: { in: userIds }, status: { in: PURCHASED_STATUSES } },
                },
            ],
        },
        select: { id: true, productId: true, order: { select: { userId: true, status: true } } },
    });

    const linked = new Map<number, { productId: number; userId: number }>();
    const purchased = new Set<string>();
    for (const item of items) {
        linked.set(item.id, { productId: item.productId, userId: item.order.userId });
        if (PURCHASED_STATUSES.includes(item.order.status)) purchased.add(`${item.order.userId}:${item.productId}`);
    }

    return reviews.map((r) => {
        const item = r.orderItemId != null ? linked.get(r.orderItemId) : undefined;
        const viaOrderItem = !!item && item.productId === r.productId && item.userId === r.userId;
        return { ...r, isVerifiedPurchase: viaOrderItem || purchased.has(`${r.userId}:${r.productId}`) };
    });
}
