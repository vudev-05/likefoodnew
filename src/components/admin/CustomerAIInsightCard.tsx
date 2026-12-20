"use client";

/**
 * LIKEFOOD — Admin: Customer 360 AI insight (segment, churn, interest, behaviour,
 * next best action, suggested message). Data loads fast; the LLM message loads afterwards
 * (20 s server timeout, template fallback) so the page never waits on the AI provider.
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity, Copy, Loader2, RefreshCw, Sparkles, Target } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/currency";

type Churn = "LOW" | "MEDIUM" | "HIGH";

interface Insight {
  userId: number;
  segment: { key: string; label: string; labelEn: string; description: string; r: number | null; f: number | null; m: number | null };
  churn: { risk: Churn | null; ratio: number | null; daysSinceLastOrder: number | null; avgGapDays: number | null };
  nextOrder: { expectedAt: string; from: string; to: string; overdue: boolean; overdueDays: number } | null;
  orders: number; spend: number; avgOrderValue: number; lastOrderAt: string | null;
  interest: { score: number; tier: string; reasons: string[]; topProduct: { id: number; name: string; url: string } | null; topCategory: string | null };
  purchasedCategories: { name: string; quantity: number }[];
  behaviour: { events30d: number; lastActivityAt: string | null; summary: string };
  contact: { canEmail: boolean; reason: string | null; lastMarketingEmailAt: string | null };
  nextBestAction: { title: string; detail: string; channel: "email" | "phone" | "none" };
  message: { text: string; source: "template" | "ai" };
}

const CHURN: Record<Churn, [string, string]> = {
  LOW: ["Thấp", "bg-emerald-50 text-emerald-700 border-emerald-100"],
  MEDIUM: ["Trung bình", "bg-amber-50 text-amber-700 border-amber-100"],
  HIGH: ["Cao", "bg-rose-50 text-rose-700 border-rose-100"],
};
const TIER: Record<string, string> = {
  HOT: "bg-red-50 text-red-600 border-red-100",
  WARM: "bg-amber-50 text-amber-600 border-amber-100",
  ENGAGED: "bg-emerald-50 text-emerald-600 border-emerald-100",
  COLD: "bg-slate-50 text-slate-500 border-slate-200",
};
const CHANNEL: Record<string, string> = { email: "Email", phone: "Gọi / nhắn tin", none: "Chưa nên liên hệ" };

export default function CustomerAIInsightCard({ userId, autoAI = true, className = "" }: { userId: number | string; autoAI?: boolean; className?: string }) {
  const [data, setData] = useState<Insight | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [message, setMessage] = useState<{ text: string; source: string } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const loadAI = useCallback(async () => {
    setAiLoading(true);
    try {
      const res = await fetch(`/api/admin/ai-customers?view=insight&userId=${userId}&ai=1`, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const json = (await res.json()) as { message: { text: string; source: string } };
      setMessage(json.message);
      if (json.message.source !== "ai") toast.info("AI chưa phản hồi kịp — đang dùng mẫu tin nhắn từ dữ liệu.");
    } catch {
      toast.error("Không tạo được tin nhắn AI");
    } finally {
      setAiLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(false);
    setMessage(null);
    fetch(`/api/admin/ai-customers?view=insight&userId=${userId}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as Insight;
        if (!alive) return;
        setData(json);
        setMessage(json.message);
        if (autoAI) void loadAI();
      })
      .catch(() => { if (alive) setError(true); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [userId, autoAI, loadAI]);

  const copy = async () => {
    if (!message) return;
    try {
      await navigator.clipboard.writeText(message.text);
      toast.success("Đã sao chép tin nhắn");
    } catch {
      toast.error("Không sao chép được");
    }
  };

  const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("vi-VN") : "—");

  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-4 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-bold text-slate-900"><Sparkles className="h-4 w-4 text-emerald-600" />AI insight</p>
        {data && <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">{data.segment.label}</span>}
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-6"><Loader2 className="h-5 w-5 animate-spin text-emerald-600" /></div>
      ) : error || !data ? (
        <p className="mt-3 text-xs text-slate-500">Không tải được phân tích AI cho khách này.</p>
      ) : (
        <div className="mt-3 space-y-3 text-xs text-slate-600">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-lg bg-slate-50 p-2">
              <p className="text-[10px] font-semibold uppercase text-slate-400">Nguy cơ rời bỏ</p>
              {data.churn.risk ? (
                <span className={`mt-1 inline-block rounded-md border px-2 py-0.5 text-[11px] font-bold ${CHURN[data.churn.risk][1]}`}>{CHURN[data.churn.risk][0]}</span>
              ) : <p className="mt-1 font-semibold text-slate-500">Chưa mua</p>}
            </div>
            <div className="rounded-lg bg-slate-50 p-2">
              <p className="text-[10px] font-semibold uppercase text-slate-400">Điểm quan tâm</p>
              <span className={`mt-1 inline-block rounded-md border px-2 py-0.5 text-[11px] font-black ${TIER[data.interest.tier] ?? TIER.COLD}`}>{data.interest.score} · {data.interest.tier}</span>
            </div>
            <div className="rounded-lg bg-slate-50 p-2">
              <p className="text-[10px] font-semibold uppercase text-slate-400">Đơn · Chi tiêu</p>
              <p className="mt-1 font-bold text-slate-800">{data.orders} · {formatPrice(data.spend)}</p>
            </div>
            <div className="rounded-lg bg-slate-50 p-2">
              <p className="text-[10px] font-semibold uppercase text-slate-400">Đơn tiếp theo</p>
              <p className="mt-1 font-bold text-slate-800">
                {data.nextOrder ? (data.nextOrder.overdue ? <span className="text-rose-600">Trễ {data.nextOrder.overdueDays} ngày</span> : `${fmt(data.nextOrder.from)}–${fmt(data.nextOrder.to)}`) : "—"}
              </p>
            </div>
          </div>

          <p>
            {data.segment.description}
            {data.segment.r != null && <span className="text-slate-400"> (R{data.segment.r} F{data.segment.f} M{data.segment.m})</span>}
            {data.churn.daysSinceLastOrder != null && <> Đơn cuối {fmt(data.lastOrderAt)} ({data.churn.daysSinceLastOrder} ngày trước{data.churn.avgGapDays != null ? `, chu kỳ ${data.churn.avgGapDays} ngày` : ""}).</>}
          </p>

          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <p className="mb-0.5 flex items-center gap-1 font-bold text-slate-800"><Target className="h-3.5 w-3.5" />Quan tâm nhất</p>
              {data.interest.topProduct ? (
                <Link href={data.interest.topProduct.url} target="_blank" className="font-semibold text-emerald-700 hover:underline">{data.interest.topProduct.name}</Link>
              ) : <span>—</span>}
              <p>Danh mục: {data.purchasedCategories.map((c) => c.name).join(", ") || data.interest.topCategory || "—"}</p>
            </div>
            <div>
              <p className="mb-0.5 flex items-center gap-1 font-bold text-slate-800"><Activity className="h-3.5 w-3.5" />Hành vi gần đây</p>
              <p>{data.behaviour.summary}</p>
            </div>
          </div>

          <div className="rounded-lg border border-emerald-100 bg-emerald-50/60 p-3">
            <p className="font-bold text-emerald-800">Hành động đề xuất: {data.nextBestAction.title}</p>
            <p className="mt-0.5 text-emerald-900/80">{data.nextBestAction.detail}</p>
            <p className="mt-1 text-[11px] text-emerald-800/70">
              Kênh: {CHANNEL[data.nextBestAction.channel]}
              {data.contact.reason && <> · Không gửi email marketing: {data.contact.reason}</>}
            </p>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <p className="font-bold text-slate-800">
                Tin nhắn gợi ý
                <span className="ml-1 font-medium text-slate-400">{aiLoading ? "· AI đang viết…" : message?.source === "ai" ? "· do AI viết" : "· mẫu từ dữ liệu"}</span>
              </p>
              <div className="flex gap-1">
                <button type="button" onClick={() => void loadAI()} disabled={aiLoading} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-600 disabled:opacity-50">
                  {aiLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}AI viết
                </button>
                <button type="button" onClick={() => void copy()} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-600">
                  <Copy className="h-3 w-3" />Sao chép
                </button>
              </div>
            </div>
            <p className="whitespace-pre-line rounded-lg bg-slate-50 p-3 leading-5 text-slate-700">{message?.text}</p>
          </div>
        </div>
      )}
    </div>
  );
}
