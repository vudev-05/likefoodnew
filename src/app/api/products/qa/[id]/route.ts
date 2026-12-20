/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { isAdminRole } from "@/lib/roles";
import { NextResponse } from "next/server";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";

// PUT - Admin trả lời câu hỏi
export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const lang = getRequestLanguage(req);
    const session = await getServerSession(authOptions);
    if (!session?.user || !isAdminRole(session.user.role)) {
        return NextResponse.json({ error: tr(lang, "Bạn không có quyền thực hiện thao tác này", "Unauthorized") }, { status: 401 });
    }

    try {
        const { id } = await params;
        const { answer } = await req.json();

        const qa = await prisma.productqa.update({
            where: { id: Number(id) },
            data: { answer: answer?.trim() || null },
            include: {
                user: {
                    select: { id: true, name: true, image: true },
                },
            },
        });

        return NextResponse.json(qa);
    } catch (error) {
        logger.error("Q&A answer error", error as Error, { context: "products-qa-id-api" });
        return NextResponse.json({ error: tr(lang, "Không thể trả lời câu hỏi", "Failed to answer question") }, { status: 500 });
    }
}

// DELETE - Xóa câu hỏi (admin hoặc chủ câu hỏi)
export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const lang = getRequestLanguage(req);
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: tr(lang, "Bạn không có quyền thực hiện thao tác này", "Unauthorized") }, { status: 401 });
    }

    try {
        const { id } = await params;

        const qa = await prisma.productqa.findUnique({ where: { id: Number(id) } });
        if (!qa) {
            return NextResponse.json({ error: tr(lang, "Không tìm thấy", "Not found") }, { status: 404 });
        }

        // Only admin or question owner can delete
        if (!isAdminRole(session.user.role) && qa.userId !== session.user.id) {
            return NextResponse.json({ error: tr(lang, "Bạn không có quyền", "Forbidden") }, { status: 403 });
        }

        await prisma.productqa.delete({ where: { id: Number(id) } });
        return NextResponse.json({ success: true });
    } catch (error) {
        logger.error("Q&A delete error", error as Error, { context: "products-qa-id-api" });
        return NextResponse.json({ error: tr(lang, "Không thể xóa câu hỏi", "Failed to delete question") }, { status: 500 });
    }
}
