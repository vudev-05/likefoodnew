/**
 * LIKEFOOD - Admin Homepage Sections API
 * Full CRUD for homepage sections
 */

import { isAdminRole } from "@/lib/roles";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";

/** Giới hạn độ dài cột tiếng Anh theo schema: VarChar(255), VarChar(500), Text */
const SECTION_EN_LIMITS = {
  titleEn: 255,
  subtitleEn: 500,
  descriptionEn: 65535,
} as const;

type SectionEnField = keyof typeof SECTION_EN_LIMITS;

/**
 * Chuẩn hoá các trường tiếng Anh (tùy chọn).
 * undefined → không đổi; null/"" → null (fallback tiếng Việt).
 */
function parseSectionEnFields(
  source: Record<string, unknown>
): { data: Partial<Record<SectionEnField, string | null>>; error?: string } {
  const data: Partial<Record<SectionEnField, string | null>> = {};
  for (const field of Object.keys(SECTION_EN_LIMITS) as SectionEnField[]) {
    const raw = source[field];
    if (raw === undefined) continue;
    if (raw === null) {
      data[field] = null;
      continue;
    }
    if (typeof raw !== "string") {
      return { data, error: `${field} phải là chuỗi` };
    }
    const trimmed = raw.trim();
    if (trimmed.length > SECTION_EN_LIMITS[field]) {
      return { data, error: `${field} tối đa ${SECTION_EN_LIMITS[field]} ký tự` };
    }
    data[field] = trimmed || null;
  }
  return { data };
}

// GET - Get all homepage sections (admin)
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (!isAdminRole(session.user.role))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sections = await prisma.homepageSection.findMany({
      orderBy: { position: "asc" },
    });

    return NextResponse.json(sections);
  } catch (error) {
    logger.error("Admin homepage sections fetch error", error as Error, { context: "admin-homepage-sections-api" });
    return NextResponse.json({ error: "Lỗi khi lấy sections" }, { status: 500 });
  }
}

// POST - Create new homepage section
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (!isAdminRole(session.user.role))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { key, title, subtitle, description, config, type, isActive, position, limit, startAt, endAt } = body;

    if (!key) {
      return NextResponse.json({ error: "Key là bắt buộc" }, { status: 400 });
    }

    const enParsed = parseSectionEnFields(body);
    if (enParsed.error) {
      return NextResponse.json({ error: enParsed.error }, { status: 400 });
    }

    // Check for duplicate key
    const existing = await prisma.homepageSection.findUnique({
      where: { key },
    });

    if (existing) {
      return NextResponse.json({ error: "Key đã tồn tại" }, { status: 409 });
    }

    const section = await prisma.homepageSection.create({
      data: {
        key,
        title: title || null,
        titleEn: enParsed.data.titleEn ?? null,
        subtitle: subtitle || null,
        subtitleEn: enParsed.data.subtitleEn ?? null,
        description: description || null,
        descriptionEn: enParsed.data.descriptionEn ?? null,
        config: config || null,
        type: type || "grid",
        isActive: isActive !== false,
        position: position || 0,
        limit: limit || 10,
        startAt: startAt ? new Date(startAt) : null,
        endAt: endAt ? new Date(endAt) : null,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json(section, { status: 201 });
  } catch (error) {
    logger.error("Admin homepage section create error", error as Error, { context: "admin-homepage-sections-api" });
    return NextResponse.json({ error: "Lỗi khi tạo section" }, { status: 500 });
  }
}

// PUT - Update multiple sections (reorder, toggle)
export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (!isAdminRole(session.user.role))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { items } = body;

    if (!Array.isArray(items)) {
      return NextResponse.json({ error: "Danh sách items không hợp lệ" }, { status: 400 });
    }

    // Validate các trường tiếng Anh trước khi ghi DB
    const parsedEn: Array<Partial<Record<SectionEnField, string | null>>> = [];
    for (const item of items) {
      const enParsed = parseSectionEnFields(item && typeof item === "object" ? (item as Record<string, unknown>) : {});
      if (enParsed.error) {
        return NextResponse.json({ error: enParsed.error }, { status: 400 });
      }
      parsedEn.push(enParsed.data);
    }

    await Promise.all(
      items.map(async (item: { id: string; position?: number; isActive?: boolean; title?: string; subtitle?: string; description?: string; config?: unknown; limit?: number }, index: number) => {
        const updateData: Record<string, unknown> = { ...parsedEn[index] };
        
        if (item.position !== undefined) updateData.position = item.position;
        if (item.isActive !== undefined) updateData.isActive = item.isActive;
        if (item.title !== undefined) updateData.title = item.title;
        if (item.subtitle !== undefined) updateData.subtitle = item.subtitle;
        if (item.description !== undefined) updateData.description = item.description;
        if (item.config !== undefined) updateData.config = item.config;
        if (item.limit !== undefined) updateData.limit = item.limit;

        return prisma.homepageSection.update({
          where: { id: Number(item.id)},
          data: updateData,
        });
      })
    );

    return NextResponse.json({ message: "Cập nhật thành công" });
  } catch (error) {
    logger.error("Admin homepage sections update error", error as Error, { context: "admin-homepage-sections-api" });
    return NextResponse.json({ error: "Lỗi khi cập nhật" }, { status: 500 });
  }
}

// DELETE - Delete homepage section
export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (!isAdminRole(session.user.role))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID là bắt buộc" }, { status: 400 });
    }

    await prisma.homepageSection.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ message: "Xóa section thành công" });
  } catch (error) {
    logger.error("Admin homepage section delete error", error as Error, { context: "admin-homepage-sections-api" });
    return NextResponse.json({ error: "Lỗi khi xóa" }, { status: 500 });
  }
}
