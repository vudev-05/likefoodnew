"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { motion } from "framer-motion";
import { VIEWPORT_ONCE } from "@/lib/motion";
import { useLanguage } from "@/lib/i18n/context";

export default function FeaturedHeader() {
    const { t } = useLanguage();
    return (
        <motion.div
            className="text-center mb-[clamp(0.9rem,1.8vw,1.5rem)]"
            initial={{ opacity: 0, y: -12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.4, ease: "easeOut" }}
        >
            <motion.div
                className="inline-block border-b-2 border-slate-900 relative"
                style={{ paddingBottom: 'clamp(0.15rem,0.24vw,0.225rem)', marginBottom: 'clamp(0.3rem,0.6vw,0.6rem)' }}
                initial={{ width: 0 }}
                whileInView={{ width: '60px' }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.4, delay: 0.1 }}
            />
            <motion.h2
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="font-extrabold uppercase tracking-tight text-slate-900 leading-[0.9] relative"
                style={{ fontSize: 'clamp(0.75rem,2.1vw,1.8rem)' }}
            >
                <span className="relative z-10">{t('shop.featuredProducts')}</span>
                <motion.span
                    className="absolute inset-0 bg-gradient-to-r from-primary/20 via-amber-500/20 to-primary/20 blur-xl opacity-40"
                />
            </motion.h2>
        </motion.div>
    );
}
