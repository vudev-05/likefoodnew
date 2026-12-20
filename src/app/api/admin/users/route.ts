/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { Prisma } from "@/generated/client";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { isAdminRole, isSuperAdminRole } from "@/lib/roles";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session || !isAdminRole(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("limit") || "20", 10) || 20));
    const search = (searchParams.get("search") || "").trim();
    const role = (searchParams.get("role") || "all").trim();
    const skip = (page - 1) * limit;

    const where: Prisma.userWhereInput = {};
    const and: Prisma.userWhereInput[] = [];

    if (search) {
      and.push({
        OR: [
          { email: { contains: search } },
          { name: { contains: search } },
        ],
      });
    }

    if (role !== "all") {
      and.push({ role: role as Prisma.userWhereInput["role"] });
    }

    if (and.length > 0) {
      where.AND = and;
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    return NextResponse.json({
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    logger.error("Admin users list error", error as Error, { context: "admin-users-get" });
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const lang = getRequestLanguage(req);
  const session = await getServerSession(authOptions);

  // Role management is SUPER_ADMIN only (also enforced in src/proxy.ts)
  if (!session || !isSuperAdminRole(session.user.role)) {
    return NextResponse.json({ error: tr(lang, "Chỉ Super Admin mới được thay đổi quyền người dùng", "Only a Super Admin can change user roles") }, { status: 403 });
  }

  try {
    const body = await req.json();
    const userId = Number(body?.userId);
    const role = typeof body?.role === "string" ? body.role : "";
    if (!Number.isInteger(userId) || userId <= 0 || !role) {
      return NextResponse.json({ error: tr(lang, "Thiếu userId hoặc role", "userId and role are required") }, { status: 400 });
    }

    const allowedRoles = ["USER", "ADMIN", "SUPER_ADMIN"];
    if (!allowedRoles.includes(role)) {
      return NextResponse.json({ error: tr(lang, "Vai trò không hợp lệ", "Invalid role") }, { status: 400 });
    }

    if (String(userId) === String(session.user.id) && role !== session.user.role) {
      return NextResponse.json({ error: tr(lang, "Không thể tự thay đổi quyền của chính bạn", "You cannot change your own role") }, { status: 400 });
    }

    const targetUser = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
    if (!targetUser) {
      return NextResponse.json({ error: tr(lang, "Người dùng không tồn tại", "User not found") }, { status: 404 });
    }

    if (targetUser.role === "SUPER_ADMIN" && role !== "SUPER_ADMIN") {
      const superAdminCount = await prisma.user.count({ where: { role: "SUPER_ADMIN" } });
      if (superAdminCount <= 1) {
        return NextResponse.json({ error: tr(lang, "Không thể hạ quyền Super Admin cuối cùng", "The last Super Admin cannot be demoted") }, { status: 400 });
      }
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: { id: true, email: true, name: true, role: true },
    });

    try {
      await prisma.notification.create({
        data: {
          userId,
          title: "Vai trò tài khoản đã thay đổi",
          message: `Vai trò tài khoản của bạn đã được cập nhật thành ${role}.`,
          titleEn: "Account role updated",
          messageEn: `Your account role has been updated to ${role}.`,
          link: "/profile",
          type: "system",
          isRead: false,
        },
      });
    } catch (auditError) {
      logger.warn("Failed to write audit notification for role change", {
        error: auditError as Error,
        targetUserId: userId,
      });
    }

    return NextResponse.json({ user: updated });
  } catch (error) {
    logger.error("Admin update user role error", error as Error, { context: "admin-users-post" });
    return NextResponse.json({ error: "Failed to update user role" }, { status: 500 });
  }
}
