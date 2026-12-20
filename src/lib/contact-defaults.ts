/**
 * LIKEFOOD - Default store contact details (client- and server-safe).
 *
 * The live values come from the admin settings (systemsetting keys
 * contact_email / contact_phone / contact_address, exposed publicly as
 * SITE_SUPPORT_EMAIL / SITE_SUPPORT_PHONE / SITE_ADDRESS). These defaults are
 * only the fallback used before settings load or when the DB is unavailable,
 * and the single place to change them in code.
 */

/** Ignore unset or template values such as "your-support-email@gmail.com". */
function envValue(v: string | undefined): string | undefined {
  const t = (v || "").trim();
  if (!t || /your[-_ ]|example\.com|changeme|xxx/i.test(t)) return undefined;
  return t;
}

export const DEFAULT_CONTACT = {
  email: envValue(process.env.NEXT_PUBLIC_SITE_SUPPORT_EMAIL) || "tranquocvu3011@gmail.com",
  phone: envValue(process.env.NEXT_PUBLIC_SITE_SUPPORT_PHONE) || "+1 402-315-8105",
  address: envValue(process.env.NEXT_PUBLIC_SITE_ADDRESS) || "Omaha, NE 68136, United States",
} as const;

/** "+1 402-315-8105" -> "+14023158105" for tel: links */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** Payment methods actually offered at checkout (see components/checkout/ShippingForm.tsx). */
export const PAYMENT_METHODS_TEXT = {
  vi: "Thẻ quốc tế Visa, Mastercard, American Express (thanh toán bảo mật qua Stripe), chuyển khoản ngân hàng MB Bank bằng mã QR, và thanh toán tiền mặt khi nhận hàng (COD).",
  en: "International cards — Visa, Mastercard, American Express (securely processed by Stripe), MB Bank transfer via QR code, and cash on delivery (COD).",
} as const;
