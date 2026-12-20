"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
    Lock, Loader2, ArrowRight, CheckCircle2, AlertCircle,
    ChefHat, Eye, EyeOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import Link from "next/link";
import { isStrongPassword } from "@/lib/validation";
import { twMerge } from "tailwind-merge";
import { useLanguage } from "@/lib/i18n/context";

function ResetPasswordContent() {
    const { t, isVietnamese } = useLanguage();
    const tr = (viText: string, enKey: string) => (isVietnamese ? viText : t(enKey));
    const searchParams = useSearchParams();
    const token = searchParams.get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!token) {
            setError(t("auth.invalidTokenOTP"));
            return;
        }

        if (password !== confirmPassword) {
            setError(t("auth.passwordMismatch"));
            return;
        }

        if (!isStrongPassword(password)) {
            setError(t("auth.passwordWeak"));
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            const res = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, password }),
            });

            if (res.ok) {
                setIsSuccess(true);
            } else {
                await res.json();
                setError(res.status === 400 ? t("auth.invalidTokenOrExpired") : tr("Không thể gửi yêu cầu. Vui lòng thử lại.", "auth.sendFailedTryAgain"));
            }
        } catch {
            setError(t("auth.connError"));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center px-4 py-10 sm:py-14">
            <div className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-5 md:p-6 shadow-sm">
                <div className="w-full">
                    {!isSuccess ? (
                        <>
                            <div className="text-center mb-6">
                                <Link href="/" className="inline-flex items-center gap-2 mb-6">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
                                        <ChefHat className="w-6 h-6" />
                                    </div>
                                    <span className="text-xl font-extrabold tracking-tight text-slate-900">LIKE<span className="text-emerald-600">FOOD</span></span>
                                </Link>
                                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 mb-3">{t("auth.setPasswordTitle")}</h1>
                                <p className="text-slate-400 font-medium text-sm">{t("auth.enterNewPassDesc")}</p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {error && (
                                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-xs font-semibold flex items-center gap-3">
                                        <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                                    </motion.div>
                                )}

                                {!token && (
                                    <div className="p-4 bg-orange-50 border border-orange-100 text-orange-600 rounded-2xl text-xs font-semibold flex items-center gap-3">
                                        <AlertCircle className="w-4 h-4 shrink-0" />
                                        {t("auth.missingTokenMsg")}
                                    </div>
                                )}

                                <div className="space-y-4">
                                    <div className="relative group">
                                        <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                                        <input
                                            type={showPassword ? "text" : "password"} required disabled={!token} value={password}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setPassword(val);
                                                let score = 0;
                                                if (val.length > 8) score++;
                                                if (/[A-Z]/.test(val)) score++;
                                                if (/[0-9]/.test(val)) score++;
                                                if (/[^A-Za-z0-9]/.test(val)) score++;
                                                setPasswordStrength(score);
                                            }}
                                            className="w-full pl-12 pr-12 py-3 bg-slate-50 border-slate-100 border rounded-xl outline-none focus:bg-white focus:border-emerald-500/30 focus:ring-2 focus:ring-emerald-500/20 transition-all font-medium text-sm"
                                            placeholder={t("auth.newPasswordPlaceholder")}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-emerald-500 transition-colors p-1"
                                        >
                                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>

                                    <div className="relative group">
                                        <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                                        <input
                                            type={showPassword ? "text" : "password"} required disabled={!token} value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            className="w-full pl-12 pr-12 py-3 bg-slate-50 border-slate-100 border rounded-xl outline-none focus:bg-white focus:border-emerald-500/30 focus:ring-2 focus:ring-emerald-500/20 transition-all font-medium text-sm"
                                            placeholder={t("auth.confirmNewPasswordPlaceholder")}
                                        />
                                    </div>

                                    {/* Password Strength Meter */}
                                    {password && (
                                        <div className="px-1 space-y-2">
                                            <div className="flex gap-1 h-1">
                                                {[1, 2, 3, 4].map((s) => (
                                                    <div
                                                        key={s}
                                                        className={twMerge(
                                                            "flex-1 rounded-full transition-all duration-500",
                                                            s <= passwordStrength
                                                                ? passwordStrength <= 1
                                                                    ? "bg-red-400"
                                                                    : passwordStrength <= 3
                                                                        ? "bg-amber-400"
                                                                        : "bg-emerald-500"
                                                                : "bg-slate-100"
                                                        )}
                                                    />
                                                ))}
                                            </div>
                                            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider">
                                                <span className={twMerge(
                                                    passwordStrength <= 1 ? "text-red-500" : passwordStrength <= 3 ? "text-amber-500" : "text-emerald-600"
                                                )}>
                                                    {t("auth.strength")} {passwordStrength <= 1 ? t("auth.weak") : passwordStrength <= 2 ? t("auth.medium") : passwordStrength <= 3 ? t("auth.fair") : t("auth.veryStrong")}
                                                </span>
                                                <span className="text-slate-300">{t("auth.min8Chars")}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <Button disabled={isLoading || !token} type="submit" className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-all mt-2 shadow-sm shadow-slate-200 text-sm">
                                    {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <span className="flex items-center gap-2">{t("auth.updatePasswordBtn")} <ArrowRight className="w-4 h-4" /></span>}
                                </Button>

                                <div className="text-center">
                                    <Link href="/login" className="text-xs font-extrabold uppercase tracking-wider text-slate-400 hover:text-emerald-500 transition-colors">
                                        {t("auth.cancelAndBack")}
                                    </Link>
                                </div>
                            </form>
                        </>
                    ) : (
                        <div className="text-center space-y-5 py-6">
                            <div className="flex justify-center">
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center border border-emerald-100 shadow-sm shadow-emerald-50">
                                    <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                                </motion.div>
                            </div>
                            <div className="space-y-3">
                                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{t("auth.successTitle")}</h1>
                                <p className="text-slate-500 font-medium text-sm leading-relaxed">{t("auth.passwordUpdatedDesc")}</p>
                            </div>
                            <Link href="/login" className="block">
                                <Button className="w-full h-11 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-all shadow-sm shadow-slate-200 text-sm">{t("auth.loginNowBtn")}</Button>
                            </Link>
                        </div>
                    )}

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

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={
            <div className="flex h-32 w-full items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            </div>
        }>
            <ResetPasswordContent />
        </Suspense>
    );
}
