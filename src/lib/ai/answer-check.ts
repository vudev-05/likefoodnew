/**
 * LIKEFOOD — last check of an AI answer against the real catalog, before the customer keeps it.
 *
 *   1. A catalog product written without a link gets its link (so its card shows).
 *   2. A wrong price written right after a catalog product is replaced by the price to pay now.
 *   3. A list line selling a product that is not in the catalog is removed.
 *
 * Only the "**Name** — $price" pattern the assistant is told to use is touched; prose, recipes,
 * shipping fees, vouchers and combo totals are left alone.
 */

export interface ProductFact {
  names: string[];
  url: string;
  /** Price to pay now (flash sale / sale price included). */
  price: number;
  regularPrice?: number;
  /** Prices of the variants (other weights / flavours), also correct to quote. */
  variantPrices: number[];
}

export interface CheckedAnswer { text: string; linked: number; pricesFixed: number; removed: string[] }

const norm = (s: string) => s.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();
const LIST_LINE = /^\s*(?:[-*•]|\d+[.)])\s+/;
const NOT_A_PRODUCT = /\b(combo|set|voucher|coupon|total|shipping|delivery|gift box)\b|(?:^|\s)(quà|bộ|mã|phí|giao hàng|vận chuyển|tổng|tạm tính|thành tiền)(?:\s|$)/i;
const BOLD_NAME = /\*\*([^*[\]\n]{3,150})\*\*/g;
/** "[Name](url)** — $12.99 (gốc $15.99, -19%)": the price written right after a product link. */
const PRICE_AFTER_LINK =
  /(\]\((\/products\/[^)\s]+)\)(?:\*\*)?\s*(?:—|–|-|:)\s*(?:\*\*)?)\$(\d+(?:[.,]\d{1,2})?)((?:\*\*)?)(\s*\((?:gốc|giá gốc|was)[^)\n]*\)|\s*~~\$[\d.,]+~~)?/gi;

export function checkAnswer(text: string, products: ProductFact[], looksLikeProduct: (name: string) => boolean, lang: "vi" | "en"): CheckedAnswer {
  const byName = new Map<string, ProductFact>();
  const byUrl = new Map<string, ProductFact>();
  for (const p of products) {
    byUrl.set(p.url, p);
    for (const n of p.names) if (n) byName.set(norm(n), p);
  }
  const removed: string[] = [];
  let linked = 0;
  let pricesFixed = 0;

  // 1. Missing links (first mention of each product)
  const seen = new Set([...text.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]));
  let out = text.replace(BOLD_NAME, (full, name: string) => {
    const colon = /[:：]\s*$/.test(name);
    const label = name.replace(/[:：]\s*$/, "").trim();
    const p = byName.get(norm(label));
    if (!p || seen.has(p.url)) return full;
    seen.add(p.url);
    linked++;
    return `**[${label}](${p.url})**${colon ? ":" : ""}`;
  });

  // 2. Wrong prices
  out = out.replace(PRICE_AFTER_LINK, (full, head: string, url: string, amount: string, bold: string, old: string | undefined) => {
    const p = byUrl.get(url);
    if (!p) return full;
    const said = Number(amount.replace(",", "."));
    if ([p.price, ...p.variantPrices].some((v) => Math.abs(v - said) < 0.005)) return full;
    pricesFixed++;
    const was = p.regularPrice ? (lang === "en" ? ` (was $${p.regularPrice})` : ` (gốc $${p.regularPrice})`) : "";
    return `${head}$${p.price}${bold}${old || p.regularPrice ? was : ""}`;
  });

  // 3. Invented products
  const lines = out.split("\n");
  const kept: string[] = [];
  let dropping = false;
  for (const line of lines) {
    if (dropping && /^\s{2,}\S/.test(line) && !LIST_LINE.test(line)) continue; // rest of a removed item
    dropping = false;
    const m = LIST_LINE.test(line) ? line.match(/\*\*([^*[\]\n]{3,150})\*\*\s*(?:—|–|-|:)\s*(?:\*\*)?\$\d/) : null;
    const name = m?.[1].replace(/[:：]\s*$/, "").trim();
    if (name && !byName.has(norm(name)) && !NOT_A_PRODUCT.test(name) && looksLikeProduct(name)) {
      removed.push(name);
      dropping = true;
      continue;
    }
    kept.push(line);
  }
  return { text: kept.join("\n").replace(/\n{3,}/g, "\n\n").trim(), linked, pricesFixed, removed };
}
