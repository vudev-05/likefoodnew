"use client";

/**
 * LIKEFOOD — Admin AI: RFM customer segments, churn risk, next-order prediction,
 * CSV export and segment email campaigns (preview → confirm → send).
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Download, Loader2, Mail, PieChart, RefreshCw, Search, Send, ShieldAlert, Users, X } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/currency";

type Tone = "emerald" | "sky" | "violet" | "amber" | "rose" | "slate";
type Churn = "LOW" | "MEDIUM" | "HIGH";

interface SegmentSummary {
  key: string; label: string; labelEn: string; description: string; action: string; tone: Tone;
  count: number; revenue: number; revenueShare: number; avgSpend: number; churnHigh: number;
}
interface CustomerRow {
  userId: number; name: string | null; email: string; phone: string | null; emailVerified: boolean; isDemo: boolean;
  segment: string; orders: number; spend: number; avgOrderValue: number; lastOrderAt: string | null; daysSinceLastOrder: number | null;
  r: number | null; f: number | null; m: number | null; avgGapDays: number | null; churnRisk: Churn | null; churnRatio: number | null;
  nextOrder: { expectedAt: string; from: string; to: string; overdue: boolean; overdueDays: number } | null;
  interestScore: number | null; interestTier: string | null; topCategory: string | null;
}
interface Payload {
  computedAt: string; population: number; buyers: number; totalRevenue: number; medianGapDays: number; lastPurchaseAt: string | null;
  churn: Record<Churn, number>; segments: SegmentSummary[]; customers: CustomerRow[];
}
interface Preview {
  segment: string; label: string; trigger: string; total: number; eligibleCount: number; willSend: number; cooldownDays: number;
  skipped: Record<string, number>; sampleSubject: string | null; sampleRecipients: { userId: number; name: string | null; email: string }[];
  sent?: number; failed?: number;
}

const TONE: Record<Tone, { card: string; dot: string; bar: string }> = {
  emerald: { card: "border-emerald-200 bg-emerald-50/60", dot: "bg-emerald-500", bar: "bg-emerald-500" },
  sky: { card: "border-sky-200 bg-sky-50/60", dot: "bg-sky-500", bar: "bg-sky-500" },
  violet: { card: "border-violet-200 bg-violet-50/60", dot: "bg-violet-500", bar: "bg-violet-500" },
  amber: { card: "border-amber-200 bg-amber-50/60", dot: "bg-amber-500", bar: "bg-amber-500" },
  rose: { card: "border-rose-200 bg-rose-50/60", dot: "bg-rose-500", bar: "bg-rose-500" },
  slate: { card: "border-slate-200 bg-slate-50/60", dot: "bg-slate-400", bar: "bg-slate-400" },
};

const CHURN_STYLE: Record<Churn, string> = {
  LOW: "bg-emerald-50 text-emerald-700 border-emerald-100",
  MEDIUM: "bg-amber-50 text-amber-700 border-amber-100",
  HIGH: "bg-rose-50 text-rose-700 border-rose-100",
};
const CHURN_LABEL: Record<Churn, string> = { LOW: "Thấp", MEDIUM: "Trung bình", HIGH: "Cao" };

const TIER_STYLE: Record<string, string> = {
  HOT: "bg-red-50 text-red-600 border-red-100",
  WARM: "bg-amber-50 text-amber-600 border-amber-100",
  ENGAGED: "bg-emerald-50 text-emerald-600 border-emerald-100",
  COLD: "bg-slate-50 text-slate-500 border-slate-200",
};

const SKIP_LABEL: Record<string, string> = {
  opted_out: "Đã tắt nhận email marketing",
  unverified: "Email chưa xác thực",
  demo: "Tài khoản demo (@demo.likefood.test)",
  reserved_domain: "Tên miền thử nghiệm (example.com, .test…)",
  cooldown: "Vừa nhận mail trong thời gian chờ",
};

const PAGE = 50;
const fmtDate = (d: string | null) => (d ? new Date(d).toLocaleDateString("vi-VN") : "—");

function csvCell(v: unknown): string {
  const s = v == null ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

async function fetchSegments(fresh = false): Promise<Payload> {
  const res = await fetch(`/api/admin/ai-customers?view=segments${fresh ? "&fresh=1" : ""}`, { cache: "no-store" });
  if (!res.ok) throw new Error(String(res.status));
  return (await res.json()) as Payload;
}

export default function SegmentsTab() {
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [churnFilter, setChurnFilter] = useState<Churn | "">("");
  const [shown, setShown] = useState(PAGE);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState<"preview" | "send" | null>(null);

  const load = useCallback(async (fresh = false) => {
    setLoading(true);
    try {
      setData(await fetchSegments(fresh));
    } catch {
      toast.error("Không tải được dữ liệu phân khúc");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { setShown(PAGE); }, [selected, query, churnFilter]);

  const segMap = useMemo(() => new Map((data?.segments ?? []).map((s) => [s.key, s])), [data]);
  const current = selected ? segMap.get(selected) ?? null : null;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.customers ?? []).filter((c) =>
      (!selected || c.segment === selected) &&
      (!churnFilter || c.churnRisk === churnFilter) &&
      (!q || (c.name ?? "").toLowerCase().includes(q) || c.email.toLowerCase().includes(q))
    );
  }, [data, selected, query, churnFilter]);

  const exportCsv = () => {
    if (!rows.length) return;
    const header = ["user_id", "name", "email", "phone", "segment", "orders", "spend", "avg_order_value", "last_order", "days_since_last_order", "R", "F", "M", "avg_gap_days", "churn_risk", "next_order_expected", "next_order_overdue_days", "interest_score", "interest_tier", "email_verified", "demo"];
    const lines = rows.map((c) => [
      c.userId, c.name, c.email, c.phone, segMap.get(c.segment)?.labelEn ?? c.segment, c.orders, c.spend, c.avgOrderValue,
      c.lastOrderAt ? c.lastOrderAt.slice(0, 10) : "", c.daysSinceLastOrder, c.r, c.f, c.m, c.avgGapDays, c.churnRisk,
      c.nextOrder ? c.nextOrder.expectedAt.slice(0, 10) : "", c.nextOrder?.overdueDays ?? "", c.interestScore, c.interestTier,
      c.emailVerified ? "yes" : "no", c.isDemo ? "yes" : "no",
    ].map(csvCell).join(","));
    const blob = new Blob(["﻿" + [header.join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `likefood-segment-${selected ?? "all"}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const campaign = async (confirm: boolean) => {
    if (!current) return;
    setBusy(confirm ? "send" : "preview");
    try {
      const res = await fetch("/api/admin/ai-customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "segment_campaign", segment: current.key, dryRun: !confirm, confirm }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || String(res.status));
      setPreview(json as Preview);
      if (confirm) toast.success(`Đã gửi ${json.sent ?? 0} email${json.failed ? `, lỗi ${json.failed}` : ""}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Thao tác thất bại");
    } finally {
      setBusy(null);
    }
  };

  const staleDays = data?.lastPurchaseAt ? Math.floor((Date.now() - new Date(data.lastPurchaseAt).getTime()) / 86_400_000) : null;

  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          { label: "Khách đã mua", value: `${data?.buyers ?? 0}/${data?.population ?? 0}`, icon: Users, tone: "text-emerald-600" },
          { label: "Doanh thu (đơn hợp lệ)", value: formatPrice(data?.totalRevenue ?? 0), icon: PieChart, tone: "text-sky-600" },
          { label: "Nguy cơ rời bỏ cao", value: data?.churn.HIGH ?? 0, icon: ShieldAlert, tone: "text-rose-500" },
          { label: "Nguy cơ trung bình", value: data?.churn.MEDIUM ?? 0, icon: AlertTriangle, tone: "text-amber-500" },
          { label: "Chu kỳ mua lại (trung vị)", value: `${data?.medianGapDays ?? "—"} ngày`, icon: RefreshCw, tone: "text-slate-500" },
        ].map((s) => (
          <Card key={s.label} className="rounded-xl border-slate-200/60">
            <CardContent className="p-4">
              <s.icon className={`h-4 w-4 ${s.tone}`} />
              <p className="mt-2 text-xl font-black text-slate-900">{s.value}</p>
              <p className="text-xs font-semibold text-slate-500">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-xl border-slate-200/60">
        <CardContent className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1 text-xs text-slate-500">
            <p className="text-sm font-bold text-slate-900">Phân khúc RFM (Recency · Frequency · Monetary)</p>
            <p className="max-w-3xl">
              Mỗi khách được chấm 1–5 điểm theo ngũ phân vị cho R (số ngày từ đơn cuối), F (số đơn) và M (tổng chi tiêu), chỉ tính đơn không bị huỷ/hoàn/thất bại.
              Nguy cơ rời bỏ so sánh số ngày từ đơn cuối với chu kỳ mua lại của chính khách (khách 1 đơn dùng chu kỳ trung vị của shop).
            </p>
            {staleDays != null && staleDays > 60 && (
              <p className="font-semibold text-amber-600">
                Đơn hợp lệ gần nhất của toàn shop cách đây {staleDays} ngày — điểm R là tương đối giữa các khách, còn nguy cơ rời bỏ tính theo thời gian thực nên có thể cao với hầu hết khách.
              </p>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={exportCsv} disabled={!rows.length} className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 disabled:opacity-50">
              <Download className="h-4 w-4" />Xuất CSV{selected ? " (nhóm này)" : ""}
            </button>
            <button type="button" onClick={() => void load(true)} disabled={loading} className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white disabled:opacity-50">
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />Tính lại
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Segment cards */}
      {loading && !data ? (
        <div className="flex items-center justify-center p-10"><Loader2 className="h-6 w-6 animate-spin text-emerald-600" /></div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {(data?.segments ?? []).map((s) => {
            const t = TONE[s.tone];
            const active = selected === s.key;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => { setSelected(active ? null : s.key); setPreview(null); }}
                className={`rounded-xl border p-3 text-left transition ${active ? "ring-2 ring-emerald-500 " : ""}${s.count ? t.card : "border-slate-200 bg-white opacity-60"}`}
              >
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <span className={`h-2 w-2 rounded-full ${t.dot}`} />{s.label}
                </p>
                <p className="mt-1 text-xl font-black text-slate-900">{s.count}</p>
                <p className="text-[11px] text-slate-500">{formatPrice(s.revenue)} · {s.revenueShare}%</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                  <div className={`h-full ${t.bar}`} style={{ width: `${Math.min(100, s.revenueShare)}%` }} />
                </div>
                {s.churnHigh > 0 && <p className="mt-1 text-[10px] font-semibold text-rose-600">{s.churnHigh} nguy cơ cao</p>}
              </button>
            );
          })}
        </div>
      )}

      {/* Selected segment + campaign */}
      {current && (
        <Card className="rounded-xl border-slate-200/60">
          <CardContent className="space-y-3 p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-900">{current.label} <span className="font-medium text-slate-400">({current.labelEn})</span></p>
                <p className="text-xs text-slate-500">{current.description}</p>
                <p className="text-xs text-slate-700"><span className="font-bold">Gợi ý:</span> {current.action}</p>
                <p className="text-xs text-slate-400">{current.count} khách · TB {formatPrice(current.avgSpend)}/khách</p>
              </div>
              <button type="button" onClick={() => void campaign(false)} disabled={!!busy || current.count === 0} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white disabled:opacity-50">
                {busy === "preview" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}Gửi email chiến dịch
              </button>
            </div>

            {preview && preview.segment === current.key && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold text-slate-900">{preview.sent != null ? "Kết quả gửi" : "Xem trước chiến dịch (chưa gửi)"}</p>
                  <button type="button" onClick={() => setPreview(null)} className="text-slate-400 hover:text-slate-700" aria-label="Đóng"><X className="h-4 w-4" /></button>
                </div>
                <div className="mt-2 grid gap-3 md:grid-cols-3">
                  <div>
                    <p>Tổng trong nhóm: <b>{preview.total}</b></p>
                    <p>Đủ điều kiện nhận: <b className="text-emerald-700">{preview.eligibleCount}</b></p>
                    {preview.eligibleCount > preview.willSend && <p className="text-amber-600">Mỗi lần gửi tối đa {preview.willSend} người.</p>}
                    {preview.sent != null && <p>Đã gửi: <b className="text-emerald-700">{preview.sent}</b> · Lỗi: <b className="text-rose-600">{preview.failed ?? 0}</b></p>}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">Bỏ qua</p>
                    {Object.entries(preview.skipped).filter(([, v]) => v > 0).map(([k, v]) => (
                      <p key={k}>{SKIP_LABEL[k] ?? k}: <b>{v}</b>{k === "cooldown" ? ` (${preview.cooldownDays} ngày)` : ""}</p>
                    ))}
                    {!Object.values(preview.skipped).some((v) => v > 0) && <p>Không ai bị loại.</p>}
                  </div>
                  <div>
                    {preview.sampleSubject && <p><span className="font-semibold text-slate-800">Tiêu đề:</span> {preview.sampleSubject}</p>}
                    {preview.sampleRecipients.length > 0 && (
                      <p className="mt-1 break-words"><span className="font-semibold text-slate-800">Ví dụ người nhận:</span> {preview.sampleRecipients.map((r) => r.name || r.email).join(", ")}</p>
                    )}
                    <p className="mt-1 text-slate-400">Nhật ký: MarketingEmailLog · trigger <code>{preview.trigger}</code></p>
                  </div>
                </div>
                {preview.sent == null && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => { if (window.confirm(`Gửi email chiến dịch "${preview.label}" tới ${preview.willSend} khách? Thao tác này không thể hoàn tác.`)) void campaign(true); }}
                      disabled={!!busy || preview.willSend === 0}
                      className="inline-flex h-9 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white disabled:opacity-40"
                    >
                      {busy === "send" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Xác nhận gửi {preview.willSend} email
                    </button>
                    {preview.willSend === 0 && <span className="text-slate-500">Không có khách nào đủ điều kiện nhận email.</span>}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Customer list */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm tên hoặc email…" className="h-10 w-64 rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm" />
        </div>
        <div className="flex gap-1 rounded-xl border border-slate-200/60 bg-white p-1">
          {([["", "Tất cả"], ["HIGH", "Nguy cơ cao"], ["MEDIUM", "Trung bình"], ["LOW", "Thấp"]] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setChurnFilter(id)} className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${churnFilter === id ? "bg-emerald-500 text-white" : "text-slate-500 hover:text-slate-800"}`}>{label}</button>
          ))}
        </div>
      </div>

      <Card className="overflow-hidden rounded-xl border-slate-200/60">
        <CardContent className="p-0">
          {!rows.length ? (
            <div className="p-10 text-center text-sm text-slate-500">{loading ? "Đang tải…" : "Không có khách nào phù hợp."}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-xs">
                <thead className="bg-slate-50 text-left text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Khách hàng</th>
                    <th className="px-3 py-3">Phân khúc</th>
                    <th className="px-3 py-3 text-right">Đơn</th>
                    <th className="px-3 py-3 text-right">Chi tiêu</th>
                    <th className="px-3 py-3">Đơn cuối</th>
                    <th className="px-3 py-3">Rời bỏ</th>
                    <th className="px-3 py-3">Đơn tiếp theo</th>
                    <th className="px-3 py-3">Quan tâm</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.slice(0, shown).map((c) => (
                    <tr key={c.userId} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        <Link href={`/admin/customers/${c.userId}`} className="font-bold text-slate-900 hover:text-emerald-700">{c.name || c.email}</Link>
                        <p className="flex items-center gap-1 text-slate-500">
                          <span className="truncate">{c.email}</span>
                          {c.isDemo && <span className="rounded bg-slate-100 px-1 text-[10px] font-bold text-slate-500">demo</span>}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        <span className="font-semibold text-slate-700">{segMap.get(c.segment)?.label ?? c.segment}</span>
                        {c.r != null && <p className="text-[10px] text-slate-400">R{c.r} F{c.f} M{c.m}</p>}
                      </td>
                      <td className="px-3 py-3 text-right font-semibold text-slate-800">{c.orders}</td>
                      <td className="px-3 py-3 text-right font-semibold text-slate-800">{formatPrice(c.spend)}</td>
                      <td className="px-3 py-3 text-slate-600">
                        {fmtDate(c.lastOrderAt)}
                        {c.daysSinceLastOrder != null && <p className="text-[10px] text-slate-400">{c.daysSinceLastOrder} ngày trước</p>}
                      </td>
                      <td className="px-3 py-3">
                        {c.churnRisk ? (
                          <span className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold ${CHURN_STYLE[c.churnRisk]}`} title={c.churnRatio != null ? `Gấp ${c.churnRatio} lần chu kỳ mua` : undefined}>
                            {CHURN_LABEL[c.churnRisk]}
                          </span>
                        ) : <span className="text-slate-400">—</span>}
                      </td>
                      <td className="px-3 py-3 text-slate-600">
                        {c.nextOrder ? (
                          c.nextOrder.overdue
                            ? <span className="text-rose-600">Trễ {c.nextOrder.overdueDays} ngày</span>
                            : <span>{fmtDate(c.nextOrder.from)} – {fmtDate(c.nextOrder.to)}</span>
                        ) : <span className="text-slate-400">—</span>}
                        {c.avgGapDays != null && <p className="text-[10px] text-slate-400">chu kỳ {c.avgGapDays} ngày</p>}
                      </td>
                      <td className="px-3 py-3">
                        {c.interestScore != null ? (
                          <span className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-black ${TIER_STYLE[c.interestTier ?? "COLD"] ?? TIER_STYLE.COLD}`}>{c.interestScore} · {c.interestTier}</span>
                        ) : <span className="text-slate-400">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {rows.length > shown && (
            <div className="border-t border-slate-100 p-3 text-center">
              <button type="button" onClick={() => setShown(shown + PAGE)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600">
                Xem thêm ({rows.length - shown})
              </button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/** Compact segment + churn summary for the AI overview tab. */
export function SegmentOverviewStrip() {
  const [data, setData] = useState<Payload | null>(null);
  useEffect(() => {
    let alive = true;
    fetchSegments().then((d) => { if (alive) setData(d); }).catch(() => undefined);
    return () => { alive = false; };
  }, []);
  if (!data) return null;
  const top = data.segments.filter((s) => s.count > 0 && s.key !== "no_purchase");
  return (
    <Card className="rounded-xl border-slate-200/60">
      <CardContent className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <div className="shrink-0 lg:w-56">
          <p className="text-sm font-bold text-slate-900">Phân khúc RFM</p>
          <p className="text-xs text-slate-500">
            {data.buyers} khách đã mua · <span className="font-semibold text-rose-600">{data.churn.HIGH} nguy cơ rời bỏ cao</span>
            {data.churn.MEDIUM > 0 && <> · {data.churn.MEDIUM} trung bình</>}
          </p>
        </div>
        <div className="flex flex-1 flex-wrap gap-2">
          {top.map((s) => (
            <span key={s.key} className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs ${TONE[s.tone].card}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${TONE[s.tone].dot}`} />
              <span className="font-semibold text-slate-700">{s.label}</span>
              <span className="font-black text-slate-900">{s.count}</span>
              <span className="text-slate-400">{s.revenueShare}%</span>
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
