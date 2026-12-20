/**
 * LIKEFOOD - One-click unsubscribe from product-interest / marketing emails.
 * GET  shows a confirmation page (and unsubscribes), POST supports RFC 8058 one-click.
 */

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { verifyUnsubscribeToken } from "@/lib/ai/lead-scoring";

async function unsubscribe(req: NextRequest): Promise<boolean> {
    const userId = Number.parseInt(req.nextUrl.searchParams.get("u") || "", 10);
    const token = req.nextUrl.searchParams.get("t") || "";
    if (!Number.isInteger(userId) || userId <= 0 || !verifyUnsubscribeToken(userId, token)) return false;

    const user = await prisma.user.findUnique({ where: { id: userId }, select: { notificationPreferences: true } });
    if (!user) return false;
    let prefs: Record<string, unknown> = {};
    try {
        prefs = user.notificationPreferences ? (JSON.parse(user.notificationPreferences) as Record<string, unknown>) : {};
    } catch {
        prefs = {};
    }
    const email = (prefs.email && typeof prefs.email === "object" ? prefs.email : {}) as Record<string, unknown>;
    prefs = { ...prefs, marketing: false, email: { ...email, promotions: false, recommendations: false } };
    await prisma.user.update({ where: { id: userId }, data: { notificationPreferences: JSON.stringify(prefs) } });
    logger.info("[MARKETING] User unsubscribed", { userId });
    return true;
}

function page(ok: boolean): string {
    const vi = ok
        ? "Bạn đã hủy nhận email gợi ý sản phẩm từ LIKEFOOD. Bạn vẫn nhận email về đơn hàng."
        : "Liên kết hủy đăng ký không hợp lệ hoặc đã hết hạn.";
    const en = ok
        ? "You have unsubscribed from LIKEFOOD product suggestion emails. You will still receive order emails."
        : "This unsubscribe link is invalid or has expired.";
    return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LIKEFOOD</title></head>
<body style="font-family:Arial,sans-serif;background:#f8fafc;margin:0;padding:48px 16px;">
<div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:32px;text-align:center;">
<h1 style="color:#059669;margin:0 0 16px;font-size:22px;">LIKEFOOD</h1>
<p style="color:#111827;">${vi}</p><p style="color:#6b7280;">${en}</p>
<p style="margin-top:24px;"><a href="/" style="display:inline-block;background:#10b981;color:#fff;padding:10px 20px;border-radius:12px;text-decoration:none;font-weight:bold;">LIKEFOOD</a></p>
</div></body></html>`;
}

export async function GET(req: NextRequest) {
    let ok = false;
    try {
        ok = await unsubscribe(req);
    } catch (error) {
        logger.error("[MARKETING] Unsubscribe failed", error as Error);
    }
    return new NextResponse(page(ok), { status: ok ? 200 : 400, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

export async function POST(req: NextRequest) {
    try {
        const ok = await unsubscribe(req);
        return NextResponse.json({ success: ok }, { status: ok ? 200 : 400 });
    } catch (error) {
        logger.error("[MARKETING] Unsubscribe failed", error as Error);
        return NextResponse.json({ success: false }, { status: 500 });
    }
}
