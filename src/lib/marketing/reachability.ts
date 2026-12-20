/**
 * LIKEFOOD - Can this customer really be reached for marketing?
 *
 * Email: real mailbox = valid syntax, not a demo/test/reserved domain, not a
 *   disposable inbox, and proven by email verification OR a real (non-cancelled) order.
 * Phone: a real, dialable number in E.164 (US/Canada +1 or Vietnam +84), not an
 *   obvious placeholder (555-01xx, repeated or sequential digits).
 * Consent: marketing email is opt-out (unsubscribe link, profile toggle);
 *   marketing SMS is strictly opt-in (US TCPA): only with an explicit "yes".
 */
import { isDemoEmail } from "@/lib/reviews/demo";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const RESERVED_DOMAIN_RE = /(^|\.)(example\.(com|net|org)|test|example|invalid|localhost|local)$/i;
const DISPOSABLE_DOMAINS = new Set([
    "mailinator.com", "guerrillamail.com", "10minutemail.com", "tempmail.com", "temp-mail.org", "yopmail.com",
    "trashmail.com", "sharklasers.com", "getnada.com", "dispostable.com", "maildrop.cc", "fakeinbox.com",
    "throwawaymail.com", "mintemail.com", "emailondeck.com", "mohmal.com",
]);

export type EmailUnreachableReason = "missing" | "invalid" | "demo" | "test_domain" | "disposable" | "unverified";
export type PhoneUnreachableReason = "missing" | "invalid" | "placeholder" | "unsupported_country";

export function emailReachability(
    email: string | null | undefined,
    proof: { emailVerified: boolean; hasRealOrder: boolean }
): { ok: true } | { ok: false; reason: EmailUnreachableReason } {
    const e = (email || "").trim().toLowerCase();
    if (!e) return { ok: false, reason: "missing" };
    if (!EMAIL_RE.test(e)) return { ok: false, reason: "invalid" };
    if (isDemoEmail(e)) return { ok: false, reason: "demo" };
    const domain = e.split("@")[1] ?? "";
    if (RESERVED_DOMAIN_RE.test(domain)) return { ok: false, reason: "test_domain" };
    if (DISPOSABLE_DOMAINS.has(domain)) return { ok: false, reason: "disposable" };
    if (!proof.emailVerified && !proof.hasRealOrder) return { ok: false, reason: "unverified" };
    return { ok: true };
}

/** Normalise to E.164; null when it cannot be a real US/CA or VN number. */
export function normalizePhone(raw: string | null | undefined): { e164: string } | { error: PhoneUnreachableReason } {
    const s = (raw || "").trim();
    if (!s) return { error: "missing" };
    let digits = s.replace(/[^\d+]/g, "");
    if (digits.startsWith("00")) digits = `+${digits.slice(2)}`;
    let e164: string;
    if (digits.startsWith("+")) e164 = digits;
    else if (/^1\d{10}$/.test(digits)) e164 = `+${digits}`;
    else if (/^\d{10}$/.test(digits) && !digits.startsWith("0")) e164 = `+1${digits}`; // US local
    else if (/^0\d{9}$/.test(digits)) e164 = `+84${digits.slice(1)}`; // VN local 0xxxxxxxxx
    else return { error: "invalid" };

    if (e164.startsWith("+1")) {
        if (!/^\+1[2-9]\d{2}[2-9]\d{6}$/.test(e164)) return { error: "invalid" };
        const local = e164.slice(2);
        if (/^\d{3}55501\d{2}$/.test(local) || /^\d{3}555\d{4}$/.test(local)) return { error: "placeholder" };
    } else if (e164.startsWith("+84")) {
        if (!/^\+84[35789]\d{8}$/.test(e164)) return { error: "invalid" };
    } else {
        return { error: "unsupported_country" };
    }
    const national = e164.replace(/^\+(1|84)/, "");
    if (/^(\d)\1+$/.test(national) || /0123456789|1234567890|9876543210/.test(national)) return { error: "placeholder" };
    return { e164 };
}

interface StoredPrefs {
    marketing?: boolean;
    email?: boolean | { promotions?: boolean; recommendations?: boolean };
    sms?: { enabled?: boolean; promotions?: boolean; consentAt?: string };
}

function parsePrefs(raw: string | null | undefined): StoredPrefs | null {
    if (!raw) return null;
    try {
        return JSON.parse(raw) as StoredPrefs;
    } catch {
        return null;
    }
}

/** Marketing email is allowed unless the customer opted out anywhere. */
export function allowsMarketingEmail(prefsRaw: string | null | undefined): boolean {
    const p = parsePrefs(prefsRaw);
    if (!p) return true;
    if (p.marketing === false) return false;
    if (p.email === false) return false;
    if (typeof p.email === "object" && p.email && (p.email.promotions === false || p.email.recommendations === false)) return false;
    return true;
}

/** Marketing SMS only with explicit opt-in (sms.enabled && sms.promotions === true). */
export function allowsMarketingSms(prefsRaw: string | null | undefined): boolean {
    const p = parsePrefs(prefsRaw);
    if (!p || p.marketing === false) return false;
    return p.sms?.enabled === true && p.sms?.promotions === true;
}
