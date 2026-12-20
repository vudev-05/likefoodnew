/**
 * LIKEFOOD - RFM customer segmentation, churn risk and next-order prediction.
 *
 * Pure TypeScript over Prisma data; nothing is stored (computed on demand, cached in memory
 * for a minute). Population: users with role USER. (The user table has no soft-delete column,
 * so every USER row is a live account.)
 *
 * ── RFM ──────────────────────────────────────────────────────────────────────────────────
 * Only orders whose status is NOT in NON_PURCHASE_ORDER_STATUSES count as purchases.
 *   R (Recency)   = days since the last purchase        (fewer days  → higher score)
 *   F (Frequency) = number of purchases                  (more        → higher score)
 *   M (Monetary)  = sum of purchase totals               (more        → higher score)
 * Each is scored 1-5 by quintile among buyers. Ties are handled with the mid-rank percentile
 *   pct = (count of buyers strictly worse + ½ · count equal) / n,  score = min(5, ⌊pct·5⌋ + 1)
 * so identical values always get the same score (many customers have exactly 1 order).
 *
 * Segment = lookup on R and FM = round((F + M) / 2)  (the usual R × FM grid):
 *
 *              FM=1               FM=2               FM=3               FM=4         FM=5
 *   R=5   New                Potential loyalist Potential loyalist Champions    Champions
 *   R=4   Promising          Potential loyalist Potential loyalist Loyal        Loyal
 *   R=3   Need attention     Need attention     Need attention     Loyal        Loyal
 *   R=2   Hibernating        Hibernating        At risk            At risk      Can't lose
 *   R=1   Lost               Lost               At risk            At risk      Can't lose
 *
 * Customers with no purchase are not RFM-scored; they are grouped as "no_purchase".
 *
 * ── Churn risk ───────────────────────────────────────────────────────────────────────────
 * expectedGap = the customer's own average days between purchases (≥ 2 purchases), otherwise
 * the median of that average across all repeat buyers (fallback 30 days, min 7 days).
 * ratio = daysSinceLastPurchase / expectedGap:  ≤ 1.5 → LOW,  ≤ 3 → MEDIUM,  > 3 → HIGH.
 * Non-buyers have no churn risk (null).
 *
 * ── Next order window (repeat buyers only) ───────────────────────────────────────────────
 * expected = lastPurchase + averageGap; window = expected ± max(3 days, min(stdDev of gaps,
 * ½ averageGap)). If the window has already passed the customer is "overdue".
 */

import prisma from "@/lib/prisma";
import { NON_PURCHASE_ORDER_STATUSES } from "@/lib/ai/catalog";
import { isDemoEmail } from "@/lib/reviews/demo";

const DAY_MS = 86_400_000;
const CACHE_MS = 60_000;

export type SegmentKey =
    | "champions"
    | "loyal"
    | "potential_loyalist"
    | "new"
    | "promising"
    | "need_attention"
    | "at_risk"
    | "cant_lose"
    | "hibernating"
    | "lost"
    | "no_purchase";

export type ChurnRisk = "LOW" | "MEDIUM" | "HIGH";

export interface SegmentMeta {
    key: SegmentKey;
    label: string;
    labelEn: string;
    description: string;
    /** Suggested marketing approach for the segment (shown in admin, used by campaigns/insight). */
    action: string;
    tone: "emerald" | "sky" | "violet" | "amber" | "rose" | "slate";
}

/** Display order = from most to least valuable. */
export const SEGMENTS: SegmentMeta[] = [
    { key: "champions", label: "Khách xuất sắc", labelEn: "Champions", tone: "emerald",
        description: "Mua gần đây, mua thường xuyên và chi tiêu nhiều nhất.",
        action: "Tri ân, mời dùng thử sản phẩm mới, giới thiệu chương trình giới thiệu bạn bè." },
    { key: "loyal", label: "Khách trung thành", labelEn: "Loyal", tone: "emerald",
        description: "Mua đều đặn với giá trị tốt.",
        action: "Gợi ý sản phẩm bán kèm / nâng cấp, ưu đãi tích điểm." },
    { key: "potential_loyalist", label: "Tiềm năng trung thành", labelEn: "Potential loyalist", tone: "sky",
        description: "Mua gần đây, đã mua vài lần với giá trị trung bình.",
        action: "Khuyến khích mua thêm: combo, gợi ý theo danh mục đã mua." },
    { key: "new", label: "Khách mới", labelEn: "New", tone: "sky",
        description: "Vừa mua lần đầu, giá trị còn thấp.",
        action: "Chào mừng, hướng dẫn, gợi ý món bán chạy để có đơn thứ hai." },
    { key: "promising", label: "Hứa hẹn", labelEn: "Promising", tone: "violet",
        description: "Mua khá gần đây nhưng ít đơn, giá trị thấp.",
        action: "Tạo thói quen: gợi ý món theo sở thích, nhắc ưu đãi đang chạy." },
    { key: "need_attention", label: "Cần quan tâm", labelEn: "Need attention", tone: "amber",
        description: "Đã lâu vừa phải chưa mua lại, giá trị trung bình.",
        action: "Gửi gợi ý cá nhân hoá và ưu đãi có thời hạn trước khi khách nguội." },
    { key: "at_risk", label: "Có nguy cơ rời bỏ", labelEn: "At risk", tone: "rose",
        description: "Từng mua nhiều / chi nhiều nhưng đã lâu không quay lại.",
        action: "Liên hệ cá nhân, hỏi trải nghiệm, gửi ưu đãi quay lại." },
    { key: "cant_lose", label: "Không thể để mất", labelEn: "Can't lose", tone: "rose",
        description: "Khách giá trị cao nhất nhưng đã lâu không mua.",
        action: "Ưu tiên gọi điện / nhắn riêng, ưu đãi đặc biệt, hỏi lý do ngừng mua." },
    { key: "hibernating", label: "Ngủ đông", labelEn: "Hibernating", tone: "slate",
        description: "Lâu chưa mua, ít đơn, giá trị thấp.",
        action: "Gửi gợi ý sản phẩm bán chạy / theo mùa; không gửi dồn dập." },
    { key: "lost", label: "Đã mất", labelEn: "Lost", tone: "slate",
        description: "Lâu nhất chưa quay lại, ít đơn, giá trị thấp.",
        action: "Chỉ gửi chiến dịch đánh thức tối thiểu; tập trung ngân sách cho nhóm khác." },
    { key: "no_purchase", label: "Chưa mua hàng", labelEn: "No purchase yet", tone: "slate",
        description: "Có tài khoản nhưng chưa có đơn hợp lệ.",
        action: "Chào mừng, gợi ý món bán chạy và sản phẩm khách đã xem." },
];

export const SEGMENT_META: Record<SegmentKey, SegmentMeta> = Object.fromEntries(SEGMENTS.map((s) => [s.key, s])) as Record<SegmentKey, SegmentMeta>;

export function isSegmentKey(v: unknown): v is SegmentKey {
    return typeof v === "string" && Object.prototype.hasOwnProperty.call(SEGMENT_META, v);
}

/** R (rows 1..5) × FM (cols 1..5) → segment; see the grid in the file header. */
const GRID: Record<number, SegmentKey[]> = {
    5: ["new", "potential_loyalist", "potential_loyalist", "champions", "champions"],
    4: ["promising", "potential_loyalist", "potential_loyalist", "loyal", "loyal"],
    3: ["need_attention", "need_attention", "need_attention", "loyal", "loyal"],
    2: ["hibernating", "hibernating", "at_risk", "at_risk", "cant_lose"],
    1: ["lost", "lost", "at_risk", "at_risk", "cant_lose"],
};

export function segmentFor(r: number, f: number, m: number): SegmentKey {
    const fm = Math.min(5, Math.max(1, Math.round((f + m) / 2)));
    return GRID[Math.min(5, Math.max(1, r))][fm - 1];
}

export interface CustomerSegmentRow {
    userId: number;
    name: string | null;
    email: string;
    phone: string | null;
    emailVerified: boolean;
    isDemo: boolean;
    createdAt: Date;
    segment: SegmentKey;
    orders: number;
    spend: number;
    avgOrderValue: number;
    firstOrderAt: Date | null;
    lastOrderAt: Date | null;
    daysSinceLastOrder: number | null;
    r: number | null;
    f: number | null;
    m: number | null;
    avgGapDays: number | null;
    churnRisk: ChurnRisk | null;
    churnRatio: number | null;
    nextOrder: { expectedAt: Date; from: Date; to: Date; overdue: boolean; overdueDays: number } | null;
    interestScore: number | null;
    interestTier: string | null;
    topCategory: string | null;
    topProductId: number | null;
}

export interface SegmentSummary {
    key: SegmentKey;
    label: string;
    labelEn: string;
    description: string;
    action: string;
    tone: SegmentMeta["tone"];
    count: number;
    revenue: number;
    revenueShare: number;
    avgSpend: number;
    churnHigh: number;
}

export interface SegmentationResult {
    computedAt: Date;
    population: number;
    buyers: number;
    totalRevenue: number;
    medianGapDays: number;
    lastPurchaseAt: Date | null;
    churn: Record<ChurnRisk, number>;
    segments: SegmentSummary[];
    customers: CustomerSegmentRow[];
}

/** Mid-rank quintile score (1-5). `higherIsBetter=false` for recency days. */
function quintileScorer(values: number[], higherIsBetter: boolean): (v: number) => number {
    const sorted = [...values].sort((a, b) => a - b);
    const n = sorted.length;
    const lowerBound = (x: number) => {
        let lo = 0, hi = n;
        while (lo < hi) { const mid = (lo + hi) >> 1; if (sorted[mid] < x) lo = mid + 1; else hi = mid; }
        return lo;
    };
    const upperBound = (x: number) => {
        let lo = 0, hi = n;
        while (lo < hi) { const mid = (lo + hi) >> 1; if (sorted[mid] <= x) lo = mid + 1; else hi = mid; }
        return lo;
    };
    return (v: number) => {
        if (n === 0) return 3;
        const less = lowerBound(v);
        const equal = upperBound(v) - less;
        const greater = n - less - equal;
        const worse = higherIsBetter ? less : greater;
        const pct = (worse + 0.5 * equal) / n;
        return Math.min(5, Math.floor(pct * 5) + 1);
    };
}

function median(xs: number[]): number {
    if (!xs.length) return NaN;
    const s = [...xs].sort((a, b) => a - b);
    const mid = s.length >> 1;
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const round1 = (n: number) => Math.round(n * 10) / 10;

export function churnRiskFor(daysSince: number, expectedGap: number): { risk: ChurnRisk; ratio: number } {
    const ratio = daysSince / Math.max(1, expectedGap);
    return { risk: ratio <= 1.5 ? "LOW" : ratio <= 3 ? "MEDIUM" : "HIGH", ratio: round1(ratio) };
}

let cache: { at: number; result: SegmentationResult } | null = null;

/** Segment every USER. Cached for one minute unless `fresh`. */
export async function computeSegmentation(opts: { fresh?: boolean; now?: Date } = {}): Promise<SegmentationResult> {
    if (!opts.fresh && !opts.now && cache && Date.now() - cache.at < CACHE_MS) return cache.result;
    const now = opts.now ?? new Date();

    const [users, orders, scores] = await Promise.all([
        prisma.user.findMany({
            where: { role: "USER" },
            select: { id: true, name: true, email: true, phone: true, emailVerified: true, createdAt: true },
        }),
        prisma.order.findMany({
            where: { status: { notIn: NON_PURCHASE_ORDER_STATUSES }, user: { role: "USER" } },
            select: { userId: true, total: true, createdAt: true },
            orderBy: { createdAt: "asc" },
        }),
        prisma.customerScore.findMany({
            select: { userId: true, score: true, tier: true, topCategory: true, topProductId: true },
        }),
    ]);

    const byUser = new Map<number, { total: number; createdAt: Date }[]>();
    for (const o of orders) {
        const list = byUser.get(o.userId);
        if (list) list.push(o); else byUser.set(o.userId, [o]);
    }
    const scoreMap = new Map(scores.map((s) => [s.userId, s]));

    // Raw metrics per buyer.
    interface Raw { days: number; freq: number; spend: number; first: Date; last: Date; gaps: number[] }
    const raw = new Map<number, Raw>();
    for (const [userId, list] of byUser) {
        const first = list[0].createdAt;
        const last = list[list.length - 1].createdAt;
        const gaps: number[] = [];
        for (let i = 1; i < list.length; i++) gaps.push((list[i].createdAt.getTime() - list[i - 1].createdAt.getTime()) / DAY_MS);
        raw.set(userId, {
            days: Math.max(0, (now.getTime() - last.getTime()) / DAY_MS),
            freq: list.length,
            spend: list.reduce((s, o) => s + (o.total || 0), 0),
            first,
            last,
            gaps,
        });
    }

    const rawList = [...raw.values()];
    const rScore = quintileScorer(rawList.map((x) => x.days), false);
    const fScore = quintileScorer(rawList.map((x) => x.freq), true);
    const mScore = quintileScorer(rawList.map((x) => x.spend), true);

    const repeatAvgGaps = rawList.filter((x) => x.freq >= 2).map((x) => (x.last.getTime() - x.first.getTime()) / DAY_MS / (x.freq - 1));
    const med = median(repeatAvgGaps);
    const medianGapDays = round1(Math.max(7, Number.isFinite(med) ? med : 30));

    const customers: CustomerSegmentRow[] = users.map((u) => {
        const x = raw.get(u.id);
        const cs = scoreMap.get(u.id);
        const base = {
            userId: u.id,
            name: u.name,
            email: u.email,
            phone: u.phone,
            emailVerified: !!u.emailVerified,
            isDemo: isDemoEmail(u.email),
            createdAt: u.createdAt,
            interestScore: cs?.score ?? null,
            interestTier: cs?.tier ?? null,
            topCategory: cs?.topCategory ?? null,
            topProductId: cs?.topProductId ?? null,
        };
        if (!x) {
            return {
                ...base, segment: "no_purchase" as SegmentKey, orders: 0, spend: 0, avgOrderValue: 0,
                firstOrderAt: null, lastOrderAt: null, daysSinceLastOrder: null, r: null, f: null, m: null,
                avgGapDays: null, churnRisk: null, churnRatio: null, nextOrder: null,
            };
        }
        const r = rScore(x.days), f = fScore(x.freq), m = mScore(x.spend);
        const avgGap = x.freq >= 2 ? (x.last.getTime() - x.first.getTime()) / DAY_MS / (x.freq - 1) : null;
        const churn = churnRiskFor(x.days, avgGap && avgGap > 0 ? Math.max(1, avgGap) : medianGapDays);

        let nextOrder: CustomerSegmentRow["nextOrder"] = null;
        if (avgGap != null && avgGap > 0) {
            const mean = x.gaps.reduce((s, g) => s + g, 0) / x.gaps.length;
            const sd = Math.sqrt(x.gaps.reduce((s, g) => s + (g - mean) ** 2, 0) / x.gaps.length);
            const half = Math.max(3, Math.min(sd, avgGap / 2));
            const expected = x.last.getTime() + avgGap * DAY_MS;
            const to = expected + half * DAY_MS;
            const overdue = to < now.getTime();
            nextOrder = {
                expectedAt: new Date(expected),
                from: new Date(expected - half * DAY_MS),
                to: new Date(to),
                overdue,
                overdueDays: overdue ? Math.floor((now.getTime() - to) / DAY_MS) : 0,
            };
        }

        return {
            ...base,
            segment: segmentFor(r, f, m),
            orders: x.freq,
            spend: round2(x.spend),
            avgOrderValue: round2(x.spend / x.freq),
            firstOrderAt: x.first,
            lastOrderAt: x.last,
            daysSinceLastOrder: Math.floor(x.days),
            r, f, m,
            avgGapDays: avgGap != null ? round1(avgGap) : null,
            churnRisk: churn.risk,
            churnRatio: churn.ratio,
            nextOrder,
        };
    });

    const totalRevenue = round2(customers.reduce((s, c) => s + c.spend, 0));
    const segments: SegmentSummary[] = SEGMENTS.map((meta) => {
        const list = customers.filter((c) => c.segment === meta.key);
        const revenue = round2(list.reduce((s, c) => s + c.spend, 0));
        return {
            key: meta.key,
            label: meta.label,
            labelEn: meta.labelEn,
            description: meta.description,
            action: meta.action,
            tone: meta.tone,
            count: list.length,
            revenue,
            revenueShare: totalRevenue > 0 ? round1((revenue / totalRevenue) * 100) : 0,
            avgSpend: list.length ? round2(revenue / list.length) : 0,
            churnHigh: list.filter((c) => c.churnRisk === "HIGH").length,
        };
    });

    const churn: Record<ChurnRisk, number> = { LOW: 0, MEDIUM: 0, HIGH: 0 };
    for (const c of customers) if (c.churnRisk) churn[c.churnRisk]++;

    customers.sort((a, b) => b.spend - a.spend || (b.lastOrderAt?.getTime() ?? 0) - (a.lastOrderAt?.getTime() ?? 0));

    const result: SegmentationResult = {
        computedAt: now,
        population: users.length,
        buyers: raw.size,
        totalRevenue,
        medianGapDays,
        lastPurchaseAt: orders.length ? orders[orders.length - 1].createdAt : null,
        churn,
        segments,
        customers,
    };
    if (!opts.now) cache = { at: Date.now(), result };
    return result;
}

/** Segment row of one user (uses the cached population so quintiles stay consistent). */
export async function getCustomerSegment(userId: number): Promise<CustomerSegmentRow | null> {
    const res = await computeSegmentation();
    return res.customers.find((c) => c.userId === userId) ?? null;
}

export function invalidateSegmentationCache() {
    cache = null;
}
