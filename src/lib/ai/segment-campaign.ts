/**
 * LIKEFOOD - Email campaign to one RFM segment, reusing the marketing email pipeline
 * (sendMarketingEmail + unsubscribe token + MarketingEmailLog + CustomerScore cooldown).
 *
 * Flow: preview (dry run, nothing sent) → admin confirms → send.
 * Never emailed: non-customers, demo (@demo.likefood.test), reserved/test domains, unverified
 * email, opted-out (notificationPreferences), or anyone mailed within the marketing cooldown.
 */

import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { sendMarketingEmail } from "@/lib/mail";
import { isDemoEmail } from "@/lib/reviews/demo";
import { NON_PURCHASE_ORDER_STATUSES, SELLABLE_PRODUCT_WHERE, effectivePrice, getActiveFlashPrices, productPath } from "@/lib/ai/catalog";
import { allowsMarketing, getMarketingConfig, isReservedDomain, unsubscribeToken } from "@/lib/ai/lead-scoring";
import { computeSegmentation, SEGMENT_META, type SegmentKey } from "@/lib/ai/segmentation";
import { buildSegmentCampaignEmail, type CampaignProduct } from "@/lib/email/segment-campaign";

const DAY_MS = 86_400_000;
/** Hard cap per send call, to keep one request bounded. */
export const MAX_CAMPAIGN_SEND = 300;

export type CampaignSkipReason = "opted_out" | "unverified" | "demo" | "reserved_domain" | "cooldown";

interface Recipient { userId: number; name: string | null; email: string; score: number; topProductId: number | null }

export interface CampaignPlan {
    segment: SegmentKey;
    trigger: string;
    total: number;
    eligible: Recipient[];
    skipped: Record<CampaignSkipReason, number>;
    cooldownDays: number;
}

export function campaignTrigger(segment: SegmentKey): string {
    return `segment:${segment}`.slice(0, 30);
}

function appUrl(): string {
    return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

/** Who in the segment may receive the campaign, and why the rest are skipped. */
export async function planSegmentCampaign(segment: SegmentKey): Promise<CampaignPlan> {
    const [seg, cfg] = await Promise.all([computeSegmentation({ fresh: true }), getMarketingConfig()]);
    const members = seg.customers.filter((c) => c.segment === segment);
    const ids = members.map((m) => m.userId);
    const since = new Date(Date.now() - cfg.cooldownDays * DAY_MS);

    // An empty `in: []` simply matches nothing.
    const [users, scores, recentSends] = await Promise.all([
        prisma.user.findMany({
            where: { id: { in: ids }, role: "USER" },
            select: { id: true, name: true, email: true, emailVerified: true, notificationPreferences: true },
        }),
        prisma.customerScore.findMany({ where: { userId: { in: ids } }, select: { userId: true, score: true, topProductId: true, lastMarketingEmailAt: true } }),
        prisma.marketingEmailLog.findMany({
            where: { userId: { in: ids }, status: "SENT", createdAt: { gte: since } },
            select: { userId: true },
            distinct: ["userId"],
        }),
    ]);
    const scoreMap = new Map(scores.map((s) => [s.userId, s]));
    // A real (non-cancelled) order proves the mailbox works even without email verification.
    const buyerIds = new Set(
        (await prisma.order.findMany({ where: { userId: { in: ids }, status: { notIn: NON_PURCHASE_ORDER_STATUSES } }, select: { userId: true }, distinct: ["userId"] }))
            .map((o) => o.userId)
    );
    const recentlyMailed = new Set(recentSends.map((r) => r.userId));

    const skipped: Record<CampaignSkipReason, number> = { opted_out: 0, unverified: 0, demo: 0, reserved_domain: 0, cooldown: 0 };
    const eligible: Recipient[] = [];
    for (const u of users) {
        const cs = scoreMap.get(u.id);
        if (isDemoEmail(u.email)) { skipped.demo++; continue; }
        if (isReservedDomain(u.email)) { skipped.reserved_domain++; continue; }
        if (!u.emailVerified && !buyerIds.has(u.id)) { skipped.unverified++; continue; }
        if (!allowsMarketing(u.notificationPreferences)) { skipped.opted_out++; continue; }
        if (recentlyMailed.has(u.id) || (cs?.lastMarketingEmailAt && cs.lastMarketingEmailAt >= since)) { skipped.cooldown++; continue; }
        eligible.push({ userId: u.id, name: u.name, email: u.email, score: cs?.score ?? 0, topProductId: cs?.topProductId ?? null });
    }
    return { segment, trigger: campaignTrigger(segment), total: members.length, eligible, skipped, cooldownDays: cfg.cooldownDays };
}

const PRODUCT_SELECT = {
    id: true, name: true, nameEn: true, slug: true, image: true, price: true, salePrice: true, isOnSale: true,
    saleStartAt: true, saleEndAt: true, categoryId: true,
    productImages: { select: { imageUrl: true }, orderBy: { order: "asc" as const }, take: 1 },
};

/** Up to 4 products per recipient: their top product of interest, best sellers of the category they buy most, then overall best sellers. */
async function pickProducts(recipients: Recipient[]): Promise<Map<number, CampaignProduct[]>> {
    const result = new Map<number, CampaignProduct[]>();
    if (!recipients.length) return result;
    const ids = recipients.map((r) => r.userId);
    const topIds = [...new Set(recipients.map((r) => r.topProductId).filter((v): v is number => !!v))];

    const [bestSellers, tops, items] = await Promise.all([
        prisma.product.findMany({ where: SELLABLE_PRODUCT_WHERE, select: PRODUCT_SELECT, orderBy: [{ soldCount: "desc" }, { ratingAvg: "desc" }], take: 40 }),
        topIds.length ? prisma.product.findMany({ where: { ...SELLABLE_PRODUCT_WHERE, id: { in: topIds } }, select: PRODUCT_SELECT }) : [],
        prisma.orderitem.findMany({
            where: { order: { userId: { in: ids } } },
            select: { productId: true, quantity: true, order: { select: { userId: true } }, product: { select: { categoryId: true } } },
        }),
    ]);
    type P = (typeof bestSellers)[number];
    const all = new Map<number, P>([...bestSellers, ...tops].map((p) => [p.id, p]));
    const flash = await getActiveFlashPrices([...all.keys()]);
    const base = appUrl();
    const utm = "utm_source=likefood&utm_medium=email&utm_campaign=segment";
    const abs = (img: string | null | undefined) => (img ? (img.startsWith("http") ? img : `${base}${img.startsWith("/") ? "" : "/"}${img}`) : null);
    const toItem = (p: P): CampaignProduct => {
        const price = effectivePrice(p, flash.get(p.id) ?? null);
        return { name: p.name, nameEn: p.nameEn, url: `${base}${productPath(p)}?${utm}`, image: abs(p.image ?? p.productImages[0]?.imageUrl), price, listPrice: price < p.price ? p.price : null };
    };

    const bought = new Map<number, Set<number>>();
    const catQty = new Map<number, Map<number, number>>();
    for (const it of items) {
        const uid = it.order.userId;
        if (!bought.has(uid)) bought.set(uid, new Set());
        bought.get(uid)!.add(it.productId);
        const cat = it.product.categoryId;
        if (cat) {
            if (!catQty.has(uid)) catQty.set(uid, new Map());
            const m = catQty.get(uid)!;
            m.set(cat, (m.get(cat) ?? 0) + it.quantity);
        }
    }

    for (const r of recipients) {
        const picks: P[] = [];
        const seen = new Set<number>();
        const add = (p: P | undefined) => { if (p && !seen.has(p.id) && picks.length < 4) { seen.add(p.id); picks.push(p); } };
        if (r.topProductId) add(all.get(r.topProductId));
        const has = bought.get(r.userId) ?? new Set<number>();
        const favCat = [...(catQty.get(r.userId) ?? new Map<number, number>()).entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
        if (favCat) for (const p of bestSellers) if (p.categoryId === favCat && !has.has(p.id)) add(p);
        for (const p of bestSellers) if (!has.has(p.id)) add(p);
        for (const p of bestSellers) add(p);
        result.set(r.userId, picks.map(toItem));
    }
    return result;
}

export interface CampaignPreview {
    segment: SegmentKey;
    label: string;
    trigger: string;
    total: number;
    eligibleCount: number;
    willSend: number;
    skipped: Record<CampaignSkipReason, number>;
    cooldownDays: number;
    sampleSubject: string | null;
    sampleRecipients: { userId: number; name: string | null; email: string }[];
}

export async function previewSegmentCampaign(segment: SegmentKey): Promise<CampaignPreview> {
    return previewFromPlan(await planSegmentCampaign(segment));
}

async function previewFromPlan(plan: CampaignPlan): Promise<CampaignPreview> {
    const segment = plan.segment;
    let sampleSubject: string | null = null;
    if (plan.eligible.length) {
        const first = plan.eligible[0];
        const picks = await pickProducts([first]);
        sampleSubject = buildSegmentCampaignEmail({
            segment, customerName: first.name, products: picks.get(first.userId) ?? [], shopUrl: appUrl(), unsubscribeUrl: "#",
        }).subject;
    }
    return {
        segment,
        label: SEGMENT_META[segment].label,
        trigger: plan.trigger,
        total: plan.total,
        eligibleCount: plan.eligible.length,
        willSend: Math.min(plan.eligible.length, MAX_CAMPAIGN_SEND),
        skipped: plan.skipped,
        cooldownDays: plan.cooldownDays,
        sampleSubject,
        sampleRecipients: plan.eligible.slice(0, 8).map((r) => ({ userId: r.userId, name: r.name, email: r.email })),
    };
}

export interface CampaignSendResult extends CampaignPreview { sent: number; failed: number }

/** Send the campaign. Eligibility is re-checked at send time (never trusts the preview). */
export async function sendSegmentCampaign(segment: SegmentKey): Promise<CampaignSendResult> {
    const plan = await planSegmentCampaign(segment);
    const preview = await previewFromPlan(plan);
    const recipients = plan.eligible.slice(0, MAX_CAMPAIGN_SEND);
    const picks = await pickProducts(recipients);
    const base = appUrl();
    let sent = 0, failed = 0;

    for (const r of recipients) {
        const products = picks.get(r.userId) ?? [];
        const unsubscribeUrl = `${base}/api/marketing/unsubscribe?u=${r.userId}&t=${unsubscribeToken(r.userId)}`;
        const content = buildSegmentCampaignEmail({ segment, customerName: r.name, products, shopUrl: `${base}/products?utm_source=likefood&utm_medium=email&utm_campaign=segment`, unsubscribeUrl });
        try {
            const res = await sendMarketingEmail(r.email, content, unsubscribeUrl);
            await prisma.marketingEmailLog.create({
                data: {
                    userId: r.userId,
                    productId: null,
                    trigger: plan.trigger,
                    score: r.score,
                    status: res.success ? "SENT" : "FAILED",
                    subject: content.subject.slice(0, 255),
                    error: res.success ? null : String(res.error).slice(0, 2000),
                },
            });
            if (res.success) {
                sent++;
                await prisma.customerScore.updateMany({
                    where: { userId: r.userId },
                    data: { lastMarketingEmailAt: new Date(), marketingEmailCount: { increment: 1 } },
                });
            } else {
                failed++;
            }
        } catch (error) {
            failed++;
            logger.error("[SEGMENT_CAMPAIGN] send failed", error as Error, { userId: r.userId, segment });
        }
    }
    logger.info(`[SEGMENT_CAMPAIGN] ${segment}: sent=${sent} failed=${failed} skipped=${JSON.stringify(plan.skipped)}`);
    return { ...preview, sent, failed };
}
