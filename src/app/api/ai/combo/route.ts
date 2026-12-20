/**
 * LIKEFOOD — Combo API
 * GET  /api/ai/combo?productId=12&limit=3       → combos built around a product
 * GET  /api/ai/combo?anonymousId=a_xxx&limit=3  → combos for the current shopper (session user only)
 * POST /api/ai/combo { query, budget? }          → one combo built from a free-text request
 *
 * Combo prices are the real sum of effective prices (no invented combo discount).
 * Copyright (c) 2026 LIKEFOOD Team
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import { applyRateLimit, aiRecommendRateLimit, getRateLimitIdentifier } from "@/lib/ratelimit";
import { getCombosForProduct, getCombosForUser, buildComboFromQuery } from "@/lib/ai/combo-engine";

async function sessionUserId(): Promise<number | null> {
  try {
    const session = await getServerSession(authOptions);
    const id = Number(session?.user?.id);
    return Number.isFinite(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

function cleanId(v: unknown, max = 64): string | null {
  return typeof v === "string" && /^[A-Za-z0-9_-]{1,100}$/.test(v) ? v.slice(0, max) : null;
}

export async function GET(req: NextRequest) {
  const lang = getRequestLanguage(req);
  const identifier = getRateLimitIdentifier(req);
  const rl = await applyRateLimit(identifier, aiRecommendRateLimit, { windowMs: 60 * 1000, maxRequests: 20 });
  if (!rl.success) {
    return NextResponse.json({ error: tr(lang, "Quá nhiều yêu cầu, vui lòng thử lại sau", "Too many requests") }, { status: 429 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const productId = Number(searchParams.get("productId"));
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "3", 10) || 3, 1), 6);

    if (Number.isFinite(productId) && productId > 0) {
      const combos = await getCombosForProduct(productId, limit);
      return NextResponse.json({ combos, source: "product" });
    }

    const combos = await getCombosForUser({
      userId: await sessionUserId(),
      anonymousId: cleanId(searchParams.get("anonymousId")),
      limit,
    });
    return NextResponse.json({ combos, source: "user" });
  } catch (error) {
    logger.error("[AI_COMBO] Error", error as Error, { context: "ai-combo-api" });
    return NextResponse.json({ error: tr(lang, "Không thể tạo combo", "Could not build combos") }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const lang = getRequestLanguage(req);
  const identifier = getRateLimitIdentifier(req);
  const rl = await applyRateLimit(identifier, aiRecommendRateLimit, { windowMs: 60 * 1000, maxRequests: 10 });
  if (!rl.success) {
    return NextResponse.json({ error: tr(lang, "Quá nhiều yêu cầu, vui lòng thử lại sau", "Too many requests") }, { status: 429 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const query = typeof body?.query === "string" ? body.query.trim() : "";
    const budgetNum = Number(body?.budget);
    const budget = Number.isFinite(budgetNum) && budgetNum > 0 && budgetNum <= 5000 ? budgetNum : undefined;

    if (!query || query.length > 500) {
      return NextResponse.json(
        { error: tr(lang, "Vui lòng nhập yêu cầu combo hợp lệ (tối đa 500 ký tự)", "Please enter a valid combo request (max 500 characters)") },
        { status: 400 },
      );
    }

    const combo = await buildComboFromQuery(query, { budget, lang });
    return NextResponse.json({ combos: combo ? [combo] : [], source: "query" });
  } catch (error) {
    logger.error("[AI_COMBO] POST error", error as Error, { context: "ai-combo-api" });
    return NextResponse.json({ error: tr(lang, "Không thể tạo combo", "Could not build combos") }, { status: 500 });
  }
}
