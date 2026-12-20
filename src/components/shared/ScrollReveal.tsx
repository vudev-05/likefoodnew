import type { ReactNode } from "react";

interface ScrollRevealProps {
    children: ReactNode;
    className?: string;
    /** Kept for API compatibility; the CSS reveal is driven by scroll position. */
    delay?: number;
    direction?: "up" | "down" | "left" | "right";
    once?: boolean;
}

/**
 * Section reveal on scroll — CSS scroll-driven animation (`.lf-reveal` in globals.css).
 * No JavaScript: content is never left invisible (browsers without scroll-driven
 * animations, background tabs or reduced-motion simply show it immediately).
 */
export default function ScrollReveal({ children, className = "" }: ScrollRevealProps) {
    return <div className={`lf-reveal ${className}`.trim()}>{children}</div>;
}
