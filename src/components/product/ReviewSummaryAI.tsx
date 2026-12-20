"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useState, useEffect } from "react";
import { Sparkles, Loader2, CheckCircle2 } from "lucide-react";

import { useLanguage } from "@/lib/i18n/context";

interface ReviewSummaryAIProps {
    productId: number;
}

export default function ReviewSummaryAI({ productId }: ReviewSummaryAIProps) {
    const { t } = useLanguage();
    const [summary, setSummary] = useState<string>("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchSummary = async () => {
            try {
                setIsLoading(true);
                const res = await fetch(`/api/ai/summarize?productId=${productId}`);
                if (res.ok) {
                    const data = await res.json();
                    if (data && data.summary) {
                        setSummary(data.summary);
                    }
                }
            } catch (err) {
                // Silent fail for AI summary
                console.warn("Review Summary Error:", err);
            } finally {
                setIsLoading(false);
            }
        };

        if (productId) {
            fetchSummary();
        }
    }, [productId]);

    if (isLoading) {
        return (
            <div className="flex items-center gap-3 rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/40 px-5 py-4" role="status">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-600" aria-hidden />
                <p className="text-sm text-slate-600">{t("reviewSummary.analyzing")}</p>
            </div>
        );
    }

    if (error || !summary) return null;

    return (
        <section className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50/80 to-white p-5 sm:p-6" aria-labelledby="ai-review-summary-title">
            <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white" aria-hidden>
                    <Sparkles className="h-4 w-4" />
                </span>
                <div>
                    <h3 id="ai-review-summary-title" className="font-outfit text-base font-bold text-slate-900">{t("reviewSummary.title")}</h3>
                    <p className="text-xs text-slate-500">{t("reviewSummary.subtitle")}</p>
                </div>
            </div>

            <div className="mt-4 space-y-1.5 text-sm leading-relaxed text-slate-700">
                {summary.split('\n').filter((line) => line.trim()).map((line, i) => {
                    const isBullet = /^\s*[-*•]\s+/.test(line);
                    return isBullet ? (
                        <p key={i} className="flex gap-2.5 pl-1">
                            <CheckCircle2 className="mt-[0.3em] h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                            <span>{line.replace(/^\s*[-*•]\s+/, "")}</span>
                        </p>
                    ) : (
                        <p key={i}>{line}</p>
                    );
                })}
            </div>
        </section>
    );
}
