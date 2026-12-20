/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { isAdminRole } from "@/lib/roles";
import { NextResponse } from "next/server";
import prisma from "../../../../../lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { z } from "zod";
import { couponMinOrderValueSchema, couponUsageLimitSchema } from "@/lib/validations/coupon";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

const dateString = z.string().refine((v) => !Number.isNaN(Date.parse(v)), { message: "Ngày không hợp lệ" });

const updateCouponSchema = z.object({
    code: z.string().min(1).max(50).optional(),
    discountType: z.enum(["PERCENTAGE", "FIXED"]).optional(),
    discountValue: z.coerce
        .number()
        .positive("Giá trị giảm phải lớn hơn 0")
        .optional(),
    minOrderValue: couponMinOrderValueSchema,
    maxDiscount: z.preprocess((v) => (v === "" ? null : v), z.coerce.number().positive().nullable()).optional(),
    usageLimit: couponUsageLimitSchema,
    startDate: dateString.optional(),
    endDate: dateString.optional(),
    isActive: z.boolean().optional(),
    category: z.string().max(100).optional(),
});

// PUT update coupon
export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);
    if (!session || (!isAdminRole(session.user.role))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const lang = getRequestLanguage(req);
    try {
        const { id } = await params;
        const body = await req.json();

        const parsed = updateCouponSchema.safeParse(body);
        if (!parsed.success) {
            return NextResponse.json(
                { error: tr(lang, "Dữ liệu không hợp lệ", "Invalid data"), details: parsed.error.flatten().fieldErrors },
                { status: 400 }
            );
        }
        const data = parsed.data;

        const current = await prisma.coupon.findUnique({
            where: { id: Number(id) },
            select: { discountType: true, discountValue: true, startDate: true, endDate: true },
        });
        if (!current) {
            return NextResponse.json({ error: tr(lang, "Mã giảm giá không tồn tại", "Coupon not found") }, { status: 404 });
        }

        // PERCENTAGE must stay <= 100 (checked against the resulting type/value, FIXED has no cap)
        const nextType = data.discountType ?? current.discountType;
        const nextValue = data.discountValue ?? current.discountValue;
        if (nextType === "PERCENTAGE" && nextValue > 100) {
            return NextResponse.json({ error: tr(lang, "Tỷ lệ giảm giá không thể vượt quá 100%", "A percentage discount cannot exceed 100%") }, { status: 400 });
        }
        const nextStart = data.startDate ? new Date(data.startDate) : current.startDate;
        const nextEnd = data.endDate ? new Date(data.endDate) : current.endDate;
        if (nextEnd <= nextStart) {
            return NextResponse.json({ error: tr(lang, "Ngày kết thúc phải sau ngày bắt đầu", "The end date must be after the start date") }, { status: 400 });
        }

        const coupon = await prisma.coupon.update({
            where: { id: Number(id) },
            data: {
                ...(data.code && { code: data.code.toUpperCase() }),
                ...(data.discountType && { discountType: data.discountType }),
                ...(data.discountValue !== undefined && { discountValue: data.discountValue }),
                ...(data.minOrderValue !== undefined && { minOrderValue: data.minOrderValue ?? 0 }),
                ...(data.maxDiscount !== undefined && { maxDiscount: data.maxDiscount }),
                ...(data.usageLimit !== undefined && { usageLimit: data.usageLimit }),
                ...(data.startDate && { startDate: new Date(data.startDate) }),
                ...(data.endDate && { endDate: new Date(data.endDate) }),
                ...(data.isActive !== undefined && { isActive: data.isActive }),
                ...(data.category && { category: data.category }),
            },
        });

        return NextResponse.json(coupon);
    } catch (error) {
        logger.error("Coupon update error", error as Error, { context: "admin-coupons-id-api" });
        return NextResponse.json({ error: "Lỗi khi cập nhật mã giảm giá" }, { status: 500 });
    }
}

// DELETE coupon
export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);
    if (!session || (!isAdminRole(session.user.role))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { id } = await params;
        await prisma.coupon.delete({ where: { id: Number(id) } });
        return NextResponse.json({ message: "Đã xóa mã giảm giá" });
    } catch (error) {
        logger.error("Coupon delete error", error as Error, { context: "admin-coupons-id-api" });
        return NextResponse.json({ error: "Lỗi khi xóa mã giảm giá" }, { status: 500 });
    }
}
