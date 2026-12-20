"use client";

/**
 * LIKEFOOD - Shared visibility logic for the floating launchers
 * (AI chat on the right, contact on the left).
 *
 * - Appear shortly after the page has loaded (no pop-in during hydration).
 * - Hide while the user scrolls down a long page, re-appear when scrolling up
 *   or near the top. Scroll handling is rAF-throttled and only sets state when
 *   the value actually changes, so the (large) parent component does not
 *   re-render on every scroll event.
 */

import { useEffect, useRef, useState } from "react";

export function useFloatingVisibility(appearDelayMs = 400) {
    const [ready, setReady] = useState(false);
    const [scrollHidden, setScrollHidden] = useState(false);
    const lastY = useRef(0);
    const ticking = useRef(false);

    useEffect(() => {
        const timer = window.setTimeout(() => setReady(true), appearDelayMs);
        return () => window.clearTimeout(timer);
    }, [appearDelayMs]);

    useEffect(() => {
        lastY.current = window.scrollY;
        const update = () => {
            ticking.current = false;
            const y = window.scrollY;
            const delta = y - lastY.current;
            if (Math.abs(delta) < 8) return;
            const hide = delta > 0 && y > 120;
            lastY.current = y;
            setScrollHidden((prev) => (prev === hide ? prev : hide));
        };
        const onScroll = () => {
            if (ticking.current) return;
            ticking.current = true;
            window.requestAnimationFrame(update);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return { ready, scrollHidden, visible: ready && !scrollHidden };
}

/** Matches Tailwind's `sm` breakpoint: true below 640px. */
export function useIsMobileViewport() {
    const [isMobile, setIsMobile] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia("(max-width: 639px)");
        const sync = () => setIsMobile(mq.matches);
        sync();
        mq.addEventListener("change", sync);
        return () => mq.removeEventListener("change", sync);
    }, []);
    return isMobile;
}

/**
 * Shared look of the floating launchers so both read as one family:
 * 56px circle, same shadow and focus ring, same bottom offset
 * (above the mobile bottom nav + safe area on < lg, 24px on desktop).
 */
export const LAUNCHER_BOTTOM = "bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-6";

export const LAUNCHER_SHAPE =
    "relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full shadow-lg shadow-slate-900/15 ring-1 ring-black/5 transition-[background-color,box-shadow,color] duration-150 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30";
