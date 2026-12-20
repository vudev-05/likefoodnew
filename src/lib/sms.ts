/**
 * LIKEFOOD - SMS sending (Twilio REST API, no SDK).
 *
 * Configure in Admin > AI > Khách tiêu biểu (system settings sms_twilio_sid,
 * sms_twilio_token, sms_twilio_from) or env TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN /
 * TWILIO_FROM_NUMBER. When nothing is configured, nothing is sent.
 * Twilio handles STOP/UNSUBSCRIBE replies automatically for opted-out numbers.
 */
import { getSystemSettingTrimmed } from "@/lib/system-settings";
import { logger } from "@/lib/logger";

const PLACEHOLDER_RE = /your[-_ ]|example|changeme|xxx/i;
const clean = (v: string | undefined) => {
    const t = (v || "").trim();
    return t && !PLACEHOLDER_RE.test(t) ? t : "";
};

async function getSmsConfig() {
    const [sid, token, from] = await Promise.all([
        getSystemSettingTrimmed("sms_twilio_sid"),
        getSystemSettingTrimmed("sms_twilio_token"),
        getSystemSettingTrimmed("sms_twilio_from"),
    ]);
    return {
        sid: clean(sid) || clean(process.env.TWILIO_ACCOUNT_SID),
        token: clean(token) || clean(process.env.TWILIO_AUTH_TOKEN),
        from: clean(from) || clean(process.env.TWILIO_FROM_NUMBER),
    };
}

export async function isSmsConfigured(): Promise<boolean> {
    const c = await getSmsConfig();
    return Boolean(c.sid && c.token && c.from);
}

/** Send one SMS. Never throws. */
export async function sendSms(toE164: string, body: string): Promise<{ success: boolean; error?: string; id?: string }> {
    const c = await getSmsConfig();
    if (!c.sid || !c.token || !c.from) return { success: false, error: "sms_not_configured" };
    try {
        const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(c.sid)}/Messages.json`, {
            method: "POST",
            headers: {
                Authorization: `Basic ${Buffer.from(`${c.sid}:${c.token}`).toString("base64")}`,
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({ To: toE164, From: c.from, Body: body.slice(0, 600) }).toString(),
            signal: AbortSignal.timeout(15_000),
        });
        const data = (await res.json().catch(() => ({}))) as { sid?: string; message?: string; code?: number };
        if (!res.ok) return { success: false, error: `${res.status} ${data.code ?? ""} ${data.message ?? ""}`.trim() };
        return { success: true, id: data.sid };
    } catch (error) {
        logger.error("[SMS] send failed", error as Error);
        return { success: false, error: error instanceof Error ? error.message : String(error) };
    }
}
