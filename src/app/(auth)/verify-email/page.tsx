"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
    CheckCircle2, XCircle, Loader2, ArrowRight,
    ChefHat
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import Link from "next/link";
import confetti from "canvas-confetti";
import { useLanguage } from "@/lib/i18n/context";

function VerifyEmailContent() {
    const { t } = useLanguage();
    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get("token");
    const hasToken = Boolean(token);
    const [status, setStatus] = useState<"loading" | "success" | "error" | "expired">(hasToken ? "loading" : "error");
    const [message, setMessage] = useState(hasToken ? "" : t("auth.invalidTokenOrMissing"));

    useEffect(() => {
        if (status === "success") {
            confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 },
                colors: ["#10b981", "#34d399", "#6ee7b7", "#059669"]
            });
        }
    }, [status]);

    useEffect(() => {
        if (!token) return;

        const verifyEmail = async () => {
            try {
                const res = await fetch(`/api/auth/verify-email?token=${token}`);
                const data = await res.json();

                if (res.ok) {
                    setStatus("success");
                    setMessage(t("auth.verifyEmailSuccess"));
                } else {
                    let errStr = t("auth.verifyEmailError");
                    if (data.code === "TOKEN_EXPIRED") {
                        errStr = t("auth.invalidTokenOrExpired");
                        setStatus("expired");
                    } else if (data.code === "INVALID_TOKEN" || data.code === "TOKEN_NOT_FOUND") {
                        errStr = t("auth.invalidTokenOrMissing");
                        setStatus("error");
                    } else {
                        setStatus("error");
                    }
                    setMessage(errStr);
                }
            } catch {
                setStatus("error");
                setMessage(t("auth.connError"));
            }
        };

        verifyEmail();
    }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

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
                    <div className="text-center py-2 space-y-5">
                        {status === "loading" && (
                            <div className="space-y-4">
                                <div className="flex justify-center">
                                    <Loader2 className="w-16 h-16 text-emerald-500 animate-spin" />
                                </div>
                                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">{t("auth.verifying")}</h2>
                                <p className="text-slate-500 font-medium">{t("auth.verifyingWait")}</p>
                            </div>
                        )}

                        {status === "success" && (
                            <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-6">
                                <div className="flex justify-center">
                                    <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center border border-emerald-100 shadow-sm shadow-emerald-50">
                                        <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">{t("auth.great")}</h2>
                                    <p className="text-slate-500 font-medium text-sm leading-relaxed">{message}</p>
                                </div>
                                <Link href="/login" className="block pt-2">
                                    <Button className="w-full h-11 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-all shadow-sm shadow-slate-200 text-sm">
                                        {t("auth.loginNowBtn")} <ArrowRight className="ml-2 w-4 h-4" />
                                    </Button>
                                </Link>
                            </motion.div>
                        )}

                        {(status === "error" || status === "expired") && (
                            <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-6">
                                <div className="flex justify-center">
                                    <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center border border-red-100 shadow-sm shadow-red-50">
                                        <XCircle className="w-12 h-12 text-red-500" />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                                        {status === "expired" ? t("auth.expiredLink") : t("auth.failed")}
                                    </h2>
                                    <p className="text-slate-500 font-medium text-sm leading-relaxed">{message}</p>
                                </div>

                                <div className="space-y-4 pt-2">
                                    <Button
                                        variant="outline"
                                        className="w-full h-11 rounded-xl border-slate-200 font-semibold hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-all text-sm"
                                        onClick={() => router.push("/resend-verify")}
                                    >
                                        {t("auth.resendVerifyEmail")}
                                    </Button>
                                    <Link href="/login" className="block text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-emerald-500 transition-colors">
                                        {t("auth.backToLogin3")}
                                    </Link>
                                </div>
                            </motion.div>
                        )}
                    </div>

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

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={
            <div className="flex h-32 w-full items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            </div>
        }>
            <VerifyEmailContent />
        </Suspense>
    );
}
