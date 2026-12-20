/**
 * LIKEFOOD - Bank transfer webhook (SePay / Casso / VietQR bots …).
 *
 * SECURITY: every request must carry the shared secret (BANK_WEBHOOK_SECRET env, or the
 * `bank_webhook_secret` system setting). Accepted forms:
 *   - header `x-webhook-secret: <secret>`
 *   - header `Authorization: Bearer <secret>` or `Authorization: Apikey <secret>` (SePay)
 *   - header `secure-token: <secret>` (Casso)
 *   - header `x-signature: <hex HMAC-SHA256(raw body, secret)>`
 * No secret configured, or a wrong one -> 401 and nothing is read from / written to the DB.
 *
 * Payload (JSON): { "amount": 250000, "content": "LIKEFOOD 123", "reference": "FT2501...", "method": "BANK" }
 *   amount is in VND (bank transfer). "LIKEFOOD <orderId>" / "DH<orderId>" pays an order,
 *   "LIKEFOOD NAP <userId>" tops up a wallet (converted to USD with the shop's VND rate).
 * Each bank reference is processed once (idempotent).
 */

import crypto from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { getSystemSettingTrimmed } from "@/lib/system-settings";
import { confirmMbbankOrder, getMbbankConfig } from "@/lib/payments/mbbank";
import { extractOrderId } from "@/lib/payments/mbbank-match";

export const dynamic = "force-dynamic";

async function getWebhookSecret(): Promise<string> {
    const fromEnv = (process.env.BANK_WEBHOOK_SECRET || "").trim();
    if (fromEnv) return fromEnv;
    return (await getSystemSettingTrimmed("bank_webhook_secret")) || "";
}

function safeEqual(a: string, b: string): boolean {
    const ab = Buffer.from(a);
    const bb = Buffer.from(b);
    return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

function isAuthorized(req: Request, rawBody: string, secret: string): boolean {
    const h = req.headers;
    const auth = (h.get("authorization") || "").trim();
    const bearer = auth.replace(/^(Bearer|Apikey)\s+/i, "");
    const candidates = [h.get("x-webhook-secret"), h.get("secure-token"), auth && bearer !== auth ? bearer : null];
    if (candidates.some((c) => typeof c === "string" && c.length > 0 && safeEqual(c.trim(), secret))) return true;
    const sig = (h.get("x-signature") || "").trim().toLowerCase().replace(/^sha256=/, "");
    if (sig) {
        const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
        return safeEqual(sig, expected);
    }
    return false;
}

export async function POST(req: Request) {
    try {
        const secret = await getWebhookSecret();
        const rawBody = await req.text();
        if (!secret || secret.length < 16 || !isAuthorized(req, rawBody, secret)) {
            logger.warn("[BANK_WEBHOOK] rejected unauthorized request", { configured: Boolean(secret) });
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        let body: Record<string, unknown>;
        try {
            body = JSON.parse(rawBody) as Record<string, unknown>;
        } catch {
            return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
        }
        const amount = Number(body.amount);
        const content = typeof body.content === "string" ? body.content.slice(0, 500) : "";
        const reference = typeof body.reference === "string" || typeof body.reference === "number" ? String(body.reference).trim().slice(0, 100) : "";
        const method = String(body.method || "BANK").toUpperCase().slice(0, 20);
        if (!Number.isFinite(amount) || amount <= 0 || !content || !reference) {
            return NextResponse.json({ error: "Missing or invalid fields" }, { status: 400 });
        }
        logger.info(`[BANK_WEBHOOK] transaction ${reference} | ${content} | ${amount}`);

        // Top-up first: "LIKEFOOD NAP 12" must not be read as an order number.
        const topupMatch = content.match(/LIKEFOOD\s*NAP\s*(\d+)/i);
        if (topupMatch) return await handleUserTopup(Number(topupMatch[1]), amount, reference, method);

        const orderId = extractOrderId(content);
        if (orderId) {
            const { rate } = await getMbbankConfig();
            // Same rules as the MB Bank checker: exact order id in the description, amount >= expected VND,
            // one bank reference can pay only one order, points awarded once.
            const result = await confirmMbbankOrder(orderId, [{ transactionID: reference, amount, description: content, type: "IN" }], rate);
            if (result.status === "NOT_FOUND") return NextResponse.json({ error: `Order #${orderId} not found` }, { status: 404 });
            if (result.status === "PENDING") {
                return NextResponse.json({ success: false, status: "AMOUNT_TOO_LOW_OR_USED", expectedVnd: result.expectedVnd }, { status: 409 });
            }
            return NextResponse.json({ success: true, status: "PAID", alreadyPaid: Boolean(result.alreadyPaid) });
        }

        logger.warn("[BANK_WEBHOOK] unrecognized transfer content", { reference, content });
        return NextResponse.json({ error: "Unrecognized transaction content" }, { status: 400 });
    } catch (error) {
        logger.error("[BANK_WEBHOOK] Error handling bank webhook", error as Error, { context: "bank-webhook" });
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

/** Wallet top-up. Bank amount is VND; the wallet balance is USD. Idempotent per bank reference. */
async function handleUserTopup(userId: number, amountVnd: number, reference: string, method: string) {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!user) return NextResponse.json({ error: `User #${userId} not found` }, { status: 404 });

    const { rate } = await getMbbankConfig();
    const usd = Math.floor((amountVnd / (rate > 0 ? rate : 25000)) * 100) / 100;
    if (usd <= 0) return NextResponse.json({ error: "Amount too small" }, { status: 400 });
    const ref = `TOPUP_${reference}`;

    const applied = await prisma.$transaction(async (tx) => {
        const used = await tx.transaction.findUnique({ where: { reference: ref } });
        if (used) return false;
        await tx.transaction.create({
            data: { userId, amount: usd, type: "DEPOSIT", status: "SUCCESS", method, reference: ref, note: `Nạp tiền ${amountVnd.toLocaleString("vi-VN")}đ` },
        });
        await tx.user.update({ where: { id: userId }, data: { balance: { increment: usd } } });
        return true;
    });

    return NextResponse.json({ success: true, alreadyProcessed: !applied, credited: applied ? usd : 0 });
}
