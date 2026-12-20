/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { isAdminRole } from "@/lib/roles";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { bannerSchema } from "@/lib/validations/banner";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

// GET active banners
export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const placement = searchParams.get("placement") || "home";

        const now = new Date();

        const banners = await prisma.banner.findMany({
            where: {
                placement,
                isActive: true,
                OR: [
                    {
                        AND: [
                            { startAt: { lte: now } },
                            { endAt: { gte: now } }
                        ]
                    },
                    {
                        AND: [
                            { startAt: null },
                            { endAt: null }
                        ]
                    }
                ]
            },
            orderBy: [
                { priority: "desc" },
                { createdAt: "desc" }
            ],
            take: 3
        });

        const res = NextResponse.json(banners);
        // Banners home có thể cache ngắn hạn để giảm LCP
        res.headers.set(
            "Cache-Control",
            "public, s-maxage=300, stale-while-revalidate=600"
        );
        return res;
    } catch (error) {
        logger.error("Banners fetch error", error as Error, { context: "banners-api" });
        return NextResponse.json({ error: "Failed to fetch banners" }, { status: 500 });
    }
}

// POST new banner (Admin only)
export async function POST(req: Request) {
    const lang = getRequestLanguage(req);
    const session = await getServerSession(authOptions);

    if (!session || (!isAdminRole(session.user.role))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const parsed = bannerSchema.safeParse(body);
        if (!parsed.success) {
            return NextResponse.json(
                { error: tr(lang, "Dữ liệu không hợp lệ", "Invalid data"), details: parsed.error.flatten().fieldErrors },
                { status: 400 }
            );
        }
        const { imageUrl, title, titleEn, subtitle, subtitleEn, ctaText, ctaTextEn, ctaLink, startAt, endAt, priority, placement } = parsed.data;
        const optEn = (v: string | null | undefined) => (v && v.trim() ? v.trim() : null);

        const banner = await prisma.banner.create({
            data: {
                imageUrl,
                title,
                titleEn: optEn(titleEn),
                subtitle: subtitle ?? null,
                subtitleEn: optEn(subtitleEn),
                ctaText: ctaText ?? null,
                ctaTextEn: optEn(ctaTextEn),
                ctaLink: ctaLink ?? null,
                startAt: startAt ? new Date(startAt) : null,
                endAt: endAt ? new Date(endAt) : null,
                priority,
                placement,
            },
        });

        return NextResponse.json(banner);
    } catch (error) {
        logger.error("Banner creation error", error as Error, { context: "banners-api" });
        return NextResponse.json({ error: "Failed to create banner" }, { status: 500 });
    }
}
