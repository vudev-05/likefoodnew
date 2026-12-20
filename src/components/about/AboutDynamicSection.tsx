"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/i18n/context";

interface PublicSettings {
    ABOUT_STORY_TEXT?: string;
    /** Optional English version; falls back to the Vietnamese text when absent. */
    ABOUT_STORY_TEXT_EN?: string;
}

export function AboutDynamicSection() {
    const { isVietnamese } = useLanguage();
    const [storyVi, setStoryVi] = useState<string | null>(null);
    const [storyEn, setStoryEn] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetch("/api/public/settings");
                if (!res.ok) return;
                const data: PublicSettings = await res.json();
                if (data.ABOUT_STORY_TEXT) {
                    setStoryVi(data.ABOUT_STORY_TEXT);
                }
                if (data.ABOUT_STORY_TEXT_EN) {
                    setStoryEn(data.ABOUT_STORY_TEXT_EN);
                }
            } catch {
                // ignore
            }
        };
        load();
    }, []);

    const story = isVietnamese ? storyVi : (storyEn || storyVi);
    if (!story) return null;

    return (
        <section className="mt-6 md:mt-8">
            <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-100 shadow-sm">
                    <h2 className="text-lg md:text-xl font-extrabold uppercase tracking-wide mb-3 text-slate-800">
                        {isVietnamese ? "Câu chuyện LIKEFOOD" : "The LIKEFOOD Story"}
                    </h2>
                    <p className="max-w-4xl text-slate-600 leading-relaxed whitespace-pre-line text-sm md:text-base">
                        {story}
                    </p>
                </div>
            </div>
        </section>
    );
}
