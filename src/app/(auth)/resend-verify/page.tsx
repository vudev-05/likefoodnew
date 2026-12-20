"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useState, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
    Mail, Loader2, ArrowRight, CheckCircle2, AlertCircle,
    ChefHat
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { isValidEmailFormat } from "@/lib/validation";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/context";

function ResendVerifyContent() {
    const { t, isVietnamese } = useLanguage();
    const tr = (viText: string, enKey: string) => (isVietnamese ? viText : t(enKey));
    const searchParams = useSearchParams();
    const router = useRouter();
    const initialEmail = searchParams.get("email") || "";
    const initialStep = (searchParams.get("step") === "otp" && initialEmail) ? "otp" : "email";
    const [step, setStep] = useState<"email" | "otp">(initialStep as "email" | "otp");
    const [email, setEmail] = useState(initialEmail);
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        if (!isValidEmailFormat(email)) {
            setError(t("auth.invalidEmail"));
            setIsLoading(false);
            return;
        }

        try {
            const res = await fetch("/api/auth/resend-verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();

            if (res.ok) {
                if (data.alreadyVerified) {
                    // Account is already verified — redirect to login
                    router.push("/login?message=" + encodeURIComponent(tr("Tài khoản đã xác thực. Hãy đăng nhập.", "auth.accountVerifiedLogin")));
                    return;
                }
                setStep("otp");
            } else {
                setError(tr("Không thể gửi yêu cầu. Vui lòng thử lại.", "auth.sendFailedTryAgain"));
            }
        } catch {
            setError(t("auth.connError"));
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOTP = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        const otpValue = otp.join("").toUpperCase();
        if (otpValue.length < 6) return;

        setIsLoading(true);
        setError("");

        try {
            const res = await fetch("/api/auth/verify-email", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp: otpValue }),
            });

            if (res.ok) {
                setIsSuccess(true);
            } else {
                await res.json();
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
                    <AnimatePresence mode="wait">
                        {!isSuccess ? (
                            step === "email" ? (
                                <motion.div key="email" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} className="space-y-10">
                                    <div className="text-center">
                                        <Link href="/" className="inline-flex items-center gap-2 mb-6">
                                            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
                                                <ChefHat className="w-6 h-6" />
                                            </div>
                                            <span className="text-xl font-extrabold tracking-tight text-slate-900">LIKE<span className="text-emerald-600">FOOD</span></span>
                                        </Link>
                                        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 mb-3">{t("auth.resendVerifyFormTitle")}</h1>
                                        <p className="text-slate-400 font-medium text-sm">{t("auth.resendVerifyFormDesc")}</p>
                                    </div>

                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        {error && (
                                            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-xs font-semibold flex items-center gap-3">
                                                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                                            </motion.div>
                                        )}

                                        <div className="relative group">
                                            <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                                            <input
                                                type="email" required value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                className="w-full pl-12 pr-6 py-3 bg-slate-50 border-slate-100 border rounded-xl outline-none focus:bg-white focus:border-emerald-500/30 focus:ring-2 focus:ring-emerald-500/20 transition-all font-medium text-sm"
                                                placeholder={t("auth.yourEmail")}
                                            />
                                        </div>

                                        <Button disabled={isLoading} type="submit" className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-all shadow-sm shadow-slate-200 text-sm">
                                            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <span className="flex items-center gap-2">{t("auth.sendCodeNow")} <ArrowRight className="w-4 h-4" /></span>}
                                        </Button>

                                        <div className="text-center">
                                            <Link href="/login" className="text-xs font-extrabold uppercase tracking-wider text-slate-400 hover:text-emerald-500 transition-colors">
                                                {t("auth.alreadyGotEmailLogin")}
                                            </Link>
                                        </div>
                                    </form>
                                </motion.div>
                            ) : (
                                <motion.div key="otp" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
                                    <div className="text-center">
                                        <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 mx-auto lg:mx-0 mb-6 border border-emerald-100">
                                            <Mail className="w-8 h-8" />
                                        </div>
                                        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 mb-3">{t("auth.verifyEmailOTP")}</h1>
                                        <p className="text-slate-400 font-medium">{t("auth.sentNewCodeTo")} <br /><span className="text-slate-900 font-bold">{email}</span></p>
                                    </div>

                                    <div className="space-y-6">
                                        {error && (
                                            <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-xs font-semibold flex items-center gap-3">
                                                <AlertCircle className="w-4 h-4" /> {error}
                                            </div>
                                        )}

                                        <div className="flex justify-between gap-1.5 sm:gap-2">
                                            {otp.map((char, idx) => (
                                                <input
                                                    key={idx}
                                                    ref={(el) => { otpRefs.current[idx] = el; }}
                                                    type="text"
                                                    maxLength={1}
                                                    value={char}
                                                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                                                    onKeyDown={(e) => handleKeyDown(idx, e)}
                                                    className="w-full h-11 sm:h-16 text-center text-xl sm:text-2xl font-extrabold bg-slate-50 border-slate-100 border rounded-2xl focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 outline-none transition-all uppercase"
                                                />
                                            ))}
                                        </div>

                                        <Button
                                            onClick={() => handleVerifyOTP()}
                                            disabled={isLoading || otp.some(c => !c)}
                                            className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-md shadow-emerald-100 text-sm"
                                        >
                                            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : t("auth.verifyAccountBtn")}
                                        </Button>

                                        <div className="text-center">
                                            <button onClick={() => setStep("email")} className="text-xs font-extrabold uppercase tracking-wider text-slate-300 hover:text-slate-500 underline underline-offset-4 decoration-slate-200">{t("auth.resendAnotherCode")}</button>
                                        </div>
                                    </div>
                                </motion.div>
                            )
                        ) : (
                            <motion.div key="success" initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center space-y-5 py-6">
                                <div className="flex justify-center">
                                    <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center border border-emerald-100 shadow-sm shadow-emerald-50">
                                        <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{t("auth.successTitle")}</h1>
                                    <p className="text-slate-500 font-medium text-sm leading-relaxed">{t("auth.verifySuccessMsg")}</p>
                                </div>
                                <Link href="/login" className="block">
                                    <Button className="w-full h-11 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors shadow-sm text-sm">{t("auth.loginNowBtn")}</Button>
                                </Link>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="mt-6 pt-5 border-t border-slate-50 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-300">
                        <span>&copy; 2026 LIKEFOOD</span>
                        <div className="flex gap-4">
                            <Link href="/policies/terms" className="hover:text-emerald-500 transition-colors">{t("auth.footerTerms")}</Link>
                            <Link href="/policies/privacy" className="hover:text-emerald-500 transition-colors">{t("auth.footerPrivacy")}</Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function ResendVerifyPage() {
    return (
        <Suspense fallback={<div className="flex h-screen items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-emerald-500" /></div>}>
            <ResendVerifyContent />
        </Suspense>
    );
}
