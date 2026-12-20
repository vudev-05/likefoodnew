/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { trackEvent } from "@/lib/analytics/behavior";
import { NextRequest, NextResponse } from "next/server";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { createPromoNotification } from "@/lib/notifications";
import { logger } from "@/lib/logger";
import { Prisma } from "../../../generated/client";

// GET /api/vouchers - list vouchers from DB with user-specific status
export async function GET(request: NextRequest) {
    const lang = getRequestLanguage(request);
    try {
        const session = await getServerSession(authOptions);
        const userId = session?.user?.id;

        const searchParams = request.nextUrl.searchParams;
        const category = searchParams.get("category"); // all | shipping | flash | new

        const now = new Date();

        const where: Prisma.couponWhereInput = {
            isActive: true,
            startDate: { lte: now },
            endDate: { gte: now },
        };

        if (category && category !== "all") {
            where.category = category;
        }

        const coupons = await prisma.coupon.findMany({
            where,
            orderBy: { startDate: "asc" },
        });

        let userVouchers: Record<string, string> = {};
        if (userId) {
            const records = await prisma.uservoucher.findMany({
                where: { userId },
                select: { couponId: true, status: true },
            });
            userVouchers = records.reduce((acc, r) => {
                acc[r.couponId] = r.status;
                return acc;
            }, {} as Record<string, string>);
        }

        const data = coupons.map((c) => {
            let status: "available" | "claimed" | "used" | "expired" | "out-of-quota" = "available";
            const userStatus = userVouchers[c.id];

            if (!c.isActive || now > c.endDate) {
                status = "expired";
            } else if (c.usageLimit && c.usedCount >= c.usageLimit) {
                status = "out-of-quota";
            } else if (userStatus === "USED") {
                status = "used";
            } else if (userStatus) {
                status = "claimed";
            }

            return {
                id: c.id,
                code: c.code,
                discountType: c.discountType,
                discountValue: c.discountValue,
                minOrderValue: c.minOrderValue,
                maxDiscount: c.maxDiscount,
                startDate: c.startDate,
                endDate: c.endDate,
                isActive: c.isActive,
                usageLimit: c.usageLimit,
                usedCount: c.usedCount,
                category: c.category,
                status,
            };
        });

        return NextResponse.json(data);
    } catch (error) {
        logger.error("Get vouchers error", error as Error, { context: "vouchers-api-get" });
        return NextResponse.json(
            { error: tr(lang, "Có lỗi xảy ra khi tải voucher", "Something went wrong while loading vouchers") },
            { status: 500 }
        );
    }
}

// POST /api/vouchers/claim - claim voucher to user wallet
export async function POST(request: NextRequest) {
    const lang = getRequestLanguage(request);
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json(
                { error: tr(lang, "Vui lòng đăng nhập để lưu voucher", "Please sign in to save vouchers") },
                { status: 401 }
            );
        }

        const { code } = await request.json();
        if (!code || typeof code !== "string") {
            return NextResponse.json(
                { error: tr(lang, "Mã voucher không hợp lệ", "Invalid voucher code") },
                { status: 400 }
            );
        }

        const now = new Date();
        const coupon = await prisma.coupon.findUnique({
            where: { code: code.toUpperCase() },
        });

        if (!coupon) {
            return NextResponse.json(
                { error: tr(lang, "Voucher không tồn tại", "Voucher not found") },
                { status: 404 }
            );
        }

        if (!coupon.isActive || now < coupon.startDate || now > coupon.endDate) {
            return NextResponse.json(
                { error: tr(lang, "Voucher đã hết hiệu lực", "This voucher is no longer active") },
                { status: 400 }
            );
        }

        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
            return NextResponse.json(
                { error: tr(lang, "Voucher đã hết lượt sử dụng", "This voucher has reached its usage limit") },
                { status: 400 }
            );
        }

        // Idempotent claim per user
        const existing = await prisma.uservoucher.findUnique({
            where: {
                userId_couponId: {
                    userId: Number(session.user.id),
                    couponId: coupon.id,
                },
            },
        });

        if (existing) {
            return NextResponse.json({
                success: true,
                status: existing.status,
                message:
                    existing.status === "USED"
                        ? tr(lang, "Bạn đã sử dụng voucher này.", "You have already used this voucher.")
                        : tr(lang, "Bạn đã lưu voucher này rồi.", "You have already saved this voucher."),
            });
        }

        await prisma.uservoucher.create({
            data: {
                userId: Number(session.user.id),
                couponId: coupon.id,
                status: "CLAIMED",
            },
        });

        // Behavior signal for AI scoring (non-blocking)
        void trackEvent({
            userId: Number(session.user.id),
            sessionId: "server_voucher",
            eventType: "voucher_save",
            eventData: { couponId: coupon.id, code: coupon.code },
            deviceType: "desktop",
        });

        // Create notification for voucher claimed
        try {
            const discountText = coupon.discountType === "PERCENTAGE"
                ? `${coupon.discountValue}%`
                : `$${coupon.discountValue.toFixed(2)}`;
            await createPromoNotification(
                session.user.id,
                coupon.code,
                discountText,
                coupon.endDate.toLocaleDateString("vi-VN")
            );
        } catch (notifError) {
            logger.error("Failed to create voucher notification", notifError as Error, { context: "vouchers-api-post", voucherId: coupon.id });
        }

        return NextResponse.json({
            success: true,
            status: "CLAIMED",
            message: tr(lang, "Đã lưu voucher vào ví của bạn.", "Voucher saved to your wallet."),
        });
    } catch (error) {
        logger.error("Claim voucher error", error as Error, { context: "vouchers-api-post" });
        return NextResponse.json(
            { error: tr(lang, "Có lỗi xảy ra khi lưu voucher", "Something went wrong while saving the voucher") },
            { status: 500 }
        );
    }
}

