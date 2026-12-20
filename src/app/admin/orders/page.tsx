"use client";

/**
 * LIKEFOOD - Premium Orders Management Module
 * Phase 2: Enhanced Operations UX
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarDays,
  ClipboardList,
  Download,
  ExternalLink,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  X,
  Package,
  CreditCard,
  User,
  MapPin,
  Clock
} from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/currency";

interface Order {
  id: number;
  userId: number;
  total: number;
  status: string;
  createdAt: string;
  userEmail?: string;
  userName?: string;
  userPhone?: string;
  itemCount?: number;
  shippingAddress?: string;
  paymentMethod?: string;
  paymentStatus?: string;
}

interface OrderDetail extends Order {
  items?: Array<{
    id: number;
    name: string;
    price: number;
    quantity: number;
    image?: string;
  }>;
  shipping?: {
    carrier?: string;
    trackingNumber?: string;
    estimatedDelivery?: string;
  };
}

const STATUS_CONFIG = [
  { key: 'ALL', label: 'Tất cả', color: 'bg-zinc-500/10 text-slate-500' },
  { key: 'PENDING', label: 'Chờ xác nhận', color: 'bg-amber-100 text-amber-700' },
  { key: 'CONFIRMED', label: 'Đã xác nhận', color: 'bg-blue-100 text-blue-700' },
  { key: 'PROCESSING', label: 'Đang xử lý', color: 'bg-purple-100 text-purple-700' },
  { key: 'SHIPPING', label: 'Đang giao', color: 'bg-cyan-100 text-cyan-700' },
  { key: 'DELIVERED', label: 'Đã giao', color: 'bg-emerald-100 text-emerald-700' },
  { key: 'COMPLETED', label: 'Hoàn tất', color: 'bg-emerald-100 text-emerald-700' },
  { key: 'CANCELLED', label: 'Đã hủy', color: 'bg-red-100 text-red-700' },
  { key: 'REFUNDED', label: 'Đã hoàn tiền', color: 'bg-slate-100 text-slate-600' },
];

// Mirrors src/lib/order-state-machine.ts (server is the source of truth)
const NEXT_ACTIONS: Record<string, string[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPING', 'CANCELLED'],
  SHIPPING: ['DELIVERED', 'CANCELLED'],
  DELIVERED: ['COMPLETED'],
};

const TIMELINE_STEPS = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPING', 'DELIVERED', 'COMPLETED'];

const BULK_TARGETS = ['CONFIRMED', 'PROCESSING', 'SHIPPING', 'DELIVERED', 'COMPLETED', 'CANCELLED'];

const PAGE_SIZE = 15;

const getStatusConfig = (statusKey: string) => {
  return STATUS_CONFIG.find(s => s.key === statusKey) || { key: statusKey, label: statusKey, color: 'bg-slate-100 text-slate-600' };
};

const statusLabel = (statusKey: string) => getStatusConfig(statusKey).label;

async function patchOrderStatus(orderId: number, nextStatus: string) {
  const response = await fetch(`/api/admin/orders/${orderId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: nextStatus }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error || 'Không thể cập nhật trạng thái');
  return data;
}

type RawOrderItem = {
  id: number;
  price: number;
  quantity: number;
  nameSnapshot?: string | null;
  product?: { name?: string; image?: string | null } | null;
  variant?: { name?: string | null } | null;
};

type RawOrderDetail = Order & {
  user?: { name?: string | null; email?: string | null; phone?: string | null } | null;
  shippingPhone?: string | null;
  shippingCity?: string | null;
  shippingZipCode?: string | null;
  carrier?: string | null;
  trackingCode?: string | null;
  orderItems?: RawOrderItem[];
};

function toOrderDetail(raw: RawOrderDetail): OrderDetail {
  const items = (raw.orderItems || []).map((item) => ({
    id: item.id,
    name: [item.nameSnapshot || item.product?.name || `Sản phẩm #${item.id}`, item.variant?.name].filter(Boolean).join(' – '),
    price: Number(item.price) || 0,
    quantity: Number(item.quantity) || 0,
    image: item.product?.image || undefined,
  }));
  const address = [raw.shippingAddress, raw.shippingCity, raw.shippingZipCode].filter(Boolean).join(', ');
  return {
    id: raw.id,
    userId: raw.userId,
    total: raw.total,
    status: raw.status,
    createdAt: raw.createdAt,
    userName: raw.user?.name || undefined,
    userEmail: raw.user?.email || undefined,
    userPhone: raw.shippingPhone || raw.user?.phone || undefined,
    itemCount: items.length,
    shippingAddress: address || undefined,
    paymentMethod: raw.paymentMethod || undefined,
    paymentStatus: raw.paymentStatus || undefined,
    items,
    shipping: {
      carrier: raw.carrier || undefined,
      trackingNumber: raw.trackingCode || undefined,
    },
  };
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // Selection & Drawer
  const [selectedOrders, setSelectedOrders] = useState<Set<number>>(new Set());
  const [bulkStatus, setBulkStatus] = useState('');
  const [bulkConfirmOpen, setBulkConfirmOpen] = useState(false);
  const [bulkRunning, setBulkRunning] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderDetail | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  // Debounce search input (~300 ms)
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: PAGE_SIZE.toString()
      });
      if (status !== 'ALL') params.set('status', status);
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (dateFrom) params.set('dateFrom', dateFrom);
      if (dateTo) params.set('dateTo', dateTo);

      const response = await fetch(`/api/orders?${params.toString()}`);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error || 'Không thể tải danh sách đơn hàng');

      setOrders(Array.isArray(data.orders) ? data.orders : []);
      setTotal(data.pagination?.total || data.total || 0);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể tải danh sách đơn hàng');
    } finally {
      setIsLoading(false);
    }
  }, [page, status, debouncedSearch, dateFrom, dateTo]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    setPage(1);
    setSelectedOrders(new Set());
  }, [status, debouncedSearch, dateFrom, dateTo]);

  const loadOrderDetail = useCallback(async (orderId: number) => {
    setDetailLoading(true);
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error || 'Không thể tải chi tiết đơn hàng');
      setSelectedOrder(toOrderDetail(data as RawOrderDetail));
    } catch (error) {
      setSelectedOrder(null);
      toast.error(error instanceof Error ? error.message : 'Không thể tải chi tiết đơn hàng');
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const updateStatus = async (orderId: number, nextStatus: string) => {
    setUpdatingId(orderId);
    try {
      await patchOrderStatus(orderId, nextStatus);
      toast.success(`Đơn #${orderId} → ${statusLabel(nextStatus)}`);
      await loadOrders();
      if (selectedOrder?.id === orderId) {
        void loadOrderDetail(orderId);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể cập nhật trạng thái');
    } finally {
      setUpdatingId(null);
    }
  };

  const applyBulkStatus = async () => {
    if (!bulkStatus || selectedOrders.size === 0) return;
    const ids = Array.from(selectedOrders);
    setBulkRunning(true);
    try {
      const results = await Promise.allSettled(ids.map(id => patchOrderStatus(id, bulkStatus)));
      const failed = results
        .map((r, i) => ({ r, id: ids[i] }))
        .filter((x): x is { r: PromiseRejectedResult; id: number } => x.r.status === 'rejected');
      const okCount = ids.length - failed.length;
      if (okCount > 0) {
        toast.success(`Đã cập nhật ${okCount}/${ids.length} đơn sang "${statusLabel(bulkStatus)}"`);
      }
      if (failed.length > 0) {
        const first = failed[0];
        const reason = first.r.reason instanceof Error ? first.r.reason.message : 'Lỗi không xác định';
        toast.error(`${failed.length} đơn không cập nhật được (VD: #${first.id}: ${reason})`);
        setSelectedOrders(new Set(failed.map(f => f.id)));
      } else {
        setSelectedOrders(new Set());
        setBulkStatus('');
      }
    } finally {
      setBulkRunning(false);
      setBulkConfirmOpen(false);
      await loadOrders();
    }
  };

  const openDrawer = (order: Order) => {
    setSelectedOrder(null);
    setDrawerOpen(true);
    void loadOrderDetail(order.id);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setSelectedOrder(null);
  };

  // Selection handlers
  const toggleSelectAll = () => {
    if (selectedOrders.size === orders.length) {
      setSelectedOrders(new Set());
    } else {
      setSelectedOrders(new Set(orders.map(o => o.id)));
    }
  };

  const toggleSelect = (orderId: number) => {
    const newSelected = new Set(selectedOrders);
    if (newSelected.has(orderId)) {
      newSelected.delete(orderId);
    } else {
      newSelected.add(orderId);
    }
    setSelectedOrders(newSelected);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Đơn hàng</h1>
          <p className="text-sm text-slate-400 mt-0.5">Quản lý và theo dõi tất cả đơn hàng</p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/api/admin/export?type=orders"
            download
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-600 hover:bg-white transition-colors flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Xuất dữ liệu
          </a>
          <button
            onClick={() => void loadOrders()}
            disabled={isLoading}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-600 hover:bg-white transition-colors flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-lg border border-slate-200/50 bg-white p-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo mã đơn hàng..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="Xóa tìm kiếm">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Date Range */}
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-slate-400" />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="h-9 rounded-md border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
            />
            <span className="text-slate-400">đến</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="h-9 rounded-md border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_CONFIG.map((config) => (
          <button
            key={config.key}
            onClick={() => setStatus(config.key)}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold uppercase tracking-wide transition-colors ${
              status === config.key
                ? 'bg-emerald-500 text-white'
                : 'border border-slate-200 bg-slate-50/50 text-slate-500 hover:border-slate-300 hover:text-slate-700'
            }`}
          >
            {config.label}
          </button>
        ))}
      </div>

      {/* Bulk Actions Bar */}
      {selectedOrders.size > 0 && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-4 py-2.5 flex items-center justify-between">
          <span className="text-sm font-medium text-emerald-700">
            Đã chọn {selectedOrders.size} đơn
          </span>
          <div className="flex items-center gap-2">
            <select
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value)}
              className="h-8 rounded-md border border-slate-200 bg-slate-50 px-2 text-xs text-slate-800"
            >
              <option value="">Cập nhật trạng thái</option>
              {BULK_TARGETS.map(s => (
                <option key={s} value={s}>→ {statusLabel(s)}</option>
              ))}
            </select>
            <button
              onClick={() => setBulkConfirmOpen(true)}
              disabled={!bulkStatus || bulkRunning}
              className="h-8 px-3 rounded-xl bg-emerald-600 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Áp dụng
            </button>
            <button
              onClick={() => setSelectedOrders(new Set())}
              className="h-8 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-600 hover:bg-white transition-colors"
            >
              Bỏ chọn
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-lg border border-slate-200/50 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200/50 bg-slate-50/50">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedOrders.size === orders.length && orders.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded border-slate-300 bg-white text-emerald-600"
                    aria-label="Chọn tất cả"
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Đơn hàng</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Khách hàng</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Sản phẩm</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Tổng tiền</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Trạng thái</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Ngày đặt</th>
                <th className="w-20 px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/50">
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-4"><div className="h-4 w-4 bg-slate-100 rounded" /></td>
                    <td className="px-4 py-4"><div className="h-4 w-24 bg-slate-100 rounded" /></td>
                    <td className="px-4 py-4"><div className="h-4 w-32 bg-slate-100 rounded" /></td>
                    <td className="px-4 py-4"><div className="h-4 w-12 bg-slate-100 rounded" /></td>
                    <td className="px-4 py-4"><div className="h-4 w-16 bg-slate-100 rounded" /></td>
                    <td className="px-4 py-4"><div className="h-6 w-20 bg-slate-100 rounded-full" /></td>
                    <td className="px-4 py-4"><div className="h-4 w-20 bg-slate-100 rounded" /></td>
                    <td className="px-4 py-4"><div className="h-8 w-8 bg-slate-100 rounded" /></td>
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-20 text-center">
                    <ClipboardList className="mx-auto h-10 w-10 text-slate-400" />
                    <h3 className="mt-4 text-sm font-medium text-slate-500">Không có đơn hàng nào</h3>
                    <p className="mt-1 text-xs text-slate-400">Thử thay đổi bộ lọc</p>
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const statusCfg = getStatusConfig(order.status);
                  return (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-slate-50/30"
                    >
                      <td className="px-4 py-4">
                        <input
                          type="checkbox"
                          checked={selectedOrders.has(order.id)}
                          onChange={() => toggleSelect(order.id)}
                          className="rounded border-slate-300 bg-white text-emerald-600"
                          aria-label={`Chọn đơn #${order.id}`}
                        />
                      </td>
                      <td className="px-4 py-4">
                        <Link href={`/admin/orders/${order.id}`} className="font-mono text-sm font-semibold text-slate-700 hover:text-emerald-600">
                          #{order.id}
                        </Link>
                        <p className="text-xs text-slate-400 mt-0.5">{order.itemCount || 0} sản phẩm</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm font-medium text-slate-700">{order.userName || 'Khách'}</p>
                        <p className="text-xs text-slate-400">{order.userEmail || order.userPhone || '-'}</p>
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-500">
                        {order.itemCount || 0}
                      </td>
                      <td className="px-4 py-4 text-sm font-semibold text-slate-700">
                        {formatPrice(order.total)}
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${statusCfg.color}`}>
                          {statusCfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString('vi-VN', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="px-4 py-4">
                        <button
                          onClick={() => openDrawer(order)}
                          className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
                          aria-label={`Xem nhanh đơn #${order.id}`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {total > PAGE_SIZE && (() => {
          const totalPages = Math.ceil(total / PAGE_SIZE);
          const getVisiblePages = () => {
            const pages: number[] = [];
            const delta = 2;
            const start = Math.max(1, page - delta);
            const end = Math.min(totalPages, page + delta);
            if (start > 1) { pages.push(1); if (start > 2) pages.push(-1); }
            for (let i = start; i <= end; i++) pages.push(i);
            if (end < totalPages) { if (end < totalPages - 1) pages.push(-1); pages.push(totalPages); }
            return pages;
          };
          return (
            <div className="flex items-center justify-between border-t border-slate-200/50 px-4 py-3">
              <p className="text-xs text-slate-400">
                Hiển thị {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, total)} trên {total} đơn hàng
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="h-8 w-8 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 hover:text-slate-600 disabled:opacity-40"
                  aria-label="Trang trước"
                >
                  ←
                </button>
                {getVisiblePages().map((p, idx) =>
                  p === -1 ? (
                    <span key={`ellipsis-${idx}`} className="h-8 w-6 flex items-center justify-center text-slate-400 text-xs">…</span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`h-8 w-8 rounded-xl text-xs font-medium ${
                        page === p
                          ? 'bg-emerald-500 text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="h-8 w-8 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 hover:text-slate-600 disabled:opacity-40"
                  aria-label="Trang sau"
                >
                  →
                </button>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Bulk confirm dialog */}
      {bulkConfirmOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm" onClick={() => !bulkRunning && setBulkConfirmOpen(false)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-800">Xác nhận cập nhật hàng loạt</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Chuyển <strong className="text-slate-700">{selectedOrders.size} đơn hàng</strong> sang trạng thái{' '}
                  <strong className="text-slate-700">&quot;{statusLabel(bulkStatus)}&quot;</strong>?
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Đơn nào không thể chuyển (sai quy trình trạng thái) sẽ được báo lỗi và giữ nguyên.
                  {bulkStatus === 'CANCELLED' && ' Hủy đơn sẽ hoàn lại tồn kho.'}
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setBulkConfirmOpen(false)}
                disabled={bulkRunning}
                className="h-9 px-4 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                onClick={() => void applyBulkStatus()}
                disabled={bulkRunning}
                className={`h-9 px-4 rounded-xl text-sm font-medium text-white disabled:opacity-50 flex items-center gap-2 ${bulkStatus === 'CANCELLED' ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
              >
                {bulkRunning && <Loader2 className="h-4 w-4 animate-spin" />}
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Drawer */}
      <OrderDrawer
        order={selectedOrder}
        open={drawerOpen}
        onClose={closeDrawer}
        loading={detailLoading}
        updatingId={updatingId}
        onUpdateStatus={updateStatus}
      />
    </div>
  );
}

// Order Detail Drawer Component
function OrderDrawer({
  order,
  open,
  onClose,
  loading,
  updatingId,
  onUpdateStatus
}: {
  order: OrderDetail | null;
  open: boolean;
  onClose: () => void;
  loading: boolean;
  updatingId: number | null;
  onUpdateStatus: (orderId: number, status: string) => void;
}) {
  if (!open) return null;

  const statusCfg = order ? getStatusConfig(order.status) : null;
  const nextActions = order ? (NEXT_ACTIONS[order.status] || []) : [];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 z-50 h-screen w-full max-w-md border-l border-slate-200/50 bg-white shadow-xl overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200/50 bg-white px-4 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              {loading ? 'Đang tải...' : order ? `Đơn #${order.id}` : 'Chi tiết đơn hàng'}
            </h2>
            {order && (
              <p className="text-xs text-slate-400 mt-0.5">
                {new Date(order.createdAt).toLocaleDateString('vi-VN', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1">
            {order && (
              <Link
                href={`/admin/orders/${order.id}`}
                className="p-2 rounded-xl text-slate-400 hover:text-emerald-600 hover:bg-slate-50"
                title="Mở trang chi tiết"
              >
                <ExternalLink className="h-4 w-4" />
              </Link>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-50"
              aria-label="Đóng"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
          </div>
        ) : order ? (
          <div className="p-4 space-y-6">
            {/* Status */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold uppercase ${statusCfg?.color}`}>
                  {statusCfg?.label}
                </span>
              </div>
              {nextActions.length > 0 && (
                <select
                  value=""
                  onChange={(e) => e.target.value && onUpdateStatus(order.id, e.target.value)}
                  disabled={updatingId === order.id}
                  className="h-8 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs text-slate-800"
                >
                  <option value="">Cập nhật trạng thái</option>
                  {nextActions.map(action => (
                    <option key={action} value={action}>→ {statusLabel(action)}</option>
                  ))}
                </select>
              )}
            </div>

            {/* Customer Info */}
            <div className="rounded-lg border border-slate-200/50 bg-white p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                <User className="h-4 w-4" /> Khách hàng
              </h3>
              <p className="text-sm font-medium text-slate-700">{order.userName || 'Khách'}</p>
              <p className="text-xs text-slate-400 mt-1">{order.userEmail || 'Không có email'}</p>
              {order.userPhone && (
                <p className="text-xs text-slate-400">{order.userPhone}</p>
              )}
            </div>

            {/* Shipping Address */}
            <div className="rounded-lg border border-slate-200/50 bg-white p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                <MapPin className="h-4 w-4" /> Giao hàng
              </h3>
              <p className="text-sm text-slate-600">{order.shippingAddress || 'Chưa có địa chỉ'}</p>
              {(order.shipping?.carrier || order.shipping?.trackingNumber) && (
                <p className="text-xs text-slate-400 mt-1">
                  {order.shipping?.carrier || ''} {order.shipping?.trackingNumber ? `· Mã vận đơn: ${order.shipping.trackingNumber}` : ''}
                </p>
              )}
            </div>

            {/* Payment */}
            <div className="rounded-lg border border-slate-200/50 bg-white p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                <CreditCard className="h-4 w-4" /> Thanh toán
              </h3>
              <p className="text-sm text-slate-700">
                {order.paymentMethod || 'COD'}
                {order.paymentStatus && <span className="ml-2 text-xs text-slate-400">({order.paymentStatus === 'PAID' ? 'Đã thanh toán' : order.paymentStatus})</span>}
              </p>
              <p className="text-lg font-bold text-amber-600 mt-2">{formatPrice(order.total)}</p>
            </div>

            {/* Items */}
            <div className="rounded-lg border border-slate-200/50 bg-white p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                <Package className="h-4 w-4" /> Sản phẩm ({order.itemCount || 0})
              </h3>
              <div className="space-y-3">
                {order.items && order.items.length > 0 ? order.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded bg-slate-50 flex items-center justify-center text-slate-400">
                      <Package className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-700">{item.name}</p>
                      <p className="text-xs text-slate-400">SL: {item.quantity} × {formatPrice(item.price)}</p>
                    </div>
                    <p className="text-sm font-medium text-slate-700">{formatPrice(item.quantity * item.price)}</p>
                  </div>
                )) : (
                  <p className="text-xs text-slate-400">Không có thông tin sản phẩm</p>
                )}
              </div>
            </div>

            {/* Order Timeline */}
            <div className="rounded-lg border border-slate-200/50 bg-white p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                <Clock className="h-4 w-4" /> Tiến trình
              </h3>
              <div className="space-y-3">
                {TIMELINE_STEPS.map((step, idx) => {
                  const stepIdx = TIMELINE_STEPS.indexOf(order.status);
                  const isComplete = stepIdx >= 0 && idx <= stepIdx;
                  const isCurrent = step === order.status;

                  return (
                    <div key={step} className="flex items-center gap-3">
                      <div className={`h-2 w-2 rounded-full ${
                        isComplete ? 'bg-emerald-500' : 'bg-slate-200'
                      }`} />
                      <span className={`text-xs ${
                        isCurrent ? 'font-semibold text-slate-700' : 'text-slate-400'
                      }`}>
                        {statusLabel(step)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 text-center text-slate-400">
            Không thể tải chi tiết đơn hàng
          </div>
        )}
      </div>
    </>
  );
}
