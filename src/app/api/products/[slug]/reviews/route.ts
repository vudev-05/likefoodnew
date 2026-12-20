/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { NextResponse } from "next/server";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import prisma from "../../../../../lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Prisma } from "../../../../../generated/client";
import { logger } from "@/lib/logger";
import { excludeDemoReviewsWhere } from "@/lib/reviews/demo";
import { recomputeProductRating } from "@/lib/reviews/stats";
import { withVerifiedPurchase } from "@/lib/reviews/verified";

/** Product by slug, or by numeric id for legacy links. */
function productLookupWhere(identifier: string): Prisma.productWhereInput {
    const numId = Number(identifier);
    return {
        OR: [
            { slug: identifier },
            ...(identifier.trim() !== "" && Number.isInteger(numId) && numId > 0 ? [{ id: numId }] : []),
        ],
        isDeleted: false,
    };
}

// GET reviews for a product
export async function GET(
    req: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    const lang = getRequestLanguage(req);
    try {
        const { slug } = await params;
        const { searchParams } = new URL(req.url);
        const rating = searchParams.get("rating"); // filter by star
        const hasMedia = searchParams.get("has_media") === "true";
        const page = Math.max(1, parseInt(searchParams.get("page") || "1") || 1);
        const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10") || 10));
        const skip = (page - 1) * limit;

        // Find product
        const product = await prisma.product.findFirst({
            where: productLookupWhere(slug),
            select: { id: true },
        });

        if (!product) {
            return NextResponse.json({ error: tr(lang, "Sản phẩm không tồn tại", "Product does not exist") }, { status: 404 });
        }

        // Build where
        // Demo reviews (seed users @demo.likefood.test) are never shown in production.
        const baseWhere: Prisma.reviewWhereInput = { productId: product.id, status: "APPROVED", ...excludeDemoReviewsWhere() };
        const where: Prisma.reviewWhereInput = { ...baseWhere };
        if (rating) where.rating = Number.parseInt(rating, 10);
        if (hasMedia) {
            where.media = { some: {} };
        }

        // Get rating distribution
        const ratingDistribution = await prisma.review.groupBy({
            by: ["rating"],
            where: baseWhere,
            _count: { rating: true },
        });

        const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        let ratingSum = 0;
        let ratingTotal = 0;
        ratingDistribution.forEach((r) => {
            distribution[r.rating] = r._count.rating;
            ratingSum += r.rating * r._count.rating;
            ratingTotal += r._count.rating;
        });

        const [reviews, total] = await Promise.all([
            prisma.review.findMany({
                where,
                include: {
                    user: { select: { id: true, name: true, image: true } },
                    media: true,
                    orderItem: {
                        select: {
                            nameSnapshot: true,
                            product: { select: { name: true } },
                        },
                    },
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma.review.count({ where }),
        ]);

        const reviewsWithBadge = await withVerifiedPurchase(reviews);

        return NextResponse.json({
            reviews: reviewsWithBadge,
            // Summary is computed from the APPROVED reviews actually shown, never from stored counters.
            summary: {
                average: ratingTotal > 0 ? Math.round((ratingSum / ratingTotal) * 10) / 10 : 0,
                total: ratingTotal,
                distribution,
            },
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        logger.error("Reviews fetch error", error as Error, { context: 'product-reviews-slug' });
        return NextResponse.json({ error: tr(lang, "Lỗi khi tải đánh giá", "Failed to load reviews") }, { status: 500 });
    }
}

// POST create review (verified purchase only)
export async function POST(
    req: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    const lang = getRequestLanguage(req);
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return NextResponse.json({ error: tr(lang, "Vui lòng đăng nhập", "Please sign in") }, { status: 401 });
    }

    const { slug } = await params;

    try {
        const body = await req.json();
        const { rating, comment, orderItemId, mediaUrls } = body;

        if (!rating || rating < 1 || rating > 5) {
            return NextResponse.json({ error: tr(lang, "Đánh giá phải từ 1-5 sao", "Rating must be between 1 and 5 stars") }, { status: 400 });
        }

        // Find product
        const product = await prisma.product.findFirst({
            where: productLookupWhere(slug),
            select: { id: true },
        });

        if (!product) {
            return NextResponse.json({ error: tr(lang, "Sản phẩm không tồn tại", "Product does not exist") }, { status: 404 });
        }

        // Verify purchase - user must have bought this product
        const purchasedItem = await prisma.orderitem.findFirst({
            where: {
                ...(orderItemId ? { id: Number(orderItemId) } : {}),
                productId: product.id,
                order: {
                    userId: Number(session.user.id),
                    status: { in: ["DELIVERED", "COMPLETED"] },
                },
            },
            include: { reviews: true },
        });

        if (!purchasedItem) {
            return NextResponse.json(
                { error: tr(lang, "Bạn cần mua sản phẩm này trước khi đánh giá", "You need to purchase this product before reviewing it") },
                { status: 403 }
            );
        }

        // C-01: Check if already reviewed this order item.
        // Allow re-submission if the previous review was REJECTED (soft-deleted by admin).
        const existingReview = purchasedItem.reviews;
        if (existingReview !== null && existingReview.status !== "REJECTED") {
            return NextResponse.json(
                { error: tr(lang, "Bạn đã đánh giá sản phẩm này cho đơn hàng này rồi", "You have already reviewed this product for this order") },
                { status: 400 }
            );
        }

        const mediaCreatePayload = mediaUrls && mediaUrls.length > 0
            ? (mediaUrls as string[])
                .filter((url) => {
                    try {
                        const parsed = new URL(url);
                        return ["http:", "https:"].includes(parsed.protocol);
                    } catch {
                        return false;
                    }
                })
                .slice(0, 10) // max 10 media files per review
                .map((url, i) => ({
                    url,
                    type: /\.(mp4|webm|mov)$/i.test(url) ? "video" : "image",
                    order: i,
                }))
            : [];

        // Create review + update product rating
        const review = await prisma.$transaction(async (tx) => {
            let newReview;

            if (existingReview !== null && existingReview.status === "REJECTED") {
                // C-01: Re-submission — update the existing REJECTED review in place.
                // This preserves the @unique(orderItemId) constraint since we keep the same record.
                await tx.reviewmedia.deleteMany({ where: { reviewId: existingReview.id } });
                newReview = await tx.review.update({
                    where: { id: existingReview.id },
                    data: {
                        rating,
                        comment: comment || null,
                        status: "PENDING",  // Goes back to moderation queue
                        adminReply: null,
                        repliedAt: null,
                        updatedAt: new Date(),
                        ...(mediaCreatePayload.length > 0
                            ? { media: { create: mediaCreatePayload } }
                            : {}),
                    },
                    include: {
                        user: { select: { id: true, name: true, image: true } },
                        media: true,
                    },
                });
            } else {
                newReview = await tx.review.create({
                    data: {
                        productId: product.id,
                        userId: Number(session.user.id),
                        orderItemId: purchasedItem.id,
                        rating,
                        comment: comment || null,
                        status: "PENDING",  // Moderation queue (schema default)
                        ...(mediaCreatePayload.length > 0
                            ? { media: { create: mediaCreatePayload } }
                            : {}),
                    },
                    include: {
                        user: { select: { id: true, name: true, image: true } },
                        media: true,
                    },
                });
            }

            // Keep product rating stats honest (APPROVED reviews only)
            await recomputeProductRating(product.id, tx);

            return newReview;
        });

        return NextResponse.json(review, { status: 201 });
    } catch (error) {
        logger.error("Review creation error", error as Error, { context: "review-create", slug });
        return NextResponse.json({ error: tr(lang, "Lỗi khi tạo đánh giá", "Failed to submit review") }, { status: 500 });
    }
}
