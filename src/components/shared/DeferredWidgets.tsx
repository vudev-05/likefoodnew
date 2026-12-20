"use client";

/**
 * LIKEFOOD - Floating widgets (AI chat, contact launcher) loaded AFTER the page is
 * interactive: their JavaScript is fetched in a separate chunk and mounted when the
 * browser is idle, so it never competes with the first render / hydration.
 */
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const ChatbotAI = dynamic(() => import("@/components/shared/ChatbotAI"), { ssr: false });
const ContactLauncher = dynamic(() => import("@/components/shared/ContactLauncher"), { ssr: false });

export default function DeferredWidgets() {
    const [ready, setReady] = useState(false);
    useEffect(() => {
        const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
        let t: ReturnType<typeof setTimeout> | undefined;
        const go = () => setReady(true);
        if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 2500 });
        else t = setTimeout(go, 1200);
        return () => { if (t) clearTimeout(t); };
    }, []);
    if (!ready) return null;
    return (
        <>
            <ChatbotAI />
            <ContactLauncher />
        </>
    );
}
