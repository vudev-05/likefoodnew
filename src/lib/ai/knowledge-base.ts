/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 *
 * AI knowledge base (table `kien_thuc_ai`).
 *
 * Rules for the seed content below:
 *  - Only facts verified in the code (commerce.ts, checkout, policy pages, check-in/claim routes).
 *    Money/shipping numbers come from constants, never typed by hand.
 *  - Never claim that a product exists: the chatbot must use its search tools for products.
 *  - Bilingual: every entry has a vi and an en row.
 *  - Seeding is an idempotent upsert keyed by (category, question, language); known-wrong legacy
 *    rows are deactivated (not deleted) so admins can still inspect them.
 * The same content is applied to the database by prisma/sql/2026-12-16_ai_knowledge_refresh.sql.
 */

import type { AiKnowledge } from "@/generated/client";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import {
  DEFAULT_SHIPPING_FEE_USD,
  EXPRESS_SHIPPING_FEE_USD,
  FREE_SHIPPING_THRESHOLD_USD,
  POINTS_PER_DOLLAR,
  POINTS_TO_DOLLAR_RATIO,
} from "@/lib/commerce";

export type KnowledgeCategory =
  | "faq"
  | "policy"
  | "product"
  | "shipping"
  | "payment"
  | "return"
  | "account"
  | "promotion"
  | "order"
  | "general"
  | "support"
  | "membership"
  | "gift"
  | "nutrition"
  | "usage"
  | "storage"
  | "origin"
  | "allergy"
  | "bulk"
  | "corporate";

export interface KnowledgeItem {
  id: number;
  category: KnowledgeCategory;
  question?: string;
  answer: string;
  keywords?: string[];
  language: "vi" | "en" | "both";
  priority: number;
  isActive: boolean;
}

export type SeedKnowledge = Omit<KnowledgeItem, "id" | "isActive" | "language"> & { language: "vi" | "en" };

const SHIP = DEFAULT_SHIPPING_FEE_USD;
const EXP = EXPRESS_SHIPPING_FEE_USD;
const FREE = FREE_SHIPPING_THRESHOLD_USD;

/** Verified, bilingual store knowledge. Products are intentionally absent. */
export const DEFAULT_KNOWLEDGE: SeedKnowledge[] = [
  // ── Shipping ──
  {
    category: "shipping", language: "vi", priority: 10,
    question: "LIKEFOOD giao hàng ở đâu và mất bao lâu?",
    answer: `LIKEFOOD giao hàng trong nước Mỹ (50 bang; Hawaii, Alaska và các đảo có thể cần thêm 2–3 ngày làm việc). Không giao quốc tế. Đơn được chuẩn bị trong khoảng 24 giờ làm việc; đơn đặt sau 15:00 (giờ EST) hoặc cuối tuần sẽ được xử lý vào ngày làm việc kế tiếp. Giao tiêu chuẩn 3–5 ngày làm việc, giao nhanh (Express) 1–2 ngày làm việc. Xem thêm: /policies/shipping.`,
    keywords: ["giao hang", "ship", "van chuyen", "bao lau", "thoi gian giao", "hawaii", "alaska", "quoc te"],
  },
  {
    category: "shipping", language: "en", priority: 10,
    question: "Where does LIKEFOOD ship and how long does it take?",
    answer: `LIKEFOOD ships within the United States (all 50 states; Hawaii, Alaska and islands may need 2–3 extra business days). No international shipping. Orders are prepared within about 24 business hours; orders placed after 3:00 PM EST or on weekends are processed the next business day. Standard delivery takes 3–5 business days, Express 1–2 business days. More: /policies/shipping.`,
    keywords: ["shipping", "delivery", "how long", "delivery time", "hawaii", "alaska", "international"],
  },
  {
    category: "shipping", language: "vi", priority: 10,
    question: "Phí vận chuyển là bao nhiêu? Khi nào được miễn phí ship?",
    answer: `Phí giao hàng: tiêu chuẩn $${SHIP}, giao nhanh (Express) $${EXP}, nhận tại cửa hàng (Omaha, NE) miễn phí. Đơn có tiền hàng từ $${FREE} trở lên được miễn phí vận chuyển. Phí chính xác luôn hiển thị ở trang thanh toán.`,
    keywords: ["phi ship", "phi van chuyen", "mien phi ship", "freeship", "free ship", "express", "nhan tai cua hang"],
  },
  {
    category: "shipping", language: "en", priority: 10,
    question: "How much is shipping? When is shipping free?",
    answer: `Shipping fees: Standard $${SHIP}, Express $${EXP}, in-store pickup (Omaha, NE) is free. Orders with a merchandise subtotal of $${FREE} or more ship free. The exact fee is always shown at checkout.`,
    keywords: ["shipping fee", "shipping cost", "free shipping", "express", "pickup"],
  },
  // ── Payment ──
  {
    category: "payment", language: "vi", priority: 10,
    question: "LIKEFOOD hỗ trợ những phương thức thanh toán nào?",
    answer: "Có 3 cách thanh toán: (1) thẻ Visa/Mastercard/American Express qua trang thanh toán bảo mật của Stripe; (2) chuyển khoản MB Bank bằng mã VietQR (số tiền quy đổi sang VND); (3) thanh toán khi nhận hàng (COD). LIKEFOOD không hỗ trợ PayPal. Cần đăng nhập để thanh toán.",
    keywords: ["thanh toan", "the", "stripe", "visa", "mb bank", "chuyen khoan", "cod", "paypal"],
  },
  {
    category: "payment", language: "en", priority: 10,
    question: "What payment methods do you accept?",
    answer: "Three ways to pay: (1) Visa/Mastercard/American Express cards on Stripe's secure checkout page; (2) MB Bank transfer via VietQR code (amount converted to VND); (3) cash on delivery (COD). PayPal is not supported. You need to sign in to check out.",
    keywords: ["payment", "pay", "card", "stripe", "visa", "bank transfer", "cod", "paypal"],
  },
  // ── Returns ──
  {
    category: "return", language: "vi", priority: 10,
    question: "Chính sách đổi trả, hoàn tiền như thế nào?",
    answer: "Gửi yêu cầu trong vòng 48 giờ kể từ khi nhận hàng, kèm ảnh/video mở hộp. Được hỗ trợ khi: sản phẩm lỗi/hư/hết hạn, hư hỏng do vận chuyển, giao sai/thiếu, không đúng mô tả. Không áp dụng khi: không hợp khẩu vị, đã mở/dùng quá 10%, quá 48 giờ, bảo quản sai cách. Gửi yêu cầu ở trang chi tiết đơn → \"Yêu cầu hoàn tiền\"; tiền hoàn về phương thức thanh toán ban đầu trong 5–7 ngày làm việc. Xem: /policies/return.",
    keywords: ["doi tra", "hoan tien", "tra hang", "hu hong", "giao sai", "refund", "48 gio"],
  },
  {
    category: "return", language: "en", priority: 10,
    question: "What is your return and refund policy?",
    answer: "Submit a request within 48 hours of delivery with unboxing photos/videos. Covered: defective/spoiled/expired items, shipping damage, wrong or missing items, not as described. Not covered: taste preference, opened/used more than 10%, after 48 hours, improper storage. Request it from the order detail page → \"Request refund\"; refunds go back to the original payment method within 5–7 business days. See /policies/return.",
    keywords: ["return", "refund", "damaged", "wrong item", "exchange", "48 hours"],
  },
  // ── Orders ──
  {
    category: "order", language: "vi", priority: 9,
    question: "Theo dõi đơn hàng ở đâu? Có huỷ đơn được không?",
    answer: "Đăng nhập rồi vào /profile/orders để xem trạng thái, mã vận đơn và hãng vận chuyển (khi đơn đã gửi). Bạn tự huỷ được khi đơn ở trạng thái Chờ xác nhận, Đã xác nhận hoặc Đang đóng gói (cần nêu lý do). Đơn đã thanh toán cần liên hệ shop để được hoàn tiền.",
    keywords: ["theo doi don", "tracking", "ma van don", "huy don", "trang thai don", "don hang"],
  },
  {
    category: "order", language: "en", priority: 9,
    question: "How do I track or cancel my order?",
    answer: "Sign in and open /profile/orders to see the status, tracking number and carrier (once shipped). You can cancel it yourself while it is Pending, Confirmed or Processing (a reason is required). For paid orders, contact the shop about the refund.",
    keywords: ["track order", "tracking", "cancel order", "order status", "orders"],
  },
  // ── Loyalty points (Xu) ──
  {
    category: "membership", language: "vi", priority: 9,
    question: "Tích Xu (điểm thưởng) và dùng Xu như thế nào?",
    answer: `Tích ${POINTS_PER_DOLLAR} Xu cho mỗi $1 tiền hàng (cộng khi đơn đã thanh toán được xác nhận). Khi thanh toán, ${POINTS_TO_DOLLAR_RATIO} Xu = giảm $1. Điểm danh mỗi ngày: thứ 2–6 +10 Xu, thứ 7 +20 Xu, Chủ nhật +50 Xu. Mốc Xu đổi voucher (mỗi mốc 1 lần, không trừ Xu): 200 Xu → giảm $3; 300 Xu → giảm 10% (tối đa $5); 500 Xu → giảm 20% (tối đa $8); 1000 Xu → giảm 40% (tối đa $10). Xem: /profile/points.`,
    keywords: ["xu", "diem thuong", "tich diem", "diem danh", "check in", "doi xu", "loyalty"],
  },
  {
    category: "membership", language: "en", priority: 9,
    question: "How do loyalty points (Xu) work?",
    answer: `Earn ${POINTS_PER_DOLLAR} points (Xu) per $1 of merchandise (added once a paid order is confirmed). At checkout, ${POINTS_TO_DOLLAR_RATIO} points = $1 off. Daily check-in: Mon–Fri +10, Sat +20, Sun +50 points. Point milestones unlock vouchers (once each, points are not deducted): 200 → $3 off; 300 → 10% off (max $5); 500 → 20% off (max $8); 1000 → 40% off (max $10). See /profile/points.`,
    keywords: ["points", "xu", "loyalty", "rewards", "check in", "redeem"],
  },
  // ── Vouchers ──
  {
    category: "promotion", language: "vi", priority: 9,
    question: "Dùng mã giảm giá / voucher như thế nào?",
    answer: "Lưu voucher tại /vouchers (ví voucher ở /profile/vouchers). Ở trang thanh toán, voucher tốt nhất đã lưu được tự chọn; bạn có thể chọn voucher khác hoặc nhập mã. Mỗi mã có điều kiện riêng (đơn tối thiểu, mức giảm tối đa, hạn dùng). Mã đang hiệu lực: hỏi trợ lý hoặc xem trang Voucher.",
    keywords: ["ma giam gia", "voucher", "coupon", "khuyen mai", "nhap ma"],
  },
  {
    category: "promotion", language: "en", priority: 9,
    question: "How do I use a discount code or voucher?",
    answer: "Save vouchers at /vouchers (your wallet is /profile/vouchers). At checkout the best saved voucher is picked automatically; you can choose another one or type a code. Each code has its own conditions (minimum order, maximum discount, expiry). For codes active right now, ask the assistant or check the Vouchers page.",
    keywords: ["discount code", "voucher", "coupon", "promo code", "promotion"],
  },
  // ── Gifts / wholesale ──
  {
    category: "gift", language: "vi", priority: 8,
    question: "Có gói quà hoặc mua sỉ không?",
    answer: "LIKEFOOD hiện không có dịch vụ gói quà và không có bảng giá sỉ riêng. Bạn có thể ghi lời nhắn quà tặng ở ô ghi chú khi thanh toán (tối đa 500 ký tự). Đơn số lượng lớn vui lòng liên hệ qua /contact.",
    keywords: ["goi qua", "qua bieu", "qua tang", "mua si", "gia si", "so luong lon"],
  },
  {
    category: "gift", language: "en", priority: 8,
    question: "Do you offer gift wrapping or wholesale prices?",
    answer: "LIKEFOOD currently has no gift-wrapping service and no separate wholesale price list. You can write a gift message in the order notes at checkout (up to 500 characters). For large orders, please reach out via /contact.",
    keywords: ["gift wrap", "gift", "wholesale", "bulk", "large order"],
  },
  // ── Storage (general food knowledge, no product claims) ──
  {
    category: "storage", language: "vi", priority: 7,
    question: "Bảo quản đồ khô (cá khô, mực, tôm khô) thế nào?",
    answer: "Hướng dẫn chung: để nơi khô ráo, thoáng mát, tránh ánh nắng; sau khi mở gói thì bọc kín (túi zip/hút chân không) và cất ngăn mát hoặc ngăn đá để giữ mùi vị và tránh ẩm mốc. Luôn ưu tiên hướng dẫn bảo quản và hạn dùng ghi trên bao bì/trang sản phẩm.",
    keywords: ["bao quan", "do kho", "ca kho", "muc kho", "tom kho", "ngan da", "am moc"],
  },
  {
    category: "storage", language: "en", priority: 7,
    question: "How should I store dried seafood and dried foods?",
    answer: "General guidance: keep in a cool, dry place away from sunlight; once opened, seal tightly (zip bag or vacuum) and refrigerate or freeze to keep the flavor and prevent mold. Always follow the storage instructions and expiry date on the package/product page.",
    keywords: ["storage", "store", "dried fish", "dried squid", "dried shrimp", "freezer", "mold"],
  },
  // ── Account / support ──
  {
    category: "account", language: "vi", priority: 7,
    question: "Đăng nhập, tài khoản và liên hệ hỗ trợ?",
    answer: "Đăng nhập bằng email + mật khẩu, link đăng nhập qua email hoặc Google; quên mật khẩu tại /forgot-password. Hỗ trợ: trang /contact, hoặc trong khung chat bấm \"Kết nối nhân viên hỗ trợ\" (cần đăng nhập). Câu hỏi thường gặp: /faq.",
    keywords: ["dang nhap", "tai khoan", "quen mat khau", "lien he", "ho tro", "nhan vien"],
  },
  {
    category: "account", language: "en", priority: 7,
    question: "Signing in, my account and contacting support?",
    answer: "Sign in with email + password, an email sign-in link, or Google; reset your password at /forgot-password. Support: the /contact page, or in this chat tap \"Talk to support staff\" (sign-in required). FAQ: /faq.",
    keywords: ["login", "sign in", "account", "forgot password", "contact", "support"],
  },
];

/** Legacy seed rows (ids 1–18 in the original DB) that contain wrong or unverifiable claims. */
export const LEGACY_INCORRECT_QUESTIONS: string[] = [
  "LIKEFOOD có giao hàng toàn quốc Mỹ không?",
  "Does LIKEFOOD ship nationwide in the US?",
  "Làm thế nào để được miễn phí vận chuyển?",
  "Tôm khô Cà Mau có bị tẩm phẩm màu không?",
  "Are the dried shrimps artificially colored?",
  "Hạt điều Bình Phước có tốt cho người ăn kiêng không?",
  "Khi nào tôi nhận được đơn hàng?",
  "Tôi có thể theo dõi đơn hàng (tracking) ở đâu?",
  "LIKEFOOD hỗ trợ những phương thức thanh toán nào?",
  "What payment methods do you accept?",
  "Chính sách đổi trả hàng như thế nào?",
  "What is your return and refund policy?",
  "Làm thế nào để sử dụng mã giảm giá?",
  "Chính sách tích lũy điểm thưởng như thế nào?",
  "Tôi muốn mua sỉ đặc sản làm quà biếu số lượng lớn?",
  "Do you offer wholesale prices for bulk orders?",
  "Cách bảo quản mực khô và tôm khô tốt nhất?",
  "Đặc sản của LIKEFOOD có nguồn gốc từ đâu?",
];

// ─── Search ──────────────────────────────────────────────────

const fold = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

const STOP = new Set([
  "la", "gi", "co", "khong", "nhu", "the", "nao", "cua", "cho", "toi", "minh", "ban", "va", "o", "dau", "duoc",
  "the", "a", "an", "is", "are", "do", "does", "you", "i", "my", "how", "what", "to", "of", "and", "or", "can", "in",
]);

function terms(q: string): string[] {
  return fold(q).replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));
}

/**
 * Token-based search over active rows (the table is small, so scoring happens in memory).
 * Rows in the requested language (or "both") only.
 */
export async function searchKnowledge(
  query: string,
  language?: "vi" | "en",
  limit = 5
): Promise<KnowledgeItem[]> {
  try {
    const q = (query || "").trim();
    if (q.length < 2) return [];
    const toks = terms(q);
    if (toks.length === 0) return [];
    const rows = await prisma.aiKnowledge.findMany({
      where: { isActive: true, ...(language ? { language: { in: [language, "both"] } } : {}) },
      take: 500,
    });
    const phrase = toks.join(" ");
    const scored = rows
      .map((r) => {
        const kw = fold(r.keywords ?? "");
        const qu = fold(r.question ?? "");
        const an = fold(r.answer);
        let score = 0;
        if (kw.includes(phrase) || qu.includes(phrase)) score += 6;
        for (const t of toks) {
          if (kw.includes(t)) score += 3;
          if (qu.includes(t)) score += 2;
          if (an.includes(t)) score += 1;
        }
        return { r, score: score > 0 ? score + r.priority / 10 : 0 };
      })
      .filter((x) => x.score >= 3)
      .sort((a, b) => b.score - a.score)
      .slice(0, Math.min(Math.max(limit, 1), 20));
    return scored.map((x) => formatKnowledge(x.r));
  } catch (error) {
    logger.error("searchKnowledge error", error as Error);
    return [];
  }
}

export async function getKnowledgeByCategory(
  category: KnowledgeCategory,
  language?: "vi" | "en",
  limit = 10
): Promise<KnowledgeItem[]> {
  try {
    const results = await prisma.aiKnowledge.findMany({
      where: {
        category,
        isActive: true,
        ...(language ? { language: { in: [language, "both"] } } : {}),
      },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
      take: Math.min(Math.max(limit, 1), 50),
    });

    return results.map(formatKnowledge);
  } catch (error) {
    logger.error("getKnowledgeByCategory error", error as Error);
    return [];
  }
}

export async function getAnswer(query: string, language: "vi" | "en" = "vi"): Promise<string | null> {
  const [best] = await searchKnowledge(query, language, 1);
  return best?.answer ?? null;
}

/**
 * Idempotent upsert of the verified knowledge, keyed by (category, question, language).
 * Also deactivates the known-wrong legacy rows. Throws on failure so the caller can report it.
 */
export async function seedKnowledgeBase(): Promise<{ created: number; updated: number; deactivated: number }> {
  let created = 0;
  let updated = 0;
  for (const item of DEFAULT_KNOWLEDGE) {
    const data = {
      answer: item.answer,
      keywords: (item.keywords ?? []).join(", ").slice(0, 190),
      priority: item.priority,
      isActive: true,
    };
    const existing = await prisma.aiKnowledge.findFirst({
      where: { category: item.category, question: item.question, language: item.language },
      select: { id: true },
    });
    if (existing) {
      await prisma.aiKnowledge.update({ where: { id: existing.id }, data });
      updated++;
    } else {
      await prisma.aiKnowledge.create({
        data: { ...data, category: item.category, question: item.question, language: item.language },
      });
      created++;
    }
  }
  const seededKeys = new Set(DEFAULT_KNOWLEDGE.map((k) => `${k.category}|${k.language}|${k.question}`));
  const legacy = await prisma.aiKnowledge.findMany({
    where: { isActive: true, question: { in: LEGACY_INCORRECT_QUESTIONS } },
    select: { id: true, category: true, language: true, question: true },
  });
  const toDeactivate = legacy.filter((r) => !seededKeys.has(`${r.category}|${r.language}|${r.question}`)).map((r) => r.id);
  if (toDeactivate.length) {
    await prisma.aiKnowledge.updateMany({ where: { id: { in: toDeactivate } }, data: { isActive: false } });
  }
  logger.info(`[KNOWLEDGE] seed: ${created} created, ${updated} updated, ${toDeactivate.length} legacy rows deactivated`);
  return { created, updated, deactivated: toDeactivate.length };
}

function formatKnowledge(item: AiKnowledge): KnowledgeItem {
  return {
    id: item.id,
    category: item.category as KnowledgeCategory,
    question: item.question ?? undefined,
    answer: item.answer,
    keywords: item.keywords ? item.keywords.split(",").map((keyword) => keyword.trim()).filter(Boolean) : undefined,
    language: item.language as "vi" | "en" | "both",
    priority: item.priority,
    isActive: item.isActive,
  };
}
