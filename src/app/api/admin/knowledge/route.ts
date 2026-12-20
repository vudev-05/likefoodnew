/**
 * LIKEFOOD - Admin Knowledge Base API
 * CRUD operations for AI Knowledge entries
 * Copyright (c) 2026 LIKEFOOD Team
 */

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { requireAdmin } from "@/lib/admin-auth";
import type { Prisma } from "@/generated/client";

const LANGUAGES = new Set(["vi", "en", "both"]);

/** Whitelist + validate updatable fields (no mass assignment). Returns null if a field is invalid. */
function pickKnowledgeFields(body: Record<string, unknown>): { data: Prisma.AiKnowledgeUpdateInput } | { error: string } {
  const data: Prisma.AiKnowledgeUpdateInput = {};
  if (body.category !== undefined) {
    if (typeof body.category !== "string" || !body.category.trim()) return { error: "category must be a non-empty string" };
    data.category = body.category.trim().slice(0, 100);
  }
  if (body.question !== undefined) {
    if (body.question !== null && typeof body.question !== "string") return { error: "question must be a string" };
    data.question = typeof body.question === "string" && body.question.trim() ? body.question.trim() : null;
  }
  if (body.answer !== undefined) {
    if (typeof body.answer !== "string" || !body.answer.trim()) return { error: "answer must be a non-empty string" };
    data.answer = body.answer.trim();
  }
  if (body.keywords !== undefined) {
    const kw = Array.isArray(body.keywords)
      ? body.keywords.filter((k): k is string => typeof k === "string").map((k) => k.trim()).filter(Boolean).join(",")
      : typeof body.keywords === "string" ? body.keywords.trim() : null;
    data.keywords = kw ? kw.slice(0, 191) : null;
  }
  if (body.language !== undefined) {
    if (typeof body.language !== "string" || !LANGUAGES.has(body.language)) return { error: "language must be vi, en or both" };
    data.language = body.language;
  }
  if (body.priority !== undefined) {
    const n = Number(body.priority);
    if (!Number.isInteger(n) || n < 0 || n > 100) return { error: "priority must be an integer 0-100" };
    data.priority = n;
  }
  if (body.isActive !== undefined) {
    if (typeof body.isActive !== "boolean") return { error: "isActive must be a boolean" };
    data.isActive = body.isActive;
  }
  return { data };
}

// ─── GET: List knowledge entries ─────────────────────────────
export async function GET(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.error!;
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const language = searchParams.get("language");
    const search = searchParams.get("search");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1") || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20") || 20));
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (category) where.category = category;
    if (language) where.language = { in: [language, "both"] };
    if (search) {
      where.OR = [
        { question: { contains: search } },
        { answer: { contains: search } },
        { keywords: { contains: search } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.aiKnowledge.findMany({
        where,
        orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
        skip,
        take: limit,
      }),
      prisma.aiKnowledge.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    logger.error("Knowledge GET error", error as Error, { context: "admin-knowledge-api" });
    return NextResponse.json({ error: "Failed to fetch knowledge" }, { status: 500 });
  }
}

// ─── POST: Create new knowledge entry ────────────────────────
export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.error!;
  try {
    const body = await req.json().catch(() => ({}));
    const picked = pickKnowledgeFields(body ?? {});
    if ("error" in picked) {
      return NextResponse.json({ error: picked.error }, { status: 400 });
    }
    const { data } = picked;
    if (typeof data.answer !== "string" || typeof data.category !== "string") {
      return NextResponse.json({ error: "Category and answer are required" }, { status: 400 });
    }

    const item = await prisma.aiKnowledge.create({
      data: {
        category: data.category,
        question: (data.question as string | null | undefined) ?? null,
        answer: data.answer,
        keywords: (data.keywords as string | null | undefined) ?? null,
        language: (data.language as string | undefined) ?? "both",
        priority: (data.priority as number | undefined) ?? 5,
        isActive: (data.isActive as boolean | undefined) ?? true,
      },
    });

    return NextResponse.json({ success: true, item });
  } catch (error) {
    logger.error("Knowledge POST error", error as Error, { context: "admin-knowledge-api" });
    return NextResponse.json({ error: "Failed to create knowledge" }, { status: 500 });
  }
}

// ─── PUT: Update knowledge entry ─────────────────────────────
export async function PUT(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.error!;
  try {
    const body = await req.json().catch(() => ({}));
    const id = Number(body?.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    const picked = pickKnowledgeFields(body);
    if ("error" in picked) {
      return NextResponse.json({ error: picked.error }, { status: 400 });
    }
    if (Object.keys(picked.data).length === 0) {
      return NextResponse.json({ error: "No updatable fields" }, { status: 400 });
    }

    const item = await prisma.aiKnowledge.update({
      where: { id },
      data: picked.data,
    });

    return NextResponse.json({ success: true, item });
  } catch (error) {
    logger.error("Knowledge PUT error", error as Error, { context: "admin-knowledge-api" });
    return NextResponse.json({ error: "Failed to update knowledge" }, { status: 500 });
  }
}

// ─── DELETE: Delete knowledge entry ──────────────────────────
export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.error!;
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    await prisma.aiKnowledge.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error("Knowledge DELETE error", error as Error, { context: "admin-knowledge-api" });
    return NextResponse.json({ error: "Failed to delete knowledge" }, { status: 500 });
  }
}
