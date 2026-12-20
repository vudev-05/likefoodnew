"use client";

/**
 * LIKEFOOD — Admin AI: customer interest scores, customers worth consulting,
 * automatic product-interest emails (threshold, cooldown, log).
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Flame, Loader2, Mail, MessageSquare, Phone, RefreshCw, Save, Send, Target, TriangleAlert, Users } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";

interface ProductRef { id: number; name: string; nameEn: string | null; slug: string | null; image: string | null }
interface CustomerRow {
  userId: number; name: string | null; email: string; phone: string | null; emailVerified: boolean;
  score: number; tier: string; consultPriority: number; reasons: string[];
  topProduct: ProductRef | null; topProductScore: number; topCategory: string | null;
  breakdown: Record<string, number>; eventCount30d: number; orderCount: number; totalSpent: number;
  lastActivityAt: string | null; lastOrderAt: string | null; lastMarketingEmailAt: string | null; marketingEmailCount: number;
  reach: { email: string; emailOptIn: boolean; phone: string; smsConsent: boolean };
}
interface EmailLogRow {
  id: number; createdAt: string; status: string; trigger: string; score: number; subject: string | null; error: string | null;
  user: { name: string | null; email: string }; product: ProductRef | null;
}
interface Payload {
  config: { autoEmail: boolean; autoSms: boolean; threshold: number; cooldownDays: number };
  channels: { smtp: boolean; sms: boolean };
  summary: {
    tiers: Record<string, number>; emails30d: Record<string, number>; reachedThreshold: number; lastComputedAt: string | null;
    customers: number; reachableEmail: number; reachableSms: number;
  };
  customers: CustomerRow[];
  emailLog: EmailLogRow[];
}

const REASONS: Record<string, [string, string]> = {
  HIGH_INTENT: ["Quan tâm cao", "High intent"],
  ABANDONED_CART: ["Bỏ giỏ hàng", "Abandoned cart"],
  CHECKOUT_DROP: ["Bỏ dở thanh toán", "Left checkout"],
  VIP: ["Khách VIP", "VIP"],
  REPEAT_BUYER: ["Mua nhiều lần", "Repeat buyer"],
  RECENT_ACTIVITY: ["Vừa hoạt động", "Active recently"],
  LAPSED_BUYER: ["Lâu chưa mua lại", "Lapsed buyer"],
  WISHLIST: ["Nhiều món yêu thích", "Big wishlist"],
  CHAT_ENGAGED: ["Hay hỏi chatbot", "Chats with AI"],
};

const ACTIONS: Record<string, [string, string]> = {
  ABANDONED_CART: ["Gọi/nhắn hỏi khách còn vướng gì ở giỏ hàng, gợi ý mã giảm giá phù hợp.", "Reach out about the items left in the cart; offer a fitting voucher."],
  CHECKOUT_DROP: ["Khách đã vào thanh toán nhưng chưa đặt: hỏi về phí ship / phương thức thanh toán.", "They reached checkout without ordering: ask about shipping or payment."],
  VIP: ["Chăm sóc riêng: giới thiệu sản phẩm mới, ưu đãi khách thân thiết.", "Personal care: new arrivals and loyalty perks."],
  LAPSED_BUYER: ["Khách cũ quay lại xem hàng: gửi lời chào và gợi ý món từng mua.", "Returning past buyer: welcome back with items they liked."],
  HIGH_INTENT: ["Tư vấn sản phẩm khách đang xem nhiều nhất.", "Advise on the product they keep viewing."],
};

/** Why a due customer was not contacted (log) / why a contact is not usable (badges). */
const SKIP_REASONS: Record<string, [string, string]> = {
  email_demo: ["Email demo", "Demo email"],
  email_test_domain: ["Email thử (example/test)", "Test-domain email"],
  email_invalid: ["Email không hợp lệ", "Invalid email"],
  email_disposable: ["Email dùng 1 lần", "Disposable email"],
  email_unverified: ["Email chưa xác thực, chưa có đơn", "Unverified email, no orders"],
  opted_out: ["Khách đã tắt nhận khuyến mãi", "Opted out"],
  smtp_not_configured: ["Chưa cấu hình SMTP", "SMTP not configured"],
  sms_not_configured: ["Chưa cấu hình SMS", "SMS not configured"],
  phone_missing: ["Chưa có SĐT", "No phone"],
  phone_invalid: ["SĐT không hợp lệ", "Invalid phone"],
  phone_placeholder: ["SĐT giả/mẫu", "Placeholder phone"],
  phone_unsupported_country: ["SĐT ngoài Mỹ/VN", "Phone outside US/VN"],
  no_product: ["Chưa có sản phẩm phù hợp", "No suitable product"],
  sms_no_consent: ["Khách chưa đồng ý nhận SMS", "No SMS consent"],
  cooldown: ["Đang trong thời gian chờ", "In cooldown"],
  below_threshold: ["Chưa đạt ngưỡng", "Below threshold"],
  disabled: ["Đang tắt gửi tự động", "Auto-send off"],
};

const TIER_STYLE: Record<string, string> = {
  HOT: "bg-red-50 text-red-600 border-red-100",
  WARM: "bg-amber-50 text-amber-600 border-amber-100",
  ENGAGED: "bg-emerald-50 text-emerald-600 border-emerald-100",
  COLD: "bg-slate-50 text-slate-500 border-slate-200",
};

export default function CustomerScoringTab() {
  const { language } = useLanguage();
  const en = language === "en";
  const tr = (vi: string, e: string) => (en ? e : vi);
  const [view, setView] = useState<"consult" | "score">("consult");
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [cfg, setCfg] = useState({ autoEmail: true, autoSms: true, threshold: 100, cooldownDays: 14 });
  const [sms, setSms] = useState({ smsSid: "", smsToken: "", smsFrom: "" });
  const reasonLabel = (r: string | null | undefined) => (r && SKIP_REASONS[r] ? SKIP_REASONS[r][en ? 1 : 0] : r || "");
  const [expanded, setExpanded] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/ai-customers?view=${view}&limit=60`, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const json = (await res.json()) as Payload;
      setData(json);
      setCfg(json.config);
    } catch {
      toast.error(tr("Không tải được dữ liệu điểm khách hàng", "Could not load customer scores"));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  useEffect(() => { void load(); }, [load]);

  const post = async (key: string, body: Record<string, unknown>) => {
    setBusy(key);
    try {
      const res = await fetch("/api/admin/ai-customers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || String(res.status));
      return json as Record<string, unknown>;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : tr("Thao tác thất bại", "Action failed"));
      return null;
    } finally {
      setBusy(null);
    }
  };

  const rescoreAll = async () => {
    const r = await post("rescore", { action: "rescore_all" });
    if (r) {
      toast.success(tr(`Đã chấm điểm ${r.scored} khách`, `Scored ${r.scored} customers`));
      await load();
    }
  };

  const saveConfig = async () => {
    const r = await post("config", { action: "update_config", ...cfg, ...sms });
    if (r) {
      toast.success(tr("Đã lưu cài đặt (có hiệu lực sau ~15 giây)", "Settings saved (applies within ~15 seconds)"));
      setSms({ smsSid: "", smsToken: "", smsFrom: "" });
      setTimeout(() => void load(), 16_000);
    }
  };

  const sendEmail = async (c: CustomerRow, dryRun: boolean) => {
    const r = await post(`mail-${c.userId}-${dryRun}`, { action: "send_email", userId: c.userId, dryRun });
    if (!r) return;
    if (r.status === "SENT") toast.success(tr(`Đã gửi mail tới ${c.email}`, `Email sent to ${c.email}`));
    else if (r.status === "DRY_RUN") toast.info(tr(`Xem trước: "${r.subject}"`, `Preview: "${r.subject}"`));
    else toast.warning(tr(`Không gửi: ${reasonLabel(String(r.reason ?? ""))}`, `Not sent: ${reasonLabel(String(r.reason ?? ""))}`));
    await load();
  };

  const sendSms = async (c: CustomerRow, dryRun: boolean) => {
    const r = await post(`sms-${c.userId}-${dryRun}`, { action: "send_sms", userId: c.userId, dryRun });
    if (!r) return;
    if (r.status === "SENT") toast.success(tr(`Đã gửi SMS tới ${c.phone}`, `SMS sent to ${c.phone}`));
    else if (r.status === "DRY_RUN") toast.info(String(r.subject ?? ""), { duration: 10_000 });
    else toast.warning(tr(`Không gửi: ${reasonLabel(String(r.reason ?? ""))}`, `Not sent: ${reasonLabel(String(r.reason ?? ""))}`));
    await load();
  };

  const name = (p: ProductRef) => (en && p.nameEn) || p.name;
  const fmtDate = (d: string | null) => (d ? new Date(d).toLocaleString(en ? "en-US" : "vi-VN", { dateStyle: "short", timeStyle: "short" }) : "—");

  const tiers = data?.summary.tiers ?? {};
  const mails = data?.summary.emails30d ?? {};

  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          { label: tr("Khách HOT (≥80)", "HOT (≥80)"), value: tiers.HOT ?? 0, icon: Flame, tone: "text-red-500" },
          { label: tr("Khách WARM (50-79)", "WARM (50-79)"), value: tiers.WARM ?? 0, icon: Target, tone: "text-amber-500" },
          { label: tr(`Đạt ${cfg.threshold} điểm`, `Reached ${cfg.threshold} pts`), value: data?.summary.reachedThreshold ?? 0, icon: Users, tone: "text-emerald-600" },
          { label: tr("Mail đã gửi (30 ngày)", "Emails sent (30d)"), value: mails.SENT ?? 0, icon: Mail, tone: "text-sky-600" },
          { label: tr("Mail lỗi (30 ngày)", "Failed emails (30d)"), value: mails.FAILED ?? 0, icon: Mail, tone: "text-slate-500" },
        ].map((s) => (
          <Card key={s.label} className="rounded-xl border-slate-200/60">
            <CardContent className="p-4">
              <s.icon className={`h-4 w-4 ${s.tone}`} />
              <p className="mt-2 text-2xl font-black text-slate-900">{s.value}</p>
              <p className="text-xs font-semibold text-slate-500">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Channels: can we really reach customers? */}
      <Card className="rounded-xl border-slate-200/60">
        <CardContent className="grid gap-4 p-4 md:grid-cols-2">
          <div className="space-y-2">
            <p className="flex items-center gap-2 text-sm font-bold text-slate-900"><Mail className="h-4 w-4 text-sky-600" />{tr("Kênh Email", "Email channel")}</p>
            {data?.channels.smtp ? (
              <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700"><CheckCircle2 className="h-4 w-4" />{tr("Máy chủ gửi mail (SMTP) đã cấu hình", "SMTP is configured")}</p>
            ) : (
              <p className="flex items-start gap-1.5 text-xs font-semibold text-amber-700"><TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />{tr("Chưa cấu hình SMTP: mail sẽ không gửi được. Điền smtp_host / smtp_user / smtp_pass / smtp_from trong Cài đặt hoặc file .env.", "SMTP not configured: emails cannot be sent. Set smtp_host / smtp_user / smtp_pass / smtp_from in Settings or .env.")}</p>
            )}
            <p className="text-xs text-slate-500">
              {tr(`Khách có email thật và đồng ý nhận: `, `Customers with a real email who accept promotions: `)}
              <b className="text-slate-900">{data?.summary.reachableEmail ?? 0}</b> / {data?.summary.customers ?? 0}
            </p>
            <p className="text-[11px] text-slate-400">{tr("Email thật = không phải demo/example/test/email dùng 1 lần, và đã xác thực email hoặc đã có đơn hàng.", "Real email = not demo/example/test/disposable, and verified or has placed an order.")}</p>
          </div>
          <div className="space-y-2">
            <p className="flex items-center gap-2 text-sm font-bold text-slate-900"><MessageSquare className="h-4 w-4 text-violet-600" />{tr("Kênh SMS (Twilio)", "SMS channel (Twilio)")}</p>
            {data?.channels.sms ? (
              <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700"><CheckCircle2 className="h-4 w-4" />{tr("Nhà cung cấp SMS đã cấu hình", "SMS provider configured")}</p>
            ) : (
              <p className="flex items-start gap-1.5 text-xs font-semibold text-amber-700"><TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />{tr("Chưa cấu hình SMS. Nhập Account SID, Auth Token và số gửi của Twilio bên dưới.", "SMS not configured. Enter your Twilio Account SID, Auth Token and sender number below.")}</p>
            )}
            <p className="text-xs text-slate-500">
              {tr("Khách có SĐT thật và đã đồng ý nhận SMS: ", "Customers with a real phone who opted in to SMS: ")}
              <b className="text-slate-900">{data?.summary.reachableSms ?? 0}</b>
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              <input value={sms.smsSid} onChange={(e) => setSms({ ...sms, smsSid: e.target.value })} placeholder="Account SID (AC…)" autoComplete="off" className="h-9 rounded-xl border border-slate-200 px-3 text-xs" />
              <input value={sms.smsToken} onChange={(e) => setSms({ ...sms, smsToken: e.target.value })} placeholder={tr("Auth Token (ẩn)", "Auth Token (hidden)")} type="password" autoComplete="new-password" className="h-9 rounded-xl border border-slate-200 px-3 text-xs" />
              <input value={sms.smsFrom} onChange={(e) => setSms({ ...sms, smsFrom: e.target.value })} placeholder={tr("Số gửi +1…", "Sender +1…")} autoComplete="off" className="h-9 rounded-xl border border-slate-200 px-3 text-xs" />
            </div>
            <p className="text-[11px] text-slate-400">{tr("SMS chỉ gửi cho khách đã tự bật \"SMS khuyến mãi\" trong hồ sơ (bắt buộc theo luật Mỹ). Để trống ô nào thì giữ giá trị cũ; token không bao giờ hiển thị lại.", "SMS only goes to customers who switched on \"Promotional SMS\" in their profile (required by US law). Empty fields keep the stored value; the token is never shown again.")}</p>
          </div>
        </CardContent>
      </Card>

      {/* Settings */}
      <Card className="rounded-xl border-slate-200/60">
        <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-900">{tr("Mail tự động khi khách đạt điểm", "Automatic email when a customer reaches the score")}</p>
            <p className="max-w-2xl text-xs text-slate-500">
              {tr(
                "Điểm quan tâm (0-100) tính từ hành vi 30 ngày gần nhất (xem, thêm giỏ, yêu thích, thanh toán…), giảm một nửa sau mỗi 14 ngày. Khi đạt ngưỡng, hệ thống tự gửi mail (và SMS nếu khách đã đồng ý) về sản phẩm khách quan tâm nhất, kèm link hủy nhận. Chỉ gửi cho email/SĐT thật; không gửi cho khách đã hủy nhận hoặc vừa nhận trong thời gian chờ. Lý do không gửi được ghi vào nhật ký bên dưới.",
                "Interest score (0-100) comes from the last 30 days of behaviour (views, cart, wishlist, checkout…), halving every 14 days. At the threshold the system emails the product the customer cares about most, with an unsubscribe link. Never sent to opted-out or unverified customers, or within the cooldown."
              )}
            </p>
            <p className="text-xs text-slate-400">{tr("Chấm điểm lần cuối", "Last scored")}: {fmtDate(data?.summary.lastComputedAt ?? null)}</p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <input type="checkbox" checked={cfg.autoEmail} onChange={(e) => setCfg({ ...cfg, autoEmail: e.target.checked })} className="h-4 w-4 accent-emerald-600" />
              {tr("Tự gửi Email", "Auto email")}
            </label>
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <input type="checkbox" checked={cfg.autoSms} onChange={(e) => setCfg({ ...cfg, autoSms: e.target.checked })} className="h-4 w-4 accent-emerald-600" />
              {tr("Tự gửi SMS", "Auto SMS")}
            </label>
            <label className="text-xs font-bold text-slate-700">
              {tr("Ngưỡng điểm", "Threshold")}
              <input type="number" min={10} max={100} value={cfg.threshold} onChange={(e) => setCfg({ ...cfg, threshold: Number(e.target.value) })} className="mt-1 block w-20 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </label>
            <label className="text-xs font-bold text-slate-700">
              {tr("Chờ giữa 2 mail (ngày)", "Cooldown (days)")}
              <input type="number" min={1} max={365} value={cfg.cooldownDays} onChange={(e) => setCfg({ ...cfg, cooldownDays: Number(e.target.value) })} className="mt-1 block w-20 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </label>
            <button type="button" onClick={saveConfig} disabled={busy === "config"} className="inline-flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white disabled:opacity-50">
              {busy === "config" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{tr("Lưu", "Save")}
            </button>
            <button type="button" onClick={rescoreAll} disabled={busy === "rescore"} className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white disabled:opacity-50">
              {busy === "rescore" ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}{tr("Chấm điểm lại ngay", "Re-score now")}
            </button>
          </div>
        </CardContent>
      </Card>

      {/* List */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1 rounded-xl border border-slate-200/60 bg-white p-1">
          {([["consult", tr("Nên tư vấn trước", "Consult first")], ["score", tr("Điểm quan tâm cao nhất", "Highest interest")]] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setView(id)} className={`rounded-xl px-4 py-2 text-xs font-bold transition ${view === id ? "bg-emerald-500 text-white" : "text-slate-500 hover:text-slate-800"}`}>{label}</button>
          ))}
        </div>
        <button type="button" onClick={() => void load()} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />{tr("Tải lại", "Reload")}
        </button>
      </div>

      <Card className="overflow-hidden rounded-xl border-slate-200/60">
        <CardContent className="p-0">
          {loading && !data ? (
            <div className="flex items-center justify-center p-10"><Loader2 className="h-6 w-6 animate-spin text-emerald-600" /></div>
          ) : !data?.customers.length ? (
            <div className="p-10 text-center text-sm text-slate-500">
              {tr("Chưa có dữ liệu điểm. Bấm \"Chấm điểm lại ngay\".", "No scores yet. Click \"Re-score now\".")}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.customers.map((c, idx) => {
                const action = c.reasons.map((r) => ACTIONS[r]).find(Boolean);
                return (
                  <div key={c.userId} className="p-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="w-6 shrink-0 text-center text-xs font-black text-slate-400">{idx + 1}</span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">{c.name || c.email}</p>
                          <p className="flex flex-wrap items-center gap-x-3 text-xs text-slate-500">
                            <span className="truncate">{c.email}</span>
                            {c.phone && <span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" />{c.phone}</span>}
                          </p>
                          <div className="mt-1 flex flex-wrap gap-1">
                            <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${c.reach.email === "ok" && c.reach.emailOptIn ? "bg-sky-50 text-sky-700" : "bg-slate-100 text-slate-400 line-through"}`} title={c.reach.email === "ok" ? (c.reach.emailOptIn ? "" : reasonLabel("opted_out")) : reasonLabel(`email_${c.reach.email}`)}>
                              {c.reach.email === "ok" ? (c.reach.emailOptIn ? tr("Email thật", "Real email") : tr("Tắt email", "Email off")) : reasonLabel(`email_${c.reach.email}`)}
                            </span>
                            <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${c.reach.phone === "ok" && c.reach.smsConsent ? "bg-violet-50 text-violet-700" : "bg-slate-100 text-slate-400"}`}>
                              {c.reach.phone !== "ok" ? reasonLabel(`phone_${c.reach.phone}`) : c.reach.smsConsent ? tr("SMS: đã đồng ý", "SMS: opted in") : tr("SĐT thật · chưa đồng ý SMS", "Real phone · no SMS consent")}
                            </span>
                            {c.reasons.map((r) => (
                              <span key={r} className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">{REASONS[r] ? REASONS[r][en ? 1 : 0] : r}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-4 gap-3 text-center lg:w-[420px]">
                        <div>
                          <p className={`inline-block rounded-md border px-2 py-0.5 text-xs font-black ${TIER_STYLE[c.tier] ?? TIER_STYLE.COLD}`}>{c.score}</p>
                          <p className="mt-1 text-[10px] font-semibold text-slate-400">{tr("Điểm", "Score")}</p>
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900">{c.consultPriority}</p>
                          <p className="text-[10px] font-semibold text-slate-400">{tr("Ưu tiên", "Priority")}</p>
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900">{formatPrice(c.totalSpent)}</p>
                          <p className="text-[10px] font-semibold text-slate-400">{c.orderCount} {tr("đơn", "orders")}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-700">{fmtDate(c.lastActivityAt)}</p>
                          <p className="text-[10px] font-semibold text-slate-400">{tr("Hoạt động", "Active")}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button type="button" onClick={() => setExpanded(expanded === c.userId ? null : c.userId)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600">
                          {expanded === c.userId ? tr("Thu gọn", "Less") : tr("Chi tiết", "Details")}
                        </button>
                        <button type="button" onClick={() => void sendEmail(c, true)} disabled={!!busy} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 disabled:opacity-50">
                          {tr("Xem trước mail", "Preview email")}
                        </button>
                        <button type="button" onClick={() => void sendEmail(c, false)} disabled={!!busy || !c.topProduct} title={!c.topProduct ? tr("Chưa xác định được sản phẩm quan tâm", "No product of interest yet") : undefined} className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-40">
                          {busy === `mail-${c.userId}-false` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}{tr("Gửi mail", "Send email")}
                        </button>
                        <button type="button" onClick={() => void sendSms(c, true)} disabled={!!busy || c.reach.phone !== "ok" || !c.reach.smsConsent} title={c.reach.smsConsent ? undefined : reasonLabel("sms_no_consent")} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 disabled:opacity-40">
                          {tr("Xem trước SMS", "Preview SMS")}
                        </button>
                        <button type="button" onClick={() => void sendSms(c, false)} disabled={!!busy || c.reach.phone !== "ok" || !c.reach.smsConsent || !data?.channels.sms} className="inline-flex items-center gap-1 rounded-xl bg-violet-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-40">
                          {busy === `sms-${c.userId}-false` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MessageSquare className="h-3.5 w-3.5" />}SMS
                        </button>
                      </div>
                    </div>
                    {expanded === c.userId && (
                      <div className="mt-3 grid gap-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 md:grid-cols-3">
                        <div>
                          <p className="mb-1 font-bold text-slate-800">{tr("Sản phẩm quan tâm nhất", "Top product of interest")}</p>
                          {c.topProduct ? (
                            <Link href={c.topProduct.slug ? `/products/${c.topProduct.slug}` : `/products/${c.topProduct.id}`} target="_blank" className="font-semibold text-emerald-700 hover:underline">
                              {name(c.topProduct)}
                            </Link>
                          ) : <span>—</span>}
                          <p className="mt-1">{tr("Danh mục", "Category")}: {c.topCategory || "—"}</p>
                        </div>
                        <div>
                          <p className="mb-1 font-bold text-slate-800">{tr("Điểm theo hành vi (30 ngày)", "Points by behaviour (30 days)")}</p>
                          {Object.entries(c.breakdown).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => (
                            <p key={k} className="flex justify-between gap-2"><span>{k}</span><span className="font-bold">{v}</span></p>
                          ))}
                          <p className="mt-1 text-slate-400">{c.eventCount30d} {tr("sự kiện", "events")}</p>
                        </div>
                        <div>
                          <p className="mb-1 font-bold text-slate-800">{tr("Gợi ý hành động", "Suggested action")}</p>
                          <p>{action ? action[en ? 1 : 0] : tr("Theo dõi thêm, chưa cần liên hệ.", "Keep watching; no contact needed yet.")}</p>
                          <p className="mt-2 text-slate-400">{tr("Mail đã gửi", "Emails sent")}: {c.marketingEmailCount} · {tr("lần cuối", "last")} {fmtDate(c.lastMarketingEmailAt)}</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Email log */}
      <Card className="rounded-xl border-slate-200/60">
        <CardContent className="p-4">
          <p className="mb-3 text-sm font-bold text-slate-900">{tr("Nhật ký marketing (Email & SMS)", "Marketing log (email & SMS)")}</p>
          {!data?.emailLog.length ? (
            <p className="text-xs text-slate-500">{tr("Chưa có lần gửi nào.", "Nothing sent yet.")}</p>
          ) : (
            <div className="space-y-2">
              {data.emailLog.map((l) => (
                <div key={l.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <span className={`rounded-md px-2 py-0.5 font-bold ${l.status === "SENT" ? "bg-emerald-50 text-emerald-700" : l.status === "SKIPPED" ? "bg-slate-100 text-slate-500" : "bg-red-50 text-red-600"}`}>{l.status === "SENT" ? tr("Đã gửi", "Sent") : l.status === "SKIPPED" ? tr("Bỏ qua", "Skipped") : tr("Lỗi", "Failed")}</span>
                  <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${l.trigger.startsWith("sms:") ? "bg-violet-50 text-violet-700" : "bg-sky-50 text-sky-700"}`}>{l.trigger.startsWith("sms:") ? "SMS" : "Email"}</span>
                  <span className="text-slate-400">{fmtDate(l.createdAt)}</span>
                  <span className="font-semibold text-slate-800">{l.user.name || l.user.email}</span>
                  <span className="text-slate-500">{l.product ? name(l.product) : ""}</span>
                  <span className="text-slate-400">{l.trigger.replace(/^sms:/, "") === "admin_manual" ? tr("gửi tay", "manual") : l.trigger.startsWith("segment:") ? tr(`chiến dịch · ${l.trigger.slice(8)}`, `campaign · ${l.trigger.slice(8)}`) : tr(`tự động · ${l.score} điểm`, `auto · ${l.score} pts`)}</span>
                  {l.error && <span className={l.status === "SKIPPED" ? "text-slate-500" : "text-red-500"}>{l.status === "SKIPPED" ? reasonLabel(l.error) : l.error.slice(0, 120)}</span>}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
