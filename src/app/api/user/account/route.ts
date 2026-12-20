/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { isAdminRole } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

// DELETE /api/user/account — Xóa tài khoản vĩnh viễn
export async function DELETE(req: NextRequest) {
    const lang = getRequestLanguage(req);
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: tr(lang, "Chưa đăng nhập", "You are not signed in") }, { status: 401 });
        }

        const { password } = await req.json();

        const user = await prisma.user.findUnique({
            where: { id: Number(session.user.id) },
            select: { id: true, password: true, role: true },
        });

        if (!user) {
            return NextResponse.json({ error: tr(lang, "Tài khoản không tồn tại", "Account not found") }, { status: 404 });
        }

        // Không cho xóa tài khoản ADMIN
        if (isAdminRole(user.role)) {
            return NextResponse.json(
                { error: tr(lang, "Không thể xóa tài khoản quản trị viên", "Administrator accounts cannot be deleted") },
                { status: 403 }
            );
        }

        // Nếu là credentials account, verify mật khẩu
        if (user.password && password) {
            const isValid = await bcrypt.compare(password, user.password);
            if (!isValid) {
                return NextResponse.json(
                    { error: tr(lang, "Mật khẩu không đúng", "Incorrect password") },
                    { status: 400 }
                );
            }
        } else if (user.password && !password) {
            return NextResponse.json(
                { error: tr(lang, "Vui lòng nhập mật khẩu để xác nhận", "Please enter your password to confirm") },
                { status: 400 }
            );
        }

        // Cascade delete: Xóa user (Prisma cascade xóa tất cả related records)
        await prisma.user.delete({
            where: { id: Number(session.user.id) },
        });

        return NextResponse.json({ message: tr(lang, "Tài khoản đã được xóa vĩnh viễn", "Your account has been permanently deleted") });
    } catch (error) {
        logger.error("Delete account error", error as Error, { context: "user-account-api" });
        return NextResponse.json(
            { error: tr(lang, "Đã xảy ra lỗi. Vui lòng thử lại.", "Something went wrong. Please try again.") },
            { status: 500 }
        );
    }
}
