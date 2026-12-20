/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { NextRequest, NextResponse } from "next/server";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { applyRateLimit, apiRateLimit, getRateLimitIdentifier } from "@/lib/ratelimit";
import { formatPrice } from "@/lib/currency";

const roundUsd = (amount: number) => Math.round(amount * 100) / 100;

export async function POST(request: NextRequest) {
    const lang = getRequestLanguage(request);
    try {
        const identifier = getRateLimitIdentifier(request);
        const rl = await applyRateLimit(identifier, apiRateLimit, { windowMs: 60000, maxRequests: 10 });
        if (!rl.success) return rl.error as unknown as NextResponse;

        const { code, orderTotal } = await request.json();
        const normalizedOrderTotal = roundUsd(Number(orderTotal) || 0);

        if (!code || typeof code !== "string") {
            return NextResponse.json({ error: tr(lang, "Mã giảm giá không hợp lệ", "Invalid coupon code") }, { status: 400 });
        }

        const coupon = await prisma.coupon.findUnique({
            where: { code: code.toUpperCase() },
        });

        if (!coupon) {
            return NextResponse.json({ error: tr(lang, "Mã giảm giá không tồn tại", "Coupon code not found") }, { status: 404 });
        }

        if (!coupon.isActive) {
            return NextResponse.json({ error: tr(lang, "Mã giảm giá đã hết hiệu lực", "This coupon is no longer active") }, { status: 400 });
        }

        const now = new Date();
        if (now < coupon.startDate || now > coupon.endDate) {
            return NextResponse.json({ error: tr(lang, "Mã giảm giá đã hết hạn", "This coupon has expired") }, { status: 400 });
        }

        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
            return NextResponse.json({ error: tr(lang, "Mã giảm giá đã hết lượt sử dụng", "This coupon has reached its usage limit") }, { status: 400 });
        }

        if (coupon.minOrderValue && normalizedOrderTotal < coupon.minOrderValue) {
            return NextResponse.json(
                { error: tr(lang, `Đơn hàng tối thiểu ${formatPrice(coupon.minOrderValue)}`, `Minimum order of ${formatPrice(coupon.minOrderValue)} required`) },
                { status: 400 }
            );
        }

        let discountAmount = 0;
        if (coupon.discountType === "PERCENTAGE") {
            discountAmount = roundUsd((normalizedOrderTotal * coupon.discountValue) / 100);
            if (coupon.maxDiscount) {
                discountAmount = Math.min(discountAmount, roundUsd(coupon.maxDiscount));
            }
        } else {
            discountAmount = roundUsd(coupon.discountValue);
        }

        if (discountAmount > normalizedOrderTotal) {
            discountAmount = normalizedOrderTotal;
        }

        return NextResponse.json({
            valid: true,
            coupon: {
                id: coupon.id,
                code: coupon.code,
                discountType: coupon.discountType,
                discountValue: coupon.discountValue,
                discountAmount,
            },
            message: tr(lang, `Áp dụng thành công: Giảm ${formatPrice(discountAmount)}`, `Coupon applied: ${formatPrice(discountAmount)} off`),
        });
    } catch (error) {
        logger.error("Coupon validation error", error as Error, { context: "coupons-validate-api" });
        return NextResponse.json(
            { error: tr(lang, "Có lỗi xảy ra khi kiểm tra mã giảm giá", "Something went wrong while checking the coupon") },
            { status: 500 }
        );
    }
}
