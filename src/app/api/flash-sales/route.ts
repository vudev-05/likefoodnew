/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { isAdminRole } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { z } from "zod";

// Inline validation schema - avoid dynamic import issues
const createFlashSaleSchema = z.object({
    name: z.string().min(3, 'Tên chương trình phải có ít nhất 3 ký tự').max(200, 'Tên chương trình không được quá 200 ký tự').trim(),
    startAt: z.coerce.date({ error: 'Thời gian bắt đầu không hợp lệ' }),
    nameEn: z.string().trim().max(191, 'Tên tiếng Anh không được quá 191 ký tự').optional().nullable(),
    endAt: z.coerce.date({ error: 'Thời gian kết thúc không hợp lệ' }),
    isActive: z.boolean().default(true),
}).refine(
    (data) => data.endAt > data.startAt,
    { message: 'Thời gian kết thúc phải sau thời gian bắt đầu', path: ['endAt'] }
);

// GET /api/flash-sales - Lấy danh sách flash sale campaigns
export async function GET(request: NextRequest) {
    const lang = getRequestLanguage(request);
    try {
        const { searchParams } = new URL(request.url);
        const active = searchParams.get("active");

        const now = new Date();
        const where: {
            isActive?: boolean;
            startAt?: { lte: Date };
            endAt?: { gte: Date };
        } = {};

        // Admins (admin panel) see every campaign; the public only sees active + upcoming ones.
        const session = await getServerSession(authOptions);
        const isAdminCaller = !!session?.user && isAdminRole(session.user.role);

        if (active === "true") {
            where.isActive = true;
            where.startAt = { lte: now };
            where.endAt = { gte: now };
        } else if (!isAdminCaller) {
            where.isActive = true;
            where.endAt = { gte: now };
        }

        const campaigns = await prisma.flashsalecampaign.findMany({
            where,
            include: {
                products: {
                    // Hidden / deleted products never show up publicly
                    ...(!isAdminCaller && { where: { product: { isDeleted: false, isVisible: true } } }),
                    include: {
                        product: {
                            select: {
                                id: true,
                                name: true,
                                nameEn: true,
                                slug: true,
                                image: true,
                                price: true,
                                category: true,
                                ratingAvg: true,
                                soldCount: true,
                                productImages: {
                                    orderBy: { order: "asc" },
                                    take: 1,
                                    select: { imageUrl: true }
                                }
                            }
                        }
                    }
                }
            },
            orderBy: { startAt: 'desc' }
        });

        return NextResponse.json(campaigns);
    } catch (error) {
        logger.error("Get flash sales error", error as Error, {
            context: "flash-sales-api-get"
        });
        return NextResponse.json(
            { error: tr(lang, "Lỗi khi tải danh sách Flash Sale", "Failed to load Flash Sales") },
            { status: 500 }
        );
    }
}

// POST /api/flash-sales - Tạo flash sale campaign mới (Admin only)
export async function POST(request: NextRequest) {
    const lang = getRequestLanguage(request);
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user || !isAdminRole(session.user.role)) {
            return NextResponse.json({ error: tr(lang, "Bạn không có quyền thực hiện thao tác này", "You do not have permission to do this") }, { status: 401 });
        }

        const body = await request.json();
        const parsed = createFlashSaleSchema.safeParse(body);

        if (!parsed.success) {
            const firstError = parsed.error.issues[0]?.message || tr(lang, "Dữ liệu không hợp lệ", "Invalid data");
            return NextResponse.json({ error: firstError }, { status: 400 });
        }

        const { name, nameEn, startAt, endAt, isActive } = parsed.data;

        const campaign = await prisma.flashsalecampaign.create({
            data: {
                name,
                nameEn: nameEn || null,
                startAt,
                endAt,
                isActive: isActive ?? true
            }
        });

        logger.info("Flash sale campaign created", { campaignId: campaign.id });

        return NextResponse.json(campaign, { status: 201 });
    } catch (error) {
        logger.error("Create flash sale error", error as Error, {
            context: "flash-sales-api-post"
        });
        return NextResponse.json(
            { error: tr(lang, "Lỗi khi tạo chiến dịch Flash Sale. Vui lòng thử lại.", "Failed to create the Flash Sale campaign. Please try again.") },
            { status: 500 }
        );
    }
}
