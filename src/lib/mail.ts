/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import nodemailer from "nodemailer";
import { logger } from "./logger";
import { getSystemSettingTrimmed } from "@/lib/system-settings";

import { escapeHtml } from "@/lib/text-utils";
import type { Lang } from "@/lib/i18n/server";
import {
    buildNewsletterWelcomeEmail,
    buildOrderConfirmationEmail,
    buildReviewInviteEmail,
    buildSuspiciousLoginEmail,
    buildVerificationEmail,
} from "@/lib/email/templates";
import type { ReviewInviteItem } from "@/lib/email/templates";

async function getMailTransporter() {
    const host = (await getSystemSettingTrimmed("smtp_host")) || process.env.SMTP_HOST || "smtp.gmail.com";
    const portRaw = (await getSystemSettingTrimmed("smtp_port")) || process.env.SMTP_PORT || "587";
    const user = (await getSystemSettingTrimmed("smtp_user")) || process.env.SMTP_USER || "";
    const pass = (await getSystemSettingTrimmed("smtp_pass")) || process.env.SMTP_PASS || "";
    const port = Number.parseInt(portRaw, 10);
    const safePort = Number.isFinite(port) ? port : 587;

    return nodemailer.createTransport({
        host,
        port: safePort,
        secure: String(safePort) === "465",
        auth: user && pass ? { user, pass } : undefined,
    });
}

async function getMailFrom(): Promise<string | undefined> {
    const from = (await getSystemSettingTrimmed("smtp_from")) || process.env.SMTP_FROM;
    return from || undefined;
}

async function getContactInbox(): Promise<string | undefined> {
    const inbox = (await getSystemSettingTrimmed("contact_inbox")) || process.env.CONTACT_INBOX;
    return inbox || undefined;
}

export const sendVerificationEmail = async (
    email: string,
    otp: string,
    type: "VERIFY" | "PASSWORD_RESET" | "2FA" | "MAGIC_LINK" = "VERIFY",
    magicUrl?: string,
    verifyUrl?: string,
    lang?: Lang
) => {
    logger.info(`[MAIL SEND] Attempting to send ${type} to ${email}`);
    const transporter = await getMailTransporter();

    const { subject, html } = buildVerificationEmail(otp, type, magicUrl, verifyUrl, lang);

    const mailOptions = {
        from: await getMailFrom(),
        to: email,
        subject,
        html,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        logger.info(`[MAIL SUCCESS] ID: ${info.messageId} - To: ${email}`);
        return { success: true };
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Unknown mail error";
        logger.error(`[MAIL ERROR] ${message}`, error as Error, { email, smtpHost: process.env.SMTP_HOST });

        // --- DEVELOPMENT FALLBACK ---
        if (process.env.NODE_ENV === "development") {
            console.log("\n--- DEVELOPMENT MAIL FALLBACK ---");
            console.log(`To: ${email}`);
            console.log(`Type: ${type}`);
            console.log(`OTP Code: ${otp}`);
            if (verifyUrl) console.log(`Verify URL: ${verifyUrl}`);
            console.log("---------------------------------\n");
            return { success: true };
        }
        // --- END DEVELOPMENT FALLBACK ---

        return { success: false, error: message };
    }
};

interface ContactPayload {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
}

export const sendContactEmail = async (payload: ContactPayload) => {
    const { name, email, phone, subject, message } = payload;

    logger.info(`[MAIL SEND] Contact message from ${email}`);
    const transporter = await getMailTransporter();

    const mailOptions = {
        from: await getMailFrom(),
        to: (await getContactInbox()) || (await getMailFrom()) || email,
        replyTo: email,
        subject: `[LIKEFOOD Contact] ${escapeHtml(subject)}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; padding: 24px; border: 1px solid #e1e1e1; border-radius: 12px;">
                <h2 style="color: #111827; margin-top: 0; margin-bottom: 16px;">Tin nhắn liên hệ mới từ LIKEFOOD</h2>
                <p style="color: #4b5563; margin-bottom: 24px;">Bạn nhận được một tin nhắn mới từ form liên hệ trên website.</p>

                <div style="background-color: #f9fafb; padding: 16px 20px; border-radius: 8px; margin-bottom: 16px;">
                    <p style="margin: 0; color: #6b7280; font-size: 13px;">Họ và tên</p>
                    <p style="margin: 4px 0 0; color: #111827; font-weight: 600;">${escapeHtml(name)}</p>
                </div>

                <div style="background-color: #f9fafb; padding: 16px 20px; border-radius: 8px; margin-bottom: 16px;">
                    <p style="margin: 0; color: #6b7280; font-size: 13px;">Email</p>
                    <p style="margin: 4px 0 0; color: #111827; font-weight: 600;">${escapeHtml(email)}</p>
                </div>

                ${phone
                ? `<div style="background-color: #f9fafb; padding: 16px 20px; border-radius: 8px; margin-bottom: 16px;">
                    <p style="margin: 0; color: #6b7280; font-size: 13px;">Số điện thoại</p>
                    <p style="margin: 4px 0 0; color: #111827; font-weight: 600;">${escapeHtml(phone)}</p>
                </div>`
                : ""
            }

                <div style="background-color: #f9fafb; padding: 16px 20px; border-radius: 8px; margin-bottom: 16px;">
                    <p style="margin: 0; color: #6b7280; font-size: 13px;">Chủ đề</p>
                    <p style="margin: 4px 0 0; color: #111827; font-weight: 600;">${escapeHtml(subject)}</p>
                </div>

                <div style="background-color: #f9fafb; padding: 16px 20px; border-radius: 8px; margin-bottom: 24px;">
                    <p style="margin: 0; color: #6b7280; font-size: 13px;">Nội dung tin nhắn</p>
                    <p style="margin: 8px 0 0; color: #111827; white-space: pre-line;">${escapeHtml(message)}</p>
                </div>

                <p style="color: #9ca3af; font-size: 12px; margin-top: 16px;">
                    Email này được gửi tự động từ LIKEFOOD Contact Form.
                </p>
            </div>
        `,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        logger.info(`[MAIL SUCCESS] Contact ID: ${info.messageId} - From: ${email}`);
        return { success: true };
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Unknown mail error";
        logger.info(`[MAIL ERROR][CONTACT] ${message}`);
        return { success: false, error: message };
    }
};

interface OrderSummaryPayload {
    orderId: number;
    toEmail: string;
    total: number;
    status: string;
    createdAt: Date;
    /** Customer language; omitted = combined Vietnamese + English email. */
    lang?: Lang;
}

export const sendOrderConfirmationEmail = async (payload: OrderSummaryPayload) => {
    const { orderId, toEmail, total, status, createdAt, lang } = payload;

    logger.info(`[MAIL SEND] Order confirmation for ${orderId} -> ${toEmail}`);
    const transporter = await getMailTransporter();

    const { subject, html } = buildOrderConfirmationEmail({ orderId, total, status, createdAt }, lang);

    const mailOptions = {
        from: await getMailFrom(),
        to: toEmail,
        subject,
        html,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        logger.info(`[MAIL SUCCESS] Order confirmation ID: ${info.messageId} - To: ${toEmail}`);
        return { success: true };
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Unknown mail error";
        logger.info(`[MAIL ERROR][ORDER_CONFIRMATION] ${message}`);
        return { success: false, error: message };
    }
};

export const sendSuspiciousLoginEmail = async (email: string, ip: string, userAgent: string, time: string, lang?: Lang) => {
    logger.info(`[MAIL SEND] Suspicious login alert to ${email} (IP: ${ip})`);
    const transporter = await getMailTransporter();

    const { subject, html } = buildSuspiciousLoginEmail(ip, userAgent, time, lang);

    const mailOptions = {
        from: await getMailFrom(),
        to: email,
        subject,
        html,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        logger.info(`[MAIL SUCCESS] Suspicious alert sent: ${info.messageId}`);
        return { success: true };
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Unknown mail error";
        logger.error(`[MAIL ERROR][SUSPICIOUS_LOGIN] ${message}`);
        return { success: false, error: message };
    }
};

export const sendNewsletterWelcomeEmail = async (email: string, lang?: Lang) => {
    logger.info(`[MAIL SEND] Newsletter welcome to ${email}`);
    const transporter = await getMailTransporter();

    const { subject, html } = buildNewsletterWelcomeEmail(lang);

    const mailOptions = {
        from: await getMailFrom(),
        to: email,
        subject,
        html,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        logger.info(`[MAIL SUCCESS] Newsletter welcome ID: ${info.messageId} - To: ${email}`);
        return { success: true };
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Unknown mail error";
        logger.error(`[MAIL ERROR][NEWSLETTER_WELCOME] ${message}`, error as Error, { email });
        return { success: false, error: message };
    }
};

interface ReviewInvitePayload {
    orderId: number;
    toEmail: string;
    customerName?: string | null;
    items: ReviewInviteItem[];
    /** Customer language; omitted = combined Vietnamese + English email. */
    lang?: Lang;
}

/** Invite a customer to review the products of a delivered order. Never throws. */
export const sendReviewInviteEmail = async (payload: ReviewInvitePayload) => {
    const { orderId, toEmail, customerName, items, lang } = payload;
    if (!toEmail || items.length === 0) return { success: false, error: "Nothing to send" };

    logger.info(`[MAIL SEND] Review invite for order ${orderId} -> ${toEmail}`);

    try {
        const transporter = await getMailTransporter();
        const { subject, html } = buildReviewInviteEmail({ orderId, customerName, items }, lang);
        const info = await transporter.sendMail({
            from: await getMailFrom(),
            to: toEmail,
            subject,
            html,
        });
        logger.info(`[MAIL SUCCESS] Review invite ID: ${info.messageId} - To: ${toEmail}`);
        return { success: true };
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Unknown mail error";
        logger.error(`[MAIL ERROR][REVIEW_INVITE] ${message}`, error as Error, { orderId });
        return { success: false, error: message };
    }
};

/** Send a pre-built marketing email. Never throws. */
export const sendMarketingEmail = async (toEmail: string, content: { subject: string; html: string }, unsubscribeUrl?: string) => {
    if (!toEmail) return { success: false, error: "No recipient" };
    logger.info(`[MAIL SEND] Marketing -> ${toEmail}`);
    try {
        const transporter = await getMailTransporter();
        const info = await transporter.sendMail({
            from: await getMailFrom(),
            to: toEmail,
            subject: content.subject,
            html: content.html,
            headers: unsubscribeUrl
                ? { "List-Unsubscribe": `<${unsubscribeUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }
                : undefined,
        });
        logger.info(`[MAIL SUCCESS] Marketing ID: ${info.messageId} - To: ${toEmail}`);
        return { success: true as const };
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Unknown mail error";
        logger.error(`[MAIL ERROR][MARKETING] ${message}`, error as Error);
        return { success: false as const, error: message };
    }
};

/** True when an SMTP account is configured (admin settings or env), ignoring template placeholders. */
export async function isSmtpConfigured(): Promise<boolean> {
    const placeholder = /your[-_ ]|example|changeme|xxx/i;
    const user = (await getSystemSettingTrimmed("smtp_user")) || process.env.SMTP_USER || "";
    const pass = (await getSystemSettingTrimmed("smtp_pass")) || process.env.SMTP_PASS || "";
    return Boolean(user && pass && !placeholder.test(user) && !placeholder.test(pass));
}
