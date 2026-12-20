"use client";

/**
 * LIKEFOOD - Admin: Yêu cầu hoàn tiền
 * List refund requests, filter by status, view details, approve / reject with a note.
 * APIs: GET /api/admin/refunds?status=&page=&search=  ·  PATCH /api/admin/refunds/[id] { action, note }
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Landmark,
  RefreshCw,
  Search,
  Undo2,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/currency";
import ConfirmDialog from "@/components/admin/ConfirmDialog";

interface RefundItem {
  id: number;
  status: string;
  amount: number;
  reason: string;
  adminNote?: string | null;
  refundMethod?: string | null;
  bankName?: string | null;
  bankAccount?: string | null;
  accountNumber?: string | null;
  accountName?: string | null;
  processedAt?: string | null;
  createdAt: string;
  isPartial?: boolean;
  orderItem?: { id: number; name: string | null; quantity: number; price: number } | null;
  user?: { id: number; name: string | null; email: string } | null;
  order?: { id: number; total: number; status: string; paymentStatus?: string | null; paymentMethod?: string | null } | null;
}

const PAGE_SIZE = 20;

const STATUS_TABS: Array<{ key: string; label: string }> = [
  { key: "PENDING", label: "Chờ duyệt" },
  { key: "APPROVED", label: "Đã duyệt" },
  { key: "REJECTED", label: "Từ chối" },
  { key: "PROCESSING", label: "Đang xử lý" },
  { key: "COMPLETED", label: "Hoàn tất" },
  { key: "CANCELLED", label: "Đã hủy" },
  { key: "all", label: "Tất cả" },
];

const STATUS_STYLE: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Chờ duyệt", className: "bg-amber-100 text-amber-700" },
  PROCESSING: { label: "Đang xử lý", className: "bg-blue-100 text-blue-700" },
  APPROVED: { label: "Đã duyệt", className: "bg-emerald-100 text-emerald-700" },
  COMPLETED: { label: "Hoàn tất", className: "bg-emerald-100 text-emerald-700" },
  REJECTED: { label: "Từ chối", className: "bg-red-100 text-red-700" },
  CANCELLED: { label: "Đã hủy", className: "bg-slate-100 text-slate-600" },
};

const ORDER_STATUS_LABEL: Record<string, string> = {
  PENDING: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  PROCESSING: "Đang xử lý",
  SHIPPING: "Đang giao",
  DELIVERED: "Đã giao",
  COMPLETED: "Hoàn tất",
  CANCELLED: "Đã hủy",
  REFUNDED: "Đã hoàn tiền",
};

function StatusPill({ status }: { status: string }) {
  const cfg = STATUS_STYLE[status] || { label: status, className: "bg-slate-100 text-slate-600" };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${cfg.className}`}>{cfg.label}</span>;
}

function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function AdminRefundsPage() {
  const [items, setItems] = useState<RefundItem[]>([]);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("PENDING");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selected, setSelected] = useState<RefundItem | null>(null);
  const [pendingAction, setPendingAction] = useState<{ refund: RefundItem; action: "approve" | "reject" } | null>(null);
  const [note, setNote] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [status, debouncedSearch]);

  const loadRefunds = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const params = new URLSearchParams({ status, page: String(page), limit: String(PAGE_SIZE) });
      if (debouncedSearch) params.set("search", debouncedSearch);
      const res = await fetch(`/api/admin/refunds?${params.toString()}`, { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `Không thể tải yêu cầu hoàn tiền (HTTP ${res.status})`);
      const list: RefundItem[] = Array.isArray(data.refunds) ? data.refunds : Array.isArray(data.items) ? data.items : [];
      setItems(list);
      setTotal(typeof data.pagination?.total === "number" ? data.pagination.total : typeof data.total === "number" ? data.total : list.length);
      if (data.counts && typeof data.counts === "object") setCounts(data.counts as Record<string, number>);
      // Keep the open detail panel in sync with fresh data
      setSelected((prev) => (prev ? list.find((r) => r.id === prev.id) || prev : prev));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Không thể tải yêu cầu hoàn tiền";
      setLoadError(message);
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [status, page, debouncedSearch]);

  useEffect(() => {
    void loadRefunds();
  }, [loadRefunds]);

  const openAction = (refund: RefundItem, action: "approve" | "reject") => {
    setNote("");
    setPendingAction({ refund, action });
  };

  const submitAction = async () => {
    if (!pendingAction) return;
    const { refund, action } = pendingAction;
    if (action === "reject" && !note.trim()) {
      toast.error("Vui lòng nhập lý do từ chối.");
      return;
    }
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/admin/refunds/${refund.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, note: note.trim() || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `Không thể xử lý yêu cầu (HTTP ${res.status})`);
      toast.success(action === "approve" ? `Đã duyệt hoàn tiền #${refund.id}` : `Đã từ chối yêu cầu #${refund.id}`);
      setPendingAction(null);
      setNote("");
      if (data?.refund && typeof data.refund === "object") {
        setSelected((prev) => (prev && prev.id === refund.id ? { ...prev, ...data.refund } : prev));
      }
      await loadRefunds();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xử lý yêu cầu hoàn tiền");
    } finally {
      setIsProcessing(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const accountNumber = (r: RefundItem) => r.accountNumber || r.bankAccount || null;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Yêu cầu hoàn tiền</h1>
          <p className="mt-0.5 text-sm text-slate-400">Xem xét, duyệt hoặc từ chối yêu cầu hoàn tiền của khách hàng</p>
        </div>
        <button
          onClick={() => void loadRefunds()}
          disabled={isLoading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          Làm mới
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setStatus(tab.key)}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                  status === tab.key
                    ? "bg-emerald-500 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300 hover:text-slate-700"
                }`}
              >
                {tab.label}
                {tab.key !== "all" && counts[tab.key] ? (
                  <span className={`ml-1.5 rounded-full px-1.5 text-[10px] ${status === tab.key ? "bg-white/25" : "bg-slate-200 text-slate-600"}`}>
                    {counts[tab.key]}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Mã đơn, mã yêu cầu, email..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
            />
            {search ? (
              <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="Xóa tìm kiếm">
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {loadError ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{loadError}</span>
          <button onClick={() => void loadRefunds()} className="shrink-0 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-red-100">
            Thử lại
          </button>
        </div>
      ) : null}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/60">
                {["Yêu cầu", "Khách hàng", "Đơn hàng", "Số tiền", "Lý do", "Trạng thái", "Ngày gửi", ""].map((h, i) => (
                  <th key={i} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={8} className="px-4 py-4"><div className="h-4 w-2/3 rounded bg-slate-100" /></td>
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center">
                    <Undo2 className="mx-auto h-10 w-10 text-slate-300" />
                    <p className="mt-3 text-sm font-medium text-slate-500">Không có yêu cầu hoàn tiền nào</p>
                  </td>
                </tr>
              ) : (
                items.map((r) => (
                  <tr key={r.id} className={`transition-colors hover:bg-slate-50/60 ${selected?.id === r.id ? "bg-emerald-50/40" : ""}`}>
                    <td className="px-4 py-3">
                      <p className="font-mono text-sm font-semibold text-slate-700">#{r.id}</p>
                      {r.isPartial ? <p className="text-[11px] text-slate-400">Hoàn 1 sản phẩm</p> : <p className="text-[11px] text-slate-400">Hoàn toàn bộ đơn</p>}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-slate-700">{r.user?.name || "Khách"}</p>
                      <p className="text-xs text-slate-400">{r.user?.email || "—"}</p>
                    </td>
                    <td className="px-4 py-3">
                      {r.order ? (
                        <Link href={`/admin/orders/${r.order.id}`} className="font-mono text-sm text-emerald-700 hover:underline">#{r.order.id}</Link>
                      ) : (
                        <span className="text-sm text-slate-400">—</span>
                      )}
                      {r.order ? <p className="text-[11px] text-slate-400">{ORDER_STATUS_LABEL[r.order.status] || r.order.status}</p> : null}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-700">{formatPrice(Number(r.amount) || 0)}</td>
                    <td className="max-w-[220px] px-4 py-3 text-sm text-slate-500"><p className="line-clamp-2">{r.reason}</p></td>
                    <td className="px-4 py-3"><StatusPill status={r.status} /></td>
                    <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(r.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button onClick={() => setSelected(r)} className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50">
                          Chi tiết
                        </button>
                        {r.status === "PENDING" ? (
                          <>
                            <button onClick={() => openAction(r, "approve")} className="rounded-xl bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700">
                              Duyệt
                            </button>
                            <button onClick={() => openAction(r, "reject")} className="rounded-xl border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100">
                              Từ chối
                            </button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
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

      {/* Detail drawer */}
      {selected ? (
        <>
          <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <aside className="fixed right-0 top-0 z-50 h-screen w-full max-w-md overflow-y-auto border-l border-slate-200 bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-800">Yêu cầu #{selected.id}</h2>
                <p className="text-xs text-slate-400">Gửi lúc {formatDateTime(selected.createdAt)}</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-xl p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-600" aria-label="Đóng">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-4">
              <div className="flex items-center justify-between">
                <StatusPill status={selected.status} />
                <p className="text-xl font-bold text-amber-600">{formatPrice(Number(selected.amount) || 0)}</p>
              </div>

              <section className="rounded-2xl border border-slate-200 p-4">
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Khách hàng</h3>
                <p className="text-sm font-medium text-slate-700">{selected.user?.name || "Khách"}</p>
                <p className="text-xs text-slate-400">{selected.user?.email || "—"}</p>
                {selected.user?.id ? (
                  <Link href={`/admin/customers/${selected.user.id}`} className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
                    Hồ sơ khách hàng <ExternalLink className="h-3 w-3" />
                  </Link>
                ) : null}
              </section>

              <section className="rounded-2xl border border-slate-200 p-4">
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Đơn hàng</h3>
                {selected.order ? (
                  <div className="space-y-1 text-sm text-slate-600">
                    <p>
                      <Link href={`/admin/orders/${selected.order.id}`} className="font-mono font-semibold text-emerald-700 hover:underline">#{selected.order.id}</Link>
                      {" · "}{ORDER_STATUS_LABEL[selected.order.status] || selected.order.status}
                    </p>
                    <p>Tổng đơn: <strong>{formatPrice(Number(selected.order.total) || 0)}</strong></p>
                    {selected.order.paymentMethod ? <p>Thanh toán: {selected.order.paymentMethod}{selected.order.paymentStatus ? ` (${selected.order.paymentStatus})` : ""}</p> : null}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">Không có thông tin đơn hàng</p>
                )}
                {selected.orderItem ? (
                  <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    Hoàn 1 sản phẩm: <strong>{selected.orderItem.name || `#${selected.orderItem.id}`}</strong> × {selected.orderItem.quantity} ({formatPrice(Number(selected.orderItem.price) || 0)})
                  </p>
                ) : null}
              </section>

              <section className="rounded-2xl border border-slate-200 p-4">
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Lý do</h3>
                <p className="whitespace-pre-wrap text-sm text-slate-700">{selected.reason || "—"}</p>
              </section>

              <section className="rounded-2xl border border-slate-200 p-4">
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Landmark className="h-3.5 w-3.5" /> Nhận tiền hoàn
                </h3>
                <div className="space-y-1 text-sm text-slate-600">
                  <p>Phương thức: {selected.refundMethod || "Hoàn về phương thức thanh toán gốc"}</p>
                  {selected.bankName ? <p>Ngân hàng: {selected.bankName}</p> : null}
                  {accountNumber(selected) ? <p>Số tài khoản: <span className="font-mono">{accountNumber(selected)}</span></p> : null}
                  {selected.accountName ? <p>Chủ tài khoản: {selected.accountName}</p> : null}
                </div>
              </section>

              {selected.adminNote || selected.processedAt ? (
                <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Xử lý</h3>
                  {selected.processedAt ? <p className="text-xs text-slate-500">Lúc {formatDateTime(selected.processedAt)}</p> : null}
                  {selected.adminNote ? <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{selected.adminNote}</p> : null}
                </section>
              ) : null}

              {selected.status === "PENDING" ? (
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => openAction(selected, "approve")} className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> Duyệt hoàn tiền
                  </button>
                  <button onClick={() => openAction(selected, "reject")} className="flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100">
                    <XCircle className="h-4 w-4" /> Từ chối
                  </button>
                </div>
              ) : null}
            </div>
          </aside>
        </>
      ) : null}

      <ConfirmDialog
        open={pendingAction !== null}
        tone={pendingAction?.action === "reject" ? "danger" : "primary"}
        title={pendingAction?.action === "approve" ? `Duyệt hoàn tiền #${pendingAction?.refund.id}?` : `Từ chối yêu cầu #${pendingAction?.refund.id}?`}
        description={
          pendingAction ? (
            pendingAction.action === "approve" ? (
              <>
                Hoàn <strong className="text-slate-700">{formatPrice(Number(pendingAction.refund.amount) || 0)}</strong> cho đơn{" "}
                <strong className="text-slate-700">#{pendingAction.refund.order?.id ?? "?"}</strong>.{" "}
                {pendingAction.refund.isPartial
                  ? "Đơn hàng giữ nguyên trạng thái; thanh toán được đánh dấu hoàn một phần."
                  : "Đơn hàng sẽ chuyển sang Đã hoàn tiền (hoặc Đã hủy nếu chưa giao)."}{" "}
                Khách hàng sẽ nhận thông báo. Hãy chuyển tiền thực tế cho khách theo thông tin nhận tiền.
              </>
            ) : (
              <>Khách hàng sẽ nhận thông báo kèm lý do từ chối. Hành động này không thể hoàn tác.</>
            )
          ) : null
        }
        confirmLabel={pendingAction?.action === "approve" ? "Duyệt hoàn tiền" : "Từ chối"}
        loading={isProcessing}
        note={{
          value: note,
          onChange: setNote,
          label: pendingAction?.action === "reject" ? "Lý do từ chối" : "Ghi chú (không bắt buộc)",
          placeholder: pendingAction?.action === "reject" ? "VD: Sản phẩm đã qua sử dụng, quá hạn đổi trả..." : "VD: Đã chuyển khoản lúc 10:30",
          required: pendingAction?.action === "reject",
        }}
        onConfirm={() => void submitAction()}
        onCancel={() => {
          if (!isProcessing) setPendingAction(null);
        }}
      />
    </div>
  );
}
