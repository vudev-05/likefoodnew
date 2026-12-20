/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { isAdminRole } from "@/lib/roles";
import { NextResponse } from "next/server";
import prisma from "../../../../lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateSlug } from "@/lib/utils/slug";
import { logger } from "@/lib/logger";
import { Prisma } from "../../../../generated/client";

const POST_CATEGORY_EN_SUGGESTIONS: Record<string, string> = {
    "Tin tức": "News",
    "Cẩm nang": "Guides",
    "Ưu đãi": "Promotions",
    "Tuyển dụng": "Careers",
};

/** Giới hạn độ dài cột tiếng Anh (VarChar(191) mặc định, Text = 65535, LongText ~ không giới hạn thực tế) */
const POST_EN_LIMITS = {
    titleEn: 191,
    summaryEn: 65535,
    contentEn: 5_000_000,
    categoryEn: 191,
} as const;

type PostEnField = keyof typeof POST_EN_LIMITS;

/**
 * Chuẩn hoá các trường tiếng Anh (tùy chọn).
 * - undefined: không gửi → không thay đổi
 * - null / chuỗi rỗng → null (fallback về tiếng Việt)
 */
function parsePostEnFields(body: Record<string, unknown>): { data: Partial<Record<PostEnField, string | null>>; error?: string } {
    const data: Partial<Record<PostEnField, string | null>> = {};
    for (const field of Object.keys(POST_EN_LIMITS) as PostEnField[]) {
        const raw = body[field];
        if (raw === undefined) continue;
        if (raw === null) {
            data[field] = null;
            continue;
        }
        if (typeof raw !== "string") {
            return { data, error: `${field} must be a string` };
        }
        const trimmed = raw.trim();
        if (trimmed.length > POST_EN_LIMITS[field]) {
            return { data, error: `${field} must be at most ${POST_EN_LIMITS[field]} characters` };
        }
        data[field] = trimmed || null;
    }
    return { data };
}

// GET all posts (admin)
export async function GET(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session || (!isAdminRole(session.user.role))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const search = searchParams.get("search") || "";
        const category = searchParams.get("category");
        const isPublished = searchParams.get("isPublished");
        const page = Math.max(1, parseInt(searchParams.get("page") || "1") || 1);
        const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "10") || 10));
        const skip = (page - 1) * limit;

        const where: Prisma.postWhereInput = {};

        if (search) {
            where.OR = [
                { title: { contains: search } },
                { summary: { contains: search } },
                { content: { contains: search } },
            ];
        }

        if (category) {
            where.category = category;
        }

        if (isPublished !== null && isPublished !== undefined && isPublished !== "") {
            where.isPublished = isPublished === "true";
        }

        const [posts, total] = await Promise.all([
            prisma.post.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
                include: {
                    images: {
                        orderBy: { order: "asc" },
                    },
                },
            }),
            prisma.post.count({ where }),
        ]);

        return NextResponse.json({
            posts,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        logger.error("Failed to fetch posts for admin", error as Error);
        return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
    }
}

// POST create new post
export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session || (!isAdminRole(session.user.role))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const {
            title,
            summary,
            content,
            image,
            authorName,
            category,
            isPublished,
            publishedAt,
            galleryImages,
        } = body;

        if (!title || !content) {
            return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
        }

        const enParsed = parsePostEnFields(body);
        if (enParsed.error) {
            return NextResponse.json({ error: enParsed.error }, { status: 400 });
        }
        const en = enParsed.data;

        const slug = generateSlug(title);

        const post = await prisma.post.create({
            data: {
                title,
                slug,
                summary,
                content,
                image,
                authorName: authorName || "LIKEFOOD",
                category: category || "Tin tức",
                titleEn: en.titleEn ?? null,
                summaryEn: en.summaryEn ?? null,
                contentEn: en.contentEn ?? null,
                categoryEn: en.categoryEn !== undefined && en.categoryEn !== null
                    ? en.categoryEn
                    : (POST_CATEGORY_EN_SUGGESTIONS[category || "Tin tức"] ?? null),
                isPublished: isPublished ?? true,
                publishedAt: publishedAt ? new Date(publishedAt) : new Date(),
                images: galleryImages && galleryImages.length > 0
                    ? {
                        create: galleryImages.map((url: string, index: number) => ({
                            imageUrl: url,
                            order: index,
                        })),
                    }
                    : undefined,
            },
            include: { images: { orderBy: { order: "asc" } } },
        });

        return NextResponse.json(post);
    } catch (error: unknown) {
        if (typeof error === "object" && error && "code" in error && (error as { code?: string }).code === "P2002") {
            return NextResponse.json({ error: "Slug already exists, please try another title" }, { status: 400 });
        }
        logger.error("Post creation error", error as Error);
        return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
    }
}
