/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { isAdminRole } from "@/lib/roles";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

import { logger } from "@/lib/logger";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
// Whitelist of allowed setting keys — prevents arbitrary key injection into systemsetting
const ALLOWED_SETTING_KEYS = new Set([
    "site_name", "site_description", "site_logo", "site_favicon",
    "contact_email", "contact_phone", "contact_address",
    "shipping_fee", "free_shipping_threshold", "tax_rate",
    "maintenance_mode", "maintenance_message",
    "smtp_host", "smtp_port", "smtp_user", "smtp_pass", "smtp_from",
    "facebook_url", "instagram_url", "tiktok_url", "youtube_url",
    "points_per_order", "points_redemption_rate",
    "checkin_points", "referral_points",
    "meta_title", "meta_description", "meta_keywords",
    "announcement_bar", "announcement_text", "announcement_text_en",
    // Payment settings
    "payment_cod_enabled", "payment_bank_enabled", "payment_momo_enabled",
    "payment_paypal_enabled", "payment_stripe_enabled", "zalo_pay_enabled",
    "bank_name", "bank_account_name", "bank_account_number",
    "bank_qr_image_url", "momo_qr_image_url", "paypal_client_id", "zalo_pay_qr_url",
    // Security
    "security_captcha_enabled",
    "turnstile_site_key",
    "turnstile_secret_key",
    // ===== CONNECTIONS / INTEGRATIONS =====
    // Database (Docker)
    "db_host", "db_port", "db_name", "db_user", "db_password",
    // Redis
    "redis_url", "redis_password",
    // Rate Limiting (Upstash)
    "upstash_redis_rest_url", "upstash_redis_rest_token",
    // AI / OpenAI
    "openai_api_key",
    // Telegram
    "telegram_bot_token", "telegram_chat_id",
    // Stripe
    "stripe_secret_key", "stripe_webhook_secret", "stripe_publishable_key",
    // PayPal
    "paypal_client_id", "paypal_client_secret",
    // MoMo
    "momo_partner_code", "momo_access_key", "momo_secret_key",
    // Sentry
    "sentry_org", "sentry_project", "sentry_auth_token", "sentry_dsn",
    // Cloudflare
    "cloudflare_api_token", "cloudflare_zone_id",
    // Google OAuth
    "google_client_id", "google_client_secret",
    // AWS S3
    "aws_s3_bucket", "aws_access_key_id", "aws_secret_access_key", "aws_region",
    // Analytics
    "ga_tracking_id", "fb_pixel_id", "gtm_id",
    // Health check
    "health_secret",
    // ===== CMS / CONTENT =====
    // Hero banner
    "HERO_TITLE", "HERO_SUBTITLE", "HERO_CTA_TEXT", "HERO_CTA_LINK", "HERO_IMAGE_URL",
    // Stats counters
    "STAT_PRODUCTS_COUNT", "STAT_CATEGORIES_COUNT", "STAT_SUPPORT_TEXT", "STAT_SUPPORT_TEXT_EN", "STAT_ORDERS_COUNT",
    // Navigation & footer
    "NAV_PRIMARY_LINKS", "FOOTER_LINK_GROUPS",
    // Static pages content
    "ABOUT_STORY_TEXT", "ABOUT_STORY_TEXT_EN", "SHIPPING_POLICY_CONTENT", "PRIVACY_POLICY_CONTENT", "TERMS_OF_SERVICE_CONTENT",
    // Banners text
    "BANNER_TITLE", "BANNER_SUBTITLE", "BANNER_CTA",
    // Announcement
    "announcement_bar_text", "announcement_bar_enabled",
    // ===== MBBANK / THUEAPI.PRO =====
    "mbbank_account_number", "mbbank_account_name", "mbbank_enabled",
    "thueapi_token", "thueapi_webhook_secret",
    "usd_to_vnd_rate",
    // VNPay settings
    "vnpay_tmn_code", "vnpay_hash_secret", "vnpay_enabled",
    // Store address
    "store_address", "store_maps_url",
    // SMS (Twilio) / bank webhook
    "sms_twilio_sid", "sms_twilio_token", "sms_twilio_from",
    "bank_webhook_secret",
]);

/**
 * Secret settings: never returned in clear text by GET. Any whitelisted key whose name looks like a
 * credential is treated as secret as well (see isSecretKey).
 */
const SECRET_SETTING_KEYS = new Set([
    "smtp_pass",
    "stripe_secret_key", "stripe_webhook_secret",
    "openai_api_key",
    "db_password", "redis_password",
    "upstash_redis_rest_token",
    "telegram_bot_token",
    "paypal_client_secret",
    "momo_access_key", "momo_secret_key",
    "sentry_auth_token",
    "cloudflare_api_token",
    "google_client_secret",
    "aws_access_key_id", "aws_secret_access_key",
    "health_secret",
    "thueapi_token", "thueapi_webhook_secret",
    "vnpay_hash_secret",
    "turnstile_secret_key",
    "sms_twilio_token",
    "bank_webhook_secret",
]);

const SECRET_NAME_RE = /(secret|password|passwd|_pass$|token|api_key|access_key|private)/i;
/** A value that came back from GET (masked) — must never be written back over the stored secret. */
const MASKED_VALUE_RE = /[•*]{3,}/;
/** Optional body field listing secret keys the admin explicitly wants to clear. */
const CLEAR_SECRETS_FIELD = "__clearSecrets";

function isSecretKey(key: string): boolean {
    return SECRET_SETTING_KEYS.has(key) || SECRET_NAME_RE.test(key);
}

export type MaskedSecret = { set: true; last4: string | null; masked: string };

function maskSecret(value: string): MaskedSecret {
    // Only reveal the last 4 characters when the secret is long enough for that to be harmless.
    const last4 = value.length >= 12 ? value.slice(-4) : null;
    return { set: true, last4, masked: last4 ? `••••${last4}` : "••••" };
}

function toStoredString(value: unknown): string | null {
    if (value === null || value === undefined) return null;
    if (typeof value === "string") return value;
    if (typeof value === "number" || typeof value === "boolean") return String(value);
    if (typeof value === "object") return JSON.stringify(value);
    return null;
}


export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdminRole(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Only whitelisted keys — internal rows (abandoned_cart_*, stripe_event:*, ...) are never exposed.
        const settings = await prisma.systemsetting.findMany({
            where: { key: { in: [...ALLOWED_SETTING_KEYS] } },
        });
        const settingsMap: Record<string, string | MaskedSecret> = {};
        for (const { key, value } of settings) {
            if (isSecretKey(key)) {
                // Unset/empty secrets are simply omitted.
                if (value) settingsMap[key] = maskSecret(value);
            } else {
                settingsMap[key] = value;
            }
        }

        return NextResponse.json(settingsMap);
    } catch (error) {
        logger.error("[SETTINGS_GET]", error as Error, { context: "settings-api" });
        return NextResponse.json({ error: "Internal Error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const lang = getRequestLanguage(req);
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdminRole(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json().catch(() => null);
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return NextResponse.json({ error: tr(lang, "Dữ liệu không hợp lệ", "Invalid data") }, { status: 400 });
        }

        const rawClear = (body as Record<string, unknown>)[CLEAR_SECRETS_FIELD];
        const clearKeys = new Set(
            (Array.isArray(rawClear) ? rawClear : [])
                .filter((k): k is string => typeof k === "string" && ALLOWED_SETTING_KEYS.has(k) && isSecretKey(k))
        );

        const ignored: string[] = [];   // unknown keys (not saved)
        const unchanged: string[] = []; // secrets sent masked/empty — stored value kept
        const writes: Array<{ key: string; value: string }> = [];

        for (const [key, value] of Object.entries(body as Record<string, unknown>)) {
            if (key === CLEAR_SECRETS_FIELD) continue;
            if (!ALLOWED_SETTING_KEYS.has(key)) {
                ignored.push(key);
                continue;
            }
            if (clearKeys.has(key)) continue; // handled below
            const strValue = toStoredString(value);
            if (strValue === null) {
                unchanged.push(key);
                continue;
            }
            if (isSecretKey(key)) {
                const trimmed = strValue.trim();
                // Never overwrite a stored secret with its mask, and only clear via __clearSecrets.
                if (!trimmed || MASKED_VALUE_RE.test(trimmed) || typeof value === "object") {
                    unchanged.push(key);
                    continue;
                }
                writes.push({ key, value: trimmed.slice(0, 5000) });
                continue;
            }
            // Cap value length to prevent large payload abuse
            writes.push({ key, value: strValue.slice(0, 5000) });
        }

        if (ignored.length > 0) {
            logger.warn("[SETTINGS_POST] Ignored unknown setting keys", { context: "settings-api", keys: ignored.join(",") });
        }

        await prisma.$transaction([
            ...writes.map(({ key, value }) =>
                prisma.systemsetting.upsert({
                    where: { key },
                    update: { value },
                    create: { key, value },
                })
            ),
            ...(clearKeys.size > 0
                ? [prisma.systemsetting.deleteMany({ where: { key: { in: [...clearKeys] } } })]
                : []),
        ]);

        return NextResponse.json({
            success: true,
            saved: writes.map((w) => w.key),
            cleared: [...clearKeys],
            unchanged,
            ignored,
            ...(ignored.length > 0 && {
                message: tr(lang, `Đã bỏ qua các khóa không hỗ trợ: ${ignored.join(", ")}`, `Ignored unsupported keys: ${ignored.join(", ")}`),
            }),
        });
    } catch (error) {
        logger.error("[SETTINGS_POST]", error as Error, { context: "settings-api" });
        return NextResponse.json({ error: tr(lang, "Không thể lưu cài đặt", "Could not save settings") }, { status: 500 });
    }
}
