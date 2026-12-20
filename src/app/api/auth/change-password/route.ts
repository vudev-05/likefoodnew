/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { applyRateLimit } from "@/lib/ratelimit";
import { getRequestLanguage, tr, type Lang } from "@/lib/i18n/server";

const changePasswordSchema = (lang: Lang) => z.object({
    currentPassword: z.string().min(1, tr(lang, "Mật khẩu hiện tại không được để trống", "Current password is required")),
    newPassword: z.string()
        .min(8, tr(lang, "Mật khẩu mới phải có ít nhất 8 ký tự", "New password must be at least 8 characters"))
        .regex(/[A-Z]/, tr(lang, "Mật khẩu phải có ít nhất 1 chữ hoa", "Password must contain at least 1 uppercase letter"))
        .regex(/[a-z]/, tr(lang, "Mật khẩu phải có ít nhất 1 chữ thường", "Password must contain at least 1 lowercase letter"))
        .regex(/[0-9]/, tr(lang, "Mật khẩu phải có ít nhất 1 số", "Password must contain at least 1 number"))
        .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/, tr(lang, "Mật khẩu phải có ít nhất 1 ký tự đặc biệt", "Password must contain at least 1 special character")),
    confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
    message: tr(lang, "Mật khẩu xác nhận không khớp", "Passwords do not match"),
    path: ["confirmPassword"],
});

export async function POST(req: NextRequest) {
    const lang = getRequestLanguage(req);
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: tr(lang, "Chưa đăng nhập", "You are not signed in") }, { status: 401 });
        }

        // Rate limit password changes: 5 per hour per user
        const identifier = `user:${session.user.id}`;
        const rl = await applyRateLimit(identifier, null, { windowMs: 60 * 60 * 1000, maxRequests: 5 });
        if (!rl.success) {
            return NextResponse.json({ error: tr(lang, "Quá nhiều yêu cầu. Vui lòng thử lại sau.", "Too many requests. Please try again later.") }, { status: 429 });
        }

        const body = await req.json();
        const parsed = changePasswordSchema(lang).safeParse(body);
        if (!parsed.success) {
            const firstError = parsed.error.flatten().fieldErrors;
            const firstMsg = Object.values(firstError).flat()[0] ?? tr(lang, "Dữ liệu không hợp lệ", "Invalid data");
            return NextResponse.json(
                { error: firstMsg },
                { status: 400 }
            );
        }

        const { currentPassword, newPassword } = parsed.data;

        // Lấy user từ DB
        const user = await prisma.user.findUnique({
            where: { id: Number(session.user.id) },
            select: { id: true, password: true },
        });

        if (!user || !user.password) {
            return NextResponse.json(
                { error: tr(lang, "Tài khoản không hỗ trợ đổi mật khẩu (OAuth account)", "This account does not support changing the password (OAuth account)") },
                { status: 400 }
            );
        }

        // Verify mật khẩu hiện tại
        const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
        if (!isCurrentPasswordValid) {
            return NextResponse.json(
                { error: tr(lang, "Mật khẩu hiện tại không đúng", "Current password is incorrect") },
                { status: 400 }
            );
        }

        // Kiểm tra mật khẩu mới không trùng cũ
        const isSamePassword = await bcrypt.compare(newPassword, user.password);
        if (isSamePassword) {
            return NextResponse.json(
                { error: tr(lang, "Mật khẩu mới phải khác mật khẩu hiện tại", "New password must be different from your current password") },
                { status: 400 }
            );
        }

        // Hash và lưu mật khẩu mới
        const hashedPassword = await bcrypt.hash(newPassword, 12);
        await prisma.user.update({
            where: { id: Number(session.user.id) },
            data: { password: hashedPassword },
        });

        return NextResponse.json({ message: tr(lang, "Đổi mật khẩu thành công", "Password changed successfully") });
    } catch (error) {
        logger.error("Change password error", error as Error, { context: "change-password" });
        return NextResponse.json(
            { error: tr(lang, "Đã xảy ra lỗi. Vui lòng thử lại.", "Something went wrong. Please try again.") },
            { status: 500 }
        );
    }
}
