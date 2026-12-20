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
import { generateSlug } from "@/lib/utils/slug";
import { logger } from "@/lib/logger";
import { Prisma } from "../../../../../generated/client";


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

// GET single post for admin
export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);

    if (!session || (!isAdminRole(session.user.role))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { id } = await params;
        const post = await prisma.post.findUnique({
            where: { id: Number(id) },
            include: {
                images: {
                    orderBy: { order: "asc" },
                },
            },
        });

        if (!post) {
            return NextResponse.json({ error: "Post not found" }, { status: 404 });
        }

        return NextResponse.json(post);
    } catch (error) {
        logger.error("Failed to fetch post detail for admin", error as Error);
        return NextResponse.json({ error: "Failed to fetch post" }, { status: 500 });
    }
}

// PUT update post
export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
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

        const enParsed = parsePostEnFields(body);
        if (enParsed.error) {
            return NextResponse.json({ error: enParsed.error }, { status: 400 });
        }

        const data: Prisma.postUpdateInput = {};
        if (title) {
            data.title = title;
            data.slug = generateSlug(title);
        }
        if (summary !== undefined) data.summary = summary;
        if (content) data.content = content;
        if (image !== undefined) data.image = image;
        if (authorName) data.authorName = authorName;
        if (category) data.category = category;
        if (isPublished !== undefined) data.isPublished = isPublished;
        if (publishedAt) data.publishedAt = new Date(publishedAt);
        if (enParsed.data.titleEn !== undefined) data.titleEn = enParsed.data.titleEn;
        if (enParsed.data.summaryEn !== undefined) data.summaryEn = enParsed.data.summaryEn;
        if (enParsed.data.contentEn !== undefined) data.contentEn = enParsed.data.contentEn;
        if (enParsed.data.categoryEn !== undefined) data.categoryEn = enParsed.data.categoryEn;

        const { id } = await params;

        // Update gallery images: delete old ones and create new ones
        if (galleryImages !== undefined) {
            await prisma.postimage.deleteMany({ where: { postId: Number(id) } });
            if (galleryImages.length > 0) {
                await prisma.postimage.createMany({
                    data: galleryImages.map((url: string, index: number) => ({
                        postId: Number(id),
                        imageUrl: url,
                        order: index,
                    })),
                });
            }
        }

        const post = await prisma.post.update({
            where: { id: Number(id) },
            data,
            include: { images: { orderBy: { order: "asc" } } },
        });

        return NextResponse.json(post);
    } catch (error: unknown) {
        if (typeof error === "object" && error && "code" in error && (error as { code?: string }).code === "P2002") {
            return NextResponse.json({ error: "Slug already exists, please try another title" }, { status: 400 });
        }
        logger.error("Post update error", error as Error);
        return NextResponse.json({ error: "Failed to update post" }, { status: 500 });
    }
}

// DELETE post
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
        await prisma.post.delete({
            where: { id: Number(id) },
        });

        return NextResponse.json({ message: "Post deleted successfully" });
    } catch (error) {
        logger.error("Post deletion error", error as Error);
        return NextResponse.json({ error: "Failed to delete post" }, { status: 500 });
    }
}
