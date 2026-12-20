/**
 * LIKEFOOD - Customer interest scoring (absolute 0-100), automatic product-interest email
 * at the threshold, and the "customers worth consulting" ranking.
 *
 * Score = sum of behaviour-event points over the last 30 days with a 14-day half-life,
 * capped at 100. It is ABSOLUTE (not relative to the best customer), so "reaches 100"
 * means the same thing for everybody.
 */

import crypto from "crypto";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { getSystemSettingTrimmed } from "@/lib/system-settings";
import { buildProductInterestEmail } from "@/lib/email/templates";
import { isSmtpConfigured, sendMarketingEmail } from "@/lib/mail";
import { isSmsConfigured, sendSms } from "@/lib/sms";
import {
    allowsMarketingEmail,
    allowsMarketingSms,
    emailReachability,
    normalizePhone,
} from "@/lib/marketing/reachability";
import {
    NON_PURCHASE_ORDER_STATUSES,
    SELLABLE_PRODUCT_WHERE,
    effectivePrice,
    getActiveFlashPrices,
    productPath,
} from "@/lib/ai/catalog";

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const WINDOW_DAYS = 30;
const HALF_LIFE_DAYS = 14;
const DAY_MS = 86_400_000;

/** Points per event (before time decay). */
export const EVENT_POINTS: Record<string, number> = {
    product_view: 3,
    product_click: 1,
    search_query: 1,
    search_result_click: 2,
    add_to_wishlist: 8,
    add_to_cart: 10,
    remove_from_cart: -3,
    begin_checkout: 15,
    purchase: 12,
    chatbot_message: 2,
    page_view: 0.5,
    voucher_save: 4,
};

/** Points an event gives to the specific product it refers to. */
const PRODUCT_POINTS: Record<string, number> = {
    product_view: 4,
    product_click: 1,
    add_to_wishlist: 10,
    add_to_cart: 12,
    remove_from_cart: -6,
};

export const TIERS = [
    { tier: "HOT", min: 80 },
    { tier: "WARM", min: 50 },
    { tier: "ENGAGED", min: 20 },
    { tier: "COLD", min: 0 },
] as const;

export interface MarketingConfig {
    autoEmail: boolean;
    /** Also send a short SMS (only to customers who opted in to SMS promotions). */
    autoSms: boolean;
    threshold: number;
    cooldownDays: number;
    minProductScore: number;
}

export async function getMarketingConfig(): Promise<MarketingConfig> {
    const [auto, threshold, cooldown, autoSms] = await Promise.all([
        getSystemSettingTrimmed("ai_marketing_auto_email"),
        getSystemSettingTrimmed("ai_marketing_score_threshold"),
        getSystemSettingTrimmed("ai_marketing_cooldown_days"),
        getSystemSettingTrimmed("ai_marketing_auto_sms"),
    ]);
    const num = (v: string, d: number, min: number, max: number) => {
        const n = Number.parseInt(v, 10);
        return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d;
    };
    return {
        autoEmail: auto ? !["false", "off", "0"].includes(auto.toLowerCase()) : true,
        autoSms: autoSms ? !["false", "off", "0"].includes(autoSms.toLowerCase()) : true,
        threshold: num(threshold, 100, 10, 100),
        cooldownDays: num(cooldown, 14, 1, 365),
        minProductScore: 8,
    };
}

// ---------------------------------------------------------------------------
// Scoring
// ---------------------------------------------------------------------------

export type ConsultReason =
    | "HIGH_INTENT"
    | "ABANDONED_CART"
    | "CHECKOUT_DROP"
    | "VIP"
    | "REPEAT_BUYER"
    | "RECENT_ACTIVITY"
    | "LAPSED_BUYER"
    | "WISHLIST"
    | "CHAT_ENGAGED";

export interface ScoreResult {
    userId: number;
    score: number;
    tier: string;
    topProductId: number | null;
    topProductScore: number;
    topCategory: string | null;
    breakdown: Record<string, number>;
    eventCount30d: number;
    orderCount: number;
    totalSpent: number;
    lastActivityAt: Date | null;
    lastOrderAt: Date | null;
    consultPriority: number;
    consultReasons: ConsultReason[];
}

function parseData(raw: string | null): Record<string, unknown> {
    if (!raw) return {};
    try {
        const v = JSON.parse(raw);
        return v && typeof v === "object" ? (v as Record<string, unknown>) : {};
    } catch {
        return {};
    }
}

function toInt(v: unknown): number | null {
    const n = typeof v === "number" ? v : typeof v === "string" ? Number.parseInt(v, 10) : NaN;
    return Number.isFinite(n) && n > 0 ? Math.trunc(n) : null;
}

function tierFor(score: number): string {
    return (TIERS.find((t) => score >= t.min) ?? TIERS[TIERS.length - 1]).tier;
}

/** Compute (but do not store) the score of one user. */
export async function computeUserScore(userId: number, now = new Date()): Promise<ScoreResult> {
    const since = new Date(now.getTime() - WINDOW_DAYS * DAY_MS);

    const [events, orders, wishlistCount] = await Promise.all([
        prisma.behaviorEvent.findMany({
            where: { userId, createdAt: { gte: since } },
            select: { eventType: true, eventData: true, createdAt: true },
            orderBy: { createdAt: "desc" },
            take: 3000,
        }),
        prisma.order.findMany({
            where: { userId, status: { notIn: NON_PURCHASE_ORDER_STATUSES } },
            select: { id: true, total: true, createdAt: true, orderItems: { select: { productId: true } } },
            orderBy: { createdAt: "desc" },
        }),
        prisma.wishlist.count({ where: { userId } }),
    ]);

    const breakdown: Record<string, number> = {};
    const productScore = new Map<number, number>();
    const categoryScore = new Map<string, number>();
    let raw = 0;
    let lastActivityAt: Date | null = null;
    let lastCartAt: Date | null = null;
    let lastCheckoutAt: Date | null = null;
    let chatCount = 0;

    for (const e of events) {
        const base = EVENT_POINTS[e.eventType] ?? 0;
        if (!lastActivityAt || e.createdAt > lastActivityAt) lastActivityAt = e.createdAt;
        if (e.eventType === "add_to_cart" && (!lastCartAt || e.createdAt > lastCartAt)) lastCartAt = e.createdAt;
        if (e.eventType === "begin_checkout" && (!lastCheckoutAt || e.createdAt > lastCheckoutAt)) lastCheckoutAt = e.createdAt;
        if (e.eventType === "chatbot_message") chatCount++;
        if (base === 0 && !PRODUCT_POINTS[e.eventType]) continue;

        const ageDays = (now.getTime() - e.createdAt.getTime()) / DAY_MS;
        const decay = Math.pow(0.5, ageDays / HALF_LIFE_DAYS);
        const pts = base * decay;
        raw += pts;
        breakdown[e.eventType] = (breakdown[e.eventType] ?? 0) + pts;

        const pp = PRODUCT_POINTS[e.eventType];
        if (pp) {
            const data = parseData(e.eventData);
            const pid = toInt(data.productId);
            if (pid) productScore.set(pid, (productScore.get(pid) ?? 0) + pp * decay);
            const cat = typeof data.category === "string" ? data.category.trim() : "";
            if (cat) categoryScore.set(cat, (categoryScore.get(cat) ?? 0) + pp * decay);
        }
    }

    const score = Math.max(0, Math.min(100, Math.round(raw)));
    for (const k of Object.keys(breakdown)) breakdown[k] = Math.round(breakdown[k] * 10) / 10;

    // Products bought in the last 30 days are not "interest" any more.
    const recentlyBought = new Set<number>();
    for (const o of orders) {
        if (o.createdAt >= since) for (const it of o.orderItems) recentlyBought.add(it.productId);
    }
    let topProductId: number | null = null;
    let topProductScore = 0;
    const candidates = [...productScore.entries()]
        .filter(([pid, s]) => s > 0 && !recentlyBought.has(pid))
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
    if (candidates.length) {
        const sellable = await prisma.product.findMany({
            where: { ...SELLABLE_PRODUCT_WHERE, id: { in: candidates.map((c) => c[0]) } },
            select: { id: true },
        });
        const ok = new Set(sellable.map((p) => p.id));
        const best = candidates.find(([pid]) => ok.has(pid));
        if (best) {
            topProductId = best[0];
            topProductScore = Math.round(best[1]);
        }
    }
    const topCategory = [...categoryScore.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

    const orderCount = orders.length;
    const totalSpent = Math.round(orders.reduce((s, o) => s + (o.total || 0), 0) * 100) / 100;
    const lastOrderAt = orders[0]?.createdAt ?? null;

    // ----- Who should a human consult? -----
    const reasons: ConsultReason[] = [];
    let priority = score * 0.5;
    const days = (d: Date | null) => (d ? (now.getTime() - d.getTime()) / DAY_MS : Infinity);
    if (score >= 50) reasons.push("HIGH_INTENT");
    if (lastCartAt && days(lastCartAt) <= 7 && (!lastOrderAt || lastOrderAt < lastCartAt)) {
        reasons.push("ABANDONED_CART");
        priority += 15;
    }
    if (lastCheckoutAt && days(lastCheckoutAt) <= 7 && (!lastOrderAt || lastOrderAt < lastCheckoutAt)) {
        reasons.push("CHECKOUT_DROP");
        priority += 15;
    }
    if (totalSpent >= 300) {
        reasons.push("VIP");
        priority += 15;
    } else {
        priority += Math.min(10, totalSpent / 30);
    }
    if (orderCount >= 3) {
        reasons.push("REPEAT_BUYER");
        priority += 5;
    }
    if (days(lastActivityAt) <= 3) {
        reasons.push("RECENT_ACTIVITY");
        priority += 10;
    } else if (days(lastActivityAt) <= 7) {
        priority += 5;
    }
    if (orderCount > 0 && days(lastOrderAt) > 60 && days(lastActivityAt) <= 14) {
        reasons.push("LAPSED_BUYER");
        priority += 8;
    }
    if (wishlistCount >= 3) {
        reasons.push("WISHLIST");
        priority += 4;
    }
    if (chatCount >= 3) {
        reasons.push("CHAT_ENGAGED");
        priority += 4;
    }

    return {
        userId,
        score,
        tier: tierFor(score),
        topProductId,
        topProductScore,
        topCategory,
        breakdown,
        eventCount30d: events.length,
        orderCount,
        totalSpent,
        lastActivityAt,
        lastOrderAt,
        consultPriority: Math.max(0, Math.min(100, Math.round(priority))),
        consultReasons: reasons,
    };
}

async function storeScore(r: ScoreResult) {
    const data = {
        score: r.score,
        tier: r.tier,
        topProductId: r.topProductId,
        topProductScore: r.topProductScore,
        topCategory: r.topCategory ? r.topCategory.slice(0, 191) : null,
        breakdown: JSON.stringify(r.breakdown),
        eventCount30d: r.eventCount30d,
        orderCount: r.orderCount,
        totalSpent: r.totalSpent,
        lastActivityAt: r.lastActivityAt,
        lastOrderAt: r.lastOrderAt,
        consultPriority: r.consultPriority,
        consultReason: r.consultReasons.join(","),
        computedAt: new Date(),
    };
    return prisma.customerScore.upsert({
        where: { userId: r.userId },
        create: { userId: r.userId, ...data },
        update: data,
    });
}

// ---------------------------------------------------------------------------
// Marketing email
// ---------------------------------------------------------------------------

function unsubscribeSecret(): string {
    return process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET || "likefood-unsubscribe";
}

export function unsubscribeToken(userId: number): string {
    return crypto.createHmac("sha256", unsubscribeSecret()).update(`unsub:${userId}`).digest("hex").slice(0, 32);
}

export function verifyUnsubscribeToken(userId: number, token: string): boolean {
    const expected = unsubscribeToken(userId);
    if (!token || token.length !== expected.length) return false;
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(token));
}

function appUrl(): string {
    return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

/** Test/reserved domains (RFC 2606/6761) never receive marketing mail. */
export function isReservedDomain(email: string): boolean {
    const domain = email.split("@")[1]?.toLowerCase() ?? "";
    return /(^|\.)(example\.(com|net|org)|test|example|invalid|localhost)$/.test(domain);
}

/** True when the user has NOT opted out of marketing/recommendation emails. */
export function allowsMarketing(prefsRaw: string | null): boolean {
    return allowsMarketingEmail(prefsRaw);
}

export type EmailSkipReason =
    | "disabled"
    | "smtp_not_configured"
    | "email_demo"
    | "email_test_domain"
    | "email_invalid"
    | "email_disposable"
    | "email_unverified"
    | "below_threshold"
    | "no_product"
    | "opted_out"
    | "demo_or_unverified"
    | "cooldown"
    | "not_customer";

export interface EmailAttempt {
    sent: boolean;
    status: "SENT" | "FAILED" | "SKIPPED" | "DRY_RUN";
    reason?: EmailSkipReason | string;
    subject?: string;
    productId?: number | null;
}

/**
 * Record why a due customer was NOT contacted, so admins can see it in the log.
 * De-duplicated: the same reason is logged at most once per user per 7 days.
 */
async function logSkip(userId: number, score: number, trigger: string, reason: string, dryRun?: boolean): Promise<EmailAttempt> {
    const result: EmailAttempt = { sent: false, status: "SKIPPED", reason };
    if (dryRun) return result;
    try {
        const recent = await prisma.marketingEmailLog.findFirst({
            where: { userId, status: "SKIPPED", error: reason, createdAt: { gte: new Date(Date.now() - 7 * DAY_MS) } },
            select: { id: true },
        });
        if (!recent) {
            await prisma.marketingEmailLog.create({
                data: { userId, productId: null, trigger, score, status: "SKIPPED", subject: null, error: reason },
            });
        }
    } catch (error) {
        logger.error("[LEAD_SCORING] skip log failed", error as Error, { userId });
    }
    return result;
}

const SMS_TRIGGER_PREFIX = "sms:";

/**
 * Short marketing SMS about the customer's top product. Strictly opt-in
 * (profile → "Nhận khuyến mãi qua SMS"), real phone number, provider configured,
 * same cooldown as email. Logged in MarketingEmailLog with trigger "sms:<trigger>".
 */
export async function sendInterestSmsIfEligible(
    userId: number,
    opts: { force?: boolean; dryRun?: boolean; trigger?: string; productId?: number | null } = {}
): Promise<EmailAttempt> {
    const cfg = await getMarketingConfig();
    const trigger = `${SMS_TRIGGER_PREFIX}${opts.trigger ?? (opts.force ? "admin_manual" : "score_threshold")}`;
    if (!cfg.autoSms && !opts.force) return { sent: false, status: "SKIPPED", reason: "disabled" };
    const [user, cs] = await Promise.all([
        prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, role: true, phone: true, notificationPreferences: true } }),
        prisma.customerScore.findUnique({ where: { userId } }),
    ]);
    if (!user || !cs) return { sent: false, status: "SKIPPED", reason: "no_score" };
    if (user.role !== "USER") return { sent: false, status: "SKIPPED", reason: "not_customer" };
    // No consent is the normal case: do not flood the log with it.
    if (!allowsMarketingSms(user.notificationPreferences)) return { sent: false, status: "SKIPPED", reason: "sms_no_consent" };
    const phone = normalizePhone(user.phone);
    if ("error" in phone) return logSkip(user.id, cs.score, trigger, `phone_${phone.error}`, opts.dryRun);
    if (!opts.force && cs.score < cfg.threshold) return { sent: false, status: "SKIPPED", reason: "below_threshold" };
    if (!opts.force) {
        const lastSms = await prisma.marketingEmailLog.findFirst({
            where: { userId, status: "SENT", trigger: { startsWith: SMS_TRIGGER_PREFIX }, createdAt: { gte: new Date(Date.now() - cfg.cooldownDays * DAY_MS) } },
            select: { id: true },
        });
        if (lastSms) return { sent: false, status: "SKIPPED", reason: "cooldown" };
    }
    const productId = opts.productId ?? cs.topProductId;
    const product = productId
        ? await prisma.product.findFirst({
              where: { ...SELLABLE_PRODUCT_WHERE, id: productId },
              select: { id: true, name: true, slug: true, price: true, salePrice: true, isOnSale: true, saleStartAt: true, saleEndAt: true },
          })
        : null;
    if (!product) return logSkip(user.id, cs.score, trigger, "no_product", opts.dryRun);
    const flash = (await getActiveFlashPrices([product.id])).get(product.id) ?? null;
    const price = effectivePrice(product, flash);
    const firstName = (user.name || "").trim().split(/\s+/).slice(-1)[0] || "bạn";
    const url = `${appUrl()}${productPath(product)}?utm_source=likefood&utm_medium=sms&utm_campaign=interest`;
    const body = `LIKEFOOD: Chào ${firstName}, ${product.name} bạn quan tâm đang có giá $${price.toFixed(2)}${flash && price === flash.flashSalePrice ? " (flash sale)" : ""}. Xem: ${url} . Trả lời STOP để ngừng nhận.`;
    if (opts.dryRun) return { sent: false, status: "DRY_RUN", subject: body, productId: product.id };
    if (!(await isSmsConfigured())) return logSkip(user.id, cs.score, trigger, "sms_not_configured", false);
    const res = await sendSms(phone.e164, body);
    await prisma.marketingEmailLog.create({
        data: {
            userId: user.id, productId: product.id, trigger, score: cs.score,
            status: res.success ? "SENT" : "FAILED", subject: body.slice(0, 255), error: res.success ? null : String(res.error).slice(0, 2000),
        },
    });
    return res.success
        ? { sent: true, status: "SENT", subject: body, productId: product.id }
        : { sent: false, status: "FAILED", reason: res.error, subject: body, productId: product.id };
}

/**
 * Send the product-interest email to one user if every rule allows it.
 * `force` (admin manual send) skips the threshold and cooldown, never the opt-out.
 */
export async function sendInterestEmailIfEligible(
    userId: number,
    opts: { force?: boolean; dryRun?: boolean; trigger?: string; productId?: number | null } = {}
): Promise<EmailAttempt> {
    const cfg = await getMarketingConfig();
    const trigger = opts.trigger ?? (opts.force ? "admin_manual" : "score_threshold");
    if (!cfg.autoEmail && !opts.force) return { sent: false, status: "SKIPPED", reason: "disabled" };

    const [user, cs, realOrders] = await Promise.all([
        prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, email: true, name: true, role: true, emailVerified: true, notificationPreferences: true },
        }),
        prisma.customerScore.findUnique({ where: { userId } }),
        prisma.order.count({ where: { userId, status: { notIn: NON_PURCHASE_ORDER_STATUSES } } }),
    ]);
    if (!user || !cs) return { sent: false, status: "SKIPPED", reason: "no_score" };
    if (user.role !== "USER") return { sent: false, status: "SKIPPED", reason: "not_customer" };
    const reach = emailReachability(user.email, { emailVerified: Boolean(user.emailVerified), hasRealOrder: realOrders > 0 });
    if (!reach.ok) return logSkip(user.id, cs.score, trigger, `email_${reach.reason === "missing" ? "invalid" : reach.reason}`, opts.dryRun);
    if (!allowsMarketingEmail(user.notificationPreferences)) return logSkip(user.id, cs.score, trigger, "opted_out", opts.dryRun);
    if (!opts.dryRun && !(await isSmtpConfigured())) return logSkip(user.id, cs.score, trigger, "smtp_not_configured", false);
    if (!opts.force && cs.score < cfg.threshold) return { sent: false, status: "SKIPPED", reason: "below_threshold" };
    if (!opts.force && cs.lastMarketingEmailAt && Date.now() - cs.lastMarketingEmailAt.getTime() < cfg.cooldownDays * DAY_MS) {
        return { sent: false, status: "SKIPPED", reason: "cooldown" };
    }
    const productId = opts.productId ?? cs.topProductId;
    if (!productId || (!opts.force && !opts.productId && cs.topProductScore < cfg.minProductScore)) {
        return { sent: false, status: "SKIPPED", reason: "no_product" };
    }

    const product = await prisma.product.findFirst({
        where: { ...SELLABLE_PRODUCT_WHERE, id: productId },
        select: {
            id: true, name: true, nameEn: true, slug: true, image: true, price: true, salePrice: true, isOnSale: true,
            saleStartAt: true, saleEndAt: true, categoryId: true, description: true, descriptionEn: true,
            productImages: { select: { imageUrl: true }, orderBy: { order: "asc" }, take: 1 },
        },
    });
    if (!product) return { sent: false, status: "SKIPPED", reason: "no_product" };

    // Suggestions: same category best sellers the user has not just viewed as top product.
    const others = await prisma.product.findMany({
        where: { ...SELLABLE_PRODUCT_WHERE, id: { not: product.id }, ...(product.categoryId ? { categoryId: product.categoryId } : {}) },
        select: {
            id: true, name: true, nameEn: true, slug: true, image: true, price: true, salePrice: true, isOnSale: true,
            saleStartAt: true, saleEndAt: true,
            productImages: { select: { imageUrl: true }, orderBy: { order: "asc" }, take: 1 },
        },
        orderBy: [{ soldCount: "desc" }, { ratingAvg: "desc" }],
        take: 3,
    });
    const flash = await getActiveFlashPrices([product.id, ...others.map((o) => o.id)]);
    const base = appUrl();
    const utm = "utm_source=likefood&utm_medium=email&utm_campaign=interest";
    const abs = (img: string | null | undefined) => (img ? (img.startsWith("http") ? img : `${base}${img.startsWith("/") ? "" : "/"}${img}`) : null);
    const stripHtml = (s: string | null) => (s ? s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : null);

    const mainFlash = flash.get(product.id) ?? null;
    const mainPrice = effectivePrice(product, mainFlash);
    const unsubscribeUrl = `${base}/api/marketing/unsubscribe?u=${user.id}&t=${unsubscribeToken(user.id)}`;
    const content = buildProductInterestEmail({
        customerName: user.name,
        product: {
            name: product.name,
            nameEn: product.nameEn,
            url: `${base}${productPath(product)}?${utm}`,
            image: abs(product.image ?? product.productImages[0]?.imageUrl),
            price: mainPrice,
            listPrice: mainPrice < product.price ? product.price : null,
            summary: stripHtml(product.description),
            summaryEn: stripHtml(product.descriptionEn),
        },
        suggestions: others.map((o) => ({
            name: o.name,
            nameEn: o.nameEn,
            url: `${base}${productPath(o)}?${utm}`,
            image: abs(o.image ?? o.productImages[0]?.imageUrl),
            price: effectivePrice(o, flash.get(o.id) ?? null),
        })),
        unsubscribeUrl,
        flashEndsAt: mainFlash && mainPrice === mainFlash.flashSalePrice ? mainFlash.endAt : null,
    });

    if (opts.dryRun) return { sent: false, status: "DRY_RUN", subject: content.subject, productId: product.id };

    const res = await sendMarketingEmail(user.email, content, unsubscribeUrl);
    await prisma.marketingEmailLog.create({
        data: {
            userId: user.id,
            productId: product.id,
            trigger,
            score: cs.score,
            status: res.success ? "SENT" : "FAILED",
            subject: content.subject.slice(0, 255),
            error: res.success ? null : String(res.error).slice(0, 2000),
        },
    });
    if (res.success) {
        await prisma.customerScore.update({
            where: { userId: user.id },
            data: { lastMarketingEmailAt: new Date(), marketingEmailCount: { increment: 1 } },
        });
        return { sent: true, status: "SENT", subject: content.subject, productId: product.id };
    }
    return { sent: false, status: "FAILED", reason: res.error, subject: content.subject, productId: product.id };
}

// ---------------------------------------------------------------------------
// Entry points
// ---------------------------------------------------------------------------

/** Recompute + store one user's score; send the email when the threshold is reached. */
export async function rescoreUser(userId: number, opts: { sendEmail?: boolean; dryRun?: boolean } = {}) {
    const r = await computeUserScore(userId);
    await storeScore(r);
    let email: EmailAttempt | null = null;
    let sms: EmailAttempt | null = null;
    if (opts.sendEmail !== false) {
        const cfg = await getMarketingConfig();
        if (r.score >= cfg.threshold) {
            email = await sendInterestEmailIfEligible(userId, { dryRun: opts.dryRun });
            sms = await sendInterestSmsIfEligible(userId, { dryRun: opts.dryRun });
        }
    }
    return { ...r, email, sms };
}

const lastRun = new Map<number, number>();
const RESCORE_THROTTLE_MS = 60_000;

/**
 * Cheap hook for the tracking endpoint: re-score at most once a minute per user.
 * Never throws.
 */
export async function maybeRescoreUser(userId: number): Promise<void> {
    if (!Number.isInteger(userId) || userId <= 0) return;
    const now = Date.now();
    const prev = lastRun.get(userId) ?? 0;
    if (now - prev < RESCORE_THROTTLE_MS) return;
    lastRun.set(userId, now);
    if (lastRun.size > 5000) {
        for (const [k, v] of lastRun) if (now - v > RESCORE_THROTTLE_MS) lastRun.delete(k);
    }
    try {
        await rescoreUser(userId);
    } catch (error) {
        logger.error("[LEAD_SCORING] rescore failed", error as Error, { userId });
    }
}

/** Batch job: re-score everyone active in the window (or with orders) and send due emails. */
export async function rescoreAllUsers(opts: { dryRun?: boolean; sendEmail?: boolean } = {}) {
    const since = new Date(Date.now() - WINDOW_DAYS * DAY_MS);
    const [active, buyers, existing] = await Promise.all([
        prisma.behaviorEvent.findMany({ where: { createdAt: { gte: since }, userId: { not: null } }, select: { userId: true }, distinct: ["userId"] }),
        prisma.order.findMany({ select: { userId: true }, distinct: ["userId"] }),
        prisma.customerScore.findMany({ select: { userId: true } }),
    ]);
    const ids = new Set<number>();
    for (const r of active) if (r.userId) ids.add(r.userId);
    for (const r of buyers) ids.add(r.userId);
    for (const r of existing) ids.add(r.userId);
    const users = await prisma.user.findMany({ where: { id: { in: [...ids] }, role: "USER" }, select: { id: true } });

    let scored = 0;
    const emails: Record<string, number> = {};
    const sms: Record<string, number> = {};
    for (const u of users) {
        try {
            const r = await rescoreUser(u.id, { dryRun: opts.dryRun, sendEmail: opts.sendEmail });
            scored++;
            if (r.email) {
                const key = r.email.status === "SKIPPED" ? `SKIPPED:${r.email.reason}` : r.email.status;
                emails[key] = (emails[key] ?? 0) + 1;
            }
            if (r.sms) {
                const key = r.sms.status === "SKIPPED" ? `SKIPPED:${r.sms.reason}` : r.sms.status;
                sms[key] = (sms[key] ?? 0) + 1;
            }
        } catch (error) {
            logger.error("[LEAD_SCORING] batch rescore failed", error as Error, { userId: u.id });
        }
    }
    return { scored, emails, sms, at: new Date().toISOString() };
}
