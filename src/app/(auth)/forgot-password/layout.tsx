/**
 * LIKEFOOD - Forgot password page metadata. The (auth) group is noindex; this gives the page its own
 * title and canonical instead of inheriting the site defaults.
 */

import type { Metadata } from "next";
import { cookies } from "next/headers";

export async function generateMetadata(): Promise<Metadata> {
    const isEn = (await cookies()).get("language")?.value === "en";
    return {
        title: isEn ? "Forgot password" : "Quên mật khẩu",
        alternates: { canonical: "/forgot-password" },
        robots: { index: false, follow: false },
    };
}

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
    return children;
}
