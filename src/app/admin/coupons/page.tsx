"use client";

/**
 * LIKEFOOD - Coupons Management Module
 * Dark Theme - Consistent with Admin Panel
 */

import { useState, useEffect, useCallback } from "react";
import {
    Ticket, Plus, Edit2, Trash2, X, Loader2,
    Search, Percent, DollarSign,
} from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/currency";

interface Coupon {
    id: number;
    code: string;
    discountType: string;
    discountValue: number;
    minOrderValue: number;
    maxDiscount?: number | null;
    startDate: string;
    endDate: string;
    usageLimit: number | null;
    usedCount: number;
    isActive: boolean;
    createdAt: string;
}

type CouponForm = {
    code: string;
    discountType: string;
    discountValue: number;
    minOrderValue: number;
    maxDiscount: number;
    startDate: string;
    endDate: string;
    /** "" = không giới hạn (gửi null) */
    usageLimit: number | "";
    isActive: boolean;
};

const EMPTY_FORM: CouponForm = {
    code: "",
    discountType: "PERCENTAGE",
    discountValue: 0,
    minOrderValue: 0,
    maxDiscount: 0,
    startDate: "",
    endDate: "",
    usageLimit: "",
    isActive: true,
};

const PAGE_SIZE = 20;

export default function AdminCouponsPage() {
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<CouponForm>(EMPTY_FORM);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [filter, setFilter] = useState<"all" | "active" | "expired">("all");

    const fetchCoupons = useCallback(async () => {
        try {
            setIsLoading(true);
            const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
            if (filter !== "all") params.set("status", filter);
            const res = await fetch(`/api/admin/coupons?${params}`);
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.error || "Không thể tải danh sách mã giảm giá");
            const list: Coupon[] = Array.isArray(data) ? data : (data.coupons || []);
            setCoupons(list);
            const pg = data?.pagination;
            setTotal(typeof pg?.total === "number" ? pg.total : list.length);
            setTotalPages(Math.max(1, typeof pg?.totalPages === "number" ? pg.totalPages : 1));
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Không thể tải danh sách mã giảm giá");
        } finally {
            setIsLoading(false);
        }
    }, [filter, page]);

    useEffect(() => {
        fetchCoupons();
    }, [fetchCoupons]);

    useEffect(() => {
        setPage(1);
    }, [filter]);

    const filteredCoupons = coupons.filter(c =>
        c.code.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const url = editingId
                ? `/api/admin/coupons/${editingId}`
                : "/api/admin/coupons";
            const method = editingId ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...form,
                    discountValue: Number(form.discountValue),
                    // 0 = không yêu cầu đơn tối thiểu (server lưu null/0 là 0)
                    minOrderValue: Number(form.minOrderValue) > 0 ? Number(form.minOrderValue) : null,
                    maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
                    // Để trống = không giới hạn lượt dùng
                    usageLimit: form.usageLimit === "" || Number(form.usageLimit) <= 0 ? null : Math.floor(Number(form.usageLimit)),
                }),
            });

            if (res.ok) {
                toast.success(editingId ? "Cập nhật mã giảm giá thành công" : "Tạo mã giảm giá thành công");
                setShowForm(false);
                setEditingId(null);
                setForm(EMPTY_FORM);
                fetchCoupons();
            } else {
                const data = await res.json();
                // Show detailed field errors if available
                if (data.errors && Array.isArray(data.errors)) {
                    const messages = data.errors.map((e: { field: string; message: string }) => `${e.field}: ${e.message}`).join('\n');
                    toast.error(messages || data.error || "Không thể lưu mã giảm giá");
                } else {
                    toast.error(data.error || "Không thể lưu mã giảm giá");
                }
            }
        } catch {
            toast.error("Đã có lỗi xảy ra");
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (coupon: Coupon) => {
        setEditingId(coupon.id);
        setForm({
            code: coupon.code,
            discountType: coupon.discountType,
            discountValue: coupon.discountValue,
            minOrderValue: coupon.minOrderValue ?? 0,
            maxDiscount: coupon.maxDiscount || 0,
            startDate: coupon.startDate ? new Date(coupon.startDate).toISOString().split("T")[0] : "",
            endDate: coupon.endDate ? new Date(coupon.endDate).toISOString().split("T")[0] : "",
            usageLimit: coupon.usageLimit ?? "",
            isActive: coupon.isActive,
        });
        setShowForm(true);
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Bạn có chắc muốn xóa mã giảm giá này?")) return;
        setDeletingId(id);
        try {
            const res = await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
            if (res.ok) {
                toast.success("Đã xóa mã giảm giá");
                fetchCoupons();
            } else {
                toast.error("Không thể xóa mã giảm giá");
            }
        } catch {
            toast.error("Đã có lỗi xảy ra");
        } finally {
            setDeletingId(null);
        }
    };

    const getCouponStatus = (coupon: Coupon) => {
        const now = new Date();
        const end = new Date(coupon.endDate);
        const start = new Date(coupon.startDate);
        if (!coupon.isActive) return { label: "Tắt", color: "bg-zinc-500/10 text-slate-500" };
        if (now > end) return { label: "Hết hạn", color: "bg-red-100 text-red-700" };
        if (now < start) return { label: "Sắp tới", color: "bg-blue-100 text-blue-700" };
        return { label: "Hoạt động", color: "bg-emerald-100 text-emerald-700" };
    };

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-semibold text-slate-800">Mã giảm giá</h1>
                    <p className="text-sm text-slate-400 mt-0.5">Quản lý voucher và khuyến mãi</p>
                </div>
                <button
                    onClick={() => { setShowForm(true); setEditingId(null); setForm(EMPTY_FORM); }}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 text-sm font-medium text-white hover:bg-emerald-500 transition-colors flex items-center gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Tạo mã mới
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-lg border border-slate-200/50 bg-white p-4">
                    <p className="text-xs font-medium text-slate-400 uppercase">Tổng mã</p>
                    <p className="text-2xl font-bold text-slate-800 mt-1">{total}</p>
                </div>
                <div className="rounded-lg border border-slate-200/50 bg-white p-4">
                    <p className="text-xs font-medium text-slate-400 uppercase">Đang hoạt động</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-1">
                        {coupons.filter(c => c.isActive && new Date(c.endDate) > new Date()).length}
                    </p>
                </div>
                <div className="rounded-lg border border-slate-200/50 bg-white p-4">
                    <p className="text-xs font-medium text-slate-400 uppercase">Hết hạn</p>
                    <p className="text-2xl font-bold text-red-600 mt-1">
                        {coupons.filter(c => new Date(c.endDate) < new Date()).length}
                    </p>
                </div>
                <div className="rounded-lg border border-slate-200/50 bg-white p-4">
                    <p className="text-xs font-medium text-slate-400 uppercase">Tổng lượt dùng</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-1">
                        {coupons.reduce((sum, c) => sum + c.usedCount, 0)}
                    </p>
                </div>
            </div>

            {/* Filter & Search */}
            <div className="rounded-lg border border-slate-200/50 bg-white p-3">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="relative flex-1 max-w-md">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Tìm mã trong trang hiện tại..."
                            className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                        />
                        {searchQuery && (
                            <button onClick={() => setSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                    <div className="flex gap-2">
                        {(["all", "active", "expired"] as const).map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-3.5 py-2 rounded-full text-xs font-semibold uppercase tracking-wide transition-colors ${
                                    filter === f
                                        ? "bg-emerald-500 text-white"
                                        : "border border-slate-200 bg-slate-50/50 text-slate-500 hover:border-slate-300 hover:text-slate-700"
                                }`}
                            >
                                {f === "all" ? "Tất cả" : f === "active" ? "Hoạt động" : "Hết hạn"}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Create/Edit Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
                    <div className="rounded-lg border border-slate-200/50 bg-white p-6 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-semibold text-slate-800">
                                {editingId ? "Sửa mã giảm giá" : "Tạo mã giảm giá mới"}
                            </h2>
                            <button onClick={() => setShowForm(false)} className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-white">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 block">Mã giảm giá</label>
                                <input
                                    type="text"
                                    value={form.code}
                                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                                    placeholder="VD: SALE50, FREESHIP..."
                                    required
                                    className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none font-mono uppercase"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 block">Loại giảm</label>
                                    <select
                                        value={form.discountType}
                                        onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                                        className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800"
                                    >
                                        <option value="PERCENTAGE">Phần trăm (%)</option>
                                        <option value="FIXED">Số tiền ($)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 block">Giá trị</label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            value={form.discountValue}
                                            onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
                                            min={0}
                                            required
                                            className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                                            {form.discountType === "PERCENTAGE" ? "%" : "$"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 block">Đơn tối thiểu ($)</label>
                                    <input
                                        type="number"
                                        value={form.minOrderValue}
                                        onChange={(e) => setForm({ ...form, minOrderValue: Math.max(0, Number(e.target.value) || 0) })}
                                        min={0}
                                        step="0.01"
                                        className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 block">Giảm tối đa ($)</label>
                                    <input
                                        type="number"
                                        value={form.maxDiscount || ""}
                                        onChange={(e) => setForm({ ...form, maxDiscount: Number(e.target.value) || 0 })}
                                        min={0}
                                        placeholder="Không giới hạn"
                                        className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 block">Ngày bắt đầu</label>
                                    <input
                                        type="date"
                                        value={form.startDate}
                                        onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                                        required
                                        className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 block">Ngày kết thúc</label>
                                    <input
                                        type="date"
                                        value={form.endDate}
                                        onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                                        required
                                        className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 block">Giới hạn sử dụng</label>
                                    <input
                                        type="number"
                                        value={form.usageLimit}
                                        onChange={(e) => setForm({ ...form, usageLimit: e.target.value === "" ? "" : Number(e.target.value) })}
                                        min={1}
                                        step={1}
                                        placeholder="Để trống = không giới hạn"
                                        className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                                    />
                                </div>
                                <div className="flex items-end pb-1">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={form.isActive}
                                            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                                            className="rounded border-slate-300 bg-white text-emerald-600"
                                        />
                                        <span className="text-sm font-medium text-slate-600">Kích hoạt ngay</span>
                                    </label>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full py-2.5 bg-emerald-500 text-white rounded-xl font-medium text-sm hover:bg-emerald-500 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : editingId ? "Cập nhật" : "Tạo mã giảm giá"}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Coupons Table */}
            <div className="rounded-lg border border-slate-200/50 bg-white overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200/50 bg-slate-50/50">
                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Mã</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Loại</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Giá trị</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Đơn tối thiểu</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Thời hạn</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Đã dùng</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Trạng thái</th>
                                <th className="w-20 px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/50">
                            {isLoading ? (
                                Array.from({ length: 4 }).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="px-4 py-4"><div className="h-4 w-24 bg-white rounded" /></td>
                                        <td className="px-4 py-4"><div className="h-4 w-16 bg-white rounded" /></td>
                                        <td className="px-4 py-4"><div className="h-4 w-12 bg-white rounded" /></td>
                                        <td className="px-4 py-4"><div className="h-4 w-16 bg-white rounded" /></td>
                                        <td className="px-4 py-4"><div className="h-4 w-24 bg-white rounded" /></td>
                                        <td className="px-4 py-4"><div className="h-4 w-16 bg-white rounded" /></td>
                                        <td className="px-4 py-4"><div className="h-6 w-20 bg-white rounded-full" /></td>
                                        <td className="px-4 py-4"><div className="h-8 w-16 bg-white rounded" /></td>
                                    </tr>
                                ))
                            ) : filteredCoupons.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-20 text-center">
                                        <Ticket className="mx-auto h-10 w-10 text-slate-400" />
                                        <h3 className="mt-4 text-sm font-medium text-slate-500">Chưa có mã giảm giá</h3>
                                        <p className="mt-1 text-xs text-slate-400">Tạo mã giảm giá đầu tiên để thu hút khách hàng.</p>
                                    </td>
                                </tr>
                            ) : filteredCoupons.map((coupon) => {
                                const status = getCouponStatus(coupon);
                                return (
                                    <tr key={coupon.id} className="transition-colors hover:bg-slate-50/30">
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-2">
                                                <Ticket className="h-4 w-4 text-emerald-600" />
                                                <span className="font-mono text-sm font-semibold text-emerald-600">{coupon.code}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-1">
                                                {coupon.discountType === "PERCENTAGE" ? (
                                                    <Percent className="h-3.5 w-3.5 text-slate-400" />
                                                ) : (
                                                    <DollarSign className="h-3.5 w-3.5 text-slate-400" />
                                                )}
                                                <span className="text-sm text-slate-500">
                                                    {coupon.discountType === "PERCENTAGE" ? "Phần trăm" : "Cố định"}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className="text-sm font-semibold text-slate-700">
                                                {coupon.discountType === "PERCENTAGE" ? `${coupon.discountValue}%` : `$${coupon.discountValue}`}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-sm text-slate-500">{coupon.minOrderValue ? formatPrice(coupon.minOrderValue) : "Không"}</td>
                                        <td className="px-4 py-4">
                                            <div className="text-xs text-slate-400">
                                                <p>{new Date(coupon.startDate).toLocaleDateString("vi-VN")}</p>
                                                <p>→ {new Date(coupon.endDate).toLocaleDateString("vi-VN")}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className="text-sm font-medium text-slate-600">
                                                {coupon.usedCount} / {coupon.usageLimit ?? "∞"}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${status.color}`}>
                                                {status.label}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={() => handleEdit(coupon)}
                                                    className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-white transition-colors"
                                                    title="Sửa"
                                                >
                                                    <Edit2 className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(coupon.id)}
                                                    disabled={deletingId === coupon.id}
                                                    className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-white transition-colors disabled:opacity-50"
                                                    title="Xóa"
                                                >
                                                    {deletingId === coupon.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-slate-200/50 px-4 py-3">
                        <p className="text-xs text-slate-400">
                            Trang {page}/{totalPages} · {total} mã
                        </p>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page <= 1 || isLoading}
                                className="h-8 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-500 hover:text-slate-700 disabled:opacity-40"
                            >
                                ← Trước
                            </button>
                            <button
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                disabled={page >= totalPages || isLoading}
                                className="h-8 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-500 hover:text-slate-700 disabled:opacity-40"
                            >
                                Sau →
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
