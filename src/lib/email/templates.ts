/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

/**
 * LIKEFOOD - Pure builders for customer-facing emails (subject + HTML), no sending.
 *
 * Every builder takes an optional `lang`:
 *  - "vi" / "en": that language only.
 *  - omitted: combined email — bilingual subject, Vietnamese section first, English below a divider.
 *    Used when the customer's language is unknown (webhooks, background jobs).
 */

import type { Lang } from "@/lib/i18n/server";
import { escapeHtml } from "@/lib/text-utils";

export interface MailContent {
    subject: string;
    html: string;
}

const LANGS: Lang[] = ["vi", "en"];

function langsFor(lang?: Lang): Lang[] {
    return lang ? [lang] : LANGS;
}

function pickSubject(vi: string, en: string, lang?: Lang, combined?: string): string {
    if (lang === "vi") return vi;
    if (lang === "en") return en;
    return combined ?? `${vi} / ${en}`;
}

/** Divider placed between the Vietnamese and the English section of a combined email. */
const LANG_DIVIDER = `
                <hr style="border: none; border-top: 1px dashed #d1d5db; margin: 32px 0 8px;" />
                <p style="text-align: center; color: #9ca3af; font-size: 11px; letter-spacing: 2px; margin: 0 0 24px;">ENGLISH VERSION</p>
`;

function joinSections(sections: string[]): string {
    return sections.join(LANG_DIVIDER);
}

function appUrlEscaped(): string {
    return escapeHtml(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
}

// ---------------------------------------------------------------------------
// Verification / password reset / 2FA / magic link
// ---------------------------------------------------------------------------

export type VerificationType = "VERIFY" | "PASSWORD_RESET" | "2FA" | "MAGIC_LINK";

const VERIFICATION_TEXT = {
    vi: {
        subject: {
            MAGIC_LINK: "Link đăng nhập LIKEFOOD của bạn",
            PASSWORD_RESET: "Khôi phục mật khẩu LIKEFOOD",
            "2FA": "Mã xác thực 2 bước LIKEFOOD",
            VERIFY: "Xác thực tài khoản LIKEFOOD của bạn",
        },
        title: {
            MAGIC_LINK: "Link đăng nhập không cần mật khẩu",
            PASSWORD_RESET: "Yêu cầu khôi phục mật khẩu",
            "2FA": "Mã xác thực 2 bước",
            VERIFY: "Mã xác thực của bạn",
        },
        desc: {
            MAGIC_LINK: "Nhấn vào nút bên dưới để đăng nhập vào tài khoản LIKEFOOD của bạn. Link chỉ có hiệu lực 15 phút.",
            PASSWORD_RESET: "Bạn nhận được email này vì chúng tôi đã nhận được yêu cầu khôi phục mật khẩu cho tài khoản của bạn.",
            "2FA": "Sử dụng mã OTP 6 chữ số bên dưới để hoàn tất xác thực 2 bước. Mã có hiệu lực trong 10 phút.",
            VERIFY: "Vui lòng sử dụng mã OTP dưới đây để hoàn tất quá trình đăng ký tài khoản.",
        },
        expiry: (type: VerificationType) =>
            `Mã này sẽ hết hạn sau ${type === "PASSWORD_RESET" ? "15 phút" : type === "2FA" ? "10 phút" : "24 giờ"}. Nếu bạn không yêu cầu hành động này, vui lòng bỏ qua email.`,
        magicButton: "Đăng nhập ngay",
        magicCopy: "Hoặc copy link:",
        verifyButton: "Xác thực tài khoản ngay",
        verifyCopy: "Hoặc dán đường dẫn vào trình duyệt:",
        tagline: "Tinh hoa đặc sản Việt Nam",
    },
    en: {
        subject: {
            MAGIC_LINK: "Your LIKEFOOD sign-in link",
            PASSWORD_RESET: "Reset your LIKEFOOD password",
            "2FA": "Your LIKEFOOD 2-step verification code",
            VERIFY: "Verify your LIKEFOOD account",
        },
        title: {
            MAGIC_LINK: "Passwordless sign-in link",
            PASSWORD_RESET: "Password reset request",
            "2FA": "2-step verification code",
            VERIFY: "Your verification code",
        },
        desc: {
            MAGIC_LINK: "Click the button below to sign in to your LIKEFOOD account. This link is valid for 15 minutes.",
            PASSWORD_RESET: "You're receiving this email because we received a request to reset the password for your account.",
            "2FA": "Use the 6-digit code below to complete 2-step verification. The code is valid for 10 minutes.",
            VERIFY: "Please use the code below to finish creating your account.",
        },
        expiry: (type: VerificationType) =>
            `This code expires in ${type === "PASSWORD_RESET" ? "15 minutes" : type === "2FA" ? "10 minutes" : "24 hours"}. If you didn't request this, you can safely ignore this email.`,
        magicButton: "Sign in now",
        magicCopy: "Or copy this link:",
        verifyButton: "Verify my account",
        verifyCopy: "Or paste this link into your browser:",
        tagline: "The finest Vietnamese specialties",
    },
} as const;

function verificationSection(
    l: Lang,
    otp: string,
    type: VerificationType,
    magicUrl?: string,
    verifyUrl?: string
): string {
    const t = VERIFICATION_TEXT[l];
    const safeOtp = escapeHtml(otp);
    const safeMagicUrl = escapeHtml(magicUrl ?? "");
    const safeVerifyUrl = escapeHtml(verifyUrl ?? "");

    const otpBlock = `<div style="background: white; border: 2px dashed #10b981; padding: 15px; font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #10b981; display: inline-block;">${safeOtp}</div><p style="color: #9ca3af; font-size: 12px; margin-top: 25px;">${t.expiry(type)}</p>`;
    const bodyContent = type === "MAGIC_LINK"
        ? `<a href="${safeMagicUrl}" style="display: inline-block; background: #10b981; color: white; padding: 14px 32px; border-radius: 8px; font-weight: bold; font-size: 16px; text-decoration: none; margin: 16px 0;">${t.magicButton}</a><p style="color:#9ca3af;font-size:12px;margin-top:16px;">${t.magicCopy} ${safeMagicUrl}</p>`
        : (type === "VERIFY" && verifyUrl)
            ? `${otpBlock}<div style="margin-top:20px;"><a href="${safeVerifyUrl}" style="display:inline-block;background:#10b981;color:white;padding:14px 32px;border-radius:8px;font-weight:bold;font-size:16px;text-decoration:none;">${t.verifyButton}</a></div><p style="color:#9ca3af;font-size:11px;margin-top:12px;">${t.verifyCopy} ${safeVerifyUrl}</p>`
            : otpBlock;

    return `
                <div style="background-color: #f9fafb; padding: 30px; border-radius: 8px; text-align: center;">
                    <h2 style="color: #111827; margin-bottom: 10px;">${t.title[type]}</h2>
                    <p style="color: #4b5563; margin-bottom: 25px;">${t.desc[type]}</p>
                    ${bodyContent}
                </div>`;
}

export function buildVerificationEmail(
    otp: string,
    type: VerificationType = "VERIFY",
    magicUrl?: string,
    verifyUrl?: string,
    lang?: Lang
): MailContent {
    const langs = langsFor(lang);
    const subject = pickSubject(VERIFICATION_TEXT.vi.subject[type], VERIFICATION_TEXT.en.subject[type], lang);
    const tagline = langs.map((l) => VERIFICATION_TEXT[l].tagline).join(" · ");

    const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e1e1e1; border-radius: 10px;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <h1 style="color: #10b981; margin: 0;">LIKEFOOD</h1>
                    <p style="color: #6b7280; font-size: 14px;">${tagline}</p>
                </div>
                ${joinSections(langs.map((l) => verificationSection(l, otp, type, magicUrl, verifyUrl)))}
                <div style="text-align: center; margin-top: 20px; color: #9ca3af; font-size: 12px;">
                    &copy; 2026 LIKEFOOD Team. All rights reserved.
                </div>
            </div>
        `;

    return { subject, html };
}

// ---------------------------------------------------------------------------
// Order confirmation
// ---------------------------------------------------------------------------

export interface OrderConfirmationData {
    orderId: number;
    total: number;
    status: string;
    createdAt: Date;
}

function orderCode(orderId: number): string {
    return String(orderId).slice(-8).toUpperCase();
}

function orderSection(l: Lang, data: OrderConfirmationData): string {
    const code = escapeHtml(orderCode(data.orderId));
    const status = escapeHtml(String(data.status));
    const date = escapeHtml(data.createdAt.toLocaleString(l === "en" ? "en-US" : "vi-VN"));
    const total = escapeHtml(`$${data.total.toFixed(2)}`);

    const t = l === "en"
        ? {
            heading: "Thank you for your order at LIKEFOOD!",
            intro: `Your order has been received and its current status is <strong>${status}</strong>.`,
            orderNo: "Order number",
            orderDate: "Order date",
            totalLabel: "Total",
            details: "You can view your order details under <strong>My Orders</strong> on the LIKEFOOD website.",
            auto: "This is an automated email from LIKEFOOD. Please do not reply to this email.",
        }
        : {
            heading: "Cảm ơn bạn đã đặt hàng tại LIKEFOOD!",
            intro: `Đơn hàng của bạn đã được tiếp nhận và đang ở trạng thái <strong>${status}</strong>.`,
            orderNo: "Mã đơn hàng",
            orderDate: "Ngày đặt",
            totalLabel: "Tổng tiền",
            details: "Bạn có thể xem chi tiết đơn hàng của mình trong mục <strong>Đơn hàng của tôi</strong> trên website LIKEFOOD.",
            auto: "Email này được gửi tự động từ hệ thống LIKEFOOD. Vui lòng không trả lời trực tiếp email này.",
        };

    return `
                <h2 style="color: #111827; margin-top: 0; margin-bottom: 8px;">${t.heading}</h2>
                <p style="color: #4b5563; margin-top: 0; margin-bottom: 16px;">
                    ${t.intro}
                </p>

                <div style="background-color: #f9fafb; padding: 16px 20px; border-radius: 8px; margin-bottom: 16px;">
                    <p style="margin: 0; color: #6b7280; font-size: 13px;">${t.orderNo}</p>
                    <p style="margin: 4px 0 0; color: #111827; font-weight: 700; font-size: 18px;">
                        #${code}
                    </p>
                </div>

                <div style="background-color: #f9fafb; padding: 16px 20px; border-radius: 8px; margin-bottom: 16px;">
                    <p style="margin: 0; color: #6b7280; font-size: 13px;">${t.orderDate}</p>
                    <p style="margin: 4px 0 0; color: #111827; font-weight: 600;">
                        ${date}
                    </p>
                </div>

                <div style="background-color: #f9fafb; padding: 16px 20px; border-radius: 8px; margin-bottom: 24px;">
                    <p style="margin: 0; color: #6b7280; font-size: 13px;">${t.totalLabel}</p>
                    <p style="margin: 4px 0 0; color: #111827; font-weight: 700; font-size: 20px;">
                        ${total}
                    </p>
                </div>

                <p style="color: #6b7280; font-size: 14px; margin-bottom: 16px;">
                    ${t.details}
                </p>

                <p style="color: #9ca3af; font-size: 12px; margin-top: 24px;">
                    ${t.auto}
                </p>`;
}

export function buildOrderConfirmationEmail(data: OrderConfirmationData, lang?: Lang): MailContent {
    const code = orderCode(data.orderId);
    const subject = pickSubject(
        `Xác nhận đơn hàng LIKEFOOD #${code}`,
        `LIKEFOOD order confirmation #${code}`,
        lang,
        `Xác nhận đơn hàng / Order confirmation LIKEFOOD #${code}`
    );

    const html = `
            <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; padding: 24px; border: 1px solid #e1e1e1; border-radius: 12px;">
                ${joinSections(langsFor(lang).map((l) => orderSection(l, data)))}
            </div>
        `;

    return { subject, html };
}

// ---------------------------------------------------------------------------
// Security alert: sign-in from an unfamiliar device / IP
// ---------------------------------------------------------------------------

function suspiciousLoginSection(l: Lang, ip: string, userAgent: string, time: string): string {
    const appUrl = appUrlEscaped();
    const t = l === "en"
        ? {
            header: "SIGN-IN ALERT",
            heading: "We detected unusual activity on your account!",
            intro: "LIKEFOOD's security system noticed that your account was just signed in to from an <strong>unfamiliar IP address</strong> that we haven't seen before.",
            time: "⏱ Time:",
            ip: "🌐 IP address:",
            device: "💻 Device:",
            unknown: "Unknown",
            notYou: "If this WASN'T you:",
            advice: "Your password may have been compromised. Please go to our website right away to change your password and turn on 2-step verification (2FA).",
            button: "CHANGE PASSWORD NOW",
        }
        : {
            header: "CẢNH BÁO ĐĂNG NHẬP",
            heading: "Chúng tôi phát hiện lượt truy cập bất thường vào tài khoản của bạn!",
            intro: "Hệ thống bảo vệ của LIKEFOOD nhận thấy tài khoản của bạn vừa được đăng nhập thành công từ một <strong>Địa chỉ IP lạ</strong> chưa từng xuất hiện trước đây.",
            time: "⏱ Thời gian:",
            ip: "🌐 Địa chỉ IP:",
            device: "💻 Thiết bị:",
            unknown: "Không xác định",
            notYou: "Nếu đây KHÔNG PHẢI là bạn:",
            advice: "Tài khoản của bạn có thể đã bị lộ mật khẩu. Vui lòng lập tức truy cập website đổi mật khẩu và bật Xác thực 2 bước (2FA).",
            button: "ĐỔI MẬT KHẨU NGAY",
        };

    return `
                <div style="text-align: center; margin-bottom: 20px;">
                    <h1 style="color: #ef4444; margin: 0;">${t.header}</h1>
                </div>
                <div style="background-color: #fef2f2; padding: 30px; border-radius: 8px;">
                    <h2 style="color: #991b1b; margin-top: 0; font-size: 18px;">${t.heading}</h2>
                    <p style="color: #7f1d1d; margin-bottom: 20px; font-size: 14px;">
                        ${t.intro}
                    </p>
                    <div style="background: white; border: 1px solid #fca5a5; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
                        <ul style="list-style: none; padding: 0; margin: 0; color: #b91c1c; font-size: 14px;">
                            <li style="margin-bottom: 8px;"><strong>${t.time}</strong> ${escapeHtml(time)}</li>
                            <li style="margin-bottom: 8px;"><strong>${t.ip}</strong> ${escapeHtml(ip)}</li>
                            <li><strong>${t.device}</strong> ${escapeHtml(userAgent || t.unknown)}</li>
                        </ul>
                    </div>
                    <p style="color: #991b1b; font-weight: bold; font-size: 15px;">${t.notYou}</p>
                    <p style="color: #7f1d1d; font-size: 14px;">${t.advice}</p>
                    <div style="text-align: center; margin-top: 25px;">
                        <a href="${appUrl}/forgot-password" style="display: inline-block; background: #ef4444; color: white; padding: 12px 25px; border-radius: 6px; text-decoration: none; font-weight: bold;">${t.button}</a>
                    </div>
                </div>`;
}

export function buildSuspiciousLoginEmail(ip: string, userAgent: string, time: string, lang?: Lang): MailContent {
    const langs = langsFor(lang);
    const subject = pickSubject(
        "🚨 CẢNH BÁO BẢO MẬT: Đăng nhập từ thiết bị lạ",
        "🚨 SECURITY ALERT: Sign-in from an unfamiliar device",
        lang,
        "🚨 CẢNH BÁO BẢO MẬT: Đăng nhập từ thiết bị lạ / SECURITY ALERT: Sign-in from an unfamiliar device"
    );
    const footer = langs
        .map((l) => (l === "en" ? "Automated security 2026 &copy; LIKEFOOD Team." : "Bảo mật tự động 2026 &copy; LIKEFOOD Team."))
        .join("<br/>");

    const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 2px solid #ef4444; border-radius: 10px;">
                ${joinSections(langs.map((l) => suspiciousLoginSection(l, ip, userAgent, time)))}
                <div style="text-align: center; margin-top: 20px; color: #9ca3af; font-size: 12px;">
                    ${footer}
                </div>
            </div>
        `;

    return { subject, html };
}

// ---------------------------------------------------------------------------
// Newsletter welcome
// ---------------------------------------------------------------------------

const NEWSLETTER_TEXT = {
    vi: {
        tagline: "Tinh hoa đặc sản Việt Nam",
        heading: "Cảm ơn bạn đã đăng ký nhận tin!",
        intro: `Bạn vừa gia nhập cộng đồng <strong style="color:#059669;">LIKEFOOD</strong> —
      nơi hội tụ những tín đồ ẩm thực yêu thích đặc sản Việt Nam.
      Từ đây, bạn sẽ là người đầu tiên nhận được:`,
        benefits: [
            ["🏷️", "Mã giảm giá độc quyền", "Voucher ưu đãi chỉ dành riêng cho thành viên newsletter"],
            ["🔥", "Flash Sale sớm nhất", "Thông báo trước 24h khi có chương trình giảm giá lớn"],
            ["🍤", "Món ngon mỗi tuần", "Công thức chế biến và câu chuyện về đặc sản từng vùng miền"],
            ["🚚", "Ưu tiên miễn phí ship", "Đơn hàng đặc biệt từ cộng đồng newsletter sẽ được ưu tiên"],
        ],
        cta: "🛒 Khám phá đặc sản ngay",
        saleBefore: "Hoặc xem các chương trình khuyến mãi tại",
        saleLink: "trang Flash Sale",
        reason: "Bạn nhận được email này vì đã đăng ký nhận bản tin tại <strong>likefood.shop</strong>.",
        unsubBefore: "Để hủy đăng ký, vui lòng liên hệ qua trang",
        unsubLink: "Liên hệ",
        unsubAfter: ".",
    },
    en: {
        tagline: "The finest Vietnamese specialties",
        heading: "Thanks for subscribing!",
        intro: `You've just joined the <strong style="color:#059669;">LIKEFOOD</strong> community —
      a home for food lovers who enjoy authentic Vietnamese specialties.
      From now on, you'll be the first to get:`,
        benefits: [
            ["🏷️", "Exclusive discount codes", "Vouchers reserved for newsletter subscribers only"],
            ["🔥", "Early Flash Sale access", "A heads-up 24 hours before every big sale"],
            ["🍤", "Weekly food inspiration", "Recipes and stories behind specialties from every region of Vietnam"],
            ["🚚", "Free shipping priority", "Special orders from our newsletter community get priority"],
        ],
        cta: "🛒 Explore our specialties",
        saleBefore: "Or check out current deals on our",
        saleLink: "Flash Sale page",
        reason: "You're receiving this email because you subscribed to our newsletter at <strong>likefood.shop</strong>.",
        unsubBefore: "To unsubscribe, please reach out via our",
        unsubLink: "Contact",
        unsubAfter: " page.",
    },
} as const;

function newsletterSection(l: Lang, appUrl: string): string {
    const t = NEWSLETTER_TEXT[l];
    return `
  <!-- Hero message (${l}) -->
  <div style="padding:36px 32px 24px;text-align:center;">
    <div style="font-size:40px;margin-bottom:12px;">🎊</div>
    <h2 style="margin:0 0 10px;font-size:22px;font-weight:800;color:#111827;">
      ${t.heading}
    </h2>
    <p style="margin:0;color:#6b7280;font-size:14px;line-height:1.7;max-width:420px;margin:0 auto;">
      ${t.intro}
    </p>
  </div>

  <!-- Benefits -->
  <div style="padding:0 32px 28px;">
    <div style="display:grid;gap:12px;">
      ${t.benefits.map(([icon, title, desc]: readonly [string, string, string]) => `
        <div style="display:flex;align-items:flex-start;gap:14px;background:#f9fafb;border-radius:10px;padding:14px 16px;border:1px solid #f0fdf4;">
          <span style="font-size:20px;flex-shrink:0;margin-top:1px;">${icon}</span>
          <div>
            <p style="margin:0 0 2px;font-size:13px;font-weight:700;color:#111827;">${title}</p>
            <p style="margin:0;font-size:12px;color:#6b7280;">${desc}</p>
          </div>
        </div>
      `).join("")}
    </div>
  </div>

  <!-- CTA -->
  <div style="padding:0 32px 32px;text-align:center;">
    <a href="${appUrl}/products"
       style="display:inline-block;background:linear-gradient(135deg,#059669,#10b981);color:#fff;font-size:14px;font-weight:700;text-decoration:none;padding:14px 36px;border-radius:50px;box-shadow:0 4px 14px rgba(16,185,129,0.35);">
      ${t.cta}
    </a>
    <p style="margin:16px 0 0;font-size:11px;color:#9ca3af;">
      ${t.saleBefore}
      <a href="${appUrl}/products?sale=true" style="color:#059669;text-decoration:underline;">${t.saleLink}</a>
    </p>
  </div>`;
}

export function buildNewsletterWelcomeEmail(lang?: Lang): MailContent {
    const appUrl = appUrlEscaped();
    const langs = langsFor(lang);
    const subject = pickSubject(
        "🎉 Chào mừng bạn đến với LIKEFOOD – Ưu đãi độc quyền đang chờ!",
        "🎉 Welcome to LIKEFOOD – exclusive offers are waiting!",
        lang,
        "🎉 Chào mừng bạn đến với LIKEFOOD – Ưu đãi độc quyền đang chờ! / Welcome to LIKEFOOD – exclusive offers are waiting!"
    );
    const tagline = langs.map((l) => NEWSLETTER_TEXT[l].tagline).join(" · ");
    const sections = langs.map((l) => newsletterSection(l, appUrl)).join(`
  <div style="padding:0 32px;">${LANG_DIVIDER}</div>`);
    const footerLines = langs
        .map((l) => {
            const t = NEWSLETTER_TEXT[l];
            return `${t.reason}<br/>
      ${t.unsubBefore} <a href="${appUrl}/contact" style="color:#059669;">${t.unsubLink}</a>${t.unsubAfter}<br/>`;
        })
        .join("\n      ");

    const html = `
<!DOCTYPE html>
<html lang="${lang ?? "vi"}">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:'Helvetica Neue',Arial,sans-serif;">
<div style="max-width:600px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

  <!-- Header -->
  <div style="background:linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%);padding:40px 32px;text-align:center;">
    <h1 style="margin:0;font-size:28px;font-weight:900;color:#fff;letter-spacing:-0.5px;">LIKEFOOD</h1>
    <p style="margin:6px 0 0;color:rgba(255,255,255,0.85);font-size:13px;font-weight:500;">${tagline}</p>
  </div>
${sections}

  <!-- Divider -->
  <div style="height:1px;background:#f0f0f0;margin:0 32px;"></div>

  <!-- Footer -->
  <div style="padding:20px 32px;text-align:center;">
    <p style="margin:0;font-size:11px;color:#9ca3af;line-height:1.7;">
      ${footerLines}
      &copy; 2026 LIKEFOOD Team. All rights reserved.
    </p>
  </div>

</div>
</body>
</html>
        `;

    return { subject, html };
}

// ---------------------------------------------------------------------------
// Review invitation: sent once when an order is delivered
// ---------------------------------------------------------------------------

export interface ReviewInviteItem {
    /** Product name (Vietnamese / default). */
    name: string;
    /** English product name, when available. */
    nameEn?: string | null;
    slug: string;
    image?: string | null;
}

export interface ReviewInviteData {
    orderId: number;
    customerName?: string | null;
    items: ReviewInviteItem[];
    /** Site origin; defaults to NEXT_PUBLIC_APP_URL or http://localhost:3000. */
    appUrl?: string;
}

/** Absolute link to the reviews section of a product page. */
export function reviewInviteProductUrl(appUrl: string, slug: string): string {
    return `${appUrl.replace(/\/+$/, "")}/products/${encodeURIComponent(slug)}#reviews`;
}

function reviewInviteSection(l: Lang, data: ReviewInviteData, appUrl: string): string {
    const code = escapeHtml(orderCode(data.orderId));
    const name = data.customerName ? escapeHtml(data.customerName) : "";
    const t = l === "en"
        ? {
            heading: name ? `Hi ${name}, how was your order?` : "How was your order?",
            intro: `Your LIKEFOOD order <strong>#${code}</strong> has been delivered. We'd love to hear what you think — an honest review helps other customers choose and helps us improve.`,
            button: "Write a review",
            note: "Only customers who bought the product can review it, and every review is checked before it is published.",
            auto: "This is an automated email from LIKEFOOD. Please do not reply to this email.",
        }
        : {
            heading: name ? `Chào ${name}, bạn thấy đơn hàng thế nào?` : "Bạn thấy đơn hàng thế nào?",
            intro: `Đơn hàng LIKEFOOD <strong>#${code}</strong> của bạn đã được giao. Chúng tôi rất muốn nghe cảm nhận của bạn — một đánh giá trung thực giúp khách hàng khác lựa chọn và giúp LIKEFOOD làm tốt hơn.`,
            button: "Viết đánh giá",
            note: "Chỉ khách đã mua sản phẩm mới có thể đánh giá, và mọi đánh giá đều được kiểm duyệt trước khi hiển thị.",
            auto: "Email này được gửi tự động từ hệ thống LIKEFOOD. Vui lòng không trả lời trực tiếp email này.",
        };

    const rows = data.items
        .map((item) => {
            const label = escapeHtml((l === "en" && item.nameEn) || item.name);
            const url = escapeHtml(reviewInviteProductUrl(appUrl, item.slug));
            const img = item.image
                ? `<img src="${escapeHtml(item.image)}" alt="" width="56" height="56" style="width:56px;height:56px;object-fit:cover;border-radius:8px;display:block;" />`
                : "";
            return `
                    <tr>
                        <td style="padding: 10px 0; width: 64px; vertical-align: middle;">${img}</td>
                        <td style="padding: 10px 8px; color: #111827; font-weight: 600; font-size: 14px; vertical-align: middle;">${label}</td>
                        <td style="padding: 10px 0; text-align: right; vertical-align: middle;">
                            <a href="${url}" style="display: inline-block; background: #10b981; color: #fff; padding: 8px 16px; border-radius: 8px; font-weight: bold; font-size: 13px; text-decoration: none;">${t.button}</a>
                        </td>
                    </tr>`;
        })
        .join("");

    return `
                <h2 style="color: #111827; margin-top: 0; margin-bottom: 8px;">${t.heading}</h2>
                <p style="color: #4b5563; margin-top: 0; margin-bottom: 16px;">${t.intro}</p>
                <table role="presentation" style="width: 100%; border-collapse: collapse; border-top: 1px solid #f0f0f0; border-bottom: 1px solid #f0f0f0; margin-bottom: 16px;">${rows}
                </table>
                <p style="color: #6b7280; font-size: 13px; margin-bottom: 16px;">${t.note}</p>
                <p style="color: #9ca3af; font-size: 12px; margin-top: 24px;">${t.auto}</p>`;
}

/** Invite the customer to review the products of a delivered order. */
export function buildReviewInviteEmail(data: ReviewInviteData, lang?: Lang): MailContent {
    const appUrl = data.appUrl || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const code = orderCode(data.orderId);
    const subject = pickSubject(
        `Đơn hàng #${code} đã giao — bạn thấy thế nào?`,
        `Order #${code} delivered — how was it?`,
        lang,
        `Đánh giá đơn hàng / Review your order LIKEFOOD #${code}`
    );

    const html = `
            <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; padding: 24px; border: 1px solid #e1e1e1; border-radius: 12px;">
                ${joinSections(langsFor(lang).map((l) => reviewInviteSection(l, data, appUrl)))}
            </div>
        `;

    return { subject, html };
}

// ---------------------------------------------------------------------------
// Product interest (marketing) email: sent when a customer's interest score
// reaches the threshold. Always carries an unsubscribe link.
// ---------------------------------------------------------------------------

export interface ProductInterestItem {
    name: string;
    nameEn?: string | null;
    url: string;
    image?: string | null;
    price: number;
    listPrice?: number | null;
    summary?: string | null;
    summaryEn?: string | null;
}

export interface ProductInterestData {
    customerName?: string | null;
    product: ProductInterestItem;
    suggestions: ProductInterestItem[];
    unsubscribeUrl: string;
    /** Flash-sale end time, when the main product is in an active flash sale. */
    flashEndsAt?: Date | null;
}

function money(n: number): string {
    return `$${n.toFixed(2)}`;
}

function productInterestSection(l: Lang, data: ProductInterestData): string {
    const p = data.product;
    const name = data.customerName ? escapeHtml(data.customerName) : "";
    const label = escapeHtml((l === "en" && p.nameEn) || p.name);
    const summary = escapeHtml(((l === "en" && p.summaryEn) || p.summary || "").slice(0, 260));
    const onSale = p.listPrice != null && p.listPrice > p.price;
    const t = l === "en"
        ? {
            heading: name ? `Hi ${name}, still thinking about ${label}?` : `Still thinking about ${label}?`,
            intro: "We noticed you've been looking at this product. Here it is again, with a few items customers often pair with it.",
            button: "View product",
            pair: "Goes well with",
            flash: data.flashEndsAt ? `Flash sale price — ends ${data.flashEndsAt.toUTCString().replace(/:\d\d GMT/, " UTC")}` : "",
            unsub: "You received this email because you have a LIKEFOOD account. Don't want product suggestions?",
            unsubLink: "Unsubscribe",
        }
        : {
            heading: name ? `Chào ${name}, bạn vẫn quan tâm ${label}?` : `Bạn vẫn quan tâm ${label}?`,
            intro: "LIKEFOOD thấy bạn đã xem sản phẩm này vài lần. Gửi bạn thông tin sản phẩm cùng vài món khách hay mua kèm.",
            button: "Xem sản phẩm",
            pair: "Thường mua kèm",
            flash: data.flashEndsAt ? `Giá flash sale — kết thúc ${data.flashEndsAt.toLocaleString("vi-VN", { timeZone: "UTC" })} (UTC)` : "",
            unsub: "Bạn nhận email này vì có tài khoản LIKEFOOD. Không muốn nhận gợi ý sản phẩm?",
            unsubLink: "Hủy đăng ký",
        };

    const img = p.image
        ? `<img src="${escapeHtml(p.image)}" alt="${label}" width="560" style="width:100%;max-width:560px;height:auto;border-radius:12px;display:block;margin:0 0 16px;" />`
        : "";
    const price = onSale
        ? `<span style="font-size:22px;font-weight:bold;color:#dc2626;">${money(p.price)}</span> <span style="color:#9ca3af;text-decoration:line-through;margin-left:6px;">${money(p.listPrice as number)}</span>`
        : `<span style="font-size:22px;font-weight:bold;color:#111827;">${money(p.price)}</span>`;

    const rows = data.suggestions
        .map((s) => {
            const sl = escapeHtml((l === "en" && s.nameEn) || s.name);
            const simg = s.image
                ? `<img src="${escapeHtml(s.image)}" alt="" width="56" height="56" style="width:56px;height:56px;object-fit:cover;border-radius:8px;display:block;" />`
                : "";
            return `
                    <tr>
                        <td style="padding: 8px 0; width: 64px; vertical-align: middle;">${simg}</td>
                        <td style="padding: 8px; vertical-align: middle;"><a href="${escapeHtml(s.url)}" style="color:#111827;font-weight:600;font-size:14px;text-decoration:none;">${sl}</a></td>
                        <td style="padding: 8px 0; text-align:right; color:#111827; font-weight:bold; font-size:14px; vertical-align: middle;">${money(s.price)}</td>
                    </tr>`;
        })
        .join("");

    return `
                <h2 style="color: #111827; margin-top: 0; margin-bottom: 8px;">${t.heading}</h2>
                <p style="color: #4b5563; margin-top: 0; margin-bottom: 16px;">${t.intro}</p>
                ${img}
                <h3 style="color:#111827;margin:0 0 6px;">${label}</h3>
                ${summary ? `<p style="color:#4b5563;font-size:14px;margin:0 0 10px;">${summary}</p>` : ""}
                <p style="margin:0 0 6px;">${price}</p>
                ${t.flash ? `<p style="color:#dc2626;font-size:13px;font-weight:bold;margin:0 0 10px;">${escapeHtml(t.flash)}</p>` : ""}
                <p style="margin: 16px 0 24px;"><a href="${escapeHtml(p.url)}" style="display:inline-block;background:#10b981;color:#fff;padding:12px 24px;border-radius:12px;font-weight:bold;text-decoration:none;">${t.button}</a></p>
                ${rows ? `<p style="color:#111827;font-weight:bold;margin:0 0 4px;">${t.pair}</p>
                <table role="presentation" style="width: 100%; border-collapse: collapse; border-top: 1px solid #f0f0f0; margin-bottom: 16px;">${rows}
                </table>` : ""}
                <p style="color: #9ca3af; font-size: 12px; margin-top: 24px;">${t.unsub} <a href="${escapeHtml(data.unsubscribeUrl)}" style="color:#6b7280;">${t.unsubLink}</a></p>`;
}

/** Product-interest marketing email (combined vi + en unless lang is given). */
export function buildProductInterestEmail(data: ProductInterestData, lang?: Lang): MailContent {
    const subject = pickSubject(
        `${data.product.name} — sản phẩm bạn đang quan tâm`,
        `${data.product.nameEn || data.product.name} — the product you were looking at`,
        lang,
        `${data.product.name} — sản phẩm bạn quan tâm / picked for you`
    );
    const html = `
            <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; padding: 24px; border: 1px solid #e1e1e1; border-radius: 12px;">
                ${joinSections(langsFor(lang).map((l) => productInterestSection(l, data)))}
            </div>
        `;
    return { subject, html };
}
