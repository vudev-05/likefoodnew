/**
 * LIKEFOOD - Review invitation after delivery.
 *
 * Call when an order moves INTO the DELIVERED status (not when it was already DELIVERED),
 * so each order gets at most one invitation. Never throws: a mail failure must not break
 * the order status update.
 */

import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { sendReviewInviteEmail } from "@/lib/mail";
import { isDemoEmail } from "@/lib/reviews/demo";
import type { ReviewInviteItem } from "@/lib/email/templates";

export async function sendReviewInviteForOrder(orderId: number): Promise<void> {
    try {
        const order = await prisma.order.findUnique({
            where: { id: orderId },
            select: {
                id: true,
                user: { select: { email: true, name: true } },
                orderItems: {
                    select: {
                        product: { select: { name: true, nameEn: true, slug: true, image: true } },
                    },
                },
            },
        });

        const email = order?.user?.email;
        if (!order || !email || isDemoEmail(email)) return;

        const seen = new Set<string>();
        const items: ReviewInviteItem[] = [];
        for (const { product } of order.orderItems) {
            if (!product?.slug || seen.has(product.slug)) continue;
            seen.add(product.slug);
            items.push({ name: product.name, nameEn: product.nameEn, slug: product.slug, image: product.image });
        }
        if (items.length === 0) return;

        const result = await sendReviewInviteEmail({
            orderId: order.id,
            toEmail: email,
            customerName: order.user?.name,
            items,
        });
        if (!result.success) {
            logger.warn("Review invite email not sent", { context: "review-invite", orderId, error: result.error });
        }
    } catch (error) {
        logger.error("Review invite failed", error as Error, { context: "review-invite", orderId });
    }
}
