"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Plus, Zap, CalendarRange, Clock, Loader2, Trash2, PackageSearch } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/currency";

interface FlashSaleCampaign {
    id: number;
    name: string;
    nameEn: string | null;
    startAt: string;
    endAt: string;
    isActive: boolean;
    products: FlashSaleProduct[];
}

interface FlashSaleProduct {
    id: number;
    productId: number;
    flashSalePrice: number;
    stockLimit: number | null;
    soldCount: number;
    product: {
        id: number;
        name: string;
        slug: string | null;
        image: string | null;
        price: number;
        category: string;
        ratingAvg: number;
        soldCount: number;
    };
}

interface ProductOption {
    id: number;
    name: string;
    price: number;
    category: string;
    isVisible?: boolean;
    inventory?: number;
}

const PRODUCT_PICKER_LIMIT = 50;

export default function AdminFlashSalesPage() {
    const [campaigns, setCampaigns] = useState<FlashSaleCampaign[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [newName, setNewName] = useState("");
    const [newNameEn, setNewNameEn] = useState("");
    const [editNameEn, setEditNameEn] = useState("");
    const [isSavingNameEn, setIsSavingNameEn] = useState(false);
    const [newStartAt, setNewStartAt] = useState("");
    const [newEndAt, setNewEndAt] = useState("");
    const [selectedCampaignId, setSelectedCampaignId] = useState<number | null>(null);
    const [availableProducts, setAvailableProducts] = useState<ProductOption[]>([]);
    const [isLoadingProducts, setIsLoadingProducts] = useState(false);
    const [selectedProductId, setSelectedProductId] = useState("");
    const [productSearch, setProductSearch] = useState("");
    const [productTotal, setProductTotal] = useState(0);
    const [selectedProductOption, setSelectedProductOption] = useState<ProductOption | null>(null);
    const [flashPrice, setFlashPrice] = useState("");
    const [stockLimit, setStockLimit] = useState("");
    const [isDeletingCampaignId, setIsDeletingCampaignId] = useState<number | null>(null);

    useEffect(() => {
        loadCampaigns();
    }, []);

    const loadCampaigns = async () => {
        try {
            setIsLoading(true);
            const res = await fetch("/api/flash-sales");
            if (!res.ok) {
                toast.error("Không thể tải danh sách Flash Sale");
                return;
            }
            const data = await res.json();
            setCampaigns(data);
        } catch {
            toast.error("Lỗi kết nối tới server");
        } finally {
            setIsLoading(false);
        }
    };

    // Product picker: server-side search over the whole catalog (admin API, includes hidden products)
    useEffect(() => {
        if (!selectedCampaignId) return;
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                setIsLoadingProducts(true);
                const params = new URLSearchParams({ page: "1", limit: String(PRODUCT_PICKER_LIMIT), sort: "name" });
                if (productSearch.trim()) params.set("search", productSearch.trim());
                const res = await fetch(`/api/admin/products?${params.toString()}`, { signal: controller.signal });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data?.error || "Không thể tải danh sách sản phẩm");
                const items: ProductOption[] = (Array.isArray(data.products) ? data.products : []).map((p: { id: number; name: string; price: number; category: string; isVisible?: boolean; inventory?: number }) => ({
                    id: p.id,
                    name: p.name,
                    price: Number(p.price) || 0,
                    category: p.category,
                    isVisible: p.isVisible,
                    inventory: p.inventory,
                }));
                setAvailableProducts(items);
                setProductTotal(typeof data.pagination?.total === "number" ? data.pagination.total : typeof data.total === "number" ? data.total : items.length);
            } catch (error) {
                if ((error as Error)?.name === "AbortError") return;
                toast.error(error instanceof Error ? error.message : "Không thể tải danh sách sản phẩm");
            } finally {
                if (!controller.signal.aborted) setIsLoadingProducts(false);
            }
        }, 300);
        return () => {
            controller.abort();
            clearTimeout(timer);
        };
    }, [productSearch, selectedCampaignId]);

    const handleCreateCampaign = async () => {
        if (!newName || !newStartAt || !newEndAt) {
            toast.error("Vui lòng nhập đủ tên, thời gian bắt đầu và kết thúc");
            return;
        }
        try {
            setIsCreating(true);
            const res = await fetch("/api/flash-sales", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: newName, nameEn: newNameEn.trim() || null, startAt: newStartAt, endAt: newEndAt }),
            });
            if (!res.ok) {
                const err = await res.json().catch(() => null);
                toast.error(err?.error || "Không thể tạo campaign mới");
                return;
            }
            toast.success("Đã tạo Flash Sale mới");
            setNewName(""); setNewNameEn(""); setNewStartAt(""); setNewEndAt("");
            await loadCampaigns();
        } catch { toast.error("Lỗi kết nối khi tạo campaign"); }
        finally { setIsCreating(false); }
    };

    const handleSaveNameEn = async () => {
        if (!selectedCampaignId) return;
        try {
            setIsSavingNameEn(true);
            const res = await fetch(`/api/flash-sales/${selectedCampaignId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nameEn: editNameEn.trim() || null }),
            });
            if (!res.ok) { const err = await res.json().catch(() => null); toast.error(err?.error || "Không thể lưu tên tiếng Anh"); return; }
            toast.success("Đã lưu tên chiến dịch (tiếng Anh)");
            await loadCampaigns();
        } catch { toast.error("Lỗi kết nối khi lưu tên tiếng Anh"); }
        finally { setIsSavingNameEn(false); }
    };

    const handleAddProductToCampaign = async () => {
        if (!selectedCampaignId || !selectedProductId || !flashPrice) {
            toast.error("Chọn campaign, sản phẩm và giá flash sale");
            return;
        }
        const price = parseFloat(flashPrice);
        if (Number.isNaN(price) || price <= 0) { toast.error("Giá flash sale không hợp lệ"); return; }
        try {
            const res = await fetch(`/api/flash-sales/${selectedCampaignId}/products`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ productId: selectedProductId, flashSalePrice: price, stockLimit: stockLimit ? parseInt(stockLimit, 10) : undefined }),
            });
            if (!res.ok) { const err = await res.json().catch(() => null); toast.error(err?.error || "Không thể thêm sản phẩm vào Flash Sale"); return; }
            toast.success("Đã thêm sản phẩm vào Flash Sale");
            setFlashPrice(""); setStockLimit(""); setSelectedProductId(""); setSelectedProductOption(null);
            await loadCampaigns();
        } catch { toast.error("Lỗi kết nối khi thêm sản phẩm"); }
    };

    const handleDeleteCampaign = async (campaignId: string) => {
        if (!confirm("Xóa toàn bộ chiến dịch này? Thao tác không thể hoàn tác.")) return;
        setIsDeletingCampaignId(Number(campaignId));
        try {
            const res = await fetch(`/api/flash-sales/${campaignId}`, { method: "DELETE" });
            if (!res.ok) { const err = await res.json().catch(() => null); toast.error(err?.error || "Không thể xóa chiến dịch"); return; }
            toast.success("Đã xóa chiến dịch Flash Sale");
            if (String(selectedCampaignId) === String(campaignId)) setSelectedCampaignId(null);
            await loadCampaigns();
        } catch { toast.error("Lỗi kết nối khi xóa chiến dịch"); }
        finally { setIsDeletingCampaignId(null); }
    };

    const handleRemoveProduct = async (campaignId: string, productId: number) => {
        try {
            const res = await fetch(`/api/flash-sales/${campaignId}/products?productId=${productId}`, { method: "DELETE" });
            if (!res.ok) { const err = await res.json().catch(() => null); toast.error(err?.error || "Không thể xoá sản phẩm khỏi Flash Sale"); return; }
            toast.success("Đã xoá sản phẩm khỏi Flash Sale");
            await loadCampaigns();
        } catch { toast.error("Lỗi kết nối khi xoá sản phẩm"); }
    };

    const inputClass = "w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-2.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 placeholder:text-slate-400";

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                    <h1 className="text-xl font-semibold text-white">Flash Sale</h1>
                    <p className="text-slate-400 text-sm">
                        Quản lý các chiến dịch Flash Sale, thời gian diễn ra và sản phẩm tham gia khuyến mãi.
                    </p>
                </div>
            </div>

            {/* Create campaign */}
            <div className="rounded-lg border border-slate-200 bg-white">
                <div className="p-4 border-b border-slate-200 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-orange-500/10 flex items-center justify-center">
                        <Zap className="w-4 h-4 text-orange-400" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-slate-800">Tạo chiến dịch Flash Sale mới</h3>
                        <p className="text-xs text-slate-400">Nhập tên và khoảng thời gian diễn ra chương trình.</p>
                    </div>
                </div>
                <div className="p-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-slate-400">Tên chiến dịch</label>
                            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Flash Sale cuối tuần" className={inputClass} />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-slate-400">Tên chiến dịch (tiếng Anh)</label>
                            <input value={newNameEn} onChange={(e) => setNewNameEn(e.target.value)} maxLength={191} placeholder="Weekend Flash Sale — để trống = dùng bản tiếng Việt" className={inputClass} />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-slate-400">Bắt đầu</label>
                            <input type="datetime-local" value={newStartAt} onChange={(e) => setNewStartAt(e.target.value)} className={inputClass} />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-slate-400">Kết thúc</label>
                            <input type="datetime-local" value={newEndAt} onChange={(e) => setNewEndAt(e.target.value)} className={inputClass} />
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <Button onClick={handleCreateCampaign} disabled={isCreating} className="bg-orange-500 hover:bg-orange-400 text-white rounded-xl px-5 py-2 text-sm font-semibold flex items-center gap-2 shadow-lg shadow-orange-500/25">
                            {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                            Tạo campaign
                        </Button>
                    </div>
                </div>
            </div>

            {/* Campaigns list */}
            <div className="rounded-lg border border-slate-200 bg-white">
                <div className="p-4 border-b border-slate-200 flex items-center gap-3">
                    <CalendarRange className="w-4 h-4 text-slate-400" />
                    <div>
                        <h3 className="text-sm font-semibold text-slate-800">Danh sách chiến dịch</h3>
                        <p className="text-xs text-slate-400">Bấm vào 1 campaign để quản lý sản phẩm tham gia.</p>
                    </div>
                </div>
                <div>
                    {isLoading ? (
                        <div className="py-10 flex items-center justify-center gap-3 text-slate-400 text-sm">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Đang tải danh sách Flash Sale...
                        </div>
                    ) : campaigns.length === 0 ? (
                        <div className="py-10 flex flex-col items-center justify-center text-slate-400 text-sm gap-2">
                            <PackageSearch className="w-6 h-6 text-slate-600" />
                            Chưa có campaign Flash Sale nào.
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-200/50">
                            {campaigns.map((c) => {
                                const start = new Date(c.startAt);
                                const end = new Date(c.endAt);
                                const now = new Date();
                                const isRunning = c.isActive && start <= now && end >= now;
                                return (
                                    <div key={c.id} className={`w-full text-left px-4 py-3 flex items-center justify-between gap-4 hover:bg-white/40 transition-colors ${selectedCampaignId === c.id ? "bg-white/40" : ""}`}>
                                        <button className="flex-1 text-left" onClick={() => { setSelectedCampaignId(c.id); setEditNameEn(c.nameEn || ""); }}>
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-semibold text-slate-800">{c.name}</span>
                                                    {c.nameEn && (
                                                        <span className="text-xs text-slate-400">/ {c.nameEn}</span>
                                                    )}
                                                    {isRunning && (
                                                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide rounded-md bg-orange-500/20 text-orange-400">
                                                            Đang chạy
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-3 text-xs text-slate-400">
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {start.toLocaleString("vi-VN")} - {end.toLocaleString("vi-VN")}
                                                    </span>
                                                    <span className="text-slate-600">•</span>
                                                    <span>{c.products?.length || 0} sản phẩm</span>
                                                </div>
                                            </div>
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleDeleteCampaign(String(c.id)); }}
                                            disabled={isDeletingCampaignId === c.id}
                                            className="flex-shrink-0 p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-500/10 disabled:opacity-40 transition-colors"
                                            title="Xóa chiến dịch"
                                        >
                                            {isDeletingCampaignId === c.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Campaign products manager */}
            <AnimatePresence>
                {selectedCampaignId && (
                    <motion.div key={selectedCampaignId} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                        <div className="rounded-lg border border-slate-200/50 bg-white">
                            <div className="p-4 border-b border-slate-200/50">
                                <h3 className="text-sm font-semibold text-slate-800">Sản phẩm trong Flash Sale</h3>
                                <p className="text-xs text-slate-400">Thêm sản phẩm vào chiến dịch đang chọn, đặt giá flash sale và giới hạn số lượng.</p>
                            </div>
                            <div className="p-4 space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                                    <div className="space-y-1.5 md:col-span-2">
                                        <label className="text-xs font-medium text-slate-400">Tên chiến dịch (tiếng Anh)</label>
                                        <input value={editNameEn} onChange={(e) => setEditNameEn(e.target.value)} maxLength={191} placeholder="Để trống = dùng bản tiếng Việt" className={inputClass} />
                                    </div>
                                    <Button onClick={handleSaveNameEn} disabled={isSavingNameEn} variant="outline" className="rounded-xl px-5 py-2 text-sm font-semibold flex items-center gap-2">
                                        {isSavingNameEn ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                                        Lưu tên tiếng Anh
                                    </Button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-slate-400">Chọn sản phẩm</label>
                                        <input
                                            value={productSearch}
                                            onChange={(e) => setProductSearch(e.target.value)}
                                            placeholder="Tìm theo tên sản phẩm..."
                                            className={inputClass}
                                        />
                                        <select
                                            value={selectedProductId}
                                            onChange={(e) => {
                                                setSelectedProductId(e.target.value);
                                                setSelectedProductOption(availableProducts.find((p) => String(p.id) === e.target.value) || null);
                                            }}
                                            className={inputClass}
                                        >
                                            <option value="">-- Chọn sản phẩm --</option>
                                            {selectedProductOption && !availableProducts.some((p) => p.id === selectedProductOption.id) ? (
                                                <option value={selectedProductOption.id}>{selectedProductOption.name} - {formatPrice(selectedProductOption.price)}</option>
                                            ) : null}
                                            {availableProducts.map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    {p.name} - {formatPrice(p.price)}{p.isVisible === false ? " (đang ẩn)" : ""}{typeof p.inventory === "number" && p.inventory <= 0 ? " (hết hàng)" : ""}
                                                </option>
                                            ))}
                                        </select>
                                        {isLoadingProducts ? (
                                            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                                                <Loader2 className="w-3 h-3 animate-spin" /> Đang tìm sản phẩm...
                                            </p>
                                        ) : productTotal > availableProducts.length ? (
                                            <p className="text-xs text-slate-400 mt-1">
                                                Hiển thị {availableProducts.length}/{productTotal} sản phẩm — nhập từ khóa để thu hẹp.
                                            </p>
                                        ) : null}
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-slate-400">Giá Flash Sale (USD)</label>
                                        <input type="number" min={0} step="0.01" value={flashPrice} onChange={(e) => setFlashPrice(e.target.value)} className={inputClass} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-slate-400">Giới hạn số lượng (tuỳ chọn)</label>
                                        <input type="number" min={0} value={stockLimit} onChange={(e) => setStockLimit(e.target.value)} className={inputClass} placeholder="VD: 50" />
                                    </div>
                                </div>
                                <div className="flex justify-end">
                                    <Button onClick={handleAddProductToCampaign} className="bg-orange-500 hover:bg-orange-400 text-white rounded-xl px-5 py-2 text-sm font-semibold flex items-center gap-2 shadow-lg shadow-orange-500/25">
                                        <Plus className="w-4 h-4" /> Thêm sản phẩm
                                    </Button>
                                </div>

                                {/* Products table */}
                                <div className="mt-4 border border-slate-200/50 rounded-lg overflow-hidden">
                                    <table className="w-full text-sm">
                                        <thead className="bg-white/30">
                                            <tr className="text-xs text-slate-500">
                                                <th className="px-4 py-3 text-left font-medium">Sản phẩm</th>
                                                <th className="px-4 py-3 text-left font-medium">Giá gốc</th>
                                                <th className="px-4 py-3 text-left font-medium">Giá Flash</th>
                                                <th className="px-4 py-3 text-left font-medium">Đã bán</th>
                                                <th className="px-4 py-3 text-left font-medium">Giới hạn</th>
                                                <th className="px-4 py-3 text-right font-medium"></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {campaigns
                                                .find((c) => c.id === selectedCampaignId)
                                                ?.products?.map((fp) => (
                                                    <tr key={fp.id} className="border-t border-slate-200/50 hover:bg-white/30">
                                                        <td className="px-4 py-3">
                                                            <div className="flex flex-col">
                                                                <span className="font-medium text-slate-800 line-clamp-1">{fp.product.name}</span>
                                                                <span className="text-xs text-slate-500">{fp.product.category}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span className="text-slate-400 font-medium">${fp.product.price.toFixed(2)}</span>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span className="text-orange-400 font-semibold">${fp.flashSalePrice.toFixed(2)}</span>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span className="text-slate-500 font-medium">{fp.soldCount}</span>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span className="text-slate-500 font-medium">{fp.stockLimit ?? "Không giới hạn"}</span>
                                                        </td>
                                                        <td className="px-4 py-3 text-right">
                                                            <button
                                                                onClick={() => handleRemoveProduct(String(selectedCampaignId), fp.productId)}
                                                                className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-500/10 transition-colors"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            {campaigns.find((c) => c.id === selectedCampaignId)?.products?.length === 0 && (
                                                <tr>
                                                    <td colSpan={6} className="px-4 py-6 text-center text-xs text-slate-500">
                                                        Chưa có sản phẩm nào trong chiến dịch này.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
