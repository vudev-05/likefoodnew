"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { vi } from "./dictionaries/vi";
import { en } from "./dictionaries/en";

export type Language = "vi" | "en";

const LANGUAGE_COOKIE_MAX_AGE = 31536000; // 1 year

function writeLanguageCookie(lang: Language) {
    document.cookie = `language=${lang};path=/;max-age=${LANGUAGE_COOKIE_MAX_AGE};SameSite=Lax`;
}

function readLanguageCookie(): Language | null {
    const match = document.cookie.match(/(?:^|;\s*)language=([^;]*)/);
    const value = match?.[1]?.trim();
    return value === "vi" || value === "en" ? value : null;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Dictionary = any;

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (path: string) => string;
    dict: Dictionary;
    isVietnamese: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
    children: React.ReactNode;
    /**
     * Language from the `language` cookie, read by the root layout on the server.
     * Undefined on a first visit (no cookie yet): the page renders in Vietnamese and the
     * client picks a preference once (see effect below).
     */
    initialLanguage?: Language;
}

export function LanguageProvider({ children, initialLanguage }: LanguageProviderProps) {
    const router = useRouter();
    // Server and client start from the same value (the cookie), so hydration matches.
    const [language, setLanguageState] = useState<Language>(initialLanguage ?? "vi");
    const detectedRef = useRef(false);

    // First visit without a cookie: adopt a stored/browser preference once, persist it in the
    // cookie, and refresh so server components render in that language too.
    useEffect(() => {
        if (detectedRef.current) return;
        detectedRef.current = true;
        if (initialLanguage) {
            try { localStorage.setItem("language", initialLanguage); } catch { /* ignore */ }
            return;
        }
        if (readLanguageCookie()) return;
        let preferred: Language = "vi";
        try {
            const stored = localStorage.getItem("language");
            if (stored === "vi" || stored === "en") preferred = stored;
            else {
                const browserLang = navigator.language || "";
                if (browserLang.toLowerCase().startsWith("en")) preferred = "en";
            }
        } catch { /* ignore */ }
        writeLanguageCookie(preferred);
        if (preferred !== "vi") {
            setLanguageState(preferred);
            router.refresh();
        }
    }, [initialLanguage, router]);

    const setLanguage = useCallback((lang: Language) => {
        setLanguageState(lang);
        if (typeof window !== "undefined") {
            try { localStorage.setItem("language", lang); } catch { /* ignore */ }
            // The cookie drives server rendering (metadata, policies, FAQ, product pages...)
            writeLanguageCookie(lang);
            document.documentElement.lang = lang;
            router.refresh();
        }
    }, [router]);

    const dict = language === "vi" ? vi : en;
    const isVietnamese = language === "vi";

    const t = useCallback((path: string) => {
        const keys = path.split(".");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let result: any = dict;
        for (const key of keys) {
            result = result?.[key];
        }
        return typeof result === "string" ? result : path;
    }, [dict]);

    const value = useMemo(
        () => ({ language, setLanguage, t, dict, isVietnamese }),
        [language, setLanguage, t, dict, isVietnamese],
    );

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error("useLanguage must be used within a LanguageProvider");
    }
    return context;
}
