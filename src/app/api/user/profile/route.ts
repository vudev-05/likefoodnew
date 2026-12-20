/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { z } from "zod";
import { applyRateLimit, apiRateLimit, getRateLimitIdentifier } from "@/lib/ratelimit";
import { decryptForDisplay, encrypt } from "@/lib/encryption";
import { getRequestLanguage, getServerLanguage, tr, type Lang } from "@/lib/i18n/server";

const updateProfileSchema = (lang: Lang) => z.object({
    name: z.string().min(2, tr(lang, "Tên phải có ít nhất 2 ký tự", "Name must be at least 2 characters")).max(80, tr(lang, "Tên quá dài", "Name is too long")).optional(),
    phone: z
        .string()
        .regex(/^[0-9+\s\-().]{9,15}$/, tr(lang, "Số điện thoại không hợp lệ (9-15 ký tự)", "Invalid phone number (9-15 characters)"))
        .optional()
        .nullable(),
});

// GET user profile
export async function GET() {
    const lang = await getServerLanguage();
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
        return NextResponse.json({ error: tr(lang, "Vui lòng đăng nhập", "Unauthorized") }, { status: 401 });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id: Number(session.user.id) },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                image: true,
                avatarUrl: true,
                emailVerified: true,
                createdAt: true,
            },
        });

        if (!user) {
            return NextResponse.json({ error: tr(lang, "Không tìm thấy người dùng", "User not found") }, { status: 404 });
        }

        return NextResponse.json({
            ...user,
            phone: decryptForDisplay(user.phone),
            image: user.avatarUrl || user.image,
        });
    } catch (error) {
        logger.error("Profile fetch error", error as Error, { context: "user-profile-api" });
        return NextResponse.json({ error: tr(lang, "Không thể tải hồ sơ", "Failed to fetch profile") }, { status: 500 });
    }
}

// PUT update user profile
export async function PUT(req: NextRequest) {
    const lang = getRequestLanguage(req);
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
        return NextResponse.json({ error: tr(lang, "Vui lòng đăng nhập", "Unauthorized") }, { status: 401 });
    }

    // Rate limit: max 10 profile updates per hour
    const identifier = getRateLimitIdentifier(req, String(session.user.id));
    const rl = await applyRateLimit(identifier, apiRateLimit, { windowMs: 3600000, maxRequests: 10 });
    if (!rl.success && rl.error) {
        return rl.error;
    }

    try {
        const body = await req.json();

        // F-01: Validate input with Zod
        const parsed = updateProfileSchema(lang).safeParse(body);
        if (!parsed.success) {
            const errors = parsed.error.issues.map(e => e.message).join(", ");
            return NextResponse.json({ error: errors }, { status: 400 });
        }

        const { name, phone } = parsed.data;

        const user = await prisma.user.update({
            where: { id: Number(session.user.id) },
            data: {
                ...(name && { name }),
                ...(phone !== undefined && { phone: phone ? encrypt(phone) : null }),
            },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                image: true,
                avatarUrl: true,
                emailVerified: true,
            },
        });

        return NextResponse.json({
            ...user,
            phone: decryptForDisplay(user.phone),
            image: user.avatarUrl || user.image,
        });
    } catch (error) {
        logger.error("Profile update error", error as Error, { context: "user-profile-api" });
        return NextResponse.json({ error: tr(lang, "Không thể cập nhật hồ sơ", "Failed to update profile") }, { status: 500 });
    }
}
