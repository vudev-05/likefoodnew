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
import { validateVariantAdjustment } from "@/lib/products/price-rules";
import { getRequestLanguage } from "@/lib/i18n/server";

/**
 * Chuẩn hoá trường tiếng Anh tùy chọn (VarChar(191)).
 * undefined → không đổi; null/"" → null (fallback tiếng Việt).
 */
function parseVariantEn(raw: unknown, field: string): { value?: string | null; error?: string } {
    if (raw === undefined) return {};
    if (raw === null) return { value: null };
    if (typeof raw !== "string") return { error: `${field} phải là chuỗi` };
    const trimmed = raw.trim();
    if (trimmed.length > 191) return { error: `${field} tối đa 191 ký tự` };
    return { value: trimmed || null };
}

// GET /api/admin/products/[id]/variants - List variants for a product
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
        const variants = await prisma.productvariant.findMany({
            where: { productId: Number(id) },
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json(variants);
    } catch (error) {
        logger.error("Error fetching variants", error as Error, { context: "admin-products-id-variants-api" });
        return NextResponse.json({ error: "Lỗi tải biến thể" }, { status: 500 });
    }
}

// POST /api/admin/products/[id]/variants - Create new variant
export async function POST(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);
    if (!session || (!isAdminRole(session.user.role))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { id } = await params;
        const body = await req.json();
        const { weight, flavor, priceAdjustment, stock, sku, isActive } = body;

        const weightEnParsed = parseVariantEn(body.weightEn, "weightEn");
        const flavorEnParsed = parseVariantEn(body.flavorEn, "flavorEn");
        if (weightEnParsed.error || flavorEnParsed.error) {
            return NextResponse.json({ error: weightEnParsed.error || flavorEnParsed.error }, { status: 400 });
        }

        // Check product exists
        const product = await prisma.product.findUnique({ where: { id: Number(id) } });
        if (!product) {
            return NextResponse.json({ error: "Sản phẩm không tồn tại" }, { status: 404 });
        }

        const adjustment = priceAdjustment === undefined || priceAdjustment === null || priceAdjustment === ""
            ? 0
            : Number(priceAdjustment);
        if (!Number.isFinite(adjustment)) {
            return NextResponse.json({ error: "Điều chỉnh giá không hợp lệ" }, { status: 400 });
        }
        const adjustmentError = validateVariantAdjustment(adjustment, product, getRequestLanguage(req));
        if (adjustmentError) {
            return NextResponse.json({ error: adjustmentError }, { status: 400 });
        }

        // Check SKU uniqueness if provided
        if (sku) {
            const existingSku = await prisma.productvariant.findUnique({ where: { sku } });
            if (existingSku) {
                return NextResponse.json({ error: "SKU đã tồn tại" }, { status: 400 });
            }
        }

        const variant = await prisma.productvariant.create({
            data: {
                productId: Number(id),
                weight: weight || null,
                weightEn: weightEnParsed.value ?? null,
                flavor: flavor || null,
                flavorEn: flavorEnParsed.value ?? null,
                priceAdjustment: adjustment,
                stock: parseInt(stock) || 0,
                sku: sku || null,
                isActive: isActive !== false,
            },
        });

        return NextResponse.json(variant, { status: 201 });
    } catch (error) {
        logger.error("Error creating variant", error as Error, { context: "admin-products-id-variants-api" });
        return NextResponse.json({ error: "Lỗi tạo biến thể" }, { status: 500 });
    }
}
