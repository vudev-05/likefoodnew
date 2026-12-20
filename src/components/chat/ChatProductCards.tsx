"use client";

/**
 * LIKEFOOD - Compact product cards shown under an AI answer.
 *
 * The AI answers with Markdown links such as `[Tên sản phẩm](/products/slug)`.
 * Once an answer has finished streaming, the first few product links are
 * resolved through the public product API and shown as small horizontal cards
 * (image, name, price, "Xem" button). Lookups are cached per page session.
 */

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Package } from "lucide-react";
import { formatPrice } from "@/lib/currency";
import { DURATION, EASE_OUT } from "@/lib/motion";

interface ChatProduct {
    slug: string;
    name: string;
    nameEn?: string | null;
    image?: string | null;
    price: number;
    salePrice?: number | null;
    isOnSale?: boolean;
    saleStartAt?: string | null;
    saleEndAt?: string | null;
}

const MAX_CARDS = 3;
const cache = new Map<string, Promise<ChatProduct | null>>();

function loadProduct(slug: string): Promise<ChatProduct | null> {
    const hit = cache.get(slug);
    if (hit) return hit;
    const p = fetch(`/api/products/${encodeURIComponent(slug)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
            if (!data || typeof data.price !== "number") return null;
            return {
                slug: data.slug || slug,
                name: data.name,
                nameEn: data.nameEn,
                image: data.image || data.images?.[0]?.imageUrl || data.images?.[0]?.url || null,
                price: data.price,
                salePrice: data.salePrice,
                isOnSale: data.isOnSale,
                saleStartAt: data.saleStartAt,
                saleEndAt: data.saleEndAt,
            } as ChatProduct;
        })
        .catch(() => null);
    cache.set(slug, p);
    return p;
}

/** Same rule as the catalog: sale price only when on sale, cheaper and inside its window. */
function effectivePrice(p: ChatProduct): number {
    const now = Date.now();
    const inWindow =
        (!p.saleStartAt || new Date(p.saleStartAt).getTime() <= now) &&
        (!p.saleEndAt || new Date(p.saleEndAt).getTime() >= now);
    if (p.isOnSale && p.salePrice != null && p.salePrice > 0 && p.salePrice < p.price && inWindow) return p.salePrice;
    return p.price;
}

/** Product slugs linked in a Markdown answer, in order, unique, max 3. */
export function extractProductSlugs(markdown: string): string[] {
    const slugs: string[] = [];
    const re = /\]\((?:https?:\/\/[^)\s/]+)?\/products\/([^)\s/?#]+)\)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(markdown)) && slugs.length < MAX_CARDS) {
        const slug = decodeURIComponent(m[1]);
        if (!slugs.includes(slug)) slugs.push(slug);
    }
    return slugs;
}

function ProductCardRow({ slug, isVietnamese, onNavigate }: { slug: string; isVietnamese: boolean; onNavigate?: () => void }) {
    const [product, setProduct] = useState<ChatProduct | null | undefined>(undefined);
    const [imgFailed, setImgFailed] = useState(false);

    useEffect(() => {
        let alive = true;
        loadProduct(slug).then((p) => {
            if (alive) setProduct(p);
        });
        return () => {
            alive = false;
        };
    }, [slug]);

    if (product === null) return null;

    if (product === undefined) {
        return (
            <div className="flex h-16 items-center gap-3 rounded-xl border border-slate-100 bg-white p-2" aria-hidden>
                <div className="h-12 w-12 shrink-0 animate-pulse rounded-lg bg-slate-100" />
                <div className="flex-1 space-y-2">
                    <div className="h-3 w-3/4 animate-pulse rounded bg-slate-100" />
                    <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
                </div>
            </div>
        );
    }

    const name = !isVietnamese && product.nameEn ? product.nameEn : product.name;
    const price = effectivePrice(product);
    const discounted = price < product.price;

    return (
        <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.base, ease: EASE_OUT }}
        >
            <Link
                href={`/products/${product.slug}`}
                onClick={onNavigate}
                className="group flex h-16 items-center gap-3 rounded-xl border border-slate-200 bg-white p-2 pr-2.5 transition-[border-color,box-shadow] duration-150 hover:border-emerald-200 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30"
            >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-50">
                    {product.image && !imgFailed ? (
                        <Image
                            src={product.image}
                            alt={name}
                            fill
                            sizes="48px"
                            className="object-cover"
                            onError={() => setImgFailed(true)}
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-300">
                            <Package className="h-5 w-5" />
                        </div>
                    )}
                </div>
                <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[13px] font-semibold leading-5 text-slate-800 group-hover:text-emerald-700">
                        {name}
                    </p>
                    <p className="mt-0.5 flex items-baseline gap-1.5 text-[13px] leading-5">
                        <span className="font-bold text-rose-600">{formatPrice(price)}</span>
                        {discounted && (
                            <span className="text-[11px] text-slate-400 line-through">{formatPrice(product.price)}</span>
                        )}
                    </p>
                </div>
                <span className="inline-flex h-8 shrink-0 items-center rounded-xl bg-primary px-3 text-xs font-semibold text-white transition-colors duration-150 group-hover:bg-primary/90">
                    {isVietnamese ? "Xem" : "View"}
                </span>
            </Link>
        </motion.div>
    );
}

export default function ChatProductCards({
    slugs,
    isVietnamese,
    onNavigate,
}: {
    slugs: string[];
    isVietnamese: boolean;
    onNavigate?: () => void;
}) {
    if (slugs.length === 0) return null;
    return (
        <div className="mt-2 space-y-2" aria-label={isVietnamese ? "Sản phẩm được gợi ý" : "Suggested products"}>
            {slugs.map((slug) => (
                <ProductCardRow key={slug} slug={slug} isVietnamese={isVietnamese} onNavigate={onNavigate} />
            ))}
        </div>
    );
}
