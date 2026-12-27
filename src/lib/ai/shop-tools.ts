/**
 * LIKEFOOD — Read-only database tools for the AI shopping assistant.
 *
 * The model never writes SQL. It calls these whitelisted tools, which run
 * fixed Prisma queries and return compact JSON. Sensitive tables (users,
 * system settings, payment tokens) are never exposed; personal data (orders,
 * points, vouchers, cart, wishlist) is only returned for the signed-in user
 * resolved from the server session.
 *
 * Every product shown goes through VISIBLE_PRODUCT_WHERE, and every price is the
 * effective price (sale window + active flash sale) from ./catalog — the same
 * numbers as the product page and checkout.
 */

import type OpenAI from "openai";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { searchKnowledge } from "@/lib/ai/knowledge-base";
import {
  VISIBLE_PRODUCT_WHERE,
  effectivePrice,
  regularEffectivePrice,
  getActiveFlashPrices,
  productName,
  productPath,
  type FlashPrice,
} from "@/lib/ai/catalog";
import type { ProductFact } from "@/lib/ai/answer-check";
import { excludeDemoReviewsWhere } from "@/lib/reviews/demo";
import { getContactInfo } from "@/lib/contact-info";
import {
  getPersonalizedRecommendations,
  getFrequentlyBoughtTogether as engineFrequentlyBoughtTogether,
  type RecProduct,
} from "@/lib/ai/recommendation-engine";
import { getCombosForProduct, getCombosForUser, buildComboFromQuery, type Combo } from "@/lib/ai/combo-engine";
import {
  DEFAULT_SHIPPING_FEE_USD,
  EXPRESS_SHIPPING_FEE_USD,
  FREE_SHIPPING_THRESHOLD_USD,
  POINTS_PER_DOLLAR,
  POINTS_TO_DOLLAR_RATIO,
  getStoreAddressFromDB,
} from "@/lib/commerce";

export interface ToolContext {
  userId?: number;
  language: "vi" | "en";
  /** Analytics SDK ids sent by the chat widget (lf_aid / lf_sid) — used for behaviour-based suggestions. */
  anonymousId?: string;
  sessionId?: string;
}

type Lang = "vi" | "en";
const L = (lang: Lang, vi: string, en: string) => (lang === "en" ? en : vi);

// ─── Helpers ─────────────────────────────────────────────────

const VI_STOPWORDS = new Set([
  "co", "có", "khong", "không", "ko", "k", "ban", "bán", "mua", "muon", "muốn", "can", "cần", "tim", "tìm",
  "cho", "minh", "mình", "toi", "tôi", "em", "anh", "chi", "chị", "shop", "nao", "nào", "gi", "gì",
  "la", "là", "va", "và", "voi", "với", "cua", "của", "loai", "loại", "san", "sản", "pham", "phẩm",
  "hang", "hàng", "giup", "giúp", "tu", "tư", "van", "vấn", "nhe", "nhé", "a", "ạ", "oi", "ơi", "di", "đi",
  "duoc", "được", "the", "thế", "nhu", "như", "bao", "nhieu", "nhiêu", "gia", "giá", "re", "rẻ", "ngon",
  "nhat", "nhất", "mot", "một", "cai", "cái", "con", "những", "nhung", "các", "cac", "hay", "thì", "thi",
  "an", "is", "are", "do", "you", "have", "i", "want", "buy", "some", "any", "me", "for",
  "what", "which", "best", "cheap", "please", "product", "products", "of", "to", "in", "and", "or",
]);

function tokenize(q: string): string[] {
  return q
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !VI_STOPWORDS.has(w))
    .slice(0, 8);
}

function stripAccents(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
}

/** Canonical product URL (slug, else /products/<id>). */
export function productUrl(p: { slug: string | null; id: number }): string {
  return productPath(p);
}

function clip(s: string | null | undefined, n: number): string {
  if (!s) return "";
  const t = s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n) + "…" : t;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

const productSelect = {
  id: true, name: true, nameEn: true, slug: true, price: true, salePrice: true, isOnSale: true,
  saleStartAt: true, saleEndAt: true, originalPrice: true, category: true, inventory: true,
  ratingAvg: true, ratingCount: true, soldCount: true, weight: true, description: true, descriptionEn: true,
  badgeText: true, tags: true, searchKeywords: true,
  brand: { select: { name: true } },
} as const;

type ProductRow = {
  id: number; name: string; nameEn: string | null; slug: string | null; price: number; salePrice: number | null;
  isOnSale: boolean; saleStartAt: Date | null; saleEndAt: Date | null; originalPrice: number | null; category: string;
  inventory: number; ratingAvg: number; ratingCount: number; soldCount: number; weight: string | null;
  description: string; descriptionEn: string | null; badgeText: string | null; tags: string | null; searchKeywords: string | null;
  brand: { name: string } | null;
};

/** All visible products + active flash prices; catalog is small (~100 rows), cached briefly. */
let catalogCache: { rows: ProductRow[]; flash: Map<number, FlashPrice>; at: number } | null = null;
const CATALOG_TTL_MS = 60_000;

async function loadCatalog(): Promise<{ rows: ProductRow[]; flash: Map<number, FlashPrice> }> {
  if (catalogCache && Date.now() - catalogCache.at < CATALOG_TTL_MS) return catalogCache;
  const [rows, flash] = await Promise.all([
    prisma.product.findMany({ where: VISIBLE_PRODUCT_WHERE, select: productSelect }) as Promise<ProductRow[]>,
    getActiveFlashPrices(),
  ]);
  catalogCache = { rows, flash, at: Date.now() };
  return catalogCache;
}

/** Names, page and correct prices of every visible product, to check an answer (see answer-check.ts). */
export async function getProductFacts(): Promise<ProductFact[]> {
  const [{ rows, flash }, variants] = await Promise.all([
    loadCatalog(),
    prisma.productvariant.findMany({ where: { isActive: true }, select: { productId: true, priceAdjustment: true } }),
  ]);
  const adjustments = new Map<number, number[]>();
  for (const v of variants) adjustments.set(v.productId, [...(adjustments.get(v.productId) ?? []), v.priceAdjustment ?? 0]);
  return rows.map((p) => {
    const price = round2(effectivePrice(p, flash.get(p.id)));
    return {
      names: [p.name, p.nameEn ?? ""],
      url: productPath(p),
      price,
      regularPrice: price < p.price ? p.price : undefined,
      variantPrices: (adjustments.get(p.id) ?? []).map((a) => round2(price + a)),
    };
  });
}

function summarizeProduct(p: ProductRow, lang: Lang, flash: Map<number, FlashPrice>, descLen = 160) {
  const f = flash.get(p.id) ?? null;
  const price = round2(effectivePrice(p, f));
  const isFlash = !!f && price === round2(f.flashSalePrice) && price < round2(regularEffectivePrice(p));
  const desc = lang === "en" ? p.descriptionEn || p.description : p.description;
  return {
    id: p.id,
    name: productName(p, lang),
    nameVi: lang === "en" ? p.name : undefined,
    nameEn: p.nameEn ?? undefined,
    url: productPath(p),
    price,
    regularPrice: price < p.price ? p.price : undefined,
    discountPercent: price < p.price ? Math.round((1 - price / p.price) * 100) : undefined,
    flashSale: isFlash
      ? { endsAt: f!.endAt.toISOString(), remaining: f!.remaining ?? undefined, campaign: (lang === "en" && f!.campaignNameEn) || f!.campaignName }
      : undefined,
    category: p.category,
    brand: p.brand?.name,
    weight: p.weight ?? undefined,
    inStock: p.inventory > 0,
    stockLeft: p.inventory > 0 && p.inventory < 10 ? p.inventory : undefined,
    rating: p.ratingCount > 0 ? Number(p.ratingAvg.toFixed(1)) : undefined,
    reviews: p.ratingCount || undefined,
    sold: p.soldCount,
    badge: p.badgeText ?? undefined,
    description: descLen > 0 ? clip(desc, descLen) : undefined,
  };
}

const REASON_LABEL: Record<string, { vi: string; en: string }> = {
  viewed_category: { vi: "Hợp với danh mục bạn hay xem", en: "Matches categories you browse" },
  bought_together: { vi: "Thường được mua cùng", en: "Often bought together" },
  similar: { vi: "Tương tự sản phẩm bạn quan tâm", en: "Similar to what you viewed" },
  trending: { vi: "Đang bán chạy", en: "Trending now" },
  in_cart_complement: { vi: "Hợp với món trong giỏ hàng", en: "Goes well with your cart" },
  search_match: { vi: "Khớp với tìm kiếm gần đây", en: "Matches your recent searches" },
  wishlist: { vi: "Trong danh sách yêu thích", en: "On your wishlist" },
  buy_again: { vi: "Bạn từng mua", en: "Buy again" },
  recently_viewed: { vi: "Bạn vừa xem", en: "Recently viewed" },
  popular_in_category: { vi: "Phổ biến trong danh mục", en: "Popular in this category" },
};

function recOut(r: RecProduct, lang: Lang) {
  return {
    id: r.id,
    name: productName(r, lang),
    nameEn: r.nameEn ?? undefined,
    url: productPath(r),
    price: round2(r.effectivePrice),
    regularPrice: r.originalPrice != null && r.originalPrice > r.effectivePrice ? r.originalPrice : undefined,
    category: r.category,
    rating: r.ratingCount > 0 ? Number(r.ratingAvg.toFixed(1)) : undefined,
    inStock: r.inventory > 0,
    stockLeft: r.inventory > 0 && r.inventory < 10 ? r.inventory : undefined,
    reason: REASON_LABEL[r.reason]?.[lang] ?? r.reason,
  };
}

function comboOut(c: Combo, lang: Lang) {
  const products = c.products.map((p) => recOut(p, lang));
  const regularTotal = round2(c.products.reduce((s, p) => s + (p.originalPrice != null && p.originalPrice > p.effectivePrice ? p.originalPrice : p.effectivePrice), 0));
  return {
    name: lang === "en" ? c.nameEn || c.name : c.name,
    why: lang === "en" ? c.reasonEn || c.reason : c.reason,
    totalPrice: round2(c.totalPrice),
    regularTotal: regularTotal > c.totalPrice ? regularTotal : undefined,
    freeShipping: c.totalPrice >= FREE_SHIPPING_THRESHOLD_USD,
    products,
  };
}

/** Resolve a product id from an id, slug, URL or name. */
async function resolveProductId(args: { id?: unknown; product_id?: unknown; product?: unknown }): Promise<number | null> {
  const id = Number(args.product_id ?? args.id);
  if (Number.isInteger(id) && id > 0) {
    const p = await prisma.product.findFirst({ where: { id, ...VISIBLE_PRODUCT_WHERE }, select: { id: true } });
    if (p) return p.id;
  }
  const key = typeof args.product === "string" ? args.product.trim() : "";
  if (!key) return null;
  const slug = key.replace(/^.*\/products\//, "").replace(/[?#].*$/, "");
  const bySlug = await prisma.product.findFirst({ where: { slug, ...VISIBLE_PRODUCT_WHERE }, select: { id: true } });
  if (bySlug) return bySlug.id;
  const hit = await searchProducts({ query: key, limit: 1 }, "vi");
  return hit.products[0]?.id ?? null;
}

// ─── Tool implementations ────────────────────────────────────

async function searchProducts(args: {
  query?: string; category?: string; min_price?: number; max_price?: number;
  on_sale?: boolean; in_stock?: boolean; sort?: string; limit?: number;
}, lang: Lang = "vi") {
  const limit = Math.min(Math.max(Number(args.limit) || 8, 1), 15);
  const tokens = tokenize(args.query ?? "");
  const { rows: all, flash } = await loadCatalog();

  let rows = all;
  if (args.category) {
    const c = stripAccents(args.category);
    rows = rows.filter((p) => stripAccents(p.category).includes(c));
  }
  if (args.in_stock) rows = rows.filter((p) => p.inventory > 0);

  // Relevance: whole-phrase and token hits, weighted by field.
  // Tokens typed WITH diacritics must match with the same diacritics,
  // tokens typed without diacritics match accent-insensitively ("kho muc" → "Khô Mực").
  const terms = tokens.map((t) => ({ raw: t, norm: stripAccents(t), accented: stripAccents(t) !== t }));
  const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const wordRe = (t: string) => new RegExp(`(^|[^\\p{L}\\p{N}])${esc(t)}($|[^\\p{L}\\p{N}])`, "u");
  const fieldMatch = (lower: string, folded: string, term: (typeof terms)[number]): 0 | 1 | 2 => {
    const text = term.accented ? lower : folded;
    const t = term.accented ? term.raw : term.norm;
    if (wordRe(t).test(text)) return 2;
    return text.includes(t) ? 1 : 0;
  };
  const phraseRaw = tokens.join(" ");
  const phraseNorm = terms.map((t) => t.norm).join(" ");
  let scored = rows.map((p) => {
    const price = effectivePrice(p, flash.get(p.id));
    if (!terms.length) return { p, score: 0, price };
    const nameL = `${p.name} ${p.nameEn ?? ""}`.toLowerCase();
    const metaL = `${p.category} ${p.tags ?? ""} ${p.searchKeywords ?? ""}`.toLowerCase();
    const descL = `${p.description ?? ""} ${p.descriptionEn ?? ""}`.toLowerCase();
    const nameF = stripAccents(nameL), metaF = stripAccents(metaL), descF = stripAccents(descL);
    let score = 0;
    if (terms.length > 1 && (nameL.includes(phraseRaw) || (!terms.some((t) => t.accented) && nameF.includes(phraseNorm)))) score += 25;
    let nameHits = 0;
    for (const t of terms) {
      const n = fieldMatch(nameL, nameF, t);
      if (n === 2) { score += 6; nameHits++; } else if (n === 1) score += 2;
      if (fieldMatch(metaL, metaF, t)) score += 3;
      if (fieldMatch(descL, descF, t) === 2) score += 1;
    }
    if (terms.length > 1 && nameHits === terms.length) score += 12;
    return { p, score, price };
  });
  if (args.on_sale) scored = scored.filter((x) => x.price < x.p.price);
  if (args.min_price != null) scored = scored.filter((x) => x.price >= Number(args.min_price));
  if (args.max_price != null) scored = scored.filter((x) => x.price <= Number(args.max_price));
  if (terms.length) {
    const best = Math.max(0, ...scored.map((x) => x.score));
    // keep reasonably relevant results only
    scored = scored.filter((x) => x.score >= Math.max(3, best * 0.35));
  }

  switch (args.sort) {
    case "price_asc": scored.sort((a, b) => a.price - b.price); break;
    case "price_desc": scored.sort((a, b) => b.price - a.price); break;
    case "rating": scored.sort((a, b) => b.p.ratingAvg * Math.log1p(b.p.ratingCount) - a.p.ratingAvg * Math.log1p(a.p.ratingCount)); break;
    case "best_selling": scored.sort((a, b) => b.p.soldCount - a.p.soldCount); break;
    case "newest": scored.sort((a, b) => b.p.id - a.p.id); break;
    default: scored.sort((a, b) => b.score - a.score || b.p.soldCount - a.p.soldCount);
  }

  return {
    total: scored.length,
    products: scored.slice(0, limit).map((x) => summarizeProduct(x.p, lang, flash, 140)),
  };
}

async function getProductDetails(args: { product?: string; id?: number }, lang: Lang) {
  const id = await resolveProductId(args);
  if (!id) return { found: false };
  const p = await prisma.product.findFirst({
    where: { id, ...VISIBLE_PRODUCT_WHERE },
    select: {
      ...productSelect,
      productVariants: { where: { isActive: true }, select: { weight: true, flavor: true, priceAdjustment: true, stock: true } },
      specifications: { orderBy: { order: "asc" as const }, select: { key: true, value: true } },
      reviews: {
        where: { status: "APPROVED", ...excludeDemoReviewsWhere() }, orderBy: { createdAt: "desc" as const }, take: 6,
        select: { rating: true, comment: true, createdAt: true },
      },
      productQAs: { where: { isPublic: true, answer: { not: null } }, take: 5, select: { question: true, answer: true } },
    },
  });
  if (!p) return { found: false };
  const flash = await getActiveFlashPrices([p.id]);
  const base = effectivePrice(p, flash.get(p.id));
  return {
    found: true,
    // Full product description in the customer's language (the other language as backup), so answers
    // about origin, taste, usage and storage come from the shop's own product copy.
    ...summarizeProduct(p as ProductRow, lang, flash, 4000),
    descriptionOtherLanguage: clip(lang === "en" ? p.description : p.descriptionEn, 1500) || undefined,
    variants: p.productVariants.map((v) => ({
      option: [v.weight, v.flavor].filter(Boolean).join(" / "),
      price: round2(base + v.priceAdjustment),
      inStock: v.stock > 0,
    })),
    specifications: p.specifications.map((s) => `${s.key}: ${clip(s.value, 120)}`),
    recentReviews: p.reviews.map((r) => ({
      stars: r.rating, comment: clip(r.comment, 200), date: r.createdAt.toISOString().slice(0, 10),
    })),
    qa: p.productQAs.map((q) => ({ q: clip(q.question, 150), a: clip(q.answer, 250) })),
  };
}

async function listCategories(lang: Lang) {
  const [cats, counts] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true, isVisible: true },
      select: { id: true, name: true, nameEn: true, slug: true, parentId: true },
      orderBy: { position: "asc" },
    }),
    prisma.product.groupBy({ by: ["category"], where: VISIBLE_PRODUCT_WHERE, _count: { id: true } }),
  ]);
  const countMap = new Map(counts.map((c) => [c.category, c._count.id]));
  return {
    categories: cats.map((c) => ({
      name: lang === "en" && c.nameEn ? c.nameEn : c.name,
      filterName: c.name,
      url: `/products?category=${encodeURIComponent(c.name)}`,
      productCount: countMap.get(c.name) ?? undefined,
    })),
  };
}

async function getFlashSales(lang: Lang) {
  const now = new Date();
  const campaigns = await prisma.flashsalecampaign.findMany({
    where: { isActive: true, endAt: { gte: now } }, orderBy: { startAt: "asc" }, take: 3,
    include: {
      products: {
        where: { product: VISIBLE_PRODUCT_WHERE },
        orderBy: { flashSalePrice: "asc" },
        take: 12,
        include: { product: { select: productSelect } },
      },
    },
  });
  return {
    url: "/flash-sale",
    flashSales: campaigns.map((c) => {
      const running = c.startAt <= now;
      return {
        name: (lang === "en" && c.nameEn) || c.name,
        status: running ? "running" : "upcoming",
        startsAt: c.startAt.toISOString(),
        endsAt: c.endAt.toISOString(),
        products: c.products.map((fp) => {
          const p = fp.product as ProductRow;
          const remaining = fp.stockLimit == null ? null : Math.max(0, fp.stockLimit - fp.soldCount);
          return {
            id: p.id,
            name: productName(p, lang),
            nameEn: p.nameEn ?? undefined,
            url: productPath(p),
            regularPrice: round2(regularEffectivePrice(p)),
            flashPrice: fp.flashSalePrice,
            stockLimit: fp.stockLimit ?? undefined,
            sold: fp.soldCount,
            remaining: remaining ?? undefined,
            soldOut: remaining === 0 || p.inventory <= 0,
          };
        }),
      };
    }),
  };
}

async function getPromotions(lang: Lang) {
  const now = new Date();
  const [coupons, flash, catalog] = await Promise.all([
    prisma.coupon.findMany({
      where: {
        isActive: true, startDate: { lte: now }, endDate: { gte: now },
        // Check-in milestone codes are personal rewards, not public codes
        category: { not: "checkin" }, NOT: { code: { startsWith: "CHECKIN" } },
      },
      orderBy: { discountValue: "desc" }, take: 10,
      select: { code: true, discountType: true, discountValue: true, minOrderValue: true, maxDiscount: true, endDate: true, usageLimit: true, usedCount: true, category: true },
    }),
    getFlashSales(lang),
    loadCatalog(),
  ]);
  const onSale = catalog.rows
    .map((p) => ({ p, price: effectivePrice(p, catalog.flash.get(p.id)) }))
    .filter((x) => x.price < x.p.price)
    .sort((a, b) => b.p.soldCount - a.p.soldCount)
    .slice(0, 10)
    .map((x) => summarizeProduct(x.p, lang, catalog.flash, 0));
  return {
    coupons: coupons
      .filter((c) => c.usageLimit == null || c.usedCount < c.usageLimit)
      .map((c) => ({
        code: c.code,
        discount: c.discountType.toUpperCase().startsWith("PERCENT") ? `${c.discountValue}%` : `$${c.discountValue}`,
        minOrder: c.minOrderValue || undefined,
        maxDiscount: c.maxDiscount ?? undefined,
        appliesTo: c.category !== "all" ? c.category : undefined,
        expires: c.endDate.toISOString().slice(0, 10),
      })),
    howToUse: L(lang, "Nhập mã ở trang thanh toán (hoặc lưu trước tại /vouchers); mỗi mã có điều kiện riêng.", "Enter the code at checkout (or save it first at /vouchers); each code has its own conditions."),
    flashSales: flash.flashSales,
    productsOnSale: onSale,
  };
}

async function getStorePolicies(lang: Lang) {
  const [store, contact] = await Promise.all([getStoreAddressFromDB(), getContactInfo()]);
  return {
    store: {
      name: L(lang, "LIKEFOOD — Đặc sản Việt Nam tại Mỹ", "LIKEFOOD — Vietnamese specialty food in the USA"),
      address: store.address,
      mapsUrl: store.mapsUrl,
      phone: contact.phone,
      email: contact.email,
      contactPage: "/contact",
    },
    shipping: {
      area: L(lang, "Giao trong nước Mỹ (50 bang), không giao quốc tế", "Ships within the USA (50 states), no international shipping"),
      freeShippingFrom: FREE_SHIPPING_THRESHOLD_USD,
      methods: [
        { method: L(lang, "Nhận tại cửa hàng", "Store pickup"), fee: 0 },
        { method: L(lang, "Tiêu chuẩn (3-5 ngày làm việc)", "Standard (3-5 business days)"), fee: DEFAULT_SHIPPING_FEE_USD },
        { method: L(lang, "Nhanh/Express (1-2 ngày làm việc)", "Express (1-2 business days)"), fee: EXPRESS_SHIPPING_FEE_USD },
      ],
      freeShippingNote: L(lang, `Miễn phí vận chuyển khi tiền hàng từ $${FREE_SHIPPING_THRESHOLD_USD}`, `Free shipping on merchandise subtotals of $${FREE_SHIPPING_THRESHOLD_USD}+`),
    },
    payment: lang === "en"
      ? ["Visa/Mastercard/AmEx cards via Stripe", "MB Bank transfer (VietQR, converted to VND)", "Cash on delivery (COD)"]
      : ["Thẻ Visa/Mastercard/AmEx qua Stripe", "Chuyển khoản MB Bank (VietQR, quy đổi VND)", "Thanh toán khi nhận hàng (COD)"],
    paypalSupported: false,
    checkoutRequiresLogin: true,
    returns: L(lang,
      "Yêu cầu trong 48 giờ sau khi nhận, kèm ảnh/video mở hộp; gửi từ trang chi tiết đơn → Yêu cầu hoàn tiền; hoàn tiền 5-7 ngày làm việc",
      "Request within 48 hours of delivery with unboxing photos/video, from the order detail page → Request refund; refunds take 5-7 business days"),
    loyalty: L(lang,
      `Tích ${POINTS_PER_DOLLAR} Xu cho mỗi $1; ${POINTS_TO_DOLLAR_RATIO} Xu = giảm $1`,
      `Earn ${POINTS_PER_DOLLAR} points per $1; ${POINTS_TO_DOLLAR_RATIO} points = $1 off`),
    pages: { shippingPolicy: "/policies/shipping", returnPolicy: "/policies/return", faq: "/faq", vouchers: "/vouchers", orders: "/profile/orders", refunds: "/profile/refunds", about: "/about" },
  };
}

async function searchKnowledgeAndPosts(args: { query: string }, ctx: ToolContext) {
  const tokens = tokenize(args.query);
  const [kb, posts] = await Promise.all([
    searchKnowledge(args.query, ctx.language, 5),
    tokens.length
      ? prisma.post.findMany({
          where: { isPublished: true, OR: tokens.flatMap((t) => [{ title: { contains: t } }, { summary: { contains: t } }]) },
          select: { title: true, slug: true, summary: true }, take: 5, orderBy: { publishedAt: "desc" },
        })
      : Promise.resolve([]),
  ]);
  return {
    note: L(ctx.language,
      "Kiến thức tham khảo; về chính sách/phí/thanh toán luôn theo THÔNG TIN DỊCH VỤ nếu mâu thuẫn. Không suy ra sản phẩm có bán từ đây — dùng search_products.",
      "Reference knowledge; for policies/fees/payment the SERVICE INFO wins on conflict. Do not infer which products exist from this — use search_products."),
    knowledge: kb.map((k) => ({ q: k.question, a: clip(k.answer, 600) })),
    articles: posts.map((p) => ({ title: p.title, url: `/posts/${p.slug}`, summary: clip(p.summary, 200) })),
  };
}

async function getMyOrders(args: { order_id?: number }, ctx: ToolContext) {
  if (!ctx.userId) return { signedIn: false, message: L(ctx.language, "Khách chưa đăng nhập. Mời khách đăng nhập tại /login để xem đơn hàng.", "Not signed in. Ask the customer to sign in at /login to see orders.") };
  const orderId = Number(args.order_id);
  const orders = await prisma.order.findMany({
    where: { userId: ctx.userId, ...(orderId ? { id: orderId } : {}) },
    orderBy: { createdAt: "desc" }, take: orderId ? 1 : 5,
    select: {
      id: true, status: true, total: true, paymentStatus: true, paymentMethod: true, shippingMethod: true,
      carrier: true, trackingCode: true, createdAt: true, shippedAt: true, deliveredAt: true,
      orderItems: { select: { quantity: true, price: true, nameSnapshot: true, product: { select: { name: true, nameEn: true, slug: true, id: true } } } },
    },
  });
  return {
    signedIn: true,
    orders: orders.map((o) => ({
      id: o.id, status: o.status, total: o.total, paymentStatus: o.paymentStatus, paymentMethod: o.paymentMethod,
      shippingMethod: o.shippingMethod, carrier: o.carrier ?? undefined, trackingCode: o.trackingCode ?? undefined,
      placedAt: o.createdAt.toISOString().slice(0, 10),
      shippedAt: o.shippedAt?.toISOString().slice(0, 10), deliveredAt: o.deliveredAt?.toISOString().slice(0, 10),
      items: o.orderItems.map((i) => ({
        name: ctx.language === "en" && i.product.nameEn ? i.product.nameEn : i.nameSnapshot || i.product.name,
        qty: i.quantity, price: i.price, url: productPath(i.product),
      })),
      url: "/profile/orders",
    })),
  };
}

async function getBestSellers(args: { category?: string; limit?: number }, lang: Lang) {
  return searchProducts({ category: args.category, sort: "best_selling", limit: args.limit ?? 8, in_stock: true }, lang);
}

async function getRecommendationsTool(args: { limit?: number; exclude_ids?: number[] }, ctx: ToolContext) {
  const limit = Math.min(Math.max(Number(args.limit) || 6, 1), 12);
  const recs = await getPersonalizedRecommendations({
    userId: ctx.userId ?? null,
    anonymousId: ctx.anonymousId ?? null,
    sessionId: ctx.sessionId ?? null,
    excludeIds: Array.isArray(args.exclude_ids) ? args.exclude_ids.map(Number).filter(Number.isFinite) : [],
    limit,
  });
  const personal = recs.some((r) => r.reason !== "trending");
  return {
    personalized: personal,
    note: personal
      ? L(ctx.language, "Gợi ý dựa trên hành vi xem/mua của khách.", "Based on this shopper's browsing/purchase behaviour.")
      : L(ctx.language, "Chưa đủ dữ liệu hành vi — đây là sản phẩm đang bán chạy.", "Not enough behaviour data yet — these are trending products."),
    products: recs.map((r) => recOut(r, ctx.language)),
  };
}

async function getComboSuggestionsTool(
  args: { product_id?: number; product?: string; need?: string; budget?: number; limit?: number },
  ctx: ToolContext
) {
  const limit = Math.min(Math.max(Number(args.limit) || 3, 1), 5);
  const budget = Number(args.budget) > 0 ? Number(args.budget) : undefined;
  if (typeof args.need === "string" && args.need.trim()) {
    const combo = await buildComboFromQuery(args.need.trim(), { budget, lang: ctx.language });
    return { source: "need", budget, combos: combo ? [comboOut(combo, ctx.language)] : [] };
  }
  if (args.product_id || args.product) {
    const id = await resolveProductId(args);
    if (!id) return { source: "product", found: false, combos: [] };
    const combos = await getCombosForProduct(id, limit);
    return { source: "product", productId: id, combos: combos.map((c) => comboOut(c, ctx.language)) };
  }
  const combos = await getCombosForUser({ userId: ctx.userId ?? null, anonymousId: ctx.anonymousId ?? null, limit });
  return { source: "shopper", combos: combos.map((c) => comboOut(c, ctx.language)) };
}

async function getFrequentlyBoughtTogetherTool(args: { product_id?: number; product?: string; limit?: number }, ctx: ToolContext) {
  const id = await resolveProductId(args);
  if (!id) return { found: false, products: [] };
  const recs = await engineFrequentlyBoughtTogether(id, Math.min(Math.max(Number(args.limit) || 4, 1), 8));
  return { found: true, productId: id, products: recs.map((r) => recOut(r, ctx.language)) };
}

async function getMyAccount(ctx: ToolContext) {
  const lang = ctx.language;
  if (!ctx.userId) {
    return { signedIn: false, message: L(lang, "Khách chưa đăng nhập. Mời đăng nhập tại /login để xem Xu, voucher, giỏ hàng và yêu thích.", "Not signed in. Ask the customer to sign in at /login to see points, vouchers, cart and wishlist.") };
  }
  const now = new Date();
  const [user, vouchers, cart, wishlist] = await Promise.all([
    prisma.user.findUnique({ where: { id: ctx.userId }, select: { name: true, points: true, lastCheckIn: true } }),
    prisma.uservoucher.findMany({
      where: { userId: ctx.userId, status: { not: "USED" }, coupon: { isActive: true, endDate: { gte: now } } },
      orderBy: { claimedAt: "desc" }, take: 10,
      select: { status: true, coupon: { select: { code: true, discountType: true, discountValue: true, minOrderValue: true, maxDiscount: true, endDate: true, startDate: true } } },
    }),
    prisma.cart.findUnique({
      where: { userId: ctx.userId },
      select: { items: { take: 20, select: { quantity: true, product: { select: { ...productSelect, isVisible: true, isDeleted: true } }, variant: { select: { weight: true, flavor: true, priceAdjustment: true } } } } },
    }),
    prisma.wishlist.findMany({
      where: { userId: ctx.userId, product: VISIBLE_PRODUCT_WHERE },
      orderBy: { createdAt: "desc" }, take: 10,
      select: { product: { select: productSelect } },
    }),
  ]);
  if (!user) return { signedIn: false };

  const cartRows = (cart?.items ?? []).filter((i) => i.product.isVisible && !i.product.isDeleted);
  const ids = [...cartRows.map((i) => i.product.id), ...wishlist.map((w) => w.product.id)];
  const flash = await getActiveFlashPrices(ids);
  const cartItems = cartRows.map((i) => {
    const unit = round2(effectivePrice(i.product, flash.get(i.product.id)) + (i.variant?.priceAdjustment ?? 0));
    return {
      name: productName(i.product, lang),
      url: productPath(i.product),
      option: [i.variant?.weight, i.variant?.flavor].filter(Boolean).join(" / ") || undefined,
      qty: i.quantity,
      unitPrice: unit,
      lineTotal: round2(unit * i.quantity),
      inStock: i.product.inventory >= i.quantity,
    };
  });
  const subtotal = round2(cartItems.reduce((s, i) => s + i.lineTotal, 0));
  const todayUtc = now.toISOString().slice(0, 10);
  return {
    signedIn: true,
    name: user.name ?? undefined,
    points: {
      balance: user.points,
      worthUsd: round2(user.points / POINTS_TO_DOLLAR_RATIO),
      rule: L(lang, `${POINTS_TO_DOLLAR_RATIO} Xu = $1 khi thanh toán; tích ${POINTS_PER_DOLLAR} Xu/$1`, `${POINTS_TO_DOLLAR_RATIO} points = $1 at checkout; earn ${POINTS_PER_DOLLAR} points per $1`),
      checkedInToday: user.lastCheckIn ? user.lastCheckIn.toISOString().slice(0, 10) === todayUtc : false,
      url: "/profile/points",
    },
    vouchers: vouchers
      .filter((v) => v.coupon.startDate <= now)
      .map((v) => ({
        code: v.coupon.code,
        discount: v.coupon.discountType.toUpperCase().startsWith("PERCENT") ? `${v.coupon.discountValue}%` : `$${v.coupon.discountValue}`,
        minOrder: v.coupon.minOrderValue || undefined,
        maxDiscount: v.coupon.maxDiscount ?? undefined,
        expires: v.coupon.endDate.toISOString().slice(0, 10),
        status: v.status,
      })),
    vouchersUrl: "/profile/vouchers",
    cart: {
      items: cartItems,
      subtotal,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD_USD,
      amountToFreeShipping: subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD_USD ? round2(FREE_SHIPPING_THRESHOLD_USD - subtotal) : 0,
      url: "/cart",
    },
    wishlist: wishlist.map((w) => summarizeProduct(w.product as ProductRow, lang, flash, 0)),
    wishlistUrl: "/profile/wishlist",
  };
}

// ─── Tool registry ───────────────────────────────────────────

export const SHOP_TOOLS: OpenAI.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "search_products",
      description: "Tìm sản phẩm trong kho LIKEFOOD theo từ khoá (tiếng Việt có/không dấu hoặc tiếng Anh), danh mục, khoảng giá, khuyến mãi. Dùng cho mọi câu hỏi về sản phẩm/giá. Search products by keyword (Vietnamese or English), category, price range, sale.",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "Từ khoá sản phẩm, vd 'khô cá lóc', 'mực', 'quà tết', 'dried squid'" },
          category: { type: "string", description: "Tên danh mục (filterName từ list_categories)" },
          min_price: { type: "number" },
          max_price: { type: "number", description: "Giá tối đa USD (giá thực trả)" },
          on_sale: { type: "boolean", description: "Chỉ sản phẩm đang giảm giá" },
          in_stock: { type: "boolean", description: "Chỉ sản phẩm còn hàng" },
          sort: { type: "string", enum: ["relevance", "price_asc", "price_desc", "rating", "best_selling", "newest"] },
          limit: { type: "integer", description: "1-15, mặc định 8" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_product_details",
      description: "Chi tiết đầy đủ 1 sản phẩm: mô tả theo ngôn ngữ của khách (nguồn gốc, đặc điểm, cách dùng, bảo quản, khối lượng), biến thể, thông số, đánh giá gần nhất, hỏi đáp. Luôn gọi khi khách hỏi nguồn gốc, hương vị, cách chế biến, bảo quản hay so sánh sản phẩm.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "integer", description: "ID sản phẩm (từ search_products)" },
          product: { type: "string", description: "Slug hoặc tên sản phẩm nếu không có ID" },
        },
      },
    },
  },
  {
    type: "function",
    function: { name: "get_best_sellers", description: "Sản phẩm bán chạy nhất còn hàng (có thể lọc theo danh mục).", parameters: { type: "object", properties: { category: { type: "string" }, limit: { type: "integer" } } } },
  },
  {
    type: "function",
    function: { name: "list_categories", description: "Danh sách danh mục sản phẩm và số lượng.", parameters: { type: "object", properties: {} } },
  },
  {
    type: "function",
    function: { name: "get_promotions", description: "Mã giảm giá công khai đang hiệu lực, flash sale, sản phẩm đang giảm giá (giá thực trả).", parameters: { type: "object", properties: {} } },
  },
  {
    type: "function",
    function: { name: "get_flash_sales", description: "Flash sale đang chạy/sắp tới: giá flash, giá thường, giới hạn suất (stockLimit), đã bán, còn lại, hết suất.", parameters: { type: "object", properties: {} } },
  },
  {
    type: "function",
    function: { name: "get_store_policies", description: "Thông tin cửa hàng & liên hệ, phí ship, miễn phí ship từ bao nhiêu, thanh toán, đổi trả, tích điểm, các trang chính sách.", parameters: { type: "object", properties: {} } },
  },
  {
    type: "function",
    function: {
      name: "search_knowledge",
      description: "Tìm trong kho kiến thức (cách bảo quản, chế biến, câu hỏi thường gặp) và bài viết blog. Không dùng để biết shop có bán sản phẩm nào.",
      parameters: { type: "object", properties: { query: { type: "string" } }, required: ["query"] },
    },
  },
  {
    type: "function",
    function: {
      name: "get_my_orders",
      description: "Đơn hàng của khách ĐANG ĐĂNG NHẬP (trạng thái, mã vận đơn, sản phẩm). Không xem được đơn của người khác.",
      parameters: { type: "object", properties: { order_id: { type: "integer", description: "Mã đơn cụ thể (tuỳ chọn)" } } },
    },
  },
  {
    type: "function",
    function: {
      name: "get_recommendations",
      description: "Gợi ý sản phẩm cá nhân hoá cho khách đang chat, dựa trên hành vi xem/tìm/mua, giỏ hàng, yêu thích (hoạt động cả khi chưa đăng nhập). Dùng khi khách hỏi 'gợi ý cho tôi', 'nên mua gì', 'có gì hợp với tôi'.",
      parameters: { type: "object", properties: { limit: { type: "integer", description: "1-12, mặc định 6" }, exclude_ids: { type: "array", items: { type: "integer" } } } },
    },
  },
  {
    type: "function",
    function: {
      name: "get_combo_suggestions",
      description: "Gợi ý combo sản phẩm kèm tổng giá. 3 cách: (1) need = nhu cầu tự do ('quà Tết cho bố mẹ', 'đồ nhậu cho 4 người') + budget USD; (2) product_id/product = combo đi kèm 1 sản phẩm; (3) không truyền gì = combo theo hành vi của khách.",
      parameters: {
        type: "object",
        properties: {
          need: { type: "string", description: "Nhu cầu/dịp bằng lời của khách" },
          budget: { type: "number", description: "Ngân sách tối đa USD" },
          product_id: { type: "integer" },
          product: { type: "string", description: "Tên hoặc slug sản phẩm nếu không có ID" },
          limit: { type: "integer", description: "1-5, mặc định 3" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_frequently_bought_together",
      description: "Sản phẩm thường được mua cùng một sản phẩm (từ đơn hàng thật).",
      parameters: { type: "object", properties: { product_id: { type: "integer" }, product: { type: "string" }, limit: { type: "integer" } } },
    },
  },
  {
    type: "function",
    function: {
      name: "get_my_account",
      description: "Tài khoản của khách ĐANG ĐĂNG NHẬP: số Xu và giá trị quy đổi, voucher đã lưu còn dùng được, giỏ hàng (giá hiện tại, còn thiếu bao nhiêu để freeship), danh sách yêu thích.",
      parameters: { type: "object", properties: {} },
    },
  },
];

export const TOOL_STATUS_LABEL: Record<string, { vi: string; en: string }> = {
  search_products: { vi: "Đang tìm sản phẩm…", en: "Searching products…" },
  get_product_details: { vi: "Đang xem chi tiết sản phẩm…", en: "Reading product details…" },
  get_best_sellers: { vi: "Đang xem sản phẩm bán chạy…", en: "Checking best sellers…" },
  list_categories: { vi: "Đang xem danh mục…", en: "Reading categories…" },
  get_promotions: { vi: "Đang kiểm tra khuyến mãi…", en: "Checking promotions…" },
  get_flash_sales: { vi: "Đang xem flash sale…", en: "Checking flash sales…" },
  get_store_policies: { vi: "Đang xem chính sách cửa hàng…", en: "Reading store policies…" },
  search_knowledge: { vi: "Đang tra cứu kiến thức…", en: "Looking up knowledge…" },
  get_my_orders: { vi: "Đang kiểm tra đơn hàng của bạn…", en: "Checking your orders…" },
  get_recommendations: { vi: "Đang chọn gợi ý dành riêng cho bạn…", en: "Picking suggestions for you…" },
  get_combo_suggestions: { vi: "Đang ghép combo phù hợp…", en: "Building a combo…" },
  get_frequently_bought_together: { vi: "Đang xem sản phẩm hay mua kèm…", en: "Checking items bought together…" },
  get_my_account: { vi: "Đang xem tài khoản của bạn…", en: "Checking your account…" },
};

export async function runShopTool(name: string, rawArgs: string, ctx: ToolContext): Promise<unknown> {
  let args: Record<string, unknown> = {};
  try { args = rawArgs ? JSON.parse(rawArgs) : {}; } catch { return { error: "invalid_arguments" }; }
  const lang = ctx.language;
  try {
    switch (name) {
      case "search_products": return await searchProducts(args, lang);
      case "get_product_details": return await getProductDetails(args as { product?: string; id?: number }, lang);
      case "get_best_sellers": return await getBestSellers(args, lang);
      case "list_categories": return await listCategories(lang);
      case "get_promotions": return await getPromotions(lang);
      case "get_flash_sales": return await getFlashSales(lang);
      case "get_store_policies": return await getStorePolicies(lang);
      case "search_knowledge": return await searchKnowledgeAndPosts({ query: String(args.query ?? "") }, ctx);
      case "get_my_orders": return await getMyOrders(args as { order_id?: number }, ctx);
      case "get_recommendations": return await getRecommendationsTool(args, ctx);
      case "get_combo_suggestions": return await getComboSuggestionsTool(args, ctx);
      case "get_frequently_bought_together": return await getFrequentlyBoughtTogetherTool(args, ctx);
      case "get_my_account": return await getMyAccount(ctx);
      default: return { error: `unknown_tool:${name}` };
    }
  } catch (e) {
    logger.error(`[SHOP_TOOLS] ${name} failed`, e as Error, { context: "shop-tools", tool: name, args: rawArgs.slice(0, 300) });
    return { error: "tool_failed" };
  }
}

/** Compact snapshot put in the system prompt so simple questions need no tool call. */
export async function buildCatalogSnapshot(lang: Lang = "vi"): Promise<string> {
  // The whole shelf (~100 short lines), grouped by category: the model never has to guess what the shop
  // sells, what it costs, or which group a product belongs to.
  const [{ rows, flash }, cats] = await Promise.all([loadCatalog(), listCategories(lang)]);
  const label = new Map(cats.categories.map((c) => [c.filterName, c.name]));
  const groups = new Map<string, ProductRow[]>();
  for (const p of rows) groups.set(p.category, [...(groups.get(p.category) ?? []), p]);
  return [...groups]
    .map(([category, items]) => {
      const lines = items
        .sort((a, b) => b.soldCount - a.soldCount)
        .map((p) => {
          const f = flash.get(p.id);
          const price = round2(effectivePrice(p, f));
          const was = price < p.price ? ` (${lang === "en" ? "was" : "gốc"} $${p.price})` : "";
          const isFlash = f && price < round2(regularEffectivePrice(p)) ? " [Flash Sale]" : "";
          const rating = p.ratingCount > 0 ? ` ⭐${p.ratingAvg.toFixed(1)}` : "";
          const stock = p.inventory <= 0 ? L(lang, " [HẾT HÀNG]", " [OUT OF STOCK]") : p.inventory < 10 ? L(lang, ` [còn ${p.inventory}]`, ` [${p.inventory} left]`) : "";
          return `- [${productName(p, lang)}](${productPath(p)}) — $${price}${was}${isFlash}${rating}${stock}`;
        });
      return `## ${label.get(category) ?? category} (${items.length})\n${lines.join("\n")}`;
    })
    .join("\n");
}

/**
 * True when the message names something in the catalog: a 2-word phrase found in a
 * product/category name (accent-insensitive), or a single accented word (≥3 letters)
 * found as a whole word in a name ("xoài", "sầu riêng", "kho muc", "xoai say").
 * Used by the scope guard so product questions without generic food words still pass.
 */
/** Words that appear in product names but say nothing about food on their own (places, generic words). */
const CATALOG_GENERIC_WORDS = new Set([
  "câu", "năm", "một", "nhà", "cung", "bắc", "nam", "tây", "đông", "hà", "nội", "sài", "gòn", "huế", "việt", "mỹ", "giang",
  "đồng", "miền", "nguyên", "chất", "tươi", "hòa", "tan", "ống", "tre", "thốt", "nốt", "đường", "tiếng", "lục", "ngạn",
  "phú", "quốc", "cà", "mau", "bến", "đà", "lạt", "nẵng", "trà", "vinh", "cần", "thơ", "sóc", "trăng", "hội", "an", "lớn", "nhỏ",
]);

export async function matchesCatalog(message: string): Promise<boolean> {
  return (await catalogMatcher())(message);
}

/** Synchronous matcher over the current catalog (see matchesCatalog). */
export async function catalogMatcher(): Promise<(message: string) => boolean> {
  const { rows } = await loadCatalog();
  const namesRaw = rows.map((p) => ` ${`${p.name} ${p.nameEn ?? ""} ${p.category}`.toLowerCase().normalize("NFC").replace(/[^\p{L}\p{N}\s]/gu, " ")} `);
  const namesFolded = namesRaw.map(stripAccents);
  return (message) => matchesNames(message, namesRaw, namesFolded);
}

function matchesNames(message: string, namesRaw: string[], namesFolded: string[]): boolean {
  const words = message.toLowerCase().normalize("NFC").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
  if (!words.length) return false;
  for (let i = 0; i + 1 < words.length; i++) {
    const a = words[i], b = words[i + 1];
    if (VI_STOPWORDS.has(a) || VI_STOPWORDS.has(b) || a.length < 2 || b.length < 2) continue;
    const phrase = ` ${stripAccents(a)} ${stripAccents(b)} `;
    if (namesFolded.some((n) => n.includes(phrase))) return true;
  }
  for (const w of words) {
    if (w.length < 3 || VI_STOPWORDS.has(w) || CATALOG_GENERIC_WORDS.has(w) || stripAccents(w) === w) continue;
    if (namesRaw.some((n) => n.includes(` ${w} `))) return true;
  }
  return false;
}

/**
 * Database-only product search used by the agent's fallback answers.
 * `strict`: keep only products whose NAME contains one of the meaningful query words,
 * so an unrelated sentence never comes back as "matching products".
 */
export async function fallbackSearchProducts(args: Parameters<typeof searchProducts>[0], lang: Lang = "vi", strict = false) {
  const res = await searchProducts(strict ? { ...args, limit: 15 } : args, lang);
  if (!strict || !args.query) return res;
  const terms = tokenize(args.query).filter((t) => t.length >= 2);
  if (!terms.length) return { ...res, products: [] };
  const hit = (name: string) => {
    const lower = ` ${name.toLowerCase().normalize("NFC").replace(/[^\p{L}\p{N}\s]/gu, " ")} `;
    const folded = stripAccents(lower);
    return terms.some((t) => (stripAccents(t) !== t ? lower.includes(` ${t} `) : folded.includes(` ${t} `)));
  };
  const products = res.products.filter((p) => hit(p.name)).slice(0, Math.min(Number(args.limit) || 5, 15));
  return { ...res, products };
}
