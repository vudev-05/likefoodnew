/**
 * LIKEFOOD - Motion system (one source of truth for animations).
 *
 * Rules:
 *  - UI feedback (hover, press, toggles): 150 ms.
 *  - Small enter/exit (menus, popovers, chips, toasts): 200–250 ms.
 *  - Content reveal (sections, cards, modals, drawers): 300–400 ms, never > 450 ms.
 *  - Distance: 8–16 px. Never 40+ px slides or big scale jumps.
 *  - One easing for enter (EASE_OUT), springs only for drag/sheet-like panels.
 *  - No infinite decorative loops (pulse blobs, floating). Allowed loops: loaders,
 *    skeleton shimmer, live/"đang diễn ra" dots, typing indicator.
 *  - prefers-reduced-motion is respected globally (MotionProvider + globals.css).
 */
import type { Transition, Variants } from "framer-motion";

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

export const DURATION = {
    fast: 0.15,
    base: 0.25,
    slow: 0.4,
} as const;

export const SPRING_PANEL: Transition = { type: "spring", stiffness: 380, damping: 34, mass: 0.9 };

export const transition = (duration: number = DURATION.slow, delay = 0): Transition => ({
    duration,
    delay,
    ease: EASE_OUT,
});

/** Fade + small rise — default for sections and cards. */
export const fadeUp: Variants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: transition(DURATION.slow) },
};

export const fadeIn: Variants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: transition(DURATION.base) },
};

/** Popovers, dropdowns, chat bubbles. */
export const popIn: Variants = {
    hidden: { opacity: 0, y: 6, scale: 0.98 },
    show: { opacity: 1, y: 0, scale: 1, transition: transition(DURATION.base) },
    exit: { opacity: 0, y: 4, scale: 0.98, transition: transition(DURATION.fast) },
};

/** Parent that staggers its children (grids, lists). */
export const staggerContainer = (stagger = 0.04, delayChildren = 0): Variants => ({
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren } },
});

/** whileInView defaults: reveal once, a little before the element is fully visible. */
export const VIEWPORT_ONCE = { once: true, amount: 0.15, margin: "0px 0px -40px 0px" } as const;
