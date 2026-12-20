"use client";

/**
 * LIKEFOOD - Admin: Rút tiền giới thiệu
 * Review referral cashout requests (approve / reject / mark paid) and view the
 * referral program config + milestones (read-only).
 * APIs: GET /api/admin/referrals/cashouts?status=&page=  ·  POST /api/admin/referrals/cashouts/[id]/process { action, adminNote }
 *       GET /api/admin/referrals/config  ·  GET /api/admin/referrals/milestones
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Gift, RefreshCw, Settings2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/currency";
import ConfirmDialog from "@/components/admin/ConfirmDialog";

type CashoutAction = "APPROVED" | "REJECTED" | "PAID";

interface CashoutItem {
  id: number;
  userId: number;
  amount: number;
  method: string;
  destinationData?: string | null;
  status: string;
  adminNote?: string | null;
  processedAt?: string | null;
  createdAt: string;
  userName?: string | null;
  userEmail?: string | null;
}

interface ReferralConfig {
  programEnabled?: boolean;
  commissionRate?: number;
  commissionScope?: string;
  commissionMaxOrders?: number;
  commissionMaxDays?: number;
  minimumQualifiedOrderAmount?: number;
  rewardHoldDays?: number;
  minimumCashoutAmount?: number;
  enabledCashoutMethods?: string[];
  welcomeRewardEnabled?: boolean;
  welcomeRewardType?: string;
  welcomeRewardValue?: number;
  welcomeRewardMinOrder?: number;
  manualApprovalRequired?: boolean;
  fraudAutoReview?: boolean;
  fraudScoreThreshold?: number;
}

interface Milestone {
  id: number;
  milestone: number;
  rewardType: string;
  rewardValue: number;
  label?: string | null;
  description?: string | null;
  isActive: boolean;
  grantedCount?: number;
}

const PAGE_SIZE = 20;

const STATUS_TABS = [
  { key: "PENDING", label: "Chờ duyệt" },
  { key: "APPROVED", label: "Đã duyệt (chờ chi trả)" },
  { key: "PAID", label: "Đã chi trả" },
  { key: "REJECTED", label: "Từ chối" },
  { key: "", label: "Tất cả" },
];

const STATUS_STYLE: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Chờ duyệt", className: "bg-amber-100 text-amber-700" },
  APPROVED: { label: "Đã duyệt", className: "bg-blue-100 text-blue-700" },
  PAID: { label: "Đã chi trả", className: "bg-emerald-100 text-emerald-700" },
  REJECTED: { label: "Từ chối", className: "bg-red-100 text-red-700" },
};

const METHOD_LABEL: Record<string, string> = {
  PAYPAL: "PayPal",
  VENMO: "Venmo",
  BANK: "Chuyển khoản ngân hàng",
  BANK_TRANSFER: "Chuyển khoản",
  STORE_CREDIT: "Tín dụng cửa hàng",
  VOUCHER: "Voucher",
};

const REWARD_TYPE_LABEL: Record<string, string> = {
  VOUCHER: "Voucher",
  STORE_CREDIT: "Tín dụng cửa hàng",
  FREE_SHIPPING: "Miễn phí vận chuyển",
  CASH: "Tiền mặt",
  POINTS: "Điểm",
};

const ACTION_COPY: Record<CashoutAction, { title: string; confirm: string; tone: "primary" | "danger"; description: string }> = {
  APPROVED: {
    title: "Duyệt yêu cầu rút tiền",
    confirm: "Duyệt",
    tone: "primary",
    description: "Yêu cầu chuyển sang “Đã duyệt”. Sau khi chuyển tiền thực tế cho khách, hãy bấm “Đánh dấu đã chi trả”.",
  },
  PAID: {
    title: "Xác nhận đã chi trả",
    confirm: "Đã chi trả",
    tone: "primary",
    description: "Chỉ xác nhận khi bạn đã chuyển tiền thành công cho khách qua phương thức họ yêu cầu.",
  },
  REJECTED: {
    title: "Từ chối yêu cầu rút tiền",
    confirm: "Từ chối",
    tone: "danger",
    description: "Số tiền sẽ được hoàn lại ví giới thiệu của khách. Hành động này không thể hoàn tác.",
  },
};

function parseDestination(raw?: string | null): Array<[string, string]> {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    if (data && typeof data === "object") {
      return Object.entries(data)
        .filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== "")
        .map(([k, v]) => [k, String(v)]);
    }
  } catch {
    return [["Thông tin", raw]];
  }
  return [];
}

const DEST_KEY_LABEL: Record<string, string> = {
  email: "Email",
  paypalEmail: "Email PayPal",
  venmoHandle: "Venmo",
  handle: "Tài khoản",
  phone: "Số điện thoại",
  bankName: "Ngân hàng",
  accountNumber: "Số tài khoản",
  accountName: "Chủ tài khoản",
};

function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function AdminReferralCashoutsPage() {
  const [items, setItems] = useState<CashoutItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("PENDING");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [config, setConfig] = useState<ReferralConfig | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [pending, setPending] = useState<{ item: CashoutItem; action: CashoutAction } | null>(null);
  const [note, setNote] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [status]);

  const loadCashouts = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
      if (status) params.set("status", status);
      const res = await fetch(`/api/admin/referrals/cashouts?${params.toString()}`, { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `Không thể tải yêu cầu rút tiền (HTTP ${res.status})`);
      const list: CashoutItem[] = Array.isArray(data.items) ? data.items : Array.isArray(data.cashouts) ? data.cashouts : [];
      setItems(list);
      setTotal(typeof data.total === "number" ? data.total : typeof data.pagination?.total === "number" ? data.pagination.total : list.length);
    } catch (error) {
      setItems([]);
      setLoadError(error instanceof Error ? error.message : "Không thể tải yêu cầu rút tiền");
    } finally {
      setIsLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    void loadCashouts();
  }, [loadCashouts]);

  useEffect(() => {
    // Read-only program info; failures only hide the panels.
    void (async () => {
      try {
        const [cfgRes, msRes] = await Promise.all([
          fetch("/api/admin/referrals/config", { cache: "no-store" }),
          fetch("/api/admin/referrals/milestones", { cache: "no-store" }),
        ]);
        if (cfgRes.ok) setConfig(await cfgRes.json());
        if (msRes.ok) {
          const ms = await msRes.json();
          setMilestones(Array.isArray(ms?.milestones) ? ms.milestones : []);
        }
      } catch {
        // ignore
      }
    })();
  }, []);

  const openAction = (item: CashoutItem, action: CashoutAction) => {
    setNote("");
    setPending({ item, action });
  };

  const submitAction = async () => {
    if (!pending) return;
    if (pending.action === "REJECTED" && !note.trim()) {
      toast.error("Vui lòng nhập lý do từ chối.");
      return;
    }
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/admin/referrals/cashouts/${pending.item.id}/process`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: pending.action, adminNote: note.trim() || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `Không thể xử lý yêu cầu (HTTP ${res.status})`);
      toast.success(
        pending.action === "APPROVED"
          ? `Đã duyệt yêu cầu #${pending.item.id}`
          : pending.action === "PAID"
            ? `Đã đánh dấu chi trả #${pending.item.id}`
            : `Đã từ chối yêu cầu #${pending.item.id}`
      );
      setPending(null);
      setNote("");
      await loadCashouts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xử lý yêu cầu rút tiền");
    } finally {
      setIsProcessing(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const copy = pending ? ACTION_COPY[pending.action] : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Rút tiền giới thiệu</h1>
          <p className="mt-0.5 text-sm text-slate-400">Duyệt yêu cầu rút hoa hồng giới thiệu của khách hàng</p>
        </div>
        <button
          onClick={() => void loadCashouts()}
          disabled={isLoading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          Làm mới
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key || "all"}
            onClick={() => setStatus(tab.key)}
            className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
              status === tab.key
                ? "bg-emerald-500 text-white"
                : "border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loadError ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{loadError}</span>
          <button onClick={() => void loadCashouts()} className="shrink-0 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-red-100">
            Thử lại
          </button>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/60">
                {["Yêu cầu", "Khách hàng", "Số tiền", "Phương thức / nhận tiền", "Trạng thái", "Ngày gửi", ""].map((h, i) => (
                  <th key={i} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={7} className="px-4 py-4"><div className="h-4 w-2/3 rounded bg-slate-100" /></td>
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center">
                    <Wallet className="mx-auto h-10 w-10 text-slate-300" />
                    <p className="mt-3 text-sm font-medium text-slate-500">Không có yêu cầu rút tiền nào</p>
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const st = STATUS_STYLE[item.status] || { label: item.status, className: "bg-slate-100 text-slate-600" };
                  const dest = parseDestination(item.destinationData);
                  return (
                    <tr key={item.id} className="align-top hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-mono text-sm font-semibold text-slate-700">#{item.id}</td>
                      <td className="px-4 py-3">
                        <Link href={`/admin/customers/${item.userId}`} className="text-sm font-medium text-slate-700 hover:text-emerald-700">
                          {item.userName || "Khách"}
                        </Link>
                        <p className="text-xs text-slate-400">{item.userEmail || "—"}</p>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-slate-700">{formatPrice(Number(item.amount) || 0)}</td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        <p className="font-medium">{METHOD_LABEL[item.method] || item.method}</p>
                        {dest.map(([k, v]) => (
                          <p key={k} className="text-xs text-slate-500">
                            {DEST_KEY_LABEL[k] || k}: <span className="font-mono">{v}</span>
                          </p>
                        ))}
                        {item.adminNote ? <p className="mt-1 text-xs italic text-slate-400">Ghi chú: {item.adminNote}</p> : null}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${st.className}`}>{st.label}</span>
                        {item.processedAt ? <p className="mt-1 text-[11px] text-slate-400">{formatDateTime(item.processedAt)}</p> : null}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(item.createdAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          {item.status === "PENDING" ? (
                            <>
                              <button onClick={() => openAction(item, "APPROVED")} className="rounded-xl bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700">
                                Duyệt
                              </button>
                              <button onClick={() => openAction(item, "REJECTED")} className="rounded-xl border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100">
                                Từ chối
                              </button>
                            </>
                          ) : item.status === "APPROVED" ? (
                            <button onClick={() => openAction(item, "PAID")} className="whitespace-nowrap rounded-xl bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700">
                              Đánh dấu đã chi trả
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {totalPages > 1 ? (
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
            <p className="text-xs text-slate-400">Trang {page}/{totalPages} · {total} yêu cầu</p>
            <div className="flex gap-1">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1 || isLoading} className="h-8 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-500 hover:text-slate-700 disabled:opacity-40">← Trước</button>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages || isLoading} className="h-8 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-500 hover:text-slate-700 disabled:opacity-40">Sau →</button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Read-only program info */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-700">
            <Settings2 className="h-4 w-4 text-emerald-600" /> Cấu hình chương trình (chỉ xem)
          </h3>
          {config ? (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <ConfigRow label="Trạng thái" value={config.programEnabled ? "Đang bật" : "Đang tắt"} />
              <ConfigRow label="Hoa hồng" value={typeof config.commissionRate === "number" ? `${(config.commissionRate * 100).toFixed(1)}%` : "—"} />
              <ConfigRow label="Áp dụng" value={config.commissionMaxOrders ? `${config.commissionMaxOrders} đơn đầu / ${config.commissionMaxDays ?? "?"} ngày` : "—"} />
              <ConfigRow label="Đơn tối thiểu" value={typeof config.minimumQualifiedOrderAmount === "number" ? formatPrice(config.minimumQualifiedOrderAmount) : "—"} />
              <ConfigRow label="Giữ thưởng" value={typeof config.rewardHoldDays === "number" ? `${config.rewardHoldDays} ngày` : "—"} />
              <ConfigRow label="Rút tối thiểu" value={typeof config.minimumCashoutAmount === "number" ? formatPrice(config.minimumCashoutAmount) : "—"} />
              <ConfigRow label="Phương thức rút" value={(config.enabledCashoutMethods || []).map((m) => METHOD_LABEL[m] || m).join(", ") || "—"} />
              <ConfigRow label="Duyệt thủ công" value={config.manualApprovalRequired ? "Có" : "Không"} />
              <ConfigRow
                label="Quà chào mừng"
                value={config.welcomeRewardEnabled ? `${REWARD_TYPE_LABEL[config.welcomeRewardType || ""] || config.welcomeRewardType} ${typeof config.welcomeRewardValue === "number" ? formatPrice(config.welcomeRewardValue) : ""}` : "Tắt"}
              />
              <ConfigRow label="Kiểm tra gian lận" value={config.fraudAutoReview ? `Bật (ngưỡng ${config.fraudScoreThreshold ?? "?"})` : "Tắt"} />
            </dl>
          ) : (
            <p className="text-sm text-slate-400">Không tải được cấu hình.</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-700">
            <Gift className="h-4 w-4 text-emerald-600" /> Mốc thưởng giới thiệu (chỉ xem)
          </h3>
          {milestones.length === 0 ? (
            <p className="text-sm text-slate-400">Chưa có mốc thưởng nào.</p>
          ) : (
            <div className="space-y-2">
              {milestones.map((m) => (
                <div key={m.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-700">
                      {m.milestone} lượt giới thiệu{m.label ? ` · ${m.label}` : ""}
                    </p>
                    <p className="text-xs text-slate-400">
                      {REWARD_TYPE_LABEL[m.rewardType] || m.rewardType}: {m.rewardType === "POINTS" ? m.rewardValue : formatPrice(Number(m.rewardValue) || 0)}
                      {typeof m.grantedCount === "number" ? ` · đã trao ${m.grantedCount}` : ""}
                    </p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${m.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"}`}>
                    {m.isActive ? "Đang bật" : "Tắt"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={pending !== null}
        tone={copy?.tone}
        title={copy && pending ? `${copy.title} #${pending.item.id}?` : ""}
        description={
          pending && copy ? (
            <>
              <strong className="text-slate-700">{formatPrice(Number(pending.item.amount) || 0)}</strong> qua{" "}
              {METHOD_LABEL[pending.item.method] || pending.item.method} cho {pending.item.userName || pending.item.userEmail || "khách"}. {copy.description}
            </>
          ) : null
        }
        confirmLabel={copy?.confirm}
        loading={isProcessing}
        note={{
          value: note,
          onChange: setNote,
          label: pending?.action === "REJECTED" ? "Lý do từ chối" : "Ghi chú (không bắt buộc)",
          placeholder: pending?.action === "PAID" ? "VD: Mã giao dịch PayPal..." : undefined,
          required: pending?.action === "REJECTED",
        }}
        onConfirm={() => void submitAction()}
        onCancel={() => {
          if (!isProcessing) setPending(null);
        }}
      />
    </div>
  );
}

function ConfigRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-slate-400">{label}</dt>
      <dd className="font-medium text-slate-700">{value}</dd>
    </>
  );
}
