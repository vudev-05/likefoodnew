"use client";

/**
 * Home "recommended" row — personalized from the visitor's behavior (session user,
 * anonymous id, session id), wishlist, cart and orders; falls back to trending products.
 */

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useLanguage } from "@/lib/i18n/context";
import { logger } from "@/lib/logger";
import { analytics } from "@/lib/analytics/sdk";
import ProductCard from "@/components/product/ProductCard";
import { recToCard, type RecCardProduct } from "@/lib/recommendations/to-card";
import type { RecProduct } from "@/lib/ai/recommendation-engine";

export default function RecommendedProductsSection() {
    const { isVietnamese } = useLanguage();
    const { status } = useSession();
    const [products, setProducts] = useState<RecCardProduct[]>([]);
    const [personalized, setPersonalized] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === "loading") return;
        const controller = new AbortController();
        const load = async () => {
            try {
                const { anonymousId, sessionId } = analytics.getIdentity();
                const params = new URLSearchParams({ limit: "12" });
                if (anonymousId) params.set("anonymousId", anonymousId);
                if (sessionId) params.set("sessionId", sessionId);
                const res = await fetch(`/api/recommendations/personalized?${params}`, {
                    cache: "no-store",
                    signal: controller.signal,
                });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data: { personalized?: boolean; products?: RecProduct[] } = await res.json();
                setProducts((data.products ?? []).map(recToCard));
                setPersonalized(!!data.personalized);
            } catch (error) {
                if ((error as Error).name === "AbortError") return;
                logger.error("Failed to fetch recommended products", error as Error, { context: "recommended-products-section" });
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };
        load();
        return () => controller.abort();
    }, [status]);

    if (!loading && products.length === 0) return null;

    const title = personalized
        ? (isVietnamese ? "Gợi ý dành cho bạn" : "Recommended for you")
        : (isVietnamese ? "Sản phẩm nổi bật" : "Featured products");
    const subtitle = personalized
        ? (isVietnamese ? "Dựa trên những gì bạn đã xem, tìm kiếm và mua" : "Based on what you viewed, searched for and bought")
        : (isVietnamese ? "Được khách hàng mua nhiều gần đây" : "Popular with shoppers right now");

    return (
        <section className="w-full px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto py-8" aria-labelledby="recommended-title">
            <div className="mb-6">
                <h2 id="recommended-title" className="text-lg md:text-xl font-extrabold text-slate-800 tracking-wide uppercase">
                    {title}
                </h2>
                {!loading && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
            </div>

            {loading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                    {Array.from({ length: 12 }).map((_, i) => (
                        <div key={i} className="aspect-[3/4] bg-slate-50 rounded-xl border border-slate-100 animate-pulse" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                    {products.map((product) => (
                        <div key={product.id}>
                            <ProductCard product={product} />
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
