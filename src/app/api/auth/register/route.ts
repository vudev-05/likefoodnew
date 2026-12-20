/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/mail";
import { isValidEmailFormat, isDisposableEmail, isStrongPassword } from "@/lib/validation";
import { hasMXRecord } from "@/lib/validation-server";
import { registerRateLimit, getRateLimitIdentifier, applyRateLimit } from "@/lib/ratelimit";
import { logger } from "@/lib/logger";
import { verifyTurnstileToken } from "@/lib/captcha";
import { notifyNewRegistration } from "@/lib/telegram";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

export async function POST(req: Request) {
    const lang = getRequestLanguage(req);
    try {
        const identifier = getRateLimitIdentifier(req);
        const rateResult = await applyRateLimit(identifier, registerRateLimit);
        if (!rateResult.success && rateResult.error) {
            return rateResult.error;
        }

        let body;
        try {
            body = await req.json();
        } catch (e) {
            logger.error("Request body parse error", e as Error, { context: "auth-register" });
            return NextResponse.json(
                { error: tr(lang, "Dữ liệu yêu cầu không hợp lệ.", "Invalid request data.") },
                { status: 400 }
            );
        }

        const { email, password, name, phone, referralCode, turnstileToken } = body;

        if (!email || !password || !name || !phone) {
            return NextResponse.json(
                { error: tr(lang, "Vui lòng nhập đầy đủ thông tin.", "Please fill in all required fields.") },
                { status: 400 }
            );
        }

        const captcha = await verifyTurnstileToken({ req, token: turnstileToken, action: "auth_register" });
        if (!captcha.ok) {
            return NextResponse.json({ error: captcha.message }, { status: 400 });
        }

        // --- NEW VALIDATION ---
        if (!isValidEmailFormat(email)) {
            return NextResponse.json(
                { error: tr(lang, "Định dạng email không hợp lệ.", "Invalid email format.") },
                { status: 400 }
            );
        }

        if (isDisposableEmail(email)) {
            return NextResponse.json(
                { error: tr(lang, "Chúng tôi không chấp nhận dịch vụ email rác. Vui lòng dùng email thật.", "Disposable email addresses are not accepted. Please use a real email.") },
                { status: 400 }
            );
        }

        const mxExists = await hasMXRecord(email);
        if (!mxExists) {
            return NextResponse.json(
                { error: tr(lang, "Email này không tồn tại hoặc không thể nhận thư. Vui lòng kiểm tra lại.", "This email does not exist or cannot receive mail. Please check it and try again.") },
                { status: 400 }
            );
        }
        if (!isStrongPassword(password)) {
            return NextResponse.json(
                { error: tr(lang, "Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.", "Password must be at least 8 characters and include uppercase, lowercase, a number and a special character.") },
                { status: 400 }
            );
        }

        // --- END NEW VALIDATION ---

        // Ràng buộc độ dài số điện thoại cơ bản ở Backend
        if (phone.length < 9 || phone.length > 13) {
            return NextResponse.json(
                { error: tr(lang, "Số điện thoại không hợp lệ.", "Invalid phone number.") },
                { status: 400 }
            );
        }

        // Check if user already exists
        // Check BOTH email and phone in the same query to prevent enumeration
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { email },
                    { phone: { contains: phone.replace(/\D/g, "").slice(-9) } }
                ]
            }
        });

        // Return GENERIC message for BOTH cases to prevent user enumeration
        // Never reveal whether it's email or phone that exists
        if (existingUser) {
            return NextResponse.json(
                { error: tr(lang, "Tài khoản đã tồn tại. Vui lòng đăng nhập hoặc khôi phục mật khẩu.", "An account already exists. Please sign in or reset your password.") },
                { status: 200 } // Return 200 to not reveal that account exists
            );
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                phone,
                role: "USER",
                emailVerified: new Date(), // Auto-verify email
            }
        });

        // Process referral code (non-blocking, don't fail registration)
        if (referralCode && typeof referralCode === "string" && referralCode.trim()) {
            try {
                const code = referralCode.trim().toUpperCase();
                const referrerProfile = await prisma.referralprofile.findFirst({
                    where: {
                        OR: [
                            { customCode: code },
                            { systemCode: code },
                        ],
                        isLocked: false,
                    },
                });
                if (referrerProfile && referrerProfile.userId !== newUser.id) {
                    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
                    const ua = req.headers.get("user-agent") || "";
                    await prisma.$transaction([
                        prisma.referralrelation.create({
                            data: {
                                referrerUserId: referrerProfile.userId,
                                referredUserId: newUser.id,
                                referralCodeUsed: code,
                                source: "REGISTER",
                                status: "SIGNED_UP",
                                ip,
                                userAgent: ua,
                            },
                        }),
                        prisma.referralprofile.update({
                            where: { id: referrerProfile.id },
                            data: { totalInvites: { increment: 1 } },
                        }),
                    ]);
                    logger.info("[REFERRAL] New referral created", { referrer: referrerProfile.userId, referred: newUser.id, code });
                }
            } catch (refErr) {
                logger.error("[REFERRAL] Failed to process referral code", refErr as Error, { referralCode });
                // Don't fail registration for referral errors
            }
        }

        // Gửi thông báo Telegram (không block response)
        const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
        notifyNewRegistration({ name, email, phone, ip }).catch(() => {});

        // n8n webhook: new-user (non-blocking)
        import("@/lib/n8n-trigger")
            .then(({ triggerNewUser }) => triggerNewUser({ userId: newUser.id, name, email }))
            .catch(() => {});

        return NextResponse.json(
            {
                ok: true,
                status: "SUCCESS",
                message: tr(lang, "Đăng ký thành công.", "Registration successful.")
            },
            { status: 201 }
        );
    } catch (error) {
        logger.error("Registration error", error as Error, { context: "auth-register" });
        return NextResponse.json(
            { error: tr(lang, "Đã có lỗi xảy ra trong quá trình đăng ký.", "Something went wrong during registration.") },
            { status: 500 }
        );
    }
}
