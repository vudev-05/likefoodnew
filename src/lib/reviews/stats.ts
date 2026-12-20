/**
 * LIKEFOOD - Honest product rating stats.
 *
 * product.ratingAvg / ratingCount are denormalized. They must always be derived from real
 * APPROVED reviews (demo users excluded in production) — never typed in by hand.
 */

import prisma from "@/lib/prisma";
import type { Prisma } from "@/generated/client";
import { excludeDemoReviewsWhere } from "@/lib/reviews/demo";

type Db = Prisma.TransactionClient | typeof prisma;

/** Recompute and store ratingAvg (1 decimal) and ratingCount of one product from its APPROVED reviews. */
export async function recomputeProductRating(
    productId: number,
    tx?: Prisma.TransactionClient
): Promise<{ ratingAvg: number; ratingCount: number }> {
    const db: Db = tx ?? prisma;
    const agg = await db.review.aggregate({
        where: { productId, status: "APPROVED", ...excludeDemoReviewsWhere() },
        _avg: { rating: true },
        _count: { _all: true },
    });

    const ratingCount = agg._count._all;
    const ratingAvg = ratingCount > 0 ? Math.round((agg._avg.rating ?? 0) * 10) / 10 : 0;

    await db.product.update({
        where: { id: productId },
        data: { ratingAvg, ratingCount },
    });

    return { ratingAvg, ratingCount };
}
