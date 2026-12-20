"use client";

/**
 * Global framer-motion settings: honour the user's "reduce motion" OS setting
 * and use the shared easing/duration by default.
 */
import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { DURATION, EASE_OUT } from "@/lib/motion";

export default function MotionProvider({ children }: { children: ReactNode }) {
    return (
        <MotionConfig reducedMotion="user" transition={{ duration: DURATION.slow, ease: EASE_OUT }}>
            {children}
        </MotionConfig>
    );
}
