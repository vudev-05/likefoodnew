/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Custom 404 Page with SEO metadata, internal links, and schema
 */

import type { Metadata } from "next";
import Link from "next/link";
import { MoveLeft, Search, ShoppingBag, BookOpen, HelpCircle } from "lucide-react";
import { cookies } from "next/headers";

export async function generateMetadata(): Promise<Metadata> {
    const isEn = (await cookies()).get("language")?.value === "en";
    return {
        title: isEn ? "Page Not Found (404)" : "Trang không tồn tại (404)",
        description: isEn
            ? "The page you are looking for does not exist. Discover authentic Vietnamese specialties at LIKEFOOD: dried fish, dried shrimp, dried squid, dried fruits. Delivery across the USA."
            : "Trang bạn tìm kiếm không tồn tại. Khám phá đặc sản Việt Nam chính gốc tại LIKEFOOD: cá khô, tôm khô, mực khô, trái cây sấy. Giao hàng toàn nước Mỹ.",
        // No robots entry: Next.js already emits <meta name="robots" content="noindex"> for 404s
    };
}

const POPULAR_LINKS = [
    { href: "/products", icon: ShoppingBag, vi: "Tất cả sản phẩm", en: "All Products" },
    { href: "/products?category=ca-kho", icon: Search, vi: "Cá khô miền Tây", en: "Dried Fish" },
    { href: "/products?category=tom-muc-kho", icon: Search, vi: "Tôm & Mực khô", en: "Dried Shrimp & Squid" },
    { href: "/posts", icon: BookOpen, vi: "Blog & Hướng dẫn", en: "Blog & Guides" },
    { href: "/faq", icon: HelpCircle, vi: "Câu hỏi thường gặp", en: "FAQ" },
];

export default async function NotFound() {
    const cookieStore = await cookies();
    const lang = cookieStore.get("language")?.value === "en" ? "en" : "vi";

    const copy = {
        vi: {
            title: "Trang không tồn tại!",
            description: "Rất tiếc, đường dẫn bạn đang truy cập không tồn tại hoặc đã bị di dời.",
            tryThis: "Bạn có thể thử:",
            backHome: "Quay lại Trang chủ",
        },
        en: {
            title: "Page Not Found!",
            description: "Sorry, the page you are looking for does not exist or has been moved.",
            tryThis: "You can try:",
            backHome: "Back to Homepage",
        },
    }[lang];

    return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-10 text-center bg-slate-50">
            <div className="w-full max-w-md bg-white border border-slate-100 rounded-2xl shadow-sm p-5 md:p-6">
            <h1 className="text-4xl font-extrabold text-emerald-200 leading-none select-none mb-3">404</h1>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-1 text-slate-900">{copy.title}</h2>
            <p className="text-sm md:text-base text-slate-500 mb-5">{copy.description}</p>

            {/* Internal Links — SEO: helps Google discover important pages */}
            <div className="mb-5 w-full text-left">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">{copy.tryThis}</p>
                <div className="space-y-2">
                    {POPULAR_LINKS.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="flex items-center gap-3 h-10 px-3.5 bg-white rounded-xl border border-slate-200 hover:border-emerald-200 hover:bg-emerald-50 transition-colors text-sm font-medium text-slate-700 hover:text-emerald-700"
                        >
                            <link.icon className="w-4 h-4 shrink-0" />
                            {lang === "en" ? link.en : link.vi}
                        </Link>
                    ))}
                </div>
            </div>

            <Link
                href="/"
                className="inline-flex w-full items-center justify-center gap-2 h-11 px-5 bg-primary text-white text-base font-semibold rounded-xl hover:bg-primary/90 transition-colors group"
            >
                <MoveLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                {copy.backHome}
            </Link>
            </div>
        </div>
    );
}
