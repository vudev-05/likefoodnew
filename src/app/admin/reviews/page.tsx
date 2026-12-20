"use client";

/**
 * LIKEFOOD - Admin Reviews Management
 * Duyệt, phản hồi, và quản lý đánh giá sản phẩm từ khách hàng
 * Copyright (c) 2026 LIKEFOOD Team
 */

import { useState, useEffect, useCallback } from "react";
import {
  Star, Search, ChevronLeft, ChevronRight,
  CheckCircle, XCircle, Trash2, MessageSquare,
  Eye, Clock, ThumbsUp, ThumbsDown, Loader2,
  ShieldAlert, Sparkles, AlertTriangle
} from "lucide-react";
import { toast } from "sonner";

interface ReviewUser {
  id: number;
  name: string | null;
  email: string;
}

interface ReviewProduct {
  id: number;
  name: string;
  slug: string;
}

interface ReviewItem {
  id: number;
  rating: number;
  comment: string | null;
  status: string;
  adminReply: string | null;
  repliedAt: string | null;
  createdAt: string;
  user: ReviewUser;
  product: ReviewProduct;
  media: Array<{ id: number; url: string; type: string }>;
  moderation?: ReviewModeration;
}

interface ModerationFlag {
  code: string;
  severity: "high" | "medium" | "low";
  label: string;
  detail: string;
}

interface ReviewModeration {
  flags: ModerationFlag[];
  score: number;
  needsReview: boolean;
}

interface ModerationExplain {
  explanation: string;
  recommendation: "approve" | "review" | "reject";
  source: "ai" | "template";
}

const FLAG_STYLE: Record<ModerationFlag["severity"], string> = {
  high: "bg-red-50 text-red-700 border-red-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  low: "bg-slate-50 text-slate-500 border-slate-200",
};

const STATUS_OPTIONS = [
  { value: "FLAGGED", label: "Cần kiểm duyệt", icon: ShieldAlert, color: "bg-red-50 text-red-700 border-red-200" },
  { value: "PENDING", label: "Chờ duyệt", icon: Clock, color: "bg-amber-100 text-amber-700 border-amber-500/30" },
  { value: "APPROVED", label: "Đã duyệt", icon: CheckCircle, color: "bg-emerald-100 text-emerald-700 border-emerald-500/30" },
  { value: "REJECTED", label: "Đã từ chối", icon: XCircle, color: "bg-red-100 text-red-700 border-red-500/30" },
  { value: "ALL", label: "Tất cả", icon: Eye, color: "bg-zinc-500/10 text-slate-500 border-slate-200" },
];

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [search, setSearch] = useState("");

  // Reply modal
  const [replyTarget, setReplyTarget] = useState<ReviewItem | null>(null);
  const [replyText, setReplyText] = useState("");
  const [saving, setSaving] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [draftSource, setDraftSource] = useState<"ai" | "template" | null>(null);

  // Moderation assist
  const [flaggedPending, setFlaggedPending] = useState<number | null>(null);
  const [explainingId, setExplainingId] = useState<number | null>(null);
  const [explanations, setExplanations] = useState<Record<number, ModerationExplain>>({});

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        status: statusFilter,
        page: String(page),
        limit: "15",
      });
      const res = await fetch(`/api/admin/reviews?${params}`);
      const data = await res.json();
      if (data.reviews) {
        setReviews(data.reviews);
        setTotal(data.pagination?.total || 0);
        setTotalPages(data.pagination?.totalPages || 1);
        if (typeof data.flaggedPending === "number") setFlaggedPending(data.flaggedPending);
      }
    } catch {
      toast.error("Không thể tải danh sách đánh giá");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => { void fetchReviews(); }, [fetchReviews]);

  const handleModerate = async (reviewId: number, status: "APPROVED" | "REJECTED", adminReply?: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/reviews/${reviewId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminReply: adminReply || null }),
      });
      if (res.ok) {
        toast.success(status === "APPROVED" ? "Đã duyệt đánh giá!" : "Đã từ chối đánh giá!");
        setReplyTarget(null);
        setReplyText("");
        void fetchReviews();
      } else {
        const data = await res.json();
        toast.error(data.error || "Lỗi");
      }
    } catch {
      toast.error("Lỗi kết nối");
    } finally {
      setSaving(false);
    }
  };

  /** AI draft of a public shop reply — fills the textarea only, the admin edits and saves it. */
  const handleDraftReply = async (review: ReviewItem) => {
    setDrafting(true);
    try {
      const res = await fetch("/api/admin/reviews/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "draft-reply", reviewId: review.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.draft?.reply) throw new Error(data.error || "Không thể soạn phản hồi");
      setReplyText(data.draft.reply);
      setDraftSource(data.draft.source);
      toast.success(data.draft.source === "ai" ? "Đã soạn bản nháp bằng AI — hãy đọc lại trước khi lưu" : "AI đang bận, đã dùng mẫu soạn sẵn — hãy chỉnh lại trước khi lưu");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Không thể soạn phản hồi");
    } finally {
      setDrafting(false);
    }
  };

  const handleExplain = async (reviewId: number) => {
    setExplainingId(reviewId);
    try {
      const res = await fetch("/api/admin/reviews/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "explain", reviewId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.moderation) throw new Error(data.error || "Không thể phân tích");
      setExplanations((prev) => ({ ...prev, [reviewId]: data.moderation }));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Không thể phân tích");
    } finally {
      setExplainingId(null);
    }
  };

  const openReply = (review: ReviewItem) => {
    setReplyTarget(review);
    setReplyText(review.adminReply || "");
    setDraftSource(null);
  };

  const handleDelete = async (reviewId: number) => {
    if (!confirm("Xóa đánh giá này? (soft-delete, chuyển sang REJECTED)")) return;
    try {
      const res = await fetch(`/api/admin/reviews/${reviewId}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Đã xóa đánh giá!");
        void fetchReviews();
      }
    } catch {
      toast.error("Lỗi xóa");
    }
  };

  const renderStars = (rating: number) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star key={s} className={`h-3.5 w-3.5 ${s <= rating ? "fill-amber-400 text-amber-600" : "text-slate-500"}`} />
      ))}
    </div>
  );

  const getStatusBadge = (status: string) => {
    const opt = STATUS_OPTIONS.find(s => s.value === status);
    if (!opt) return null;
    const Icon = opt.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${opt.color}`}>
        <Icon className="h-3 w-3" />
        {opt.label}
      </span>
    );
  };

  // Filter by search
  const filteredReviews = search
    ? reviews.filter(r =>
        r.product.name.toLowerCase().includes(search.toLowerCase()) ||
        r.user.name?.toLowerCase().includes(search.toLowerCase()) ||
        r.user.email.toLowerCase().includes(search.toLowerCase()) ||
        r.comment?.toLowerCase().includes(search.toLowerCase())
      )
    : reviews;

  const pendingCount = statusFilter === "PENDING" ? total : 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Quản lý Đánh giá</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            {total} đánh giá{pendingCount > 0 ? ` — ${pendingCount} chờ duyệt` : ""}
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="rounded-lg border border-slate-200/50 bg-white p-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Status tabs */}
          <div className="flex items-center gap-1 rounded-md border border-slate-200/50 bg-slate-50 p-0.5">
            {STATUS_OPTIONS.map(opt => {
              const Icon = opt.icon;
              const active = statusFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => { setStatusFilter(opt.value); setPage(1); }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                    active
                      ? "bg-white text-slate-800"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {opt.label}
                  {opt.value === "FLAGGED" && flaggedPending !== null && flaggedPending > 0 && (
                    <span className="ml-0.5 rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">{flaggedPending}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Tìm theo sản phẩm, khách hàng..."
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 pl-9 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-2">
        {loading ? (
          <div className="rounded-lg border border-slate-200/50 bg-white px-6 py-16 text-center">
            <div className="flex items-center justify-center gap-2 text-slate-400">
              <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
              <span className="text-sm">Đang tải...</span>
            </div>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="rounded-lg border border-slate-200/50 bg-white px-6 py-16 text-center">
            <Star className="mx-auto h-10 w-10 text-slate-500" />
            <h3 className="mt-4 text-sm font-medium text-slate-500">Không có đánh giá nào</h3>
          </div>
        ) : (
          filteredReviews.map(review => (
            <div key={review.id} className="rounded-lg border border-slate-200/50 bg-white hover:border-slate-300 transition overflow-hidden">
              <div className="p-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {renderStars(review.rating)}
                      {getStatusBadge(review.status)}
                      <span className="text-xs text-slate-400">
                        #{review.id} • {new Date(review.createdAt).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-700 mt-1.5 truncate">
                      {review.product.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      bởi <span className="text-slate-600 font-medium">{review.user.name || review.user.email}</span>
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    {review.status === "PENDING" && (
                      <>
                        <button
                          onClick={() => void handleModerate(review.id, "APPROVED")}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-700 text-xs font-medium hover:bg-emerald-500/20 transition-colors"
                          title="Duyệt"
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                          Duyệt
                        </button>
                        <button
                          onClick={() => void handleModerate(review.id, "REJECTED")}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-100 text-red-700 text-xs font-medium hover:bg-red-500/20 transition-colors"
                          title="Từ chối"
                        >
                          <ThumbsDown className="h-3.5 w-3.5" />
                          Từ chối
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => openReply(review)}
                      className="p-1.5 rounded-xl hover:bg-white text-slate-400 hover:text-emerald-600 transition-colors"
                      title="Phản hồi"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => void handleDelete(review.id)}
                      className="p-1.5 rounded-xl hover:bg-white text-slate-400 hover:text-red-600 transition-colors"
                      title="Xóa"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Moderation flags (advisory only) */}
                {review.moderation?.needsReview && (
                  <div className="mb-2 flex flex-wrap items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                    {review.moderation.flags.map((f, i) => (
                      <span key={`${f.code}-${i}`} title={f.detail} className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${FLAG_STYLE[f.severity]}`}>
                        {f.label}
                        <span className="ml-1 font-normal opacity-80">· {f.detail}</span>
                      </span>
                    ))}
                    <button
                      onClick={() => void handleExplain(review.id)}
                      disabled={explainingId === review.id}
                      className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                    >
                      {explainingId === review.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                      {explainingId === review.id ? "AI đang phân tích..." : "AI giải thích"}
                    </button>
                  </div>
                )}
                {explanations[review.id] && (
                  <div className="mb-2 rounded-md border border-emerald-200 bg-emerald-50/50 p-3 text-xs text-slate-600">
                    <p className="mb-1 font-semibold text-emerald-700">
                      {explanations[review.id].source === "ai" ? "Phân tích AI" : "Phân tích tự động"} — đề xuất:{" "}
                      {explanations[review.id].recommendation === "approve" ? "Duyệt" : explanations[review.id].recommendation === "reject" ? "Từ chối" : "Xem xét thêm"}
                    </p>
                    <p className="whitespace-pre-line leading-relaxed">{explanations[review.id].explanation}</p>
                    <p className="mt-1 text-[10px] text-slate-400">Chỉ mang tính gợi ý — hệ thống không tự ẩn hay xoá đánh giá.</p>
                  </div>
                )}

                {/* Comment */}
                {review.comment && (
                  <div className="bg-slate-50/50 rounded-md p-3 mt-2">
                    <p className="text-sm text-slate-600 leading-relaxed">{review.comment}</p>
                  </div>
                )}

                {/* Media */}
                {review.media && review.media.length > 0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {review.media.map(m => (
                      <a key={m.id} href={m.url} target="_blank" rel="noopener noreferrer" className="block w-16 h-16 rounded-md overflow-hidden border border-slate-200 hover:border-emerald-500 transition">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={m.url} alt="" className="w-full h-full object-cover" />
                      </a>
                    ))}
                  </div>
                )}

                {/* Admin Reply */}
                {review.adminReply && (
                  <div className="mt-3 bg-emerald-500/5 rounded-md p-3 border-l-2 border-emerald-500">
                    <p className="text-xs font-semibold text-blue-600 mb-1">💬 Phản hồi từ Admin</p>
                    <p className="text-sm text-slate-600">{review.adminReply}</p>
                    {review.repliedAt && (
                      <p className="text-xs text-slate-400 mt-1">{new Date(review.repliedAt).toLocaleDateString("vi-VN")}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-lg border border-slate-200/50 bg-white px-4 py-3">
          <p className="text-xs text-slate-400">
            Trang {page} / {totalPages} — Tổng {total} đánh giá
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="h-8 w-8 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 hover:text-slate-600 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="h-4 w-4 mx-auto" />
            </button>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="h-8 w-8 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 hover:text-slate-600 disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="h-4 w-4 mx-auto" />
            </button>
          </div>
        </div>
      )}

      {/* Reply Modal */}
      {replyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm" onClick={() => { setReplyTarget(null); setReplyText(""); }}>
          <div className="bg-white rounded-lg border border-slate-200/50 shadow-2xl w-full max-w-lg mx-4" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-slate-200/50">
              <h3 className="text-lg font-semibold text-slate-800">💬 Phản hồi đánh giá</h3>
              <p className="text-sm text-slate-400 mt-1">
                {replyTarget.product.name} — {renderStars(replyTarget.rating)} bởi {replyTarget.user.name || replyTarget.user.email}
              </p>
              {replyTarget.comment && (
                <div className="bg-slate-50/50 rounded-md p-3 mt-2 text-sm text-slate-500">
                  &ldquo;{replyTarget.comment}&rdquo;
                </div>
              )}
            </div>

            <div className="px-6 py-5">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Nội dung phản hồi</label>
                <button
                  type="button"
                  onClick={() => void handleDraftReply(replyTarget)}
                  disabled={drafting}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                >
                  {drafting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  {drafting ? "AI đang soạn (có thể mất ~20 giây)..." : "Soạn trả lời bằng AI"}
                </button>
              </div>
              <textarea
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                rows={4}
                placeholder="Cảm ơn bạn đã đánh giá..."
                maxLength={1000}
                className="w-full px-3 py-2.5 rounded-md border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-emerald-500 resize-y"
              />
              {draftSource && (
                <p className="mt-1 text-[11px] text-slate-400">
                  {draftSource === "ai" ? "Bản nháp do AI soạn" : "Bản nháp theo mẫu (AI không phản hồi kịp)"} — phản hồi sẽ hiển thị công khai, hãy kiểm tra trước khi lưu.
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200/50 bg-slate-50/30 rounded-b-lg">
              <button
                onClick={() => { setReplyTarget(null); setReplyText(""); }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-500 hover:bg-white transition-colors"
              >
                Hủy
              </button>
              {replyTarget.status === "PENDING" && (
                <button
                  onClick={() => void handleModerate(replyTarget.id, "APPROVED", replyText)}
                  disabled={saving}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-500 transition-colors disabled:opacity-50"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "✅ Duyệt + Phản hồi"}
                </button>
              )}
              {replyTarget.status !== "PENDING" && (
                <button
                  onClick={() => void handleModerate(replyTarget.id, replyTarget.status as "APPROVED" | "REJECTED", replyText)}
                  disabled={saving || !replyText.trim()}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-500 transition-colors disabled:opacity-50"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "💬 Gửi phản hồi"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
