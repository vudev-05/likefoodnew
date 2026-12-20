"use client";

/**
 * LIKEFOOD — Combo recommendation block
 * - With `productId`: combos built around that product (bought together, mix & match, gift / on-sale add-ons).
 * - Without: combos for the current shopper (personal, bought together, budget, gift).
 * Prices are the real sum of current prices — no invented combo discount. "You save" is shown only
 * from real sale / flash prices vs list price.
 */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Loader2, Plus, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import ImageWithFallback from "@/components/shared/ImageWithFallback";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/lib/i18n/context";
import { analytics } from "@/lib/analytics/sdk";
import { formatPrice, formatVndEquivalent } from "@/lib/currency";
import type { Combo } from "@/lib/ai/combo-engine";
import type { RecProduct } from "@/lib/ai/recommendation-engine";

interface ComboRecommendationProps {
    /** Build combos around this product (product page). Omit for shopper-based combos. */
    productId?: number;
    limit?: number;
    className?: string;
}

const productHref = (p: RecProduct) => (p.slug ? `/products/${p.slug}` : `/products/${p.id}`);

export default function ComboRecommendation({ productId, limit = 3, className = "" }: ComboRecommendationProps) {
    const { isVietnamese } = useLanguage();
    const { addItem } = useCart();
    const [combos, setCombos] = useState<Combo[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [deselected, setDeselected] = useState<Record<string, number[]>>({});
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        (async () => {
            try {
                setLoading(true);
                const params = new URLSearchParams({ limit: String(limit) });
                if (productId) params.set("productId", String(productId));
                else {
                    const { anonymousId } = analytics.getIdentity();
                    if (anonymousId) params.set("anonymousId", anonymousId);
                }
                const res = await fetch(`/api/ai/combo?${params}`, { cache: "no-store", signal: controller.signal });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data: { combos?: Combo[] } = await res.json();
                const list = (data.combos ?? []).filter((c) => c.products.length >= 2);
                setCombos(list);
                setActiveId(list[0]?.id ?? null);
                setDeselected({});
            } catch (error) {
                if ((error as Error).name !== "AbortError") setCombos([]);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        })();
        return () => controller.abort();
    }, [productId, limit]);

    const active = useMemo(() => combos.find((c) => c.id === activeId) ?? combos[0], [combos, activeId]);
    const off = active ? deselected[active.id] ?? [] : [];
    const selected = active ? active.products.filter((p) => !off.includes(p.id)) : [];
    const total = selected.reduce((s, p) => s + p.effectivePrice, 0);
    const savings = selected.reduce((s, p) => s + Math.max(0, p.price - p.effectivePrice), 0);

    if (loading) {
        return <div className={`h-56 rounded-2xl bg-slate-100 animate-pulse ${className}`} aria-hidden />;
    }
    if (!active) return null;

    const nameOf = (p: RecProduct) => (!isVietnamese && p.nameEn ? p.nameEn : p.name);
    // On a product page the current product is always part of the combo.
    const isLocked = (p: RecProduct) => productId != null && p.id === productId;

    const toggle = (p: RecProduct) => {
        if (isLocked(p)) return;
        setDeselected((prev) => {
            const cur = prev[active.id] ?? [];
            return { ...prev, [active.id]: cur.includes(p.id) ? cur.filter((id) => id !== p.id) : [...cur, p.id] };
        });
    };

    const handleAddCombo = () => {
        if (selected.length === 0) {
            toast.error(isVietnamese ? "Vui lòng chọn ít nhất 1 sản phẩm" : "Please select at least 1 item");
            return;
        }
        setAdding(true);
        let added = 0;
        for (const p of selected) {
            const discounted = p.effectivePrice < p.price;
            const ok = addItem({
                productId: p.id,
                slug: p.slug ?? undefined,
                name: p.name,
                nameEn: p.nameEn,
                price: p.effectivePrice,
                originalPrice: p.originalPrice ?? undefined,
                salePrice: discounted ? p.effectivePrice : undefined,
                isOnSale: discounted,
                image: p.image ?? undefined,
                quantity: 1,
                inventory: p.inventory,
                category: p.category,
            });
            if (ok) added++;
            else if (added === 0) break; // e.g. not logged in → CartContext already showed a toast
        }
        if (added > 0) {
            toast.success(isVietnamese ? `Đã thêm ${added} sản phẩm của combo vào giỏ` : `Added ${added} combo items to cart`);
        }
        setAdding(false);
    };

    return (
        <section aria-labelledby="combo-title" className={className}>
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h2 id="combo-title" className="font-outfit text-2xl font-bold text-slate-900">
                        {productId
                            ? (isVietnamese ? "Combo gợi ý mua kèm" : "Suggested combos")
                            : (isVietnamese ? "Combo gợi ý cho bạn" : "Combos for you")}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        {isVietnamese
                            ? "Giá combo là tổng giá hiện tại của từng món — bỏ chọn món bạn không cần."
                            : "Combo price is the sum of each item's current price — untick anything you don't need."}
                    </p>
                </div>
                {combos.length > 1 && (
                    <div role="tablist" aria-label={isVietnamese ? "Chọn combo" : "Choose a combo"} className="flex flex-wrap gap-2">
                        {combos.map((c) => (
                            <button
                                key={c.id}
                                type="button"
                                role="tab"
                                aria-selected={c.id === active.id}
                                onClick={() => setActiveId(c.id)}
                                className={`rounded-xl px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                                    c.id === active.id
                                        ? "bg-emerald-700 text-white"
                                        : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                                }`}
                            >
                                {isVietnamese ? c.name : c.nameEn}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="mt-5 grid gap-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-8">
                <div className="min-w-0">
                    <p className="mb-3 text-sm text-slate-600">{isVietnamese ? active.reason : active.reasonEn}</p>
                    <ul className="flex items-start gap-2 overflow-x-auto pb-1 [scrollbar-width:thin] sm:gap-3">
                        {active.products.map((p, i) => {
                            const on = !off.includes(p.id);
                            const locked = isLocked(p);
                            return (
                                <li key={p.id} className="flex shrink-0 items-start gap-2 sm:gap-3">
                                    {i > 0 && <Plus className="mt-14 h-4 w-4 shrink-0 text-slate-400" aria-hidden />}
                                    <div className="w-[128px] sm:w-[144px]">
                                        <button
                                            type="button"
                                            onClick={() => toggle(p)}
                                            disabled={locked}
                                            aria-pressed={on}
                                            aria-label={`${on ? (isVietnamese ? "Bỏ chọn" : "Deselect") : (isVietnamese ? "Chọn" : "Select")} ${nameOf(p)}`}
                                            className={`relative block aspect-square w-full overflow-hidden rounded-xl bg-slate-50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-default ${
                                                on ? "ring-2 ring-emerald-600" : "opacity-60 ring-1 ring-slate-200 hover:opacity-100"
                                            }`}
                                        >
                                            <ImageWithFallback src={p.image} alt={nameOf(p)} fill className="object-cover" sizes="144px" />
                                            {locked ? (
                                                <span className="absolute left-2 top-2 rounded-full bg-emerald-700 px-2 py-0.5 text-[11px] font-semibold text-white">
                                                    {isVietnamese ? "Sản phẩm này" : "This item"}
                                                </span>
                                            ) : (
                                                <span
                                                    aria-hidden
                                                    className={`absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-md border-2 ${
                                                        on ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300 bg-white text-transparent"
                                                    }`}
                                                >
                                                    <Check className="h-4 w-4 stroke-[3px]" />
                                                </span>
                                            )}
                                        </button>
                                        <Link
                                            href={productHref(p)}
                                            className="mt-2 line-clamp-2 rounded text-sm font-medium leading-snug text-slate-900 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                        >
                                            {nameOf(p)}
                                        </Link>
                                        <p className="mt-0.5 text-sm">
                                            <span className="font-bold text-slate-900">{formatPrice(p.effectivePrice)}</span>
                                            {p.effectivePrice < p.price && (
                                                <span className="ml-1.5 text-xs text-slate-400 line-through">{formatPrice(p.price)}</span>
                                            )}
                                        </p>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between lg:w-64 lg:flex-col lg:items-stretch lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                    <div>
                        <p className="text-sm text-slate-500">
                            {isVietnamese ? `Tổng ${selected.length} sản phẩm` : `Total for ${selected.length} items`}
                        </p>
                        <p className="font-outfit text-3xl font-bold text-slate-900" aria-live="polite">{formatPrice(total)}</p>
                        <p className="text-sm text-slate-500">{formatVndEquivalent(total)}</p>
                        {savings > 0.009 && (
                            <p className="mt-1 text-sm font-semibold text-emerald-700">
                                {isVietnamese ? `Tiết kiệm ${formatPrice(savings)} nhờ giá khuyến mãi` : `You save ${formatPrice(savings)} with current sale prices`}
                            </p>
                        )}
                    </div>
                    <Button
                        onClick={handleAddCombo}
                        disabled={adding || selected.length === 0}
                        className="h-12 rounded-xl bg-emerald-700 px-5 text-base font-bold text-white hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                    >
                        {adding ? (
                            <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                        ) : (
                            <span className="flex items-center gap-2">
                                <ShoppingCart className="h-5 w-5" aria-hidden />
                                {isVietnamese ? "Thêm cả combo vào giỏ" : "Add combo to cart"}
                            </span>
                        )}
                    </Button>
                </div>
            </div>
        </section>
    );
}
