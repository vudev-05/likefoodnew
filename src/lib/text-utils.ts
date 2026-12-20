/**
 * LIKEFOOD — Shared Text Utilities
 * Hàm tiện ích dùng chung: detect language, escape HTML, etc.
 * Copyright (c) 2026 LIKEFOOD Team
 */

// ─── Language Detection ──────────────────────────────────────

/** Unaccented Vietnamese words that are rare or absent in English text (weight 1 each, 2 for strong ones). */
const VI_WORDS: Record<string, number> = {
  khong: 2, ko: 1, toi: 2, minh: 2, ban: 1, mua: 2, gia: 1, bao: 1, nhieu: 2, duoc: 2, cho: 1, muon: 2, tim: 1,
  co: 1, la: 1, gi: 2, nao: 2, nhe: 2, nha: 1, voi: 2, cua: 2, nhung: 2, cac: 2, nay: 1, kia: 1, roi: 1,
  chua: 2, dau: 1, sao: 1, the: 0, lam: 1, giup: 2, xin: 2, chao: 2, cam: 1, on: 0, oi: 2, a: 0, ak: 1, vay: 2,
  hang: 1, don: 1, giao: 2, ship: 0, san: 1, pham: 2, qua: 1, tet: 1, re: 1, ngon: 2, mon: 1, an: 0, uong: 2,
  kho: 1, ca: 0, tom: 0, muc: 2, banh: 2, mut: 1, keo: 1, nuoc: 2, mam: 2, tra: 0, phe: 2, thanh: 1, toan: 2,
  khuyen: 2, mai: 0, giam: 2, ma: 0, tien: 2, dong: 1, nhanh: 2, chi: 1, anh: 0, em: 1, shop: 0, hoi: 1,
  tu: 0, van: 1, gioi: 2, thieu: 2, nguoi: 2, ngay: 2, hom: 2, bay: 1, gio: 1, luc: 1, cai: 2, mot: 2, hai: 0,
  nen: 2, thi: 1, dc: 2, k: 1, j: 1, hok: 2, hem: 2, duong: 1, ngot: 2, cay: 1, man: 0,
};

/** Common English function words. */
const EN_WORDS = new Set([
  "the", "a", "an", "is", "are", "was", "were", "do", "does", "did", "you", "your", "i", "me", "my", "we", "our",
  "have", "has", "what", "which", "where", "when", "how", "why", "who", "can", "could", "would", "should", "will",
  "to", "of", "in", "on", "for", "with", "and", "or", "but", "this", "that", "these", "those", "it", "its",
  "please", "thanks", "thank", "hello", "hi", "hey", "want", "need", "buy", "price", "cost", "much", "many",
  "any", "some", "there", "here", "about", "from", "under", "over", "than", "dried", "order", "shipping",
  "delivery", "discount", "code", "coupon", "free", "cheap", "best", "good", "recommend", "gift", "tea",
  "coffee", "fish", "squid", "shrimp", "snack", "snacks", "spicy", "sweet", "be", "if", "not", "no", "yes",
]);

/**
 * Detect if text is Vietnamese or English.
 * 1. Any Vietnamese diacritic (or đ) → "vi".
 * 2. Otherwise score unaccented Vietnamese words against English function words; ties → "en"
 *    when at least one English word is present, else "vi" (the shop's default language).
 */
export function detectLanguage(text: string): "vi" | "en" {
  const lower = (text || "").normalize("NFC").toLowerCase().trim();
  if (!lower) return "vi";

  if (/[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/u.test(lower)) return "vi";

  const words = lower.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  if (words.length === 0) return "vi";
  let vi = 0;
  let en = 0;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (EN_WORDS.has(w)) en += 1;
    else vi += VI_WORDS[w] ?? 0;
    // Strong unaccented Vietnamese bigrams
    const bi = i + 1 < words.length ? `${w} ${words[i + 1]}` : "";
    if (bi && /^(bao nhieu|the nao|o dau|khi nao|co khong|duoc khong|san pham|don hang|giao hang|thanh toan|khuyen mai|giam gia|ma giam|qua tet|dac san|cam on|xin chao|nhu the|lam sao|ra sao|tu van|goi y)$/.test(bi)) vi += 3;
  }
  if (vi > en) return "vi";
  if (en > 0) return "en";
  return "vi";
}

// ─── HTML Escaping ───────────────────────────────────────────

/**
 * Escape HTML special characters to prevent XSS.
 * Used in Telegram messages, emails, and notifications.
 */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
