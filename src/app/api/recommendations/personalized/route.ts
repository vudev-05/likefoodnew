/**
 * LIKEFOOD - Personalized recommendations
 * GET  /api/recommendations/personalized?anonymousId=&sessionId=&exclude=1,2&limit=10
 * POST /api/recommendations/personalized { anonymousId?, sessionId?, excludeIds?, limit? }
 *
 * The user is ALWAYS resolved from the server session — a client-sent userId is ignored.
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import { applyRateLimit, aiRecommendRateLimit, getRateLimitIdentifier } from "@/lib/ratelimit";
import { getPersonalizedRecommendations, hasPersonalSignal } from "@/lib/ai/recommendation-engine";

function cleanId(v: unknown, max: number): string | null {
    return typeof v === "string" && /^[A-Za-z0-9_-]{1,100}$/.test(v) ? v.slice(0, max) : null;
}

function cleanIds(v: unknown): number[] {
    const arr = Array.isArray(v) ? v : typeof v === "string" ? v.split(",") : [];
    return arr.map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 100);
}

async function handle(req: NextRequest, input: { anonymousId?: unknown; sessionId?: unknown; excludeIds?: unknown; limit?: unknown }) {
    const lang = getRequestLanguage(req);
    const rl = await applyRateLimit(getRateLimitIdentifier(req), aiRecommendRateLimit, { windowMs: 60_000, maxRequests: 60 });
    if (!rl.success) {
        return NextResponse.json({ error: tr(lang, "Quá nhiều yêu cầu, vui lòng thử lại sau", "Too many requests") }, { status: 429 });
    }
    try {
        let userId: number | null = null;
        try {
            const session = await getServerSession(authOptions);
            const id = Number(session?.user?.id);
            userId = Number.isFinite(id) && id > 0 ? id : null;
        } catch {
            userId = null;
        }
        const limit = Math.min(Math.max(parseInt(String(input.limit ?? "10"), 10) || 10, 1), 30);
        const products = await getPersonalizedRecommendations({
            userId,
            anonymousId: cleanId(input.anonymousId, 64),
            sessionId: cleanId(input.sessionId, 100),
            excludeIds: cleanIds(input.excludeIds),
            limit,
        });
        const personalized = hasPersonalSignal(products);
        return NextResponse.json(
            { success: true, personalized, products },
            { headers: { "Cache-Control": "private, no-store" } },
        );
    } catch (error) {
        logger.error("Error getting personalized recommendations", error as Error, { context: "recommendations-personalized-api" });
        return NextResponse.json({ error: tr(lang, "Không thể tải gợi ý", "Failed to load recommendations") }, { status: 500 });
    }
}

export async function GET(req: NextRequest) {
    const sp = new URL(req.url).searchParams;
    return handle(req, {
        anonymousId: sp.get("anonymousId"),
        sessionId: sp.get("sessionId"),
        excludeIds: sp.get("exclude") ?? undefined,
        limit: sp.get("limit") ?? undefined,
    });
}

export async function POST(req: NextRequest) {
    const body = await req.json().catch(() => ({}));
    return handle(req, {
        anonymousId: body?.anonymousId,
        sessionId: body?.sessionId,
        excludeIds: body?.excludeIds,
        limit: body?.limit,
    });
}
