"use client";

/**
 * LIKEFOOD - countdown to a real end time (e.g. the flash-sale campaign end returned by
 * /api/products/flash-sale as `countdown`). Returns null when there is no target, so callers
 * can hide the timer instead of inventing one. Calls `onExpire` once when it reaches zero.
 */

import { useEffect, useRef, useState } from "react";

export interface CountdownParts {
    hours: number;
    minutes: number;
    seconds: number;
}

function partsUntil(targetMs: number): CountdownParts | null {
    const diff = targetMs - Date.now();
    if (diff <= 0) return null;
    return {
        hours: Math.floor(diff / 3_600_000),
        minutes: Math.floor((diff / 60_000) % 60),
        seconds: Math.floor((diff / 1000) % 60),
    };
}

export function useCountdownTo(target: string | Date | null | undefined, onExpire?: () => void): CountdownParts | null {
    const targetMs = target ? new Date(target).getTime() : NaN;
    const [parts, setParts] = useState<CountdownParts | null>(null);
    const onExpireRef = useRef(onExpire);
    useEffect(() => {
        onExpireRef.current = onExpire;
    });

    useEffect(() => {
        if (!Number.isFinite(targetMs)) {
            setParts(null);
            return;
        }
        let fired = false;
        const tick = () => {
            const next = partsUntil(targetMs);
            setParts(next);
            if (!next && !fired) {
                fired = true;
                clearInterval(timer);
                onExpireRef.current?.();
            }
        };
        const timer = setInterval(tick, 1000);
        tick();
        return () => clearInterval(timer);
    }, [targetMs]);

    return parts;
}
