/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { isAdminRole } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../../lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { z } from "zod";
import { isSmtpConfigured, sendMarketingEmail } from "@/lib/mail";
import { allowsMarketingEmail } from "@/lib/marketing/reachability";
import { unsubscribeToken } from "@/lib/ai/lead-scoring";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

const broadcastSchema = z.object({
    title: z.string().trim().min(1, "Title bắt buộc").max(200, "Title tối đa 200 ký tự"),
    message: z.string().trim().min(1, "Message bắt buộc").max(2000, "Message tối đa 2000 ký tự"),
    titleEn: z.string().max(200).optional().nullable(),
    messageEn: z.string().max(2000).optional().nullable(),
    // Absolute http(s) URL or a site-relative path ("/vouchers")
    link: z
        .string()
        .trim()
        .refine((v) => /^\/(?!\/)/.test(v) || /^https?:\/\//i.test(v), "Link phải là URL http(s) hoặc đường dẫn bắt đầu bằng /")
        .optional()
        .nullable(),
    channelInApp: z.boolean().default(true),
    channelEmail: z.boolean().default(false),
    /** promotional (default) respects marketing opt-out for email; service = account/service notices */
    kind: z.enum(["promotional", "service"]).default("promotional"),
});

function escapeHtml(s: string): string {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function appUrl(): string {
    return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export async function POST(req: NextRequest) {
    const lang = getRequestLanguage(req);
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdminRole(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        const body = await req.json().catch(() => ({}));
        const parsed = broadcastSchema.safeParse(body);
        if (!parsed.success) {
            return NextResponse.json(
                { error: tr(lang, "Dữ liệu không hợp lệ", "Invalid data"), details: parsed.error.flatten().fieldErrors },
                { status: 400 }
            );
        }
        const { title, message, titleEn, messageEn, link, channelInApp, channelEmail, kind } = parsed.data;

        if (!channelInApp && !channelEmail) {
            return NextResponse.json({ error: tr(lang, "Chọn ít nhất một kênh gửi", "Pick at least one channel") }, { status: 400 });
        }

        // Check SMTP BEFORE creating anything, so a failed email broadcast never leaves
        // half-sent in-app notifications behind.
        if (channelEmail && !(await isSmtpConfigured())) {
            return NextResponse.json(
                { error: tr(lang, "SMTP chưa được cấu hình. Vui lòng cấu hình SMTP trong phần cài đặt.", "SMTP is not configured. Please configure SMTP in settings.") },
                { status: 400 }
            );
        }

        // Customers only — admin accounts never receive broadcasts
        const users = await prisma.user.findMany({
            where: { role: { notIn: ["ADMIN", "SUPER_ADMIN"] } },
            select: {
                id: true,
                email: true,
                emailVerified: true,
                name: true,
                notificationPreferences: true,
            },
        });

        const userIds = users.map((u) => u.id);
        const linkValue = link || null;

        // Create in-app notifications in batches of 500
        if (channelInApp && userIds.length > 0) {
            const CHUNK_SIZE = 500;
            for (let i = 0; i < userIds.length; i += CHUNK_SIZE) {
                const chunk = userIds.slice(i, i + CHUNK_SIZE);
                await prisma.notification.createMany({
                    data: chunk.map((userId) => ({
                        userId,
                        type: kind === "promotional" ? "promo" : "system",
                        title,
                        message,
                        titleEn: titleEn || null,
                        messageEn: messageEn || null,
                        link: linkValue,
                        isRead: false,
                        createdAt: new Date(),
                    })),
                });
            }
        }

        if (!channelEmail) {
            return NextResponse.json({ success: true, kind, inApp: { total: channelInApp ? userIds.length : 0 } });
        }

        // ── Email ──
        const verifiedUsers = users.filter((u) => u.email && u.emailVerified);
        const recipients = kind === "promotional"
            ? verifiedUsers.filter((u) => allowsMarketingEmail(u.notificationPreferences))
            : verifiedUsers;
        const skippedOptOut = verifiedUsers.length - recipients.length;

        const base = appUrl();
        const href = linkValue ? (linkValue.startsWith("/") ? `${base}${linkValue}` : linkValue) : null;
        const safeTitle = escapeHtml(title);
        const safeMessage = escapeHtml(message).replace(/\n/g, "<br/>");

        const EMAIL_BATCH_SIZE = 50;
        const EMAIL_DELAY_MS = 1000; // delay between batches to avoid SMTP throttling
        let successCount = 0;
        let failCount = 0;

        for (let i = 0; i < recipients.length; i += EMAIL_BATCH_SIZE) {
            const batch = recipients.slice(i, i + EMAIL_BATCH_SIZE);
            const results = await Promise.allSettled(
                batch.map((user) => {
                    const unsubscribeUrl = kind === "promotional"
                        ? `${base}/api/marketing/unsubscribe?u=${user.id}&t=${unsubscribeToken(user.id)}`
                        : undefined;
                    return sendMarketingEmail(user.email!, {
                        subject: `[LIKEFOOD] ${title}`,
                        html: `
                            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e1e1e1; border-radius: 10px;">
                                <div style="text-align: center; margin-bottom: 20px;">
                                    <h1 style="color: #10b981; margin: 0;">LIKEFOOD</h1>
                                    <p style="color: #6b7280; font-size: 14px;">Tinh hoa đặc sản Việt Nam</p>
                                </div>
                                <div style="background-color: #f9fafb; padding: 30px; border-radius: 8px;">
                                    <h2 style="color: #111827; margin-bottom: 10px;">${safeTitle}</h2>
                                    <p style="color: #4b5563; margin-bottom: 20px; line-height: 1.6;">${safeMessage}</p>
                                    ${href ? `<p style="text-align: center; margin-top: 20px;"><a href="${escapeHtml(href)}" style="display: inline-block; background: #10b981; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold;">Xem chi tiết</a></p>` : ""}
                                </div>
                                <div style="text-align: center; margin-top: 20px; color: #9ca3af; font-size: 12px;">
                                    ${unsubscribeUrl ? `<p><a href="${escapeHtml(unsubscribeUrl)}" style="color: #9ca3af;">Hủy nhận email khuyến mãi / Unsubscribe</a></p>` : ""}
                                    &copy; 2026 LIKEFOOD Team. All rights reserved.
                                </div>
                            </div>
                        `,
                    }, unsubscribeUrl);
                })
            );

            results.forEach((r) => {
                if (r.status === "fulfilled" && r.value.success) successCount++;
                else failCount++;
            });

            if (i + EMAIL_BATCH_SIZE < recipients.length) {
                await new Promise((resolve) => setTimeout(resolve, EMAIL_DELAY_MS));
            }
        }

        logger.info(`Email broadcast completed: ${successCount} sent, ${failCount} failed`, {
            context: "admin-broadcast-email",
            total: recipients.length,
            success: successCount,
            failed: failCount,
            skippedOptOut,
        });

        return NextResponse.json({
            success: true,
            kind,
            inApp: { total: channelInApp ? userIds.length : 0 },
            email: { total: recipients.length, success: successCount, failed: failCount, skippedOptOut },
        });
    } catch (error) {
        logger.error("Admin broadcast notification error", error as Error, {
            context: "admin-broadcast",
        });
        return NextResponse.json({ error: tr(lang, "Không thể gửi thông báo", "Failed to send broadcast") }, { status: 500 });
    }
}
