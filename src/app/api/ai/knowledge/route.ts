/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { applyRateLimit, aiMiscRateLimit, AI_RATE_LIMITS, getRateLimitIdentifier } from "@/lib/ratelimit";
import { searchKnowledge, getKnowledgeByCategory, type KnowledgeCategory } from "@/lib/ai/knowledge-base";

export async function GET(req: NextRequest) {
  const rl = await applyRateLimit(`knowledge:${getRateLimitIdentifier(req)}`, aiMiscRateLimit, AI_RATE_LIMITS.misc);
  if (!rl.success) return rl.error ?? NextResponse.json({ error: "Too many requests" }, { status: 429 });
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q");
    const category = searchParams.get("category") as KnowledgeCategory | null;
    const language = searchParams.get("language") as "vi" | "en" | null;
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "10") || 10, 1), 20);
    if (query && query.length > 200) {
      return NextResponse.json({ error: "Query too long" }, { status: 400 });
    }

    let results;

    if (query) {
      results = await searchKnowledge(query, language || undefined, limit);
    } else if (category) {
      results = await getKnowledgeByCategory(category, language || undefined, limit);
    } else {
      return NextResponse.json(
        { error: "Missing required parameter: q (query) or category" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      results,
      count: results.length,
    });
  } catch (error) {
    logger.error("Error searching knowledge", error as Error, { context: "ai-knowledge-api" });
    return NextResponse.json(
      { error: "Failed to search knowledge base" },
      { status: 500 }
    );
  }
}
