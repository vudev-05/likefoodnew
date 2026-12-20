"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License   
 * https://github.com/tranquocvu-3011/likefood
 */

import { useState, Suspense, useEffect, useRef } from "react";
import { signIn, signOut } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
    Lock, Mail, Loader2, CheckCircle2, AlertCircle,
    ChefHat, ShieldCheck, Eye, EyeOff
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { isValidEmailFormat } from "@/lib/validation";
import { CaptchaField } from "@/components/auth/CaptchaField";
import { useLanguage } from "@/lib/i18n/context";

/**
 * callbackUrl → safe same-origin path. Accepts relative paths and absolute URLs on this
 * origin (proxy/next-auth may send either); anything else falls back to "/" (no open redirect).
 */
function toSafeCallbackPath(raw: string): string {
    const value = raw.trim();
    if (!value) return "/";
    if (value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")) return value;
    if (typeof window === "undefined") return "/";
    try {
        const url = new URL(value);
        if (url.origin !== window.location.origin) return "/";
        const path = `${url.pathname}${url.search}${url.hash}`;
        return path.startsWith("//") ? "/" : path;
    } catch {
        return "/";
    }
}

function LoginContent() {
    const { t, isVietnamese } = useLanguage();
    const tr = (viText: string, enKey: string) => (isVietnamese ? viText : t(enKey));
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [unverifiedEmail, setUnverifiedEmail] = useState(false);
    const [isCaptchaValid, setIsCaptchaValid] = useState(false);
    const [turnstileToken, setTurnstileToken] = useState("");
    // 2FA state for admin
    const [show2FA, setShow2FA] = useState(false);
    const [otp, setOtp] = useState("");
    const [isVerifying2FA, setIsVerifying2FA] = useState(false);
    const [otpError, setOtpError] = useState("");
    const [resendCooldown, setResendCooldown] = useState(0);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, []);

    const router = useRouter();
    const searchParams = useSearchParams();
    const raw = searchParams.get("callbackUrl") || "/";
    // Security: prevent open redirect — only allow relative same-origin paths
    const callbackUrl = toSafeCallbackPath(raw);
    const message = searchParams.get("message");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");
        setUnverifiedEmail(false);

        if (!isValidEmailFormat(email)) {
            setError(t('auth.invalidEmail'));
            setIsLoading(false);
            return;
        }

        if (!isCaptchaValid) {
            setError(tr("Vui lòng hoàn thành xác thực bảo mật.", "auth.completeSecurityCheck"));
            setIsLoading(false);
            return;
        }

        try {
            const result = await signIn("credentials", {
                redirect: false,
                email,
                password,
                rememberMe: rememberMe ? "true" : "false",
                captchaToken: turnstileToken,
            });

            if (result?.error) {
                const err = result.error;
                if (err === "EMAIL_NOT_VERIFIED") {
                    setUnverifiedEmail(true);
                    setError(t('auth.emailNotVerified'));
                } else if (err === "2FA_REQUIRED") {
                    await fetch("/api/auth/2fa/send", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ email }),
                    });
                    setShow2FA(true);
                    setResendCooldown(60);
                    // Clear any existing timer first
                    if (timerRef.current) clearInterval(timerRef.current);
                    timerRef.current = setInterval(() => {
                        setResendCooldown((prev) => {
                            if (prev <= 1) {
                                if (timerRef.current) clearInterval(timerRef.current);
                                timerRef.current = null;
                                return 0;
                            }
                            return prev - 1;
                        });
                    }, 1000);
                    setIsLoading(false);
                    return;
                } else if (err.startsWith("CAPTCHA_FAILED:")) {
                    setError(err.replace("CAPTCHA_FAILED:", ""));
                } else if (err === "CredentialsSignin" || err === "INVALID_CREDENTIALS") {
                    setError(t('auth.wrongCredentials'));
                } else {
                    // Show full error for unknown errors (helps debugging)
                    setError(err);
                }
            } else {
                setIsSuccess(true);
                setTimeout(() => {
                    router.push(callbackUrl);
                    router.refresh();
                }, 2000);
            }
        } catch {
            setError(t('auth.connError'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerify2FA = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsVerifying2FA(true);
        setOtpError("");

        try {
            const result = await signIn("credentials", {
                redirect: false,
                email,
                password,
                otp,
                rememberMe: rememberMe ? "true" : "false",
                captchaToken: turnstileToken,
            });

            if (result?.error) {
                setOtpError(result.error === "2FA_REQUIRED" ? t("auth.enter6Digits2FA") : t("auth.invalidOTP2FA"));
            } else {
                setIsSuccess(true);
                setTimeout(() => {
                    router.push(callbackUrl);
                    router.refresh();
                }, 2000);
            }
        } catch {
            setOtpError(t('auth.connErrorTryAgain'));
        } finally {
            setIsVerifying2FA(false);
        }
    };

    const handleResendOTP = async () => {
        if (resendCooldown > 0) return;

        try {
            await fetch("/api/auth/2fa/send", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });
            setResendCooldown(60);
            // Clear any existing timer first
            if (timerRef.current) clearInterval(timerRef.current);
            timerRef.current = setInterval(() => {
                setResendCooldown((prev) => {
                    if (prev <= 1) {
                        if (timerRef.current) clearInterval(timerRef.current);
                        timerRef.current = null;
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } catch {
            // Silently fail
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center px-4 py-10 sm:py-14">
            <div className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-5 md:p-6 shadow-sm">
                <div className="w-full">
                    {isSuccess ? (
                        <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center space-y-5 py-6">
                            <div className="flex justify-center">
                                <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center border border-emerald-100 shadow-sm shadow-emerald-50">
                                    <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{t("auth.loginGreeting")}</h1>
                                <p className="text-slate-500 font-medium text-sm leading-relaxed">{t('auth.loginSuccessDesc')}</p>
                            </div>
                        </motion.div>
                    ) : (
                        <>
                            <div className="text-center mb-6">
                                <Link href="/" className="inline-flex items-center gap-2 mb-6">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
                                        <ChefHat className="w-6 h-6" />
                                    </div>
                                    <span className="text-xl font-extrabold tracking-tight text-slate-900">LIKE<span className="text-emerald-600">FOOD</span></span>
                                </Link>
                                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 mb-3">{t('auth.login')}</h1>
                                <p className="text-slate-400 font-medium text-sm">{t('auth.loginPrompt')}</p>
                            </div>

                            <div className="space-y-6">
                                {show2FA ? (
                                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                                        <div className="text-center space-y-2">
                                            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 flex items-center justify-center border border-emerald-100">
                                                <ShieldCheck className="w-8 h-8 text-emerald-500" />
                                            </div>
                                            <h2 className="text-lg font-extrabold text-slate-900">{t("auth.twoFactorAuthTitle")}</h2>
                                            <p className="text-sm text-slate-500 font-medium">
                                                {tr("Nhập mã xác thực đã được gửi đến email", "auth.twoFactorCodeSentToEmail")}<br />
                                                <span className="font-bold text-slate-700">{email}</span>
                                            </p>
                                        </div>

                                        {otpError && (
                                            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-xs font-semibold flex items-center gap-3">
                                                <AlertCircle className="w-4 h-4 shrink-0" /> {otpError}
                                            </motion.div>
                                        )}

                                        <form onSubmit={handleVerify2FA} className="space-y-4">
                                            <div className="relative group">
                                                <input
                                                    type="text"
                                                    maxLength={6}
                                                    value={otp}
                                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                                                    className="w-full px-6 py-3 bg-slate-50 border-slate-100 border rounded-xl outline-none focus:bg-white focus:border-emerald-500/30 focus:ring-2 focus:ring-emerald-500/20 transition-all font-bold text-center text-2xl tracking-[0.5em]"
                                                    placeholder="------"
                                                    autoComplete="one-time-code"
                                                />
                                            </div>

                                            <Button disabled={isVerifying2FA || otp.length !== 6} type="submit" className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-all shadow-sm shadow-emerald-500/20 text-sm">
                                                {isVerifying2FA ? <Loader2 className="w-6 h-6 animate-spin" /> : t('auth.confirm2FA')}
                                            </Button>

                                            <div className="text-center">
                                                <button
                                                    type="button"
                                                    onClick={handleResendOTP}
                                                    disabled={resendCooldown > 0}
                                                    className="text-xs font-bold text-slate-400 hover:text-emerald-600 transition-colors disabled:cursor-not-allowed"
                                                >
                                                    {resendCooldown > 0 ? `${t('auth.resend2FAIn')} ${resendCooldown}s` : t('auth.resend2FA')}
                                                </button>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => { setShow2FA(false); setOtp(""); setOtpError(""); signOut({ callbackUrl: "/login" }); }}
                                                className="w-full py-3 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
                                            >
                                                {"<- "}{t("auth.backToLogin3")}
                                            </button>
                                        </form>
                                    </motion.div>
                                ) : (
                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        {(error || message) && (
                                            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className={cn("p-3 rounded-xl text-xs font-semibold flex items-center gap-3 border",
                                                error ? "bg-red-50 border-red-100 text-red-600" : "bg-emerald-50 border-emerald-100 text-emerald-700")}>
                                                <AlertCircle className="w-4 h-4 shrink-0" /> {error || message}
                                            </motion.div>
                                        )}

                                        {unverifiedEmail && (
                                            <button
                                                type="button" onClick={() => router.push(`/resend-verify?email=${encodeURIComponent(email)}`)}
                                                className="w-full py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-emerald-600 transition-all shadow-sm shadow-slate-200"
                                            >
                                                {t('auth.resendVerifyEmail')}
                                            </button>
                                        )}

                                        <div className="space-y-4">
                                            <div className="relative group">
                                                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                                                <input
                                                    type="email" required value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    autoComplete="email"
                                                    className="w-full pl-14 pr-6 py-3 bg-slate-50 border-slate-100 border rounded-xl outline-none focus:bg-white focus:border-emerald-500/30 focus:ring-2 focus:ring-emerald-500/20 transition-all font-medium text-sm"
                                                    placeholder={t('auth.emailPlaceholder')}
                                                />
                                            </div>
                                            <div className="relative group">
                                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                                                <input
                                                    type={showPassword ? "text" : "password"} required value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    autoComplete="current-password"
                                                    className="w-full pl-14 pr-12 py-3 bg-slate-50 border-slate-100 border rounded-xl outline-none focus:bg-white focus:border-emerald-500/30 focus:ring-2 focus:ring-emerald-500/20 transition-all font-medium text-sm"
                                                    placeholder={t('auth.password')}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-emerald-500 transition-colors p-1"
                                                >
                                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between px-1">
                                            <div className="flex items-center gap-2 cursor-pointer select-none group">
                                                <input
                                                    type="checkbox" id="remember" checked={rememberMe}
                                                    onChange={(e) => setRememberMe(e.target.checked)}
                                                    className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500/20 cursor-pointer"
                                                />
                                                <label htmlFor="remember" className="text-xs text-slate-500 font-medium group-hover:text-slate-900 cursor-pointer">{t('auth.rememberMe')}</label>
                                            </div>
                                            <Link href="/forgot-password" title={t('auth.forgotPassword')} className="text-xs font-bold text-emerald-600 hover:underline">{t('auth.forgotPassword')}</Link>
                                        </div>

                                        <div className="py-2">
                                            <CaptchaField onToken={setTurnstileToken} onValidChange={setIsCaptchaValid} />
                                        </div>

                                        <Button disabled={isLoading || !isCaptchaValid} type="submit" className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-all shadow-sm shadow-slate-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm">
                                            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <span className="flex items-center gap-2">{t('auth.login')}</span>}
                                        </Button>

                                        <div className="relative my-8">
                                            <div className="absolute inset-0 flex items-center">
                                                <span className="w-full border-t border-slate-100" />
                                            </div>
                                            <div className="relative flex justify-center text-[10px] uppercase tracking-wider font-bold">
                                                <span className="px-4 text-slate-400 bg-white">{tr("Hoặc", "auth.or")}</span>
                                            </div>
                                        </div>

                                            <button
                                            type="button"
                                            onClick={() => signIn("google", { callbackUrl })}
                                            className="w-full h-11 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-bold rounded-xl flex items-center justify-center gap-3 transition-all outline-none focus:ring-4 focus:ring-slate-100 shadow-sm"
                                        >
                                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                            </svg>
                                            {tr("Tiếp tục với Google", "auth.continueWithGoogle")}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => router.push("/magic-link")}
                                            className="w-full h-11 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-bold rounded-xl flex items-center justify-center gap-3 transition-all outline-none focus:ring-4 focus:ring-slate-100 shadow-sm mt-3"
                                        >
                                            <Mail className="w-5 h-5 text-emerald-500" />
                                            {t('auth.loginWithMagicLink')}
                                        </button>

                                        <p className="text-center text-sm text-slate-500 font-medium">
                                            {tr("Bạn mới tham gia?", "auth.newHere")} <Link href="/register" className="text-emerald-600 font-bold hover:underline">{t('auth.registerNow')}</Link>
                                        </p>
                                    </form>
                                )}
                            </div>
                        </>
                    )}

                    <div className="mt-6 pt-5 border-t border-slate-50 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-300">
                        <span>&copy; 2026 LIKEFOOD by Tran Quoc Vu</span>
                        <div className="flex gap-4">
                            <Link href="/policies/terms" className="hover:text-emerald-500 transition-colors">{t('auth.footerTerms')}</Link>
                            <Link href="/policies/privacy" className="hover:text-emerald-500 transition-colors">{t('auth.footerPrivacy')}</Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="flex h-32 w-full items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}>
            <LoginContent />
        </Suspense>
    );
}
