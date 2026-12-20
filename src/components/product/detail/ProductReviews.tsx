"use client";

/**
 * LIKEFOOD - Product reviews: rating summary, star filter, review list.
 * Initial reviews come from the server render; more pages and star filters are
 * loaded from GET /api/reviews/[productId].
 */

import { useCallback, useMemo, useState } from "react";
import { Star, BadgeCheck, Loader2, MessageSquareReply, Store } from "lucide-react";
import ImageWithFallback from "@/components/shared/ImageWithFallback";

export interface ProductReview {
    id: number;
    rating: number;
    comment?: string | null;
    createdAt: string;
    adminReply?: string | null;
    repliedAt?: string | null;
    isVerifiedPurchase?: boolean;
    media?: { id: number; url: string; type: string }[];
    user: { id?: number; name: string | null; image?: string | null };
}

interface ProductReviewsProps {
    productId: number;
    initialReviews: ProductReview[];
    distribution: Record<number, number>;
    isVietnamese: boolean;
    /** Slot for the "write a review" button (only shown to eligible buyers). */
    action?: React.ReactNode;
    /** Slot rendered above the list (AI summary). */
    summarySlot?: React.ReactNode;
}

const PAGE_SIZE = 10;

function Stars({ value, size = "sm" }: { value: number; size?: "sm" | "md" }) {
    const cls = size === "md" ? "h-5 w-5" : "h-4 w-4";
    return (
        <span className="inline-flex items-center gap-0.5" aria-hidden>
            {[1, 2, 3, 4, 5].map((i) => (
                <Star
                    key={i}
                    className={`${cls} ${i <= Math.round(value) ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}`}
                />
            ))}
        </span>
    );
}

function initials(name: string | null | undefined) {
    const parts = (name || "").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "K";
    const first = parts[0][0] ?? "";
    const last = parts.length > 1 ? parts[parts.length - 1][0] ?? "" : "";
    return (first + last).toUpperCase();
}

const AVATAR_TONES = [
    "bg-emerald-100 text-emerald-800",
    "bg-amber-100 text-amber-800",
    "bg-sky-100 text-sky-800",
    "bg-rose-100 text-rose-800",
    "bg-violet-100 text-violet-800",
    "bg-emerald-100 text-emerald-800",
];

export default function ProductReviews({
    productId,
    initialReviews,
    distribution,
    isVietnamese,
    action,
    summarySlot,
}: ProductReviewsProps) {
    const vi = isVietnamese;
    const total = useMemo(() => Object.values(distribution).reduce((a, b) => a + b, 0), [distribution]);
    const average = useMemo(
        () => (total > 0 ? Object.entries(distribution).reduce((s, [k, n]) => s + Number(k) * n, 0) / total : 0),
        [distribution, total]
    );

    const [filter, setFilter] = useState<number | null>(null);
    const [reviews, setReviews] = useState<ProductReview[]>(initialReviews);
    const [page, setPage] = useState(1);
    const [listTotal, setListTotal] = useState(total);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState(false);

    const fetchPage = useCallback(
        async (nextPage: number, rating: number | null, append: boolean) => {
            setLoading(true);
            setLoadError(false);
            try {
                const qs = new URLSearchParams({ page: String(nextPage), limit: String(PAGE_SIZE) });
                if (rating) qs.set("rating", String(rating));
                const res = await fetch(`/api/reviews/${productId}?${qs.toString()}`);
                if (!res.ok) throw new Error(String(res.status));
                const data = await res.json();
                const items: ProductReview[] = (data.reviews || []).map((r: ProductReview) => ({
                    ...r,
                    isVerifiedPurchase: r.isVerifiedPurchase === true,
                }));
                setReviews((prev) => {
                    if (!append) return items;
                    const seen = new Set(prev.map((r) => r.id));
                    return [...prev, ...items.filter((r) => !seen.has(r.id))];
                });
                setPage(nextPage);
                setListTotal(data.pagination?.total ?? items.length);
            } catch {
                setLoadError(true);
            } finally {
                setLoading(false);
            }
        },
        [productId]
    );

    const applyFilter = (star: number | null) => {
        if (star === filter) star = null;
        setFilter(star);
        if (star === null) {
            setReviews(initialReviews);
            setPage(1);
            setListTotal(total);
            // Initial server list holds the first page; nothing to fetch.
            return;
        }
        fetchPage(1, star, false);
    };

    const dateFmt = useMemo(
        () => new Intl.DateTimeFormat(vi ? "vi-VN" : "en-US", { year: "numeric", month: "short", day: "numeric" }),
        [vi]
    );

    const hasMore = reviews.length < listTotal;

    return (
        <div className="grid gap-5 lg:grid-cols-[minmax(240px,300px)_1fr] lg:gap-8">
            {/* ── Summary ── */}
            <aside className="lg:sticky lg:top-40 lg:self-start">
                <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 md:p-5">
                    {total > 0 ? (
                        <>
                            <div className="flex items-end gap-3">
                                <span className="text-4xl font-extrabold leading-none text-slate-900">
                                    {average.toFixed(1)}
                                </span>
                                <span className="pb-1 text-sm text-slate-500">/ 5</span>
                            </div>
                            <div className="mt-2 flex items-center gap-2">
                                <Stars value={average} size="md" />
                                <span className="sr-only">
                                    {vi ? `${average.toFixed(1)} trên 5 sao` : `${average.toFixed(1)} out of 5 stars`}
                                </span>
                            </div>
                            <p className="mt-1 text-sm text-slate-600">
                                {vi ? `Từ ${total} đánh giá đã duyệt` : `Based on ${total} published review${total === 1 ? "" : "s"}`}
                            </p>

                            <div className="mt-5 space-y-1.5" role="group" aria-label={vi ? "Lọc theo số sao" : "Filter by rating"}>
                                {[5, 4, 3, 2, 1].map((star) => {
                                    const n = distribution[star] || 0;
                                    const pct = total > 0 ? Math.round((n / total) * 100) : 0;
                                    const active = filter === star;
                                    return (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => applyFilter(star)}
                                            disabled={n === 0}
                                            aria-pressed={active}
                                            aria-label={vi ? `${star} sao: ${n} đánh giá` : `${star} stars: ${n} reviews`}
                                            className={`group grid w-full grid-cols-[2.5rem_1fr_2.5rem] items-center gap-3 rounded-xl px-2 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-default ${
                                                active ? "bg-emerald-50" : "enabled:hover:bg-slate-50"
                                            }`}
                                        >
                                            <span className="flex items-center gap-1 font-medium text-slate-700">
                                                {star}
                                                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden />
                                            </span>
                                            <span className="h-2 overflow-hidden rounded-full bg-slate-100">
                                                <span
                                                    className={`block h-full rounded-full ${active ? "bg-emerald-600" : "bg-amber-400"}`}
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </span>
                                            <span className="text-right tabular-nums text-slate-500">{n}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </>
                    ) : (
                        <div>
                            <Stars value={0} size="md" />
                            <p className="mt-3 font-outfit text-lg font-semibold text-slate-900">
                                {vi ? "Chưa có đánh giá" : "No reviews yet"}
                            </p>
                            <p className="mt-1 text-sm text-slate-600">
                                {vi
                                    ? "Khách đã mua và nhận hàng có thể chia sẻ cảm nhận tại đây."
                                    : "Customers who bought and received this product can share their experience here."}
                            </p>
                        </div>
                    )}
                    {action && <div className="mt-5 border-t border-slate-100 pt-5 empty:hidden">{action}</div>}
                </div>
            </aside>

            {/* ── List ── */}
            <div className="min-w-0 space-y-6">
                {summarySlot}

                {filter !== null && (
                    <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
                        <span>
                            {vi ? `Đang xem đánh giá ${filter} sao (${listTotal})` : `Showing ${filter}-star reviews (${listTotal})`}
                        </span>
                        <button
                            type="button"
                            onClick={() => applyFilter(null)}
                            className="font-semibold underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-xl"
                        >
                            {vi ? "Xem tất cả" : "Show all"}
                        </button>
                    </div>
                )}

                {loading && reviews.length === 0 ? (
                    <div className="flex justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-emerald-600" aria-label={vi ? "Đang tải" : "Loading"} />
                    </div>
                ) : reviews.length === 0 ? (
                    total > 0 ? (
                        <p className="py-6 text-slate-500">{vi ? "Không có đánh giá phù hợp." : "No matching reviews."}</p>
                    ) : null
                ) : (
                    <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
                        {reviews.map((r) => {
                            const name = r.user?.name?.trim() || (vi ? "Khách hàng" : "Customer");
                            const tone = AVATAR_TONES[(r.user?.id ?? r.id) % AVATAR_TONES.length];
                            return (
                                <li key={r.id} className="p-5 sm:p-6">
                                    <div className="flex items-start gap-3.5">
                                        <div
                                            aria-hidden
                                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${tone}`}
                                        >
                                            {initials(name)}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                                <span className="font-semibold text-slate-900">{name}</span>
                                                {r.isVerifiedPurchase === true && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                                                        <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
                                                        {vi ? "Đã mua hàng" : "Verified purchase"}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                                                <Stars value={r.rating} />
                                                <span className="sr-only">{vi ? `${r.rating} trên 5 sao` : `${r.rating} out of 5 stars`}</span>
                                                <time dateTime={r.createdAt}>{dateFmt.format(new Date(r.createdAt))}</time>
                                            </div>
                                            {r.comment && (
                                                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">{r.comment}</p>
                                            )}
                                            {r.media && r.media.filter((m) => m.type !== "video").length > 0 && (
                                                <div className="mt-3 flex flex-wrap gap-2">
                                                    {r.media
                                                        .filter((m) => m.type !== "video")
                                                        .slice(0, 6)
                                                        .map((m, i) => (
                                                            <a
                                                                key={m.id}
                                                                href={m.url}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="relative h-20 w-20 overflow-hidden rounded-lg ring-1 ring-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                                            >
                                                                <ImageWithFallback
                                                                    src={m.url}
                                                                    alt={vi ? `Ảnh khách hàng ${i + 1}` : `Customer photo ${i + 1}`}
                                                                    fill
                                                                    sizes="80px"
                                                                    className="object-cover"
                                                                />
                                                            </a>
                                                        ))}
                                                </div>
                                            )}
                                            {r.adminReply && (
                                                <div className="mt-4 rounded-xl border-l-4 border-emerald-500 bg-slate-50 px-4 py-3">
                                                    <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                                                        <Store className="h-4 w-4 text-emerald-700" aria-hidden />
                                                        {vi ? "Phản hồi từ LIKEFOOD" : "Reply from LIKEFOOD"}
                                                    </p>
                                                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-700">{r.adminReply}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}

                {loadError && (
                    <p className="text-sm text-rose-700" role="alert">
                        {vi ? "Không tải được đánh giá. Vui lòng thử lại." : "Could not load reviews. Please try again."}
                    </p>
                )}

                {hasMore && reviews.length > 0 && (
                    <div className="flex justify-center">
                        <button
                            type="button"
                            onClick={() => fetchPage(page + 1, filter, true)}
                            disabled={loading}
                            className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-emerald-600 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-60"
                        >
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <MessageSquareReply className="h-4 w-4" aria-hidden />}
                            {vi
                                ? `Xem thêm đánh giá (${listTotal - reviews.length})`
                                : `Show more reviews (${listTotal - reviews.length})`}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
