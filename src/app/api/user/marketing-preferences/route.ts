/**
 * LIKEFOOD - Customer marketing preferences (current user only).
 *
 * GET  → { emailMarketing, smsMarketing, phone, phoneValid, smsConsentAt }
 * PUT  { emailMarketing?: boolean, smsMarketing?: boolean }
 *
 * Email promotions are opt-out (default on). SMS promotions are strictly opt-in:
 * turning them on records the consent time and the phone number it applies to,
 * and requires a real phone number on the account.
 */
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { getRequestLanguage, tr } from "@/lib/i18n/server";
import { allowsMarketingEmail, allowsMarketingSms, normalizePhone } from "@/lib/marketing/reachability";

type Prefs = Record<string, unknown> & {
    marketing?: boolean;
    email?: unknown;
    sms?: { enabled?: boolean; promotions?: boolean; orderUpdates?: boolean; consentAt?: string | null; consentPhone?: string | null };
};

function parse(raw: string | null): Prefs {
    if (!raw) return {};
    try {
        const p = JSON.parse(raw);
        return p && typeof p === "object" ? (p as Prefs) : {};
    } catch {
        return {};
    }
}

async function currentUserId(): Promise<number | null> {
    const session = await getServerSession(authOptions);
    const id = Number((session?.user as { id?: string | number } | undefined)?.id);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function view(user: { phone: string | null; notificationPreferences: string | null }) {
    const prefs = parse(user.notificationPreferences);
    const phone = normalizePhone(user.phone);
    return {
        emailMarketing: allowsMarketingEmail(user.notificationPreferences),
        smsMarketing: allowsMarketingSms(user.notificationPreferences),
        phone: user.phone || null,
        phoneValid: "e164" in phone,
        smsConsentAt: prefs.sms?.consentAt ?? null,
    };
}

export async function GET() {
    const userId = await currentUserId();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { phone: true, notificationPreferences: true } });
    if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(view(user));
}

export async function PUT(req: NextRequest) {
    const lang = await getRequestLanguage(req);
    const userId = await currentUserId();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    try {
        const body = (await req.json().catch(() => ({}))) as { emailMarketing?: unknown; smsMarketing?: unknown };
        const user = await prisma.user.findUnique({ where: { id: userId }, select: { phone: true, notificationPreferences: true } });
        if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
        const prefs = parse(user.notificationPreferences);
        const emailObj = (prefs.email && typeof prefs.email === "object" ? prefs.email : {}) as Record<string, unknown>;

        if (typeof body.emailMarketing === "boolean") {
            prefs.email = { ...emailObj, promotions: body.emailMarketing, recommendations: body.emailMarketing, flashSales: body.emailMarketing };
            if (body.emailMarketing) prefs.marketing = true;
        }
        if (typeof body.smsMarketing === "boolean") {
            if (body.smsMarketing) {
                const phone = normalizePhone(user.phone);
                if (!("e164" in phone)) {
                    return NextResponse.json(
                        { error: tr(lang, "Vui lòng cập nhật số điện thoại hợp lệ (Mỹ hoặc Việt Nam) trước khi bật SMS.", "Please add a valid US or Vietnam phone number before enabling SMS.") },
                        { status: 400 }
                    );
                }
                prefs.sms = { ...(prefs.sms ?? {}), enabled: true, promotions: true, consentAt: new Date().toISOString(), consentPhone: phone.e164 };
                prefs.marketing = true;
            } else {
                prefs.sms = { ...(prefs.sms ?? {}), promotions: false, consentAt: null, consentPhone: null };
            }
        }
        // A global opt-out stays only while both channels are off.
        if (prefs.marketing === false && (allowsMarketingSms(JSON.stringify(prefs)) || body.emailMarketing === true)) prefs.marketing = true;

        const saved = JSON.stringify(prefs);
        await prisma.user.update({ where: { id: userId }, data: { notificationPreferences: saved } });
        return NextResponse.json(view({ phone: user.phone, notificationPreferences: saved }));
    } catch (error) {
        logger.error("marketing-preferences update failed", error as Error, { userId });
        return NextResponse.json({ error: tr(lang, "Không lưu được tùy chọn", "Could not save preferences") }, { status: 500 });
    }
}
