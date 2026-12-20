/**
 * LIKEFOOD - Combo engine
 * ─────────────────────────────────────────────────────────────
 * Builds 2-4 product combos from real data (order co-occurrence, behavior, tags, sales).
 * There is NO combo pricing in cart/checkout, so a combo's price is the real sum of
 * effective prices. "Savings" may only be derived from real sale / flash prices vs list price
 * (RecProduct.price - RecProduct.effectivePrice), never invented.
 */

import prisma from "@/lib/prisma";
import { callGPTJSON } from "@/lib/ai/ai-provider";
import {
    type RecProduct,
    type CatalogItem,
    getCatalogSnapshot,
    toRecProduct,
    getFrequentlyBoughtTogether,
    getPersonalizedRecommendations,
    getCoBoughtCategories,
    getTrendingProducts,
    matchProductsByQuery,
    normalizeText,
} from "@/lib/ai/recommendation-engine";

// ─── Public contract ─────────────────────────────────────────

export interface Combo {
    id: string;
    type: "bought_together" | "category_set" | "personal" | "gift" | "budget" | "smart";
    name: string;
    nameEn: string;
    reason: string;
    reasonEn: string;
    products: RecProduct[];
    totalPrice: number;
}

// ─── Helpers ─────────────────────────────────────────────────

const round2 = (n: number) => Math.round(n * 100) / 100;
const MAX_ITEMS = 4;

function makeCombo(
    type: Combo["type"],
    products: RecProduct[],
    text: { name: string; nameEn: string; reason: string; reasonEn: string },
): Combo | null {
    const seen = new Set<number>();
    const unique = products.filter((p) => p.inventory > 0 && !seen.has(p.id) && seen.add(p.id)).slice(0, MAX_ITEMS);
    if (unique.length < 2) return null;
    return {
        id: `${type}-${unique.map((p) => p.id).sort((a, b) => a - b).join("-")}`,
        type,
        ...text,
        products: unique,
        totalPrice: round2(unique.reduce((s, p) => s + p.effectivePrice, 0)),
    };
}

/** Real savings vs list price (sale / flash only). */
function realSavings(products: RecProduct[]): number {
    return round2(products.reduce((s, p) => s + Math.max(0, p.price - p.effectivePrice), 0));
}

function isNearDuplicate(a: Combo, b: Combo): boolean {
    const A = new Set(a.products.map((p) => p.id));
    const B = new Set(b.products.map((p) => p.id));
    let inter = 0;
    for (const id of A) if (B.has(id)) inter++;
    const union = A.size + B.size - inter;
    return union > 0 && inter / union >= 0.5;
}

function pushUnique(list: Combo[], combo: Combo | null) {
    if (!combo) return;
    if (list.some((c) => c.id === combo.id || isNearDuplicate(c, combo))) return;
    list.push(combo);
}

let categoryNameCache: { at: number; map: Map<string, string> } | null = null;

/** Vietnamese category name → English name (falls back to the original). */
async function categoryEn(): Promise<(name: string) => string> {
    if (!categoryNameCache || Date.now() - categoryNameCache.at > 15 * 60_000) {
        let rows: Array<{ name: string; nameEn: string | null }> = [];
        try {
            rows = await prisma.category.findMany({ select: { name: true, nameEn: true } });
        } catch {
            rows = [];
        }
        categoryNameCache = { at: Date.now(), map: new Map(rows.map((r): [string, string] => [r.name, r.nameEn || r.name])) };
    }
    const map = categoryNameCache.map;
    return (name: string) => map.get(name) ?? name;
}

function popularity(p: CatalogItem): number {
    return Math.log1p(p.soldCount) + (p.ratingCount > 0 ? p.ratingAvg * 0.5 : 0);
}

/** Pick products from distinct categories (best first), skipping excluded ids. */
function pickDistinctCategories(items: CatalogItem[], count: number, exclude: Set<number>, excludeCats = new Set<string>()): CatalogItem[] {
    const out: CatalogItem[] = [];
    const cats = new Set(excludeCats);
    for (const p of items) {
        if (out.length >= count) break;
        if (exclude.has(p.id) || cats.has(p.category)) continue;
        out.push(p);
        cats.add(p.category);
    }
    return out;
}

const GIFT_CATEGORY_HINTS = ["dac san", "tra", "banh mut", "trai cay say"];

function isGiftish(p: CatalogItem): boolean {
    return p.tags.includes("gift") || p.tags.includes("qua tang") || p.tags.includes("qua bieu");
}

// ─── Combos for a product page ───────────────────────────────

export async function getCombosForProduct(productId: number, limit = 3): Promise<Combo[]> {
    const max = Math.min(Math.max(Math.floor(limit) || 3, 1), 6);
    const snap = await getCatalogSnapshot();
    const baseItem = snap.byId.get(productId);
    if (!baseItem) return []; // out of stock / hidden → nothing to combine with
    const base = toRecProduct(baseItem, snap.flash, "current");
    const catEn = await categoryEn();
    const combos: Combo[] = [];
    const baseNameVi = base.name;
    const baseNameEn = base.nameEn || base.name;

    // 1. Bought together (real order co-occurrence only)
    const fbt = await getFrequentlyBoughtTogether(productId, 6);
    const realCo = fbt.filter((p) => p.reason === "bought_together");
    if (realCo.length > 0) {
        pushUnique(combos, makeCombo("bought_together", [base, ...realCo.slice(0, 3)], {
            name: "Thường được mua cùng",
            nameEn: "Frequently bought together",
            reason: `Khách mua ${baseNameVi} thường mua kèm những món này trong cùng đơn hàng.`,
            reasonEn: `Shoppers who buy ${baseNameEn} often add these items to the same order.`,
        }));
    }

    // 2. Category set: best sellers from categories customers buy together with this category
    const used = new Set<number>([productId, ...combos.flatMap((c) => c.products.map((p) => p.id))]);
    let coCats = (await getCoBoughtCategories(baseItem.category)).filter((c) => c !== baseItem.category);
    if (coCats.length < 2) {
        const extra = [...new Set(snap.items.map((p) => p.category))].filter((c) => c !== baseItem.category && !coCats.includes(c));
        coCats = [...coCats, ...extra];
    }
    const setPicks: CatalogItem[] = [];
    for (const cat of coCats) {
        if (setPicks.length >= 2) break;
        const best = snap.items
            .filter((p) => p.category === cat && !used.has(p.id))
            .sort((a, b) => popularity(b) - popularity(a))[0];
        if (best) setPicks.push(best);
    }
    if (setPicks.length > 0) {
        const cats = setPicks.map((p) => p.category);
        pushUnique(combos, makeCombo("category_set", [base, ...setPicks.map((p) => toRecProduct(p, snap.flash, "category_pair"))], {
            name: "Combo kết hợp đa vị",
            nameEn: "Mix & match set",
            reason: `Kết hợp với ${cats.join(", ")} — nhóm hàng khách hay mua cùng ${baseItem.category}.`,
            reasonEn: `Pairs with ${cats.map(catEn).join(", ")} — categories often bought with ${catEn(baseItem.category)}.`,
        }));
        setPicks.forEach((p) => used.add(p.id));
    }

    // 3. Gift set (when the product is gift-worthy) or on-sale add-ons
    if (isGiftish(baseItem) || GIFT_CATEGORY_HINTS.some((h) => normalizeText(baseItem.category).includes(h))) {
        const gifts = snap.items
            .filter((p) => isGiftish(p) && p.id !== productId)
            .sort((a, b) => popularity(b) - popularity(a));
        const picks = pickDistinctCategories(gifts, 2, used, new Set([baseItem.category]));
        pushUnique(combos, makeCombo("gift", [base, ...picks.map((p) => toRecProduct(p, snap.flash, "gift"))], {
            name: "Set quà biếu đặc sản",
            nameEn: "Specialty gift set",
            reason: "Các món được gắn nhãn quà tặng và đánh giá tốt, hợp để biếu người thân.",
            reasonEn: "Well-rated items tagged as gifts — a thoughtful set for family and friends.",
        }));
    } else {
        const onSale = snap.items
            .map((p) => toRecProduct(p, snap.flash, "on_sale"))
            .filter((p) => p.id !== productId && !used.has(p.id) && p.effectivePrice < p.price)
            .sort((a, b) => (b.price - b.effectivePrice) / b.price - (a.price - a.effectivePrice) / a.price);
        const picks: RecProduct[] = [];
        const cats = new Set<string>([baseItem.category]);
        for (const p of onSale) {
            if (picks.length >= 2) break;
            if (cats.has(p.category)) continue;
            picks.push(p);
            cats.add(p.category);
        }
        const combo = makeCombo("budget", [base, ...picks], { name: "", nameEn: "", reason: "", reasonEn: "" });
        if (combo) {
            const save = realSavings(combo.products);
            combo.name = "Combo món đang giảm giá";
            combo.nameEn = "On-sale add-ons";
            combo.reason = save > 0 ? `Các món đang giảm giá thật — tiết kiệm $${save.toFixed(2)} so với giá niêm yết.` : "Các món đang có giá tốt.";
            combo.reasonEn = save > 0 ? `Items currently on sale — save $${save.toFixed(2)} vs list price.` : "Items currently at a good price.";
            pushUnique(combos, combo);
        }
    }

    return combos.slice(0, max);
}

// ─── Combos for a shopper ────────────────────────────────────

export async function getCombosForUser(opts: { userId?: number | null; anonymousId?: string | null; limit?: number }): Promise<Combo[]> {
    const max = Math.min(Math.max(Math.floor(opts.limit ?? 3) || 3, 1), 6);
    const snap = await getCatalogSnapshot();
    const combos: Combo[] = [];

    // 1. Personal combo from behavior / orders
    const recs = await getPersonalizedRecommendations({ userId: opts.userId ?? null, anonymousId: opts.anonymousId ?? null, limit: 12 });
    const personal = recs.filter((r) => r.reason !== "trending");
    if (personal.length >= 2) {
        const picks: RecProduct[] = [];
        const cats = new Set<string>();
        for (const r of personal) {
            if (picks.length >= 3) break;
            if (cats.has(r.category)) continue;
            picks.push(r);
            cats.add(r.category);
        }
        for (const r of personal) if (picks.length < 2 && !picks.includes(r)) picks.push(r);
        pushUnique(combos, makeCombo("personal", picks, {
            name: "Combo dành riêng cho bạn",
            nameEn: "Picked for you",
            reason: "Dựa trên sản phẩm bạn đã xem, tìm kiếm và mua gần đây.",
            reasonEn: "Based on what you recently viewed, searched for and bought.",
        }));
    }

    // 2. Bought together around the shopper's top interest (or the top trending item)
    const anchor = personal[0] ?? (await getTrendingProducts(1))[0];
    if (anchor) {
        const co = (await getFrequentlyBoughtTogether(anchor.id, 4)).filter((p) => p.reason === "bought_together");
        if (co.length > 0) {
            const anchorItem = snap.byId.get(anchor.id);
            if (anchorItem) {
                pushUnique(combos, makeCombo("bought_together", [toRecProduct(anchorItem, snap.flash, "anchor"), ...co.slice(0, 2)], {
                    name: "Thường được mua cùng",
                    nameEn: "Frequently bought together",
                    reason: `Khách mua ${anchorItem.name} thường mua kèm những món này.`,
                    reasonEn: `Shoppers who buy ${anchorItem.nameEn || anchorItem.name} often add these.`,
                }));
            }
        }
    }

    // 3. Budget combo under $30 (best sellers from different categories)
    const BUDGET = 30;
    const trending = await getTrendingProducts(40);
    {
        const picks: RecProduct[] = [];
        const cats = new Set<string>();
        let total = 0;
        for (const p of [...trending].sort((a, b) => a.effectivePrice - b.effectivePrice || b.soldCount - a.soldCount)) {
            if (picks.length >= 3) break;
            if (cats.has(p.category) || total + p.effectivePrice > BUDGET) continue;
            if (p.ratingCount > 0 && p.ratingAvg < 3.5) continue;
            picks.push(p);
            cats.add(p.category);
            total += p.effectivePrice;
        }
        pushUnique(combos, makeCombo("budget", picks, {
            name: `Combo dưới $${BUDGET}`,
            nameEn: `Under $${BUDGET} combo`,
            reason: `Các món bán chạy ở nhiều nhóm hàng, tổng dưới $${BUDGET}.`,
            reasonEn: `Popular picks from different categories, under $${BUDGET} in total.`,
        }));
    }

    // 4. Gift set
    {
        const gifts = snap.items.filter(isGiftish).sort((a, b) => popularity(b) - popularity(a));
        const picks = pickDistinctCategories(gifts, 3, new Set());
        pushUnique(combos, makeCombo("gift", picks.map((p) => toRecProduct(p, snap.flash, "gift")), {
            name: "Set quà biếu đặc sản",
            nameEn: "Specialty gift set",
            reason: "Các món được gắn nhãn quà tặng và đánh giá tốt, hợp để biếu người thân.",
            reasonEn: "Well-rated items tagged as gifts — a thoughtful set for family and friends.",
        }));
    }

    // 5. Best-seller trio fallback
    if (combos.length < max) {
        const picks: RecProduct[] = [];
        const cats = new Set<string>();
        for (const p of trending) {
            if (picks.length >= 3) break;
            if (cats.has(p.category)) continue;
            picks.push(p);
            cats.add(p.category);
        }
        pushUnique(combos, makeCombo("category_set", picks, {
            name: "Combo bán chạy",
            nameEn: "Best-seller trio",
            reason: "Ba món bán chạy nhất ở ba nhóm hàng khác nhau.",
            reasonEn: "Top sellers from three different categories.",
        }));
    }

    return combos.slice(0, max);
}

// ─── Combo from a free-text request (chatbot / search) ───────

const QUERY_NOISE = new Set([
    "combo", "goi", "y", "cho", "toi", "minh", "em", "anh", "chi", "muon", "can", "mua", "tim", "giup", "nao", "gi",
    "suggest", "want", "need", "please", "me", "some", "buy", "find", "set", "bo", "duoi", "under", "below", "khoang",
    "around", "usd", "do", "la", "dollar", "dollars",
]);

const INTENTS: Array<{ key: string; words: string[]; categoryHints: string[] }> = [
    { key: "gift", words: ["qua", "bieu", "tang", "gift", "tet", "present"], categoryHints: ["dac san", "tra", "banh mut", "trai cay say"] },
    { key: "snack", words: ["an vat", "snack", "nhau", "nham nhi", "an choi", "movie"], categoryHints: ["an vat", "trai cay say", "banh mut", "muc kho"] },
    { key: "cooking", words: ["nau", "gia vi", "cook", "cooking", "spice", "bep", "kitchen"], categoryHints: ["gia vi", "gao", "nong san", "ca kho", "tom"] },
    { key: "drink", words: ["tra", "uong", "drink", "tea", "coffee", "ca phe"], categoryHints: ["do uong", "tra"] },
];

function parseBudget(query: string): number | undefined {
    const raw = query.toLowerCase();
    const m =
        raw.match(/\$\s*(\d{1,4}(?:[.,]\d{1,2})?)/) ||
        raw.match(/(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:\$|usd|đô|đo|dollars?|bucks)/) ||
        normalizeText(query).match(/(?:duoi|under|below|toi da|max|khong qua)\s*(\d{1,4})/);
    if (!m) return undefined;
    const n = parseFloat(m[1].replace(",", "."));
    return Number.isFinite(n) && n >= 5 && n <= 2000 ? n : undefined;
}

function fitBudget(products: RecProduct[], budget?: number): RecProduct[] {
    if (!budget) return products;
    const out = [...products];
    while (out.length > 2 && out.reduce((s, p) => s + p.effectivePrice, 0) > budget) {
        let idx = 0;
        out.forEach((p, i) => { if (p.effectivePrice > out[idx].effectivePrice) idx = i; });
        out.splice(idx, 1);
    }
    return out.reduce((s, p) => s + p.effectivePrice, 0) <= budget ? out : [];
}

export async function buildComboFromQuery(query: string, opts?: { budget?: number; lang?: "vi" | "en" }): Promise<Combo | null> {
    const q = (query ?? "").trim().slice(0, 300);
    if (!q) return null;
    const budget = opts?.budget && opts.budget > 0 ? opts.budget : parseBudget(q);
    const snap = await getCatalogSnapshot();
    if (snap.items.length < 2) return null;
    const nq = normalizeText(q);
    const intents = INTENTS.filter((i) => i.words.some((w) => new RegExp(`(^|\\s)${w}(\\s|$)`).test(nq)));

    // Candidate scoring: keyword match + intent categories/tags + popularity
    const cleaned = nq.split(" ").filter((t) => t.length >= 2 && !QUERY_NOISE.has(t) && !/^\d+$/.test(t)).join(" ");
    const keywordHits = new Map<number, number>();
    matchProductsByQuery(snap.items, cleaned, 12).forEach((p, i) => keywordHits.set(p.id, 12 - i));
    const scored = snap.items.map((p) => {
        let s = (keywordHits.get(p.id) ?? 0) * 1.5;
        const cat = normalizeText(p.category);
        for (const intent of intents) {
            if (intent.categoryHints.some((h) => cat.includes(h))) s += 4;
            if (intent.key === "gift" && isGiftish(p)) s += 5;
        }
        s += popularity(p) * 0.6;
        return { p, s };
    });
    scored.sort((a, b) => b.s - a.s);
    const pool = scored
        .filter((x) => !budget || toRecProduct(x.p, snap.flash, "").effectivePrice <= budget)
        .slice(0, 30)
        .map((x) => x.p);
    if (pool.length < 2) return null;

    const type: Combo["type"] = intents.some((i) => i.key === "gift") ? "gift" : budget && intents.length === 0 && keywordHits.size === 0 ? "budget" : "smart";
    const defaultText = {
        name: type === "gift" ? "Combo quà biếu" : budget ? `Combo dưới $${budget}` : "Combo theo yêu cầu của bạn",
        nameEn: type === "gift" ? "Gift combo" : budget ? `Combo under $${budget}` : "Combo for your request",
        reason: `Chọn theo yêu cầu "${q.slice(0, 80)}"${budget ? `, tổng không quá $${budget}` : ""}.`,
        reasonEn: `Picked for "${q.slice(0, 80)}"${budget ? `, total within $${budget}` : ""}.`,
    };

    // Optional AI pass: pick a coherent 2-4 item set from the candidate pool.
    try {
        const list = pool
            .map((p) => `[${p.id}] ${p.name}${p.nameEn ? ` / ${p.nameEn}` : ""} — $${toRecProduct(p, snap.flash, "").effectivePrice.toFixed(2)} — ${p.category}`)
            .join("\n");
        const prompt = `You build product combos for LIKEFOOD, a Vietnamese specialty food shop in the USA (prices in USD).
Customer request: "${q}"${budget ? `\nBudget: total must be <= $${budget}` : ""}
Available products (ONLY use these ids):
${list}

Pick 2 to 4 DISTINCT products that go well together for this request. Do not invent discounts.
Return JSON: {"productIds":[id,...],"name":"Vietnamese combo name","nameEn":"English combo name","reason":"one short Vietnamese sentence","reasonEn":"one short English sentence"}`;
        const ai = await Promise.race([
            callGPTJSON<{ productIds?: unknown; name?: string; nameEn?: string; reason?: string; reasonEn?: string }>(prompt, {
                task: "combo",
                temperature: 0.4,
                maxTokens: 300,
            }),
            new Promise<null>((resolve) => setTimeout(() => resolve(null), 12_000)),
        ]);
        const poolIds = new Set(pool.map((p) => p.id));
        const ids = Array.isArray(ai?.productIds)
            ? [...new Set(ai!.productIds.map(Number).filter((id) => poolIds.has(id)))].slice(0, MAX_ITEMS)
            : [];
        if (ids.length >= 2) {
            const products = fitBudget(ids.map((id) => toRecProduct(snap.byId.get(id)!, snap.flash, "ai_pick")), budget);
            const str = (v: unknown, max = 120) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
            const combo = makeCombo(type, products, {
                name: str(ai?.name, 80) ?? defaultText.name,
                nameEn: str(ai?.nameEn, 80) ?? defaultText.nameEn,
                reason: str(ai?.reason) ?? defaultText.reason,
                reasonEn: str(ai?.reasonEn) ?? defaultText.reasonEn,
            });
            if (combo) return combo;
        }
    } catch {
        /* AI is optional — fall through to the rule-based combo */
    }

    // Rule-based fallback: best candidates, different categories first, within budget.
    const picks: RecProduct[] = [];
    const cats = new Set<string>();
    let total = 0;
    const tryAdd = (p: CatalogItem, distinct: boolean) => {
        if (picks.length >= 3 || picks.some((x) => x.id === p.id)) return;
        if (distinct && cats.has(p.category)) return;
        const rec = toRecProduct(p, snap.flash, keywordHits.has(p.id) ? "search_match" : "smart");
        if (budget && total + rec.effectivePrice > budget) return;
        picks.push(rec);
        cats.add(p.category);
        total += rec.effectivePrice;
    };
    pool.forEach((p) => tryAdd(p, true));
    pool.forEach((p) => tryAdd(p, false));
    return makeCombo(type, picks, defaultText);
}
