/**
 * LIKEFOOD - Admin: customer interest scores, "customers worth consulting",
 * marketing email log and settings, RFM segments + segment campaigns, Customer 360 insight.
 *
 * GET ?view=segments                 RFM segments, churn, per-customer rows
 * GET ?view=insight&userId=N[&ai=1]  Customer 360 insight (ai=1: LLM message, 20 s timeout + fallback)
 * POST {action:"segment_campaign", segment, dryRun?, confirm?}  preview / send a segment campaign
 */

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { requireAdmin } from "@/lib/admin-auth";
import {
    getMarketingConfig,
    rescoreAllUsers,
    rescoreUser,
    sendInterestEmailIfEligible,
    sendInterestSmsIfEligible,
    TIERS,
} from "@/lib/ai/lead-scoring";
import { computeSegmentation, isSegmentKey } from "@/lib/ai/segmentation";
import { previewSegmentCampaign, sendSegmentCampaign } from "@/lib/ai/segment-campaign";
import { buildCustomerInsight, generateInsightMessage } from "@/lib/ai/customer-insight";
import { isSmtpConfigured } from "@/lib/mail";
import { isSmsConfigured } from "@/lib/sms";
import { allowsMarketingEmail, allowsMarketingSms, emailReachability, normalizePhone } from "@/lib/marketing/reachability";
import { NON_PURCHASE_ORDER_STATUSES } from "@/lib/ai/catalog";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(req: NextRequest) {
    const auth = await requireAdmin();
    if (!auth.authorized) return auth.error!;

    const rawView = req.nextUrl.searchParams.get("view");
    if (rawView === "segments") {
        try {
            const seg = await computeSegmentation({ fresh: req.nextUrl.searchParams.get("fresh") === "1" });
            return NextResponse.json(seg);
        } catch (error) {
            logger.error("[ADMIN_AI_CUSTOMERS] segments failed", error as Error);
            return NextResponse.json({ error: "Failed to compute segments" }, { status: 500 });
        }
    }
    if (rawView === "insight") {
        const uid = Number(req.nextUrl.searchParams.get("userId"));
        if (!Number.isInteger(uid) || uid <= 0) return NextResponse.json({ error: "userId required" }, { status: 400 });
        try {
            const insight = await buildCustomerInsight(uid);
            if (!insight) return NextResponse.json({ error: "Not found" }, { status: 404 });
            if (req.nextUrl.searchParams.get("ai") === "1") {
                const message = await generateInsightMessage(insight);
                return NextResponse.json({ message });
            }
            return NextResponse.json(insight);
        } catch (error) {
            logger.error("[ADMIN_AI_CUSTOMERS] insight failed", error as Error, { userId: uid });
            return NextResponse.json({ error: "Failed to build insight" }, { status: 500 });
        }
    }

    const view = rawView === "score" ? "score" : "consult";
    const limit = Math.min(200, Math.max(5, Number.parseInt(req.nextUrl.searchParams.get("limit") || "50", 10) || 50));
    const tier = req.nextUrl.searchParams.get("tier");

    try {
        const since30 = new Date(Date.now() - 30 * 86_400_000);
        const [config, rows, tierCounts, emailStats, logs, lastComputed, reachedThreshold] = await Promise.all([
            getMarketingConfig(),
            prisma.customerScore.findMany({
                where: { user: { role: "USER" }, ...(tier && TIERS.some((t) => t.tier === tier) ? { tier } : {}) },
                orderBy: view === "score"
                    ? [{ score: "desc" }, { consultPriority: "desc" }]
                    : [{ consultPriority: "desc" }, { score: "desc" }],
                take: limit,
                include: { user: { select: { id: true, name: true, email: true, phone: true, emailVerified: true, notificationPreferences: true } } },
            }),
            prisma.customerScore.groupBy({ by: ["tier"], _count: { _all: true }, where: { user: { role: "USER" } } }),
            prisma.marketingEmailLog.groupBy({ by: ["status"], _count: { _all: true }, where: { createdAt: { gte: since30 } } }),
            prisma.marketingEmailLog.findMany({
                orderBy: { createdAt: "desc" },
                take: 20,
                include: { user: { select: { name: true, email: true } } },
            }),
            prisma.customerScore.aggregate({ _max: { computedAt: true } }),
            prisma.customerScore.count({ where: { user: { role: "USER" }, score: { gte: 100 } } }),
        ]);

        // Who can really be reached (real mailbox / real phone + consent)?
        const [smtpReady, smsReady, allCustomers, buyerRows] = await Promise.all([
            isSmtpConfigured(),
            isSmsConfigured(),
            prisma.user.findMany({ where: { role: "USER" }, select: { id: true, email: true, phone: true, emailVerified: true, notificationPreferences: true } }),
            prisma.order.findMany({ where: { status: { notIn: NON_PURCHASE_ORDER_STATUSES } }, select: { userId: true }, distinct: ["userId"] }),
        ]);
        const buyers = new Set(buyerRows.map((b) => b.userId));
        const reachOf = (u: { id: number; email: string; phone: string | null; emailVerified: Date | null; notificationPreferences: string | null }) => {
            const e = emailReachability(u.email, { emailVerified: !!u.emailVerified, hasRealOrder: buyers.has(u.id) });
            const ph = normalizePhone(u.phone);
            return {
                email: e.ok ? "ok" : e.reason,
                emailOptIn: allowsMarketingEmail(u.notificationPreferences),
                phone: "e164" in ph ? "ok" : ph.error,
                smsConsent: allowsMarketingSms(u.notificationPreferences),
            };
        };
        let reachableEmail = 0, reachableSms = 0;
        for (const u of allCustomers) {
            const r = reachOf(u);
            if (r.email === "ok" && r.emailOptIn) reachableEmail++;
            if (r.phone === "ok" && r.smsConsent) reachableSms++;
        }

        const productIds = [...new Set([
            ...rows.map((r) => r.topProductId),
            ...logs.map((l) => l.productId),
        ].filter((v): v is number => typeof v === "number"))];
        const products = productIds.length
            ? await prisma.product.findMany({
                where: { id: { in: productIds } },
                select: { id: true, name: true, nameEn: true, slug: true, image: true },
            })
            : [];
        const pmap = new Map(products.map((p) => [p.id, p]));

        return NextResponse.json({
            config,
            channels: { smtp: smtpReady, sms: smsReady },
            summary: {
                customers: allCustomers.length,
                reachableEmail,
                reachableSms,
                tiers: Object.fromEntries(tierCounts.map((t) => [t.tier, t._count._all])),
                emails30d: Object.fromEntries(emailStats.map((e) => [e.status, e._count._all])),
                reachedThreshold,
                lastComputedAt: lastComputed._max.computedAt,
            },
            customers: rows.map((r) => ({
                userId: r.userId,
                name: r.user.name,
                email: r.user.email,
                phone: r.user.phone,
                emailVerified: !!r.user.emailVerified,
                reach: reachOf(r.user),
                score: r.score,
                tier: r.tier,
                consultPriority: r.consultPriority,
                reasons: r.consultReason ? r.consultReason.split(",").filter(Boolean) : [],
                topProduct: r.topProductId ? pmap.get(r.topProductId) ?? null : null,
                topProductScore: r.topProductScore,
                topCategory: r.topCategory,
                breakdown: r.breakdown ? (JSON.parse(r.breakdown) as Record<string, number>) : {},
                eventCount30d: r.eventCount30d,
                orderCount: r.orderCount,
                totalSpent: r.totalSpent,
                lastActivityAt: r.lastActivityAt,
                lastOrderAt: r.lastOrderAt,
                lastMarketingEmailAt: r.lastMarketingEmailAt,
                marketingEmailCount: r.marketingEmailCount,
            })),
            emailLog: logs.map((l) => ({
                id: l.id,
                createdAt: l.createdAt,
                status: l.status,
                trigger: l.trigger,
                score: l.score,
                subject: l.subject,
                error: l.error,
                user: l.user,
                product: l.productId ? pmap.get(l.productId) ?? null : null,
            })),
        });
    } catch (error) {
        logger.error("[ADMIN_AI_CUSTOMERS] GET failed", error as Error);
        return NextResponse.json({ error: "Failed to load customer scores" }, { status: 500 });
    }
}

async function setSetting(key: string, value: string) {
    await prisma.systemsetting.upsert({ where: { key }, create: { key, value }, update: { value } });
}

export async function POST(req: NextRequest) {
    const auth = await requireAdmin();
    if (!auth.authorized) return auth.error!;

    let body: Record<string, unknown>;
    try {
        body = (await req.json()) as Record<string, unknown>;
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    const action = String(body.action || "");
    const dryRun = body.dryRun === true;
    const userId = Number(body.userId);

    try {
        switch (action) {
            case "rescore_all": {
                const result = await rescoreAllUsers({ dryRun, sendEmail: body.sendEmail !== false });
                return NextResponse.json({ success: true, ...result });
            }
            case "rescore_user": {
                if (!Number.isInteger(userId) || userId <= 0) return NextResponse.json({ error: "userId required" }, { status: 400 });
                const r = await rescoreUser(userId, { sendEmail: false });
                return NextResponse.json({ success: true, score: r.score, tier: r.tier, consultPriority: r.consultPriority });
            }
            case "send_email": {
                if (!Number.isInteger(userId) || userId <= 0) return NextResponse.json({ error: "userId required" }, { status: 400 });
                const productId = body.productId != null ? Number(body.productId) : null;
                const r = await sendInterestEmailIfEligible(userId, {
                    force: true,
                    dryRun,
                    trigger: "admin_manual",
                    productId: productId && Number.isInteger(productId) ? productId : null,
                });
                return NextResponse.json({ success: r.status === "SENT" || r.status === "DRY_RUN", ...r });
            }
            case "send_sms": {
                if (!Number.isInteger(userId) || userId <= 0) return NextResponse.json({ error: "userId required" }, { status: 400 });
                const productId = body.productId != null ? Number(body.productId) : null;
                const r = await sendInterestSmsIfEligible(userId, {
                    force: true,
                    dryRun,
                    trigger: "admin_manual",
                    productId: productId && Number.isInteger(productId) ? productId : null,
                });
                return NextResponse.json({ success: r.status === "SENT" || r.status === "DRY_RUN", ...r });
            }
            case "segment_campaign": {
                const segment = body.segment;
                if (!isSegmentKey(segment)) return NextResponse.json({ error: "Unknown segment" }, { status: 400 });
                if (dryRun) return NextResponse.json({ success: true, status: "DRY_RUN", ...(await previewSegmentCampaign(segment)) });
                if (body.confirm !== true) return NextResponse.json({ error: "Preview first, then send with confirm: true" }, { status: 400 });
                const r = await sendSegmentCampaign(segment);
                return NextResponse.json({ success: true, status: "SENT", ...r });
            }
            case "update_config": {
                if (typeof body.autoEmail === "boolean") await setSetting("ai_marketing_auto_email", body.autoEmail ? "true" : "false");
                if (typeof body.autoSms === "boolean") await setSetting("ai_marketing_auto_sms", body.autoSms ? "true" : "false");
                // SMS provider (Twilio). Empty strings leave the stored value unchanged; the token is never returned.
                const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
                if (str(body.smsSid)) await setSetting("sms_twilio_sid", str(body.smsSid).slice(0, 64));
                if (str(body.smsToken)) await setSetting("sms_twilio_token", str(body.smsToken).slice(0, 128));
                if (str(body.smsFrom)) {
                    const from = normalizePhone(str(body.smsFrom));
                    if (!("e164" in from)) return NextResponse.json({ error: "Số gửi SMS không hợp lệ (cần dạng +1XXXXXXXXXX)" }, { status: 400 });
                    await setSetting("sms_twilio_from", from.e164);
                }
                const threshold = Number(body.threshold);
                if (Number.isInteger(threshold) && threshold >= 10 && threshold <= 100) await setSetting("ai_marketing_score_threshold", String(threshold));
                const cooldown = Number(body.cooldownDays);
                if (Number.isInteger(cooldown) && cooldown >= 1 && cooldown <= 365) await setSetting("ai_marketing_cooldown_days", String(cooldown));
                return NextResponse.json({ success: true });
            }
            default:
                return NextResponse.json({ error: "Unknown action" }, { status: 400 });
        }
    } catch (error) {
        logger.error("[ADMIN_AI_CUSTOMERS] POST failed", error as Error, { action });
        return NextResponse.json({ error: "Action failed" }, { status: 500 });
    }
}
