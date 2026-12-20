/**
 * LIKEFOOD - Server-side language helpers for API routes.
 *
 * The site stores the visitor's choice in the `language` cookie ("vi" | "en"), set by
 * LanguageProvider. API routes use it to answer in the customer's language:
 *
 *   const lang = getRequestLanguage(req);
 *   return NextResponse.json({ error: tr(lang, "Giỏ hàng trống", "Your cart is empty") }, { status: 400 });
 */

import { cookies } from "next/headers";

export type Lang = "vi" | "en";

function parseLang(cookieHeader: string | null | undefined, acceptLanguage?: string | null): Lang {
    const m = cookieHeader?.match(/(?:^|;\s*)language=(vi|en)\b/);
    if (m) return m[1] as Lang;
    if (acceptLanguage && /^\s*en\b/i.test(acceptLanguage)) return "en";
    return "vi";
}

/** Language of an incoming request: `language` cookie, then Accept-Language, default "vi". */
export function getRequestLanguage(req: Request | { headers: Headers }): Lang {
    return parseLang(req.headers.get("cookie"), req.headers.get("accept-language"));
}

/** Same as getRequestLanguage, for code without the Request object (server components, route helpers). */
export async function getServerLanguage(): Promise<Lang> {
    try {
        const store = await cookies();
        const v = store.get("language")?.value;
        return v === "en" ? "en" : "vi";
    } catch {
        return "vi";
    }
}

/** Pick the Vietnamese or English text. */
export function tr(lang: Lang, vi: string, en: string): string {
    return lang === "en" ? en : vi;
}
