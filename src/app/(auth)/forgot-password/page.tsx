"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Loader2, ArrowRight, AlertCircle, ChefHat, Keyboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { isValidEmailFormat } from "@/lib/validation";
import { useLanguage } from "@/lib/i18n/context";
import { CaptchaField } from "@/components/auth/CaptchaField";

export default function ForgotPasswordPage() {
    const { t, isVietnamese } = useLanguage();
    const tr = (viText: string, enKey: string) => (isVietnamese ? viText : t(enKey));
    const router = useRouter();
    const [step, setStep] = useState<"email" | "otp">("email");
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [countdown, setCountdown] = useState(0);
    const [isCaptchaValid, setIsCaptchaValid] = useState(false);
    const [turnstileToken, setTurnstileToken] = useState("");
    const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (countdown > 0) {
            timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [countdown]);

    const handleSendOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        if (!isValidEmailFormat(email)) {
            setError(t("auth.invalidEmail"));
            setIsLoading(false);
            return;
        }

        if (!isCaptchaValid) {
            setError(tr("Vui lòng hoàn thành xác thực bảo mật.", "auth.completeSecurityCheck"));
            setIsLoading(false);
            return;
        }

        try {
            const res = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, turnstileToken }),
            });

            if (res.ok) {
                setStep("otp");
                setCountdown(60);
            } else {
                const data = await res.json().catch(() => null);
                setError(data?.error || tr("Không thể gửi yêu cầu. Vui lòng thử lại.", "auth.sendFailedTryAgain"));
            }
        } catch {
            setError(t("auth.connError"));
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOTP = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        const otpValue = otp.join("");
        if (otpValue.length < 6) return;

        setIsLoading(true);
        setError("");

        try {
            const res = await fetch("/api/auth/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp: otpValue }),
            });

            const data = await res.json();
            if (res.ok) {
                router.push(`/reset-password?token=${data.resetToken}`);
            } else {
                setError(t("auth.wrongOTP"));
            }
        } catch {
            setError(t("auth.connError"));
        } finally {
            setIsLoading(false);
        }
    };

    const handleOtpChange = (index: number, value: string) => {
        const char = value.slice(-1).toUpperCase();
        if (!/^[A-Z0-9]*$/.test(char)) return;

        const newOtp = [...otp];
        newOtp[index] = char;
        setOtp(newOtp);

        if (char && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center px-4 py-10 sm:py-14">
            <div className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-5 md:p-6 shadow-sm">
                <div className="w-full">
                    <Link href="/" className="mb-6 flex items-center justify-center gap-2">
                        <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
                            <ChefHat className="w-5 h-5" />
                        </div>
                        <span className="text-xl font-extrabold tracking-tight text-slate-900">LIKE<span className="text-emerald-600">FOOD</span></span>
                    </Link>
                    <AnimatePresence mode="wait">
                        {step === "email" ? (
                            <motion.div
                                key="email-step"
                                initial={{ opacity: 0, x: 12 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -12 }}
                                className="space-y-6"
                            >
                                <div className="text-center">
                                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 mb-3">{t("auth.forgotPassword")}</h1>
                                    <p className="text-slate-400 font-medium">{t("auth.rescueEmailInfo")}</p>
                                </div>

                                <form onSubmit={handleSendOTP} className="space-y-6">
                                    {error && (
                                        <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-xs font-semibold flex items-center gap-3">
                                            <AlertCircle className="w-4 h-4" /> {error}
                                        </div>
                                    )}

                                    <div className="relative group">
                                        <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                                        <input
                                            type="email" required value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full pl-12 pr-6 py-3 bg-slate-50 border-slate-100 border rounded-xl outline-none focus:bg-white focus:border-emerald-500/30 focus:ring-2 focus:ring-emerald-500/20 transition-all font-medium text-sm"
                                            placeholder={t("auth.enterRescueEmail")}
                                        />
                                    </div>

                                    <div className="py-2">
                                        <CaptchaField onToken={setTurnstileToken} onValidChange={setIsCaptchaValid} />
                                    </div>

                                    <Button disabled={isLoading || !isCaptchaValid} type="submit" className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-md shadow-slate-100 disabled:opacity-50 disabled:cursor-not-allowed text-sm">
                                        {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <span className="flex items-center gap-2">{t("auth.getVerifyCode")} <ArrowRight className="w-4 h-4" /></span>}
                                    </Button>

                                    <div className="text-center">
                                        <Link href="/login" className="text-xs font-extrabold uppercase tracking-wider text-slate-400 hover:text-emerald-500">{t("auth.backToLogin2")}</Link>
                                    </div>
                                </form>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="otp-step"
                                initial={{ opacity: 0, x: 12 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-6"
                            >
                                <div className="text-center">
                                    <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 mx-auto lg:mx-0 mb-6 border border-emerald-100">
                                        <Keyboard className="w-8 h-8" />
                                    </div>
                                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 mb-3">{t("auth.verifyOTPTitle")}</h1>
                                    <p className="text-slate-400 font-medium">{t("auth.enter6Chars1")} <br /><span className="text-slate-900 font-bold">{email}</span></p>
                                </div>

                                <div className="space-y-6">
                                    {error && (
                                        <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-xs font-semibold flex items-center gap-3">
                                            <AlertCircle className="w-4 h-4" /> {error}
                                        </div>
                                    )}

                                    <div className="flex justify-between gap-2">
                                        {otp.map((digit, idx) => (
                                            <input
                                                key={idx}
                                                ref={(el) => { otpRefs.current[idx] = el; }}
                                                type="text"
                                                maxLength={1}
                                                value={digit}
                                                onChange={(e) => handleOtpChange(idx, e.target.value)}
                                                onKeyDown={(e) => handleKeyDown(idx, e)}
                                                className="w-full h-16 text-center text-2xl font-extrabold bg-slate-50 border-slate-100 border rounded-2xl focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 outline-none transition-all"
                                            />
                                        ))}
                                    </div>

                                    <Button
                                        onClick={() => handleVerifyOTP()}
                                        disabled={isLoading || otp.some(d => !d)}
                                        className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-md shadow-emerald-100 text-sm"
                                    >
                                        {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : t("auth.verifyBtn")}
                                    </Button>

                                    <div className="text-center space-y-4">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                            {countdown > 0 ? (
                                                <span>{t("auth.resendInOTP")} <span className="text-emerald-500">{countdown}s</span></span>
                                            ) : (
                                                <button onClick={handleSendOTP} className="text-emerald-600 hover:underline">{t("auth.resendNow")}</button>
                                            )}
                                        </p>
                                        <button onClick={() => setStep("email")} className="text-xs font-extrabold uppercase tracking-wider text-slate-300 hover:text-slate-500">{t("auth.changeEmail")}</button>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
