"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
 Ticket, CheckCircle2, XCircle, Clock, Loader2, ArrowLeft,
 Truck, Gift, Percent, Crown, Star, Search
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { EASE_OUT } from "@/lib/motion";
import { logger } from "@/lib/logger";
import { useLanguage } from "@/lib/i18n/context";

interface Voucher {
 id: number;
 code: string;
 discountType: "PERCENTAGE" | "FIXED";
 discountValue: number;
 minOrderValue: number | null;
 maxDiscount: number | null;
 startDate: string;
 endDate: string;
 category: string;
 status: "available" | "used" | "expired" | "claimed" | "out-of-quota";
 claimedAt: string;
 usedAt: string | null;
}

interface VoucherMilestone {
 points: number;
 code: string;
 discountType: string;
 discountValue: number;
 maxDiscount: number;
 category: string;
 description: string;
 descriptionEn: string;
 reached: boolean;
 claimed: boolean;
}

const getTabs = (vi: boolean) => [
 { id: "all", label: vi ? "Tất cả" : "All", icon: Ticket },
 { id: "available", label: vi ? "Có thể dùng" : "Available", icon: CheckCircle2 },
 { id: "used", label: vi ? "Đã dùng" : "Used", icon: XCircle },
 { id: "expired", label: vi ? "Hết hạn" : "Expired", icon: Clock },
];

interface VouchersClientProps {
 variant?: "market" | "wallet";
}

const MILESTONE_COLORS = [
 { bg: "from-sky-500 to-blue-600", light: "bg-sky-50", text: "text-sky-600", border: "border-sky-200", ring: "ring-sky-500/20", shadow: "shadow-sky-200/50" },
 { bg: "from-emerald-500 to-emerald-600", light: "bg-emerald-50", text: "text-emerald-600", border: "border-emerald-200", ring: "ring-emerald-500/20", shadow: "shadow-emerald-200/50" },
 { bg: "from-violet-500 to-purple-600", light: "bg-violet-50", text: "text-violet-600", border: "border-violet-200", ring: "ring-violet-500/20", shadow: "shadow-violet-200/50" },
 { bg: "from-amber-500 to-orange-600", light: "bg-amber-50", text: "text-amber-600", border: "border-amber-200", ring: "ring-amber-500/20", shadow: "shadow-amber-200/50" },
];

export default function VouchersClient({ variant = "market" }: VouchersClientProps) {
 const router = useRouter();
 const { status: sessionStatus } = useSession();
 const { isVietnamese } = useLanguage();
 const tabs = getTabs(isVietnamese);
 const isWalletView = variant === "wallet";
 const [vouchers, setVouchers] = useState<Voucher[]>([]);
 const [isLoading, setIsLoading] = useState(true);
 const [activeTab, setActiveTab] = useState("all");
 const [copiedCode, setCopiedCode] = useState<string | null>(null);
 const [keyword, setKeyword] = useState("");
 const [points, setPoints] = useState(0);
 const [milestones, setMilestones] = useState<VoucherMilestone[]>([]);
 const [claimingMilestone, setClaimingMilestone] = useState<number | null>(null);

 const fetchVouchers = useCallback(async () => {
 try {
 setIsLoading(true);
 const url = sessionStatus === "authenticated"
 ? (activeTab === "all" ? "/api/user/vouchers" : `/api/user/vouchers?status=${activeTab}`)
 : "/api/vouchers";

 if (isWalletView && sessionStatus === "unauthenticated") {
 setVouchers([]);
 setIsLoading(false);
 return;
 }
 
 const res = await fetch(url);
 if (res.ok) {
 const data = await res.json();
 setVouchers(data.vouchers || data || []);
 }
 } catch (error) {
 logger.error("Failed to fetch vouchers", error as Error, { context: 'vouchers-page' });
 } finally {
 setIsLoading(false);
 }
 }, [activeTab, sessionStatus, isWalletView]);

 const fetchCheckInMilestones = useCallback(async () => {
 if (sessionStatus !== "authenticated") return;
 try {
 const res = await fetch("/api/user/checkin");
 if (!res.ok) return;
 const data = await res.json();
 setPoints(data.points || 0);
 setMilestones(data.milestones || []);
 } catch (error) {
 logger.warn("Failed to fetch check-in milestones", { error: error as Error, context: "vouchers-page" });
 }
 }, [sessionStatus]);

 useEffect(() => {
 if (isWalletView && sessionStatus === "unauthenticated") {
 router.replace("/login?callbackUrl=/profile/vouchers");
 return;
 }

 fetchVouchers();
 if (sessionStatus === "authenticated") {
 fetchCheckInMilestones();
 }
 }, [sessionStatus, activeTab, fetchVouchers, fetchCheckInMilestones, isWalletView, router]);

 const handleCopyCode = async (code: string) => {
 try {
 await navigator.clipboard.writeText(code);
 setCopiedCode(code);
 toast.success(isVietnamese ? `Đã sao chép mã ${code}!` : `Copied code ${code}!`);
 setTimeout(() => setCopiedCode(null), 2000);
 } catch {
 toast.error(isVietnamese ? "Không thể sao chép mã" : "Unable to copy code");
 }
 };

 const handleClaimMilestone = async (milestonePoints: number) => {
 if (sessionStatus !== "authenticated") return;
 setClaimingMilestone(milestonePoints);
 try {
 const res = await fetch("/api/user/checkin/claim", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ milestonePoints }),
 });
 const data = await res.json();
 if (res.ok) {
 toast.success(
 isVietnamese ? "Nhận voucher thành công!" : "Voucher claimed!",
 {
 description: isVietnamese
 ? `Mã của bạn: ${data.code} — ${data.description}`
 : `Your code: ${data.code} — ${data.descriptionEn}`,
 duration: 6000,
 }
 );
 fetchCheckInMilestones();
 fetchVouchers();
 } else {
 toast.error(data.error || (isVietnamese ? "Không thể nhận voucher" : "Failed to claim voucher"));
 }
 } catch {
 toast.error(isVietnamese ? "Lỗi kết nối máy chủ" : "Connection error");
 } finally {
 setClaimingMilestone(null);
 }
 };

 const formatDiscount = (v: Voucher) => v.discountType === "PERCENTAGE" ? `${v.discountValue}%` : `$${v.discountValue.toFixed(0)}`;

 const getCategoryGradient = (cat: string) => {
 switch (cat) {
 case "shipping": return "from-sky-500 to-blue-600";
 case "flash": return "from-rose-500 to-red-600";
 case "new": return "from-emerald-500 to-emerald-600";
 case "checkin": return "from-violet-500 to-purple-600";
 default: return "from-primary to-emerald-600";
 }
 };

 const getStatusStyle = (status: string) => {
 switch (status) {
 case "available": return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
 case "claimed": return "bg-blue-500/10 text-blue-600 border-blue-500/20";
 case "used": return "bg-slate-500/10 text-slate-500 border-slate-500/20";
 case "expired": return "bg-red-500/10 text-red-500 border-red-500/20";
 case "out-of-quota": return "bg-amber-500/10 text-amber-600 border-amber-500/20";
 default: return "bg-slate-500/10 text-slate-500 border-slate-500/20";
 }
 };

 const getStatusText = useCallback((status: string) => {
 switch (status) {
 case "available": return isVietnamese ? "Có thể dùng" : "Available";
 case "claimed": return isVietnamese ? "Đã lưu" : "Claimed";
 case "used": return isVietnamese ? "Đã dùng" : "Used";
 case "expired": return isVietnamese ? "Hết hạn" : "Expired";
 case "out-of-quota": return isVietnamese ? "Hết lượt" : "Out of quota";
 default: return status;
 }
 }, [isVietnamese]);

 const getMilestoneIcon = (m: VoucherMilestone) => {
 if (m.category === "shipping") return Truck;
 if (m.points >= 1000) return Crown;
 return Percent;
 };

 const filteredVouchers = useMemo(() => {
 const normalizedKeyword = keyword.trim().toLowerCase();
 if (!normalizedKeyword) return vouchers;
 return vouchers.filter((voucher) => {
 const codeMatch = voucher.code.toLowerCase().includes(normalizedKeyword);
 const statusMatch = getStatusText(voucher.status).toLowerCase().includes(normalizedKeyword);
 return codeMatch || statusMatch;
 });
 }, [vouchers, keyword, getStatusText]);

 const stats = useMemo(() => {
 const available = vouchers.filter((v) => v.status === "available").length;
 const used = vouchers.filter((v) => v.status === "used").length;
 const expired = vouchers.filter((v) => v.status === "expired").length;
 return { total: vouchers.length, available, used, expired };
 }, [vouchers]);

 const maxPoints = milestones.length > 0 ? milestones[milestones.length - 1].points : 1000;
 const progressPct = Math.min((points / maxPoints) * 100, 100);

 if (isLoading && sessionStatus === "loading") {
 return (
 <div className="min-h-[60vh] flex items-center justify-center bg-slate-50">
 <Loader2 className="w-8 h-8 animate-spin text-primary" />
 </div>
 );
 }

 return (
 <div className="min-h-screen bg-slate-50 pb-12">
 <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6">

 {/* Header */}
 <motion.div
 initial={{ opacity: 0, y: -10 }}
 animate={{ opacity: 1, y: 0 }}
 className="mb-5"
 >
 <Link href={isWalletView ? "/profile" : "/products"} className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-emerald-700 transition-colors mb-3 group">
 <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
 <span className="font-medium">
 {isWalletView
 ? (isVietnamese ? "Quay lại tài khoản" : "Back to Profile")
 : (isVietnamese ? "Quay lại mua sắm" : "Back to Shopping")}
 </span>
 </Link>
 <div className="flex items-end justify-between gap-4">
 <div>
 <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
 {isWalletView
 ? (isVietnamese ? "Ví Voucher của tôi" : "My Voucher Wallet")
 : (isVietnamese ? "Trung tâm Voucher" : "Voucher Center")}
 </h1>
 <p className="text-sm md:text-base text-slate-500 mt-1">
 {isWalletView
 ? (isVietnamese ? "Quản lý voucher đã lưu, sao chép và sử dụng nhanh khi thanh toán" : "Manage saved vouchers and apply them quickly at checkout")
 : (isVietnamese ? "Khám phá các ưu đãi và mã giảm giá tốt nhất" : "Explore best offers and discount codes")}
 </p>
 </div>
 {sessionStatus === "authenticated" && (
 <div className="hidden sm:flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-xl h-10 px-4">
 <Star className="w-4 h-4 text-amber-500" />
 <span className="text-sm font-bold text-amber-700">{points} {isVietnamese ? "Xu" : "Points"}</span>
 </div>
 )}
 </div>
 </motion.div>

 {sessionStatus === "authenticated" && (
 <motion.div
 initial={{ opacity: 0, y: 10 }}
 animate={{ opacity: 1, y: 0 }}
 className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6"
 >
 {[
 { label: isVietnamese ? "Tổng" : "Total", value: stats.total, color: "bg-slate-100 text-slate-800" },
 { label: isVietnamese ? "Có thể dùng" : "Available", value: stats.available, color: "bg-emerald-100 text-emerald-700" },
 { label: isVietnamese ? "Đã dùng" : "Used", value: stats.used, color: "bg-slate-200 text-slate-700" },
 { label: isVietnamese ? "Hết hạn" : "Expired", value: stats.expired, color: "bg-red-100 text-red-700" },
 ].map((item) => (
 <div key={item.label} className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm">
 <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1">{item.label}</p>
 <div className="flex items-center justify-between">
 <p className="text-2xl font-extrabold text-slate-900">{item.value}</p>
 <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${item.color}`}>{item.label}</span>
 </div>
 </div>
 ))}
 </motion.div>
 )}

 {/* ═══════════════ MILESTONE SECTION (Only for Logged In) ═══════════════ */}
 {sessionStatus === "authenticated" && milestones.length > 0 && (
 <motion.div
 initial={{ opacity: 0, y: 12 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.4, delay: 0.1 }}
 className="mb-6 md:mb-8"
 >
 {/* Milestone Header Card */}
 <div className="relative overflow-hidden rounded-t-2xl bg-gradient-to-br from-emerald-50 to-white border border-slate-100 border-b-0 px-5 md:px-6 py-5">
   <div className="relative flex items-center justify-between">
 <div className="flex items-center gap-4">
 <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-sm">
 <Gift className="w-5 h-5 text-white" />
 </div>
 <div>
 <h2 className="text-lg font-bold text-slate-900">
 {isVietnamese ? "Mốc thưởng Check-in" : "Check-in Rewards"}
 </h2>
 <p className="text-xs text-slate-500 font-medium">
 {isVietnamese ? "Tích điểm mỗi ngày, nhận voucher" : "Earn points daily, get coupons"}
 </p>
 </div>
 </div>
 <div className="text-right">
 <div className="flex items-baseline gap-1">
 <span className="text-2xl font-extrabold text-slate-900">{points}</span>
 <span className="text-xs font-bold text-slate-500 uppercase">{isVietnamese ? "Xu" : "Pts"}</span>
 </div>
 </div>
 </div>
 <div className="relative mt-4">
 <div className="h-2 bg-white border-slate-200 border rounded-full overflow-hidden ">
 <motion.div
 className="h-full bg-gradient-to-r from-primary via-emerald-400 to-emerald-400 rounded-full relative"
 initial={{ width: 0 }}
 animate={{ width: `${progressPct}%` }}
 transition={{ duration: 0.4, ease: EASE_OUT }}
 />
 </div>
 <div className="flex justify-between mt-2">
 {milestones.map((m) => (
 <span key={m.code} className={`text-[10px] font-bold transition-colors ${m.reached ? "text-emerald-600" : "text-slate-400"}`}>
 {m.points}
 </span>
 ))}
 </div>
 </div>
 </div>

 {/* Milestone Cards Grid */}
 <div className="bg-white rounded-b-2xl shadow-sm p-4 md:p-5 border border-slate-100 border-t-0">
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
 {milestones.map((m, index) => {
 const Icon = getMilestoneIcon(m);
 const colors = MILESTONE_COLORS[index % MILESTONE_COLORS.length];
 const isLocked = !m.reached;

 return (
 <motion.div
 key={m.code}
 initial={{ opacity: 0, scale: 0.96 }}
 animate={{ opacity: 1, scale: 1 }}
 transition={{ delay: Math.min(index * 0.04, 0.3), duration: 0.4 }}
 className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 ${
 m.claimed ? `${colors.border} bg-emerald-50/30` : m.reached ? `${colors.border} bg-white shadow-md` : "border-slate-100 bg-white"
 }`}
 >
 <div className="p-4">
 <div className="flex items-start justify-between mb-3">
 <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colors.bg} flex items-center justify-center ${isLocked ? "opacity-25 grayscale" : ""}`}>
 <Icon className="w-5 h-5 text-white" />
 </div>
 </div>
 <div className="mb-1 font-extrabold text-lg text-slate-800">
 {m.points} <span className="text-xs font-bold text-slate-400">{isVietnamese ? "xu" : "pts"}</span>
 </div>
 <p className="text-xs font-semibold text-slate-500 leading-relaxed">
 {isVietnamese ? m.description : m.descriptionEn}
 </p>
 {m.reached && !m.claimed && (
 <button
 onClick={() => handleClaimMilestone(m.points)}
 disabled={claimingMilestone === m.points}
 className={`mt-3 w-full py-2 rounded-xl text-xs font-bold bg-gradient-to-r ${colors.bg} text-white`}
 >
 {claimingMilestone === m.points
 ? (isVietnamese ? "Đang nhận..." : "Claiming...")
 : (isVietnamese ? "Nhận ngay" : "Claim")}
 </button>
 )}
 </div>
 </motion.div>
 );
 })}
 </div>
 </div>
 </motion.div>
 )}

 {/* ═══════════════ VOUCHER TABS ═══════════════ */}
 <motion.div
 initial={{ opacity: 0 }}
 animate={{ opacity: 1 }}
 transition={{ delay: 0.3 }}
 className="flex items-center gap-2 mb-4 overflow-x-auto pb-1 scrollbar-hide"
 >
 {tabs.map((tab) => {
 const Icon = tab.icon;
 const isActive = activeTab === tab.id;
 return (
 <button
 key={tab.id}
 onClick={() => setActiveTab(tab.id)}
 className={`flex items-center gap-2 h-10 px-4 rounded-xl font-semibold text-sm transition-all whitespace-nowrap border ${
 isActive ? "bg-primary text-white border-primary shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:border-emerald-200 hover:text-emerald-700"
 }`}
 >
 <Icon className="w-4 h-4" />
 {tab.label}
 </button>
 );
 })}
 </motion.div>

 <div className="relative mb-4">
 <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
 <input
 value={keyword}
 onChange={(e) => setKeyword(e.target.value)}
 placeholder={isVietnamese ? "Tìm theo mã voucher hoặc trạng thái" : "Search by voucher code or status"}
 className="w-full h-10 rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
 />
 </div>

 {/* ═══════════════ VOUCHERS LIST ═══════════════ */}
 <AnimatePresence mode="wait">
 {filteredVouchers.length === 0 ? (
 <div className="py-10 text-center bg-white rounded-2xl border border-slate-100 shadow-sm">
 <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3"><Ticket className="w-6 h-6 text-slate-400" /></div>
 <p className="text-base font-bold text-slate-800">{isVietnamese ? "Không có voucher nào phù hợp" : "No matching vouchers"}</p>
 {isWalletView && (
 <Link href="/vouchers" className="inline-flex items-center mt-4 h-10 px-4 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50">
 {isVietnamese ? "Khám phá voucher mới" : "Explore vouchers"}
 </Link>
 )}
 </div>
 ) : (
 <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
 {filteredVouchers.map((voucher, index) => {
 const gradient = getCategoryGradient(voucher.category);
 const canCopy = sessionStatus === "authenticated" && voucher.status === "available";
 return (
 <motion.div
 key={voucher.id}
 initial={{ opacity: 0, y: 16 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ delay: index * 0.04 }}
 className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex h-[140px]"
 >
 <div className={`w-28 bg-gradient-to-br ${gradient} flex flex-col items-center justify-center p-3 text-white`}>
 <span className="text-2xl font-extrabold">{formatDiscount(voucher)}</span>
 <span className="text-[10px] font-bold opacity-70 uppercase">{isVietnamese ? "Giảm giá" : "OFF"}</span>
 </div>
 <div className="w-0 border-l border-dashed border-slate-200 relative">
 <div className="absolute top-0 -left-[8px] w-4 h-4 bg-slate-50 rounded-full translate-y-[-50%]" />
 <div className="absolute bottom-0 -left-[8px] w-4 h-4 bg-slate-50 rounded-full translate-y-[50%]" />
 </div>
 <div className="flex-1 p-4 flex flex-col justify-between">
 <div>
 <div className="flex justify-between items-start">
 <h3 className="text-base font-bold text-slate-800">{voucher.code}</h3>
 <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${getStatusStyle(voucher.status)}`}>
 {getStatusText(voucher.status)}
 </span>
 </div>
 <p className="text-xs text-slate-500 mt-1">
 {isVietnamese ? "HSD" : "Exp"}: {new Date(voucher.endDate).toLocaleDateString()}
 </p>
 </div>
 {sessionStatus === "authenticated" ? (
 <button
 onClick={() => canCopy && handleCopyCode(voucher.code)}
 disabled={!canCopy}
 className={`w-full h-9 rounded-xl text-sm font-semibold ${
 !canCopy
 ? "bg-slate-200 text-slate-500 cursor-not-allowed"
 : copiedCode === voucher.code
 ? "bg-emerald-500 text-white"
 : "bg-primary text-white hover:bg-primary/90"
 }`}
 >
 {!canCopy
 ? (isVietnamese ? "Không thể sử dụng" : "Unavailable")
 : copiedCode === voucher.code
 ? (isVietnamese ? "Đã sao chép" : "Copied")
 : (isVietnamese ? "Sao chép mã" : "Copy code")}
 </button>
 ) : (
 <Link href={`/login?callbackUrl=/vouchers`} className="w-full">
 <button className="w-full h-9 rounded-xl text-sm font-semibold bg-primary text-white hover:bg-primary/90">
 {isVietnamese ? "Đăng nhập để nhận" : "Login to claim"}
 </button>
 </Link>
 )}
 </div>
 </motion.div>
 );
 })}
 </div>
 )}
 </AnimatePresence>
 </div>
 </div>
 );
}
