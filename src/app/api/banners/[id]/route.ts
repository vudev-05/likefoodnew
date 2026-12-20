/**
 * LIKEFOOD - Single banner (admin)
 * PATCH  /api/banners/[id]  partial update (any of: imageUrl, title, titleEn, subtitle, subtitleEn,
 *                           ctaText, ctaTextEn, ctaLink, startAt, endAt, priority, isActive, placement)
 * DELETE /api/banners/[id]
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { isAdminRole } from "@/lib/roles";
import { bannerUpdateSchema } from "@/lib/validations/banner";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

const NULLABLE_TEXT = ["titleEn", "subtitle", "subtitleEn", "ctaText", "ctaTextEn", "ctaLink"] as const;

async function authorize(req: Request) {
    const lang = getRequestLanguage(req);
    const session = await getServerSession(authOptions);
    if (!session || !isAdminRole(session.user.role)) {
        return { lang, error: NextResponse.json({ error: tr(lang, "Không có quyền truy cập", "Unauthorized") }, { status: 401 }) };
    }
    return { lang, error: null };
}

function parseId(raw: string): number | null {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { lang, error } = await authorize(req);
    if (error) return error;

    const id = parseId((await params).id);
    if (!id) return NextResponse.json({ error: tr(lang, "Mã banner không hợp lệ", "Invalid banner ID") }, { status: 400 });

    try {
        const raw = (await req.json().catch(() => ({}))) as Record<string, unknown>;
        // Empty strings from the form mean "clear" for optional text fields
        const body: Record<string, unknown> = { ...raw };
        for (const key of NULLABLE_TEXT) {
            if (typeof body[key] === "string" && !(body[key] as string).trim()) body[key] = null;
        }
        const parsed = bannerUpdateSchema.safeParse(body);
        if (!parsed.success) {
            return NextResponse.json(
                { error: tr(lang, "Dữ liệu không hợp lệ", "Invalid data"), details: parsed.error.flatten().fieldErrors },
                { status: 400 }
            );
        }
        const d = parsed.data;

        const existing = await prisma.banner.findUnique({ where: { id }, select: { startAt: true, endAt: true } });
        if (!existing) return NextResponse.json({ error: tr(lang, "Không tìm thấy banner", "Banner not found") }, { status: 404 });

        const startAt = d.startAt === undefined ? existing.startAt : d.startAt ? new Date(d.startAt) : null;
        const endAt = d.endAt === undefined ? existing.endAt : d.endAt ? new Date(d.endAt) : null;
        if (startAt && endAt && endAt <= startAt) {
            return NextResponse.json({ error: tr(lang, "Ngày kết thúc phải sau ngày bắt đầu", "The end date must be after the start date") }, { status: 400 });
        }

        const banner = await prisma.banner.update({
            where: { id },
            data: {
                ...(d.imageUrl !== undefined && { imageUrl: d.imageUrl }),
                ...(d.title !== undefined && { title: d.title }),
                ...(d.titleEn !== undefined && { titleEn: d.titleEn?.trim() || null }),
                ...(d.subtitle !== undefined && { subtitle: d.subtitle ?? null }),
                ...(d.subtitleEn !== undefined && { subtitleEn: d.subtitleEn?.trim() || null }),
                ...(d.ctaText !== undefined && { ctaText: d.ctaText ?? null }),
                ...(d.ctaTextEn !== undefined && { ctaTextEn: d.ctaTextEn?.trim() || null }),
                ...(d.ctaLink !== undefined && { ctaLink: d.ctaLink ?? null }),
                ...(d.startAt !== undefined && { startAt }),
                ...(d.endAt !== undefined && { endAt }),
                ...(d.priority !== undefined && { priority: d.priority }),
                ...(d.isActive !== undefined && { isActive: d.isActive }),
                ...(d.placement !== undefined && { placement: d.placement }),
            },
        });
        return NextResponse.json(banner);
    } catch (err) {
        logger.error("Banner update error", err as Error, { context: "banners-id-patch", bannerId: id });
        return NextResponse.json({ error: tr(lang, "Không thể cập nhật banner", "Failed to update banner") }, { status: 500 });
    }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { lang, error } = await authorize(req);
    if (error) return error;

    const id = parseId((await params).id);
    if (!id) return NextResponse.json({ error: tr(lang, "Mã banner không hợp lệ", "Invalid banner ID") }, { status: 400 });

    try {
        const deleted = await prisma.banner.deleteMany({ where: { id } });
        if (deleted.count === 0) {
            return NextResponse.json({ error: tr(lang, "Không tìm thấy banner", "Banner not found") }, { status: 404 });
        }
        return NextResponse.json({ success: true });
    } catch (err) {
        logger.error("Banner delete error", err as Error, { context: "banners-id-delete", bannerId: id });
        return NextResponse.json({ error: tr(lang, "Không thể xóa banner", "Failed to delete banner") }, { status: 500 });
    }
}
