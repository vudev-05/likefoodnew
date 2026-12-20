/**
 * LIKEFOOD - Recommendation engine (single source of truth)
 * ─────────────────────────────────────────────────────────────
 * - Personalized: weighted category / product affinity from BehaviorEvent (30 days, time decay),
 *   wishlist, cart and past orders, then filled with trending products.
 * - Similar products: category + tags + name tokens + price proximity (no AI call).
 * - Frequently bought together: co-occurrence in real orders, fallback same-category best sellers.
 *
 * Every result is visible, in stock, deduplicated and priced with the shared catalog helpers
 * (sale window + active flash sale), so it never disagrees with the product page or checkout.
 */

import prisma from "@/lib/prisma";
import {
    SELLABLE_PRODUCT_WHERE,
    VISIBLE_PRODUCT_WHERE,
    NON_PURCHASE_ORDER_STATUSES,
    effectivePrice,
    getActiveFlashPrices,
    type FlashPrice,
} from "@/lib/ai/catalog";

// ─── Public contract ─────────────────────────────────────────

export interface RecProduct {
    id: number;
    name: string;
    nameEn: string | null;
    slug: string | null;
    image: string | null;
    price: number;
    effectivePrice: number;
    originalPrice: number | null;
    category: string;
    ratingAvg: number;
    ratingCount: number;
    soldCount: number;
    inventory: number;
    /** short code: viewed_category | bought_together | similar | trending | in_cart_complement | search_match | wishlist | buy_again | recently_viewed | popular_in_category */
    reason: string;
}

// ─── Catalog snapshot (small catalog → in-memory, short TTL) ─

export interface CatalogItem {
    id: number;
    name: string;
    nameEn: string | null;
    slug: string | null;
    image: string | null;
    price: number;
    salePrice: number | null;
    isOnSale: boolean;
    saleStartAt: Date | null;
    saleEndAt: Date | null;
    originalPrice: number | null;
    category: string;
    categoryId: number | null;
    ratingAvg: number;
    ratingCount: number;
    soldCount: number;
    inventory: number;
    tags: string[];
    text: string; // normalized searchable text
    tokens: Set<string>; // normalized name tokens
    createdAt: Date;
}

interface CatalogSnapshot {
    items: CatalogItem[];
    byId: Map<number, CatalogItem>;
    flash: Map<number, FlashPrice>;
    loadedAt: number;
}

const CATALOG_TTL_MS = 60_000;
const ORDER_GRAPH_TTL_MS = 10 * 60_000;
const TRENDING_TTL_MS = 5 * 60_000;
const PERSONAL_TTL_MS = 60_000;
const DAY_MS = 86_400_000;

let catalogCache: CatalogSnapshot | null = null;
let catalogPromise: Promise<CatalogSnapshot> | null = null;

const STOPWORDS = new Set([
    "va", "cua", "cho", "voi", "the", "and", "of", "with", "for", "a", "an", "loai", "goi", "hop", "tui",
    "g", "kg", "gr", "ml", "l", "1", "2", "3", "san", "pham", "product", "dac", "biet",
]);

export function normalizeText(s: string | null | undefined): string {
    return (s ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/đ/g, "d")
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

export function tokenize(s: string | null | undefined): string[] {
    return normalizeText(s)
        .split(" ")
        .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

async function loadCatalog(): Promise<CatalogSnapshot> {
    const rows = await prisma.product.findMany({
        where: SELLABLE_PRODUCT_WHERE,
        select: {
            id: true, name: true, nameEn: true, slug: true, image: true,
            price: true, salePrice: true, isOnSale: true, saleStartAt: true, saleEndAt: true, originalPrice: true,
            category: true, categoryId: true, ratingAvg: true, ratingCount: true, soldCount: true, inventory: true,
            tags: true, searchKeywords: true, createdAt: true,
            productImages: { orderBy: [{ isPrimary: "desc" }, { order: "asc" }], take: 1, select: { imageUrl: true } },
        },
    });
    const items: CatalogItem[] = rows.map((r) => {
        const tags = (r.tags ?? "").split(",").map((t) => normalizeText(t)).filter(Boolean);
        return {
            id: r.id,
            name: r.name,
            nameEn: r.nameEn,
            slug: r.slug,
            image: r.image || r.productImages[0]?.imageUrl || null,
            price: r.price,
            salePrice: r.salePrice,
            isOnSale: r.isOnSale,
            saleStartAt: r.saleStartAt,
            saleEndAt: r.saleEndAt,
            originalPrice: r.originalPrice,
            category: r.category,
            categoryId: r.categoryId,
            ratingAvg: r.ratingAvg ?? 0,
            ratingCount: r.ratingCount ?? 0,
            soldCount: r.soldCount ?? 0,
            inventory: r.inventory,
            tags,
            text: normalizeText([r.name, r.nameEn, r.category, r.tags, r.searchKeywords].filter(Boolean).join(" ")),
            tokens: new Set([...tokenize(r.name), ...tokenize(r.nameEn)]),
            createdAt: r.createdAt,
        };
    });
    const flash = await getActiveFlashPrices(items.map((i) => i.id));
    return { items, byId: new Map(items.map((i) => [i.id, i])), flash, loadedAt: Date.now() };
}

/** Sellable catalog snapshot (visible + in stock), cached for a minute. */
export async function getCatalogSnapshot(): Promise<CatalogSnapshot> {
    if (catalogCache && Date.now() - catalogCache.loadedAt < CATALOG_TTL_MS) return catalogCache;
    if (!catalogPromise) {
        catalogPromise = loadCatalog()
            .then((snap) => {
                catalogCache = snap;
                return snap;
            })
            .finally(() => {
                catalogPromise = null;
            });
    }
    return catalogPromise;
}

export function toRecProduct(item: CatalogItem, flash: Map<number, FlashPrice>, reason: string): RecProduct {
    const eff = Math.round(effectivePrice(item, flash.get(item.id)) * 100) / 100;
    const compareAt =
        item.originalPrice != null && item.originalPrice > eff
            ? item.originalPrice
            : item.price > eff
                ? item.price
                : null;
    return {
        id: item.id,
        name: item.name,
        nameEn: item.nameEn,
        slug: item.slug,
        image: item.image,
        price: item.price,
        effectivePrice: eff,
        originalPrice: compareAt,
        category: item.category,
        ratingAvg: item.ratingAvg,
        ratingCount: item.ratingCount,
        soldCount: item.soldCount,
        inventory: item.inventory,
        reason,
    };
}

// ─── Order co-occurrence graph ───────────────────────────────

interface OrderGraph {
    pairs: Map<number, Map<number, number>>; // productId → (otherId → #orders together)
    categoryPairs: Map<string, Map<string, number>>; // category → (other category → #orders together)
    recentSales: Map<number, number>; // productId → qty sold in last 30 days
    loadedAt: number;
}

let orderGraphCache: OrderGraph | null = null;

async function getOrderGraph(): Promise<OrderGraph> {
    if (orderGraphCache && Date.now() - orderGraphCache.loadedAt < ORDER_GRAPH_TTL_MS) return orderGraphCache;
    const items = await prisma.orderitem.findMany({
        where: { order: { status: { notIn: NON_PURCHASE_ORDER_STATUSES } } },
        select: { orderId: true, productId: true, quantity: true, order: { select: { createdAt: true } } },
        orderBy: { orderId: "desc" },
        take: 20_000,
    });
    const snap = await getCatalogSnapshot();
    const byOrder = new Map<number, Set<number>>();
    const recentSales = new Map<number, number>();
    const since = Date.now() - 30 * DAY_MS;
    for (const it of items) {
        let set = byOrder.get(it.orderId);
        if (!set) byOrder.set(it.orderId, (set = new Set()));
        set.add(it.productId);
        if (it.order.createdAt.getTime() >= since) {
            recentSales.set(it.productId, (recentSales.get(it.productId) ?? 0) + it.quantity);
        }
    }
    const pairs = new Map<number, Map<number, number>>();
    const categoryPairs = new Map<string, Map<string, number>>();
    const bump = <K>(m: Map<K, Map<K, number>>, a: K, b: K) => {
        let inner = m.get(a);
        if (!inner) m.set(a, (inner = new Map()));
        inner.set(b, (inner.get(b) ?? 0) + 1);
    };
    for (const set of byOrder.values()) {
        if (set.size < 2) continue;
        const ids = [...set];
        const cats = new Set<string>();
        for (const a of ids) {
            for (const b of ids) if (a !== b) bump(pairs, a, b);
            const c = snap.byId.get(a)?.category;
            if (c) cats.add(c);
        }
        const catList = [...cats];
        for (const a of catList) for (const b of catList) if (a !== b) bump(categoryPairs, a, b);
    }
    orderGraphCache = { pairs, categoryPairs, recentSales, loadedAt: Date.now() };
    return orderGraphCache;
}

/** Categories most often bought together with the given category (real orders). */
export async function getCoBoughtCategories(category: string): Promise<string[]> {
    const graph = await getOrderGraph();
    const inner = graph.categoryPairs.get(category);
    if (!inner) return [];
    return [...inner.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c);
}

// ─── Trending ────────────────────────────────────────────────

let trendingCache: { ids: number[]; loadedAt: number } | null = null;

async function getTrendingIds(): Promise<number[]> {
    if (trendingCache && Date.now() - trendingCache.loadedAt < TRENDING_TTL_MS) return trendingCache.ids;
    const [snap, graph] = await Promise.all([getCatalogSnapshot(), getOrderGraph()]);
    const views = new Map<number, number>();
    try {
        const recentViews = await prisma.behaviorEvent.findMany({
            where: { eventType: { in: ["product_view", "add_to_cart"] }, createdAt: { gte: new Date(Date.now() - 14 * DAY_MS) } },
            select: { eventType: true, eventData: true },
            orderBy: { createdAt: "desc" },
            take: 3000,
        });
        for (const ev of recentViews) {
            const pid = Number(parseEventData(ev.eventData).productId);
            if (Number.isFinite(pid)) views.set(pid, (views.get(pid) ?? 0) + (ev.eventType === "add_to_cart" ? 2 : 1));
        }
    } catch {
        /* behavior data is optional */
    }
    const scored = snap.items.map((p) => {
        const score =
            (graph.recentSales.get(p.id) ?? 0) * 3 +
            Math.log1p(p.soldCount) * 2 +
            Math.log1p(views.get(p.id) ?? 0) * 1.5 +
            (p.ratingCount > 0 ? p.ratingAvg * 0.4 : 0) +
            (snap.flash.has(p.id) ? 1 : 0);
        return { id: p.id, score };
    });
    scored.sort((a, b) => b.score - a.score);
    trendingCache = { ids: scored.map((s) => s.id), loadedAt: Date.now() };
    return trendingCache.ids;
}

/** Trending products (recent real sales + views + rating), optionally within a category. */
export async function getTrendingProducts(limit = 10, category?: string | null, excludeIds: number[] = []): Promise<RecProduct[]> {
    const [snap, ids] = await Promise.all([getCatalogSnapshot(), getTrendingIds()]);
    const exclude = new Set(excludeIds);
    const candidates = ids
        .map((id) => snap.byId.get(id))
        .filter((p): p is CatalogItem => !!p && !exclude.has(p.id) && (!category || p.category === category));
    // Without a category filter, keep the row varied: at most ~40% from one category, then relax.
    const perCatCap = category ? Infinity : Math.max(2, Math.ceil(limit * 0.4));
    const out: RecProduct[] = [];
    const picked = new Set<number>();
    const catCount = new Map<string, number>();
    for (const p of candidates) {
        if (out.length >= limit) break;
        if ((catCount.get(p.category) ?? 0) >= perCatCap) continue;
        out.push(toRecProduct(p, snap.flash, "trending"));
        picked.add(p.id);
        catCount.set(p.category, (catCount.get(p.category) ?? 0) + 1);
    }
    for (const p of candidates) {
        if (out.length >= limit) break;
        if (!picked.has(p.id)) out.push(toRecProduct(p, snap.flash, "trending"));
    }
    return out;
}

/** Newest sellable products. */
export async function getNewArrivals(limit = 10, category?: string | null): Promise<RecProduct[]> {
    const snap = await getCatalogSnapshot();
    return snap.items
        .filter((p) => !category || p.category === category)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, limit)
        .map((p) => toRecProduct(p, snap.flash, "new_arrival"));
}

// ─── Helpers ─────────────────────────────────────────────────

export function parseEventData(raw: unknown): Record<string, unknown> {
    if (!raw) return {};
    if (typeof raw === "object" && !Array.isArray(raw)) return raw as Record<string, unknown>;
    if (typeof raw !== "string") return {};
    try {
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
        return {};
    }
}

function clampLimit(n: number | undefined, def: number, max = 40): number {
    const v = Number.isFinite(n) ? Math.floor(n as number) : def;
    return Math.min(Math.max(v, 1), max);
}

/** Products whose text matches a search query (accent-insensitive token overlap). */
export function matchProductsByQuery(items: CatalogItem[], query: string, max = 5): CatalogItem[] {
    const qTokens = [...new Set(tokenize(query))];
    if (qTokens.length === 0) return [];
    const scored: Array<{ p: CatalogItem; s: number }> = [];
    for (const p of items) {
        let hits = 0;
        for (const t of qTokens) if (p.text.includes(t)) hits++;
        const ratio = hits / qTokens.length;
        if (hits > 0 && ratio >= 0.5) scored.push({ p, s: ratio + Math.log1p(p.soldCount) * 0.05 });
    }
    return scored.sort((a, b) => b.s - a.s).slice(0, max).map((x) => x.p);
}

function similarityScore(base: CatalogItem | BaseProduct, p: CatalogItem): number {
    let score = 0;
    if (base.categoryId != null && base.categoryId === p.categoryId) score += 5;
    else if (base.category === p.category) score += 5;
    const sharedTags = p.tags.filter((t) => base.tags.includes(t)).length;
    score += sharedTags * 1.2;
    let overlap = 0;
    for (const t of p.tokens) if (base.tokens.has(t)) overlap++;
    const union = base.tokens.size + p.tokens.size - overlap;
    if (union > 0) score += (overlap / union) * 4;
    const maxPrice = Math.max(base.price, p.price, 1);
    score += Math.max(0, 1 - Math.abs(base.price - p.price) / maxPrice);
    score += p.ratingCount > 0 ? p.ratingAvg * 0.15 : 0;
    score += Math.log1p(p.soldCount) * 0.2;
    return score;
}

interface BaseProduct {
    id: number;
    category: string;
    categoryId: number | null;
    price: number;
    tags: string[];
    tokens: Set<string>;
}

async function getBaseProduct(productId: number): Promise<BaseProduct | null> {
    const snap = await getCatalogSnapshot();
    const cached = snap.byId.get(productId);
    if (cached) return cached;
    // Out-of-stock products are not in the snapshot but can still have similar items.
    const row = await prisma.product.findFirst({
        where: { id: productId, ...VISIBLE_PRODUCT_WHERE },
        select: { id: true, name: true, nameEn: true, category: true, categoryId: true, price: true, tags: true },
    });
    if (!row) return null;
    return {
        id: row.id,
        category: row.category,
        categoryId: row.categoryId,
        price: row.price,
        tags: (row.tags ?? "").split(",").map((t) => normalizeText(t)).filter(Boolean),
        tokens: new Set([...tokenize(row.name), ...tokenize(row.nameEn)]),
    };
}

// ─── Similar products ────────────────────────────────────────

export async function getSimilarProducts(productId: number, limit = 8): Promise<RecProduct[]> {
    const max = clampLimit(limit, 8);
    const [snap, base] = await Promise.all([getCatalogSnapshot(), getBaseProduct(productId)]);
    if (!base) return getTrendingProducts(max, null, [productId]);
    const ranked = snap.items
        .filter((p) => p.id !== productId)
        .map((p) => ({ p, s: similarityScore(base, p) }))
        .sort((a, b) => b.s - a.s);
    const out = ranked.slice(0, max).map(({ p }) => toRecProduct(p, snap.flash, "similar"));
    if (out.length < max) {
        const fill = await getTrendingProducts(max - out.length, null, [productId, ...out.map((o) => o.id)]);
        out.push(...fill);
    }
    return out;
}

// ─── Frequently bought together ──────────────────────────────

export async function getFrequentlyBoughtTogether(productId: number, limit = 4): Promise<RecProduct[]> {
    const max = clampLimit(limit, 4, 12);
    const [snap, graph, base] = await Promise.all([getCatalogSnapshot(), getOrderGraph(), getBaseProduct(productId)]);
    const out: RecProduct[] = [];
    const used = new Set<number>([productId]);

    const co = graph.pairs.get(productId);
    if (co) {
        const ranked = [...co.entries()]
            .filter(([id]) => snap.byId.has(id))
            .sort((a, b) => b[1] - a[1] || (snap.byId.get(b[0])!.soldCount - snap.byId.get(a[0])!.soldCount));
        for (const [id] of ranked) {
            if (out.length >= max) break;
            out.push(toRecProduct(snap.byId.get(id)!, snap.flash, "bought_together"));
            used.add(id);
        }
    }

    if (out.length < max && base) {
        const sameCat = snap.items
            .filter((p) => !used.has(p.id) && p.category === base.category)
            .sort((a, b) => b.soldCount - a.soldCount || b.ratingAvg - a.ratingAvg);
        for (const p of sameCat) {
            if (out.length >= max) break;
            out.push(toRecProduct(p, snap.flash, "popular_in_category"));
            used.add(p.id);
        }
    }

    if (out.length < max) {
        out.push(...(await getTrendingProducts(max - out.length, null, [...used])));
    }
    return out;
}

// ─── Personalized ────────────────────────────────────────────

const EVENT_WEIGHTS: Record<string, number> = {
    product_view: 1,
    product_click: 1.5,
    search_result_click: 2,
    add_to_wishlist: 2.5,
    add_to_cart: 3,
};

const personalCache = new Map<string, { at: number; data: RecProduct[] }>();

function cacheGet(key: string): RecProduct[] | null {
    const hit = personalCache.get(key);
    if (hit && Date.now() - hit.at < PERSONAL_TTL_MS) return hit.data;
    if (hit) personalCache.delete(key);
    return null;
}

function cacheSet(key: string, data: RecProduct[]) {
    if (personalCache.size > 500) {
        const first = personalCache.keys().next().value;
        if (first !== undefined) personalCache.delete(first);
    }
    personalCache.set(key, { at: Date.now(), data });
}

interface RawEvent {
    eventType: string;
    eventData: string | null;
    createdAt: Date;
}

async function loadBehaviorEvents(userId: number | null, anonymousId: string | null, sessionId: string | null): Promise<RawEvent[]> {
    const since = new Date(Date.now() - 30 * DAY_MS);
    const eventTypes = [...Object.keys(EVENT_WEIGHTS), "search_query"];
    const base = { createdAt: { gte: since }, eventType: { in: eventTypes } };
    const select = { eventType: true, eventData: true, createdAt: true } as const;
    const ors: Array<Record<string, unknown>> = [];
    if (userId) ors.push({ userId });
    if (sessionId) ors.push({ sessionId });
    if (anonymousId) {
        try {
            return await prisma.behaviorEvent.findMany({
                where: { ...base, OR: [...ors, { anonymousId }] },
                select,
                orderBy: { createdAt: "desc" },
                take: 400,
            });
        } catch {
            // Older running Prisma client without the anonymousId column → fall back below.
        }
    }
    if (ors.length === 0) return [];
    return prisma.behaviorEvent.findMany({
        where: { ...base, OR: ors },
        select,
        orderBy: { createdAt: "desc" },
        take: 400,
    });
}

export async function getPersonalizedRecommendations(opts: {
    userId?: number | null;
    anonymousId?: string | null;
    sessionId?: string | null;
    excludeIds?: number[];
    limit?: number;
}): Promise<RecProduct[]> {
    const limit = clampLimit(opts.limit, 10);
    const userId = opts.userId && Number.isFinite(opts.userId) ? Number(opts.userId) : null;
    const anonymousId = opts.anonymousId ? String(opts.anonymousId).slice(0, 64) : null;
    const sessionId = opts.sessionId ? String(opts.sessionId).slice(0, 100) : null;
    const excludeIds = (opts.excludeIds ?? []).filter((n) => Number.isFinite(n));

    const cacheKey = `${userId ?? ""}|${anonymousId ?? ""}|${sessionId ?? ""}|${[...excludeIds].sort((a, b) => a - b).join(",")}|${limit}`;
    const cached = cacheGet(cacheKey);
    if (cached) return cached;

    const [snap, graph] = await Promise.all([getCatalogSnapshot(), getOrderGraph()]);
    const now = Date.now();
    const decay = (d: Date) => Math.exp(-(now - d.getTime()) / (10 * DAY_MS));

    const productAffinity = new Map<number, number>(); // directly interacted products
    const categoryAffinity = new Map<string, number>();
    const complementScore = new Map<number, { score: number; reason: string }>();
    const searchMatches = new Map<number, number>();
    const wishlistIds = new Set<number>();
    const exclude = new Set<number>(excludeIds);
    const recentlyBought = new Set<number>();
    const olderBought = new Set<number>();

    const addCat = (pid: number, w: number) => {
        const c = snap.byId.get(pid)?.category;
        if (c) categoryAffinity.set(c, (categoryAffinity.get(c) ?? 0) + w);
    };
    const addComplements = (pid: number, w: number, reason: string) => {
        const co = graph.pairs.get(pid);
        if (!co) return;
        for (const [other, count] of co) {
            const prev = complementScore.get(other);
            const add = w * Math.log1p(count);
            if (!prev) complementScore.set(other, { score: add, reason });
            else {
                prev.score += add;
                if (reason === "in_cart_complement") prev.reason = reason;
            }
        }
    };

    // 1. Behavior events (user + anonymous + session)
    let events: RawEvent[] = [];
    try {
        events = await loadBehaviorEvents(userId, anonymousId, sessionId);
    } catch {
        events = [];
    }
    for (const ev of events) {
        const data = parseEventData(ev.eventData);
        const d = decay(ev.createdAt);
        if (ev.eventType === "search_query") {
            const q = typeof data.query === "string" ? data.query : "";
            if (!q) continue;
            for (const p of matchProductsByQuery(snap.items, q, 5)) {
                searchMatches.set(p.id, (searchMatches.get(p.id) ?? 0) + 1.5 * d);
                addCat(p.id, 0.5 * d);
            }
            continue;
        }
        const pid = Number(data.productId);
        if (!Number.isFinite(pid)) continue;
        const w = (EVENT_WEIGHTS[ev.eventType] ?? 0) * d;
        if (w <= 0) continue;
        productAffinity.set(pid, (productAffinity.get(pid) ?? 0) + w);
        addCat(pid, w);
    }

    // 2. Wishlist, cart, past orders (logged-in only)
    if (userId) {
        const [wishlist, cart, orders] = await Promise.all([
            prisma.wishlist.findMany({ where: { userId }, select: { productId: true }, take: 100 }),
            prisma.cart.findUnique({ where: { userId }, select: { items: { select: { productId: true } } } }),
            prisma.orderitem.findMany({
                where: { order: { userId, status: { notIn: NON_PURCHASE_ORDER_STATUSES } } },
                select: { productId: true, order: { select: { createdAt: true } } },
                orderBy: { createdAt: "desc" },
                take: 200,
            }),
        ]);
        for (const w of wishlist) {
            wishlistIds.add(w.productId);
            addCat(w.productId, 2);
        }
        for (const c of cart?.items ?? []) {
            exclude.add(c.productId);
            addCat(c.productId, 2);
            addComplements(c.productId, 3, "in_cart_complement");
        }
        for (const o of orders) {
            const age = now - o.order.createdAt.getTime();
            if (age < 21 * DAY_MS) recentlyBought.add(o.productId);
            else olderBought.add(o.productId);
            addCat(o.productId, 1.5 * Math.exp(-age / (60 * DAY_MS)));
            addComplements(o.productId, 1.5, "bought_together");
        }
    }
    // Products added to cart in this session/anonymous history also drive complements.
    for (const [pid, w] of productAffinity) if (w >= 2) addComplements(pid, 1, "bought_together");

    for (const id of recentlyBought) exclude.add(id);

    const hasSignal = categoryAffinity.size > 0 || complementScore.size > 0 || searchMatches.size > 0;
    if (!hasSignal) {
        const trending = await getTrendingProducts(limit, null, [...exclude]);
        cacheSet(cacheKey, trending);
        return trending;
    }

    const maxCat = Math.max(1, ...categoryAffinity.values());
    const trendingIds = await getTrendingIds();
    const trendRank = new Map(trendingIds.map((id, i) => [id, i]));

    const scored: Array<{ p: CatalogItem; score: number; reason: string; direct: boolean }> = [];
    for (const p of snap.items) {
        if (exclude.has(p.id)) continue;
        const parts: Array<[string, number]> = [];
        const cat = categoryAffinity.get(p.category) ?? 0;
        if (cat > 0) parts.push(["viewed_category", (cat / maxCat) * 4]);
        const comp = complementScore.get(p.id);
        if (comp) parts.push([comp.reason, comp.score * 1.5]);
        const sm = searchMatches.get(p.id);
        if (sm) parts.push(["search_match", sm * 1.6]);
        if (wishlistIds.has(p.id)) parts.push(["wishlist", 1.5]);
        const direct = productAffinity.get(p.id) ?? 0;
        if (direct > 0) parts.push(["recently_viewed", Math.min(direct, 4) * 0.6]);
        if (olderBought.has(p.id)) parts.push(["buy_again", 1]);
        if (parts.length === 0) continue;
        const rank = trendRank.get(p.id);
        const popularity = rank == null ? 0 : Math.max(0, 1 - rank / Math.max(trendingIds.length, 1));
        const score = parts.reduce((s, [, v]) => s + v, 0) + popularity * 1.2 + (snap.flash.has(p.id) ? 0.3 : 0);
        const reason = parts.sort((a, b) => b[1] - a[1])[0][0];
        scored.push({ p, score, reason, direct: direct > 0 || wishlistIds.has(p.id) });
    }
    scored.sort((a, b) => b.score - a.score);

    // Diversity: cap per category and cap already-seen items so the row is not a "recently viewed" copy.
    const perCatCap = Math.max(2, Math.ceil(limit * 0.4));
    const directCap = Math.max(1, Math.ceil(limit / 4));
    const out: RecProduct[] = [];
    const catCount = new Map<string, number>();
    let directCount = 0;
    const picked = new Set<number>();
    for (const s of scored) {
        if (out.length >= limit) break;
        if ((catCount.get(s.p.category) ?? 0) >= perCatCap) continue;
        if (s.direct && directCount >= directCap) continue;
        out.push(toRecProduct(s.p, snap.flash, s.reason));
        picked.add(s.p.id);
        catCount.set(s.p.category, (catCount.get(s.p.category) ?? 0) + 1);
        if (s.direct) directCount++;
    }
    // Relax diversity caps before falling back to trending.
    for (const s of scored) {
        if (out.length >= limit) break;
        if (picked.has(s.p.id) || s.direct) continue;
        out.push(toRecProduct(s.p, snap.flash, s.reason));
        picked.add(s.p.id);
    }
    if (out.length < limit) {
        out.push(...(await getTrendingProducts(limit - out.length, null, [...exclude, ...picked])));
    }
    cacheSet(cacheKey, out);
    return out;
}

/** True when the visitor has any behavior / account signal (used for UI titles). */
export function hasPersonalSignal(recs: RecProduct[]): boolean {
    return recs.some((r) => r.reason !== "trending");
}
