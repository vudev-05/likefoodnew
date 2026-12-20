/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { isAdminRole } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import {
    parseOptionalDate,
    parseOptionalNumber,
    validateExistingVariants,
    validateProductPricing,
} from "@/lib/products/price-rules";

// GET /api/admin/products/[id] - Lấy chi tiết sản phẩm cho trang admin (không include reviews/flash sale nặng)
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || (!isAdminRole(session.user.role))) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        const product = await prisma.product.findUnique({
            where: { id: Number(id) },
            include: {
                productImages: {
                    orderBy: { order: "asc" },
                },
            },
        });

        if (!product) {
            return NextResponse.json({ error: "Product not found" }, { status: 404 });
        }

        return NextResponse.json({
            ...product,
            images: product.productImages,
        });
    } catch (error) {
        logger.error("Admin product fetch error", error as Error, {
            context: "admin-product-get",
        });
        return NextResponse.json(
            { error: "Failed to fetch product" },
            { status: 500 }
        );
    }
}

// PUT /api/admin/products/[id] - Cập nhật sản phẩm từ trang admin
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);

    if (!session || (!isAdminRole(session.user.role))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const lang = getRequestLanguage(request);
    try {
        const { id } = await params;
        const body = await request.json();
        const {
            name,
            nameEn,
            description,
            descriptionEn,
            price,
            originalPrice,
            salePrice,
            isOnSale,
            badgeText,
            badgeTextEn,
            tags,
            tagSlugs,
            category,
            categoryId,
            inventory,
            image,
            featured,
            weight,
            weightEn,
            isVisible,
            images: galleryImages,
        } = body;

        // Normalize numeric fields defensively
        const normalizeNumber = (val: unknown): number | null => {
            if (typeof val === "number" && Number.isFinite(val)) return val;
            if (typeof val === "string" && val.trim() !== "") {
                const parsed = Number.parseFloat(val);
                if (!Number.isNaN(parsed)) return parsed;
            }
            return null;
        };

        const priceNumber = normalizeNumber(price);
        const originalPriceNumber = normalizeNumber(originalPrice);

        // ── Price rules: validate the RESULTING pricing (new values merged over stored ones) ──
        const existing = await prisma.product.findUnique({
            where: { id: Number(id) },
            select: { price: true, salePrice: true, saleStartAt: true, saleEndAt: true },
        });
        if (!existing) {
            return NextResponse.json({ error: tr(lang, "Không tìm thấy sản phẩm", "Product not found") }, { status: 404 });
        }
        const parsedPrice = parseOptionalNumber(price);
        const parsedSale = parseOptionalNumber(salePrice);
        const parsedStart = parseOptionalDate(body.saleStartAt);
        const parsedEnd = parseOptionalDate(body.saleEndAt);
        if (parsedPrice === "invalid" || parsedSale === "invalid") {
            return NextResponse.json({ error: tr(lang, "Giá không hợp lệ", "Invalid price") }, { status: 400 });
        }
        if (parsedStart === "invalid" || parsedEnd === "invalid") {
            return NextResponse.json({ error: tr(lang, "Thời gian khuyến mãi không hợp lệ", "Invalid sale time") }, { status: 400 });
        }
        if (parsedPrice === null) {
            return NextResponse.json({ error: tr(lang, "Giá bán phải lớn hơn 0", "Price must be greater than 0") }, { status: 400 });
        }
        const nextPricing = {
            price: parsedPrice ?? existing.price,
            // 0 means "no sale price"
            salePrice: parsedSale === undefined ? existing.salePrice : (parsedSale === 0 ? null : parsedSale),
            saleStartAt: parsedStart === undefined ? existing.saleStartAt : parsedStart,
            saleEndAt: parsedEnd === undefined ? existing.saleEndAt : parsedEnd,
        };
        const pricingError = validateProductPricing(nextPricing, lang)
            || await validateExistingVariants(Number(id), nextPricing, lang);
        if (pricingError) {
            return NextResponse.json({ error: pricingError }, { status: 400 });
        }

        let inventoryNumber: number | null = null;
        if (typeof inventory === "number" && Number.isFinite(inventory)) {
            inventoryNumber = Math.trunc(inventory);
        } else if (typeof inventory === "string" && inventory.trim() !== "") {
            const parsed = Number.parseInt(inventory, 10);
            if (!Number.isNaN(parsed)) inventoryNumber = parsed;
        }

        const tagInputs: string[] = Array.isArray(tagSlugs)
            ? tagSlugs.map((t: unknown) => String(t)).map(t => t.trim()).filter(Boolean)
            : (typeof tags === "string" ? tags.split(",").map((t: string) => t.trim()).filter(Boolean) : []);

        const updatedProduct = await prisma.$transaction(async (tx) => {
            // Resolve category mapping (admin can send categoryId or category name)
            let finalCategoryId: number | null | undefined = undefined;
            let finalCategoryName: string | undefined = undefined;
            if (typeof categoryId === "number" || (typeof categoryId === "string" && categoryId.trim())) {
                const catId = Number(categoryId);
                const c = await tx.category.findFirst({
                    where: { id: Number(catId), isActive: true },
                    select: { id: true, name: true },
                });
                if (c) {
                    finalCategoryId = c.id;
                    finalCategoryName = c.name;
                }
            } else if (typeof category === "string" && category.trim()) {
                // Keep legacy behavior (store name string) but also upsert Category row
                const catSlug = category.trim()
                    .toLowerCase()
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/(^-|-$)/g, "");
                const c = await tx.category.upsert({
                    where: { slug: catSlug || `cat-${String(id).slice(-6)}` },
                    update: { name: category.trim() },
                    create: { name: category.trim(), slug: catSlug || `cat-${String(id).slice(-6)}`, isActive: true, isVisible: true },
                    select: { id: true, name: true },
                });
                finalCategoryId = c.id;
                finalCategoryName = c.name;
            }

            // Update main product info
            const product = await tx.product.update({
                where: { id: Number(id) },
                data: {
                    ...(name && { name }),
                    ...(nameEn !== undefined && { nameEn: nameEn || null }),
                    // Không tự đổi slug khi đổi tên để tránh link cũ 404
                    ...(description && { description }),
                    ...(descriptionEn !== undefined && { descriptionEn: descriptionEn || null }),
                    ...(priceNumber !== null && { price: priceNumber }),
                    ...(originalPrice !== undefined && { originalPrice: originalPriceNumber }),
                    ...(salePrice !== undefined && { salePrice: nextPricing.salePrice }),
                    ...(parsedStart !== undefined && { saleStartAt: parsedStart }),
                    ...(parsedEnd !== undefined && { saleEndAt: parsedEnd }),
                    // A product without a sale price can never be "on sale"
                    ...(typeof isOnSale !== "undefined"
                        ? { isOnSale: !!isOnSale && nextPricing.salePrice !== null }
                        : nextPricing.salePrice === null ? { isOnSale: false } : {}),
                    ...(badgeText !== undefined && { badgeText: badgeText || null }),
                    ...(badgeTextEn !== undefined && { badgeTextEn: badgeTextEn || null }),
                    ...(tags !== undefined && { tags: typeof tags === "string" ? tags : (tagInputs.length ? tagInputs.join(",") : null) }),
                    ...(finalCategoryName ? { category: finalCategoryName } : (category ? { category } : {})),
                    ...(finalCategoryId !== undefined ? { categoryId: Number(finalCategoryId) } : {}),
                    ...(inventoryNumber !== null && { inventory: inventoryNumber }),
                    ...(image !== undefined && { image: image || null }),
                    ...(typeof featured !== "undefined" && { featured }),
                    ...(weight !== undefined && { weight: weight || null }),
                    ...(weightEn !== undefined && { weightEn: weightEn || null }),
                    ...(typeof isVisible !== "undefined" && { isVisible: !!isVisible }),
                },
            });

            // Update gallery images if provided
            if (galleryImages && Array.isArray(galleryImages)) {
                // Filter out empty/invalid URLs
                const validImages = galleryImages.filter((url: string) => typeof url === 'string' && url.trim() !== '');

                await tx.productimage.deleteMany({
                    where: { productId: Number(id) },
                });

                if (validImages.length > 0) {
                    await tx.productimage.createMany({
                        data: validImages.map((url: string, index: number) => ({
                            productId: Number(id),
                            imageUrl: url.trim(),
                            order: index,
                            isPrimary: index === 0,
                        })),
                    });
                }
            }

            // Sync tags relation if provided
            if (tags !== undefined || tagSlugs !== undefined) {
                await tx.producttag.deleteMany({ where: { productId: Number(id) } });
                if (tagInputs.length > 0) {
                    const tagIds = await Promise.all(tagInputs.slice(0, 20).map(async (t) => {
                        const slug = t
                            .toLowerCase()
                            .normalize("NFD")
                            .replace(/[\u0300-\u036f]/g, "")
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/(^-|-$)/g, "");
                        const tag = await tx.tag.upsert({
                            where: { slug: slug || `tag-${String(id).slice(-6)}-${Math.random().toString(16).slice(2, 6)}` },
                            update: { name: t },
                            create: { name: t, slug: slug || `tag-${String(id).slice(-6)}-${Math.random().toString(16).slice(2, 6)}`, isActive: true },
                            select: { id: true },
                        });
                        return tag.id;
                    }));
                    await tx.producttag.createMany({
                        data: tagIds.map((tagId) => ({ productId: Number(id), tagId })),
                        skipDuplicates: true,
                    });
                }
            }

            return product;
        });

        return NextResponse.json(updatedProduct);
    } catch (error) {
        logger.error("Admin product update error", error as Error, {
            context: "admin-product-put",
        });
        return NextResponse.json(
            { error: tr(lang, "Không thể cập nhật sản phẩm", "Failed to update product") },
            { status: 500 }
        );
    }
}

// PATCH /api/admin/products/[id] - Partial update for list/bulk actions
// Body: { isFeatured?: boolean, featured?: boolean, isVisible?: boolean }
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const lang = getRequestLanguage(request);
    const session = await getServerSession(authOptions);
    if (!session || !isAdminRole(session.user.role)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { id } = await params;
        const productId = Number(id);
        if (!Number.isInteger(productId) || productId <= 0) {
            return NextResponse.json({ error: tr(lang, "Mã sản phẩm không hợp lệ", "Invalid product ID") }, { status: 400 });
        }
        const body = await request.json().catch(() => ({}));
        const featured = body?.isFeatured ?? body?.featured;
        const data: { featured?: boolean; isVisible?: boolean } = {};
        if (featured !== undefined) {
            if (typeof featured !== "boolean") {
                return NextResponse.json({ error: tr(lang, "isFeatured phải là true/false", "isFeatured must be a boolean") }, { status: 400 });
            }
            data.featured = featured;
        }
        if (body?.isVisible !== undefined) {
            if (typeof body.isVisible !== "boolean") {
                return NextResponse.json({ error: tr(lang, "isVisible phải là true/false", "isVisible must be a boolean") }, { status: 400 });
            }
            data.isVisible = body.isVisible;
        }
        if (Object.keys(data).length === 0) {
            return NextResponse.json({ error: tr(lang, "Không có trường nào để cập nhật", "No fields to update") }, { status: 400 });
        }

        const updated = await prisma.product.updateMany({ where: { id: productId, isDeleted: false }, data });
        if (updated.count === 0) {
            return NextResponse.json({ error: tr(lang, "Không tìm thấy sản phẩm", "Product not found") }, { status: 404 });
        }
        const product = await prisma.product.findUnique({
            where: { id: productId },
            select: { id: true, featured: true, isVisible: true },
        });
        return NextResponse.json({ success: true, product: product ? { ...product, isFeatured: product.featured } : null });
    } catch (error) {
        logger.error("Admin product patch error", error as Error, { context: "admin-product-patch" });
        return NextResponse.json({ error: tr(lang, "Không thể cập nhật sản phẩm", "Failed to update product") }, { status: 500 });
    }
}

