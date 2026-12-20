"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Points History Page - Premium Design with Hero & Earn Guide
 */

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import React from "react";
import { motion } from "framer-motion";
import {
 ArrowLeft, Loader2, Plus, Minus, Gift, Clock,
 CheckCircle2, Info, ChevronDown, ChevronUp,
 Sparkles, ShoppingCart, Star, Users, Zap
} from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { logger } from "@/lib/logger";
import { useLanguage } from "@/lib/i18n/context";

interface PointTransaction {
 id: number;
 amount: number;
 type: string;
 description?: string | null;
 orderId?: string | null;
 createdAt: string;
}

interface Pagination {
 page: number;
 limit: number;
 total: number;
 pages: number;
}

export default function PointsHistoryPage() {
 const router = useRouter();
 const { status: sessionStatus } = useSession();
 const [transactions, setTransactions] = useState<PointTransaction[]>([]);
 // eslint-disable-next-line @typescript-eslint/no-unused-vars
 const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, pages: 0 });
 const [currentPoints, setCurrentPoints] = useState(0);
 const [isLoading, setIsLoading] = useState(true);
 const [filter, setFilter] = useState<string>("all");
 const [expandedId, setExpandedId] = useState<number | null>(null);
 const { t, language } = useLanguage();
 const vi = language === "vi";

 const typeConfig: Record<string, { label: string; color: string; bgColor: string; icon: React.ElementType }> = {
 EARN: { label: t("points.typeEarn"), color: "text-emerald-600", bgColor: "bg-emerald-50", icon: Plus },
 SPEND: { label: t("points.typeSpend"), color: "text-red-600", bgColor: "bg-red-50", icon: Minus },
 REFUND: { label: t("points.typeRefund"), color: "text-blue-600", bgColor: "bg-blue-50", icon: CheckCircle2 },
 EXPIRED: { label: t("points.typeExpired"), color: "text-slate-500", bgColor: "bg-white", icon: Clock },
 };

 const filterOptions = [
 { value: "all", label: t("points.filterAll") },
 { value: "EARN", label: t("points.filterEarn") },
 { value: "SPEND", label: t("points.filterSpend") },
 { value: "REFUND", label: t("points.filterRefund") },
 { value: "EXPIRED", label: t("points.filterExpired") },
 ];

 const fetchTransactions = useCallback(async () => {
 try {
 setIsLoading(true);
 const url = `/api/user/points?page=1&limit=50${filter !== "all" ? `&type=${filter}` : ''}`;

 const res = await fetch(url);
 if (res.ok) {
 const data = await res.json();
 setTransactions(data.transactions || []);
 setPagination(data.pagination);
 setCurrentPoints(data.currentPoints || 0);
 }
 } catch (error) {
 logger.error("Failed to fetch points", error as Error, { context: 'profile-points-page' });
 } finally {
 setIsLoading(false);
 }
 }, [filter]);

 useEffect(() => {
 if (sessionStatus === "unauthenticated") {
 router.push("/login?callbackUrl=" + window.location.pathname);
 }

 if (sessionStatus === "authenticated") {
 fetchTransactions();
 }
 }, [sessionStatus, router, filter, fetchTransactions]);

 const formatDate = (dateString: string) => {
 const locale = language === "vi" ? "vi-VN" : "en-US";
 return new Date(dateString).toLocaleDateString(locale, {
 year: "numeric",
 month: "long",
 day: "numeric",
 hour: "2-digit",
 minute: "2-digit"
 });
 };

 const getTypeConfig = (type: string) => {
 return typeConfig[type] || { label: type, color: "text-slate-600", bgColor: "bg-white", icon: Info };
 };

 // Calculate totals
 const totalEarned = transactions
 .filter(t => t.type === "EARN")
 .reduce((sum, t) => sum + t.amount, 0);
 const totalSpent = transactions
 .filter(t => t.type === "SPEND")
 .reduce((sum, t) => sum + Math.abs(t.amount), 0);

 if (sessionStatus === "loading") {
 return (
 <div className="min-h-screen flex items-center justify-center">
 <Loader2 className="w-8 h-8 animate-spin text-primary" />
 </div>
 );
 }

 return (
 <div className="min-h-screen bg-slate-50 pb-12">
 {/* Hero Section */}
 <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6">
 <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 md:p-6">
 <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
 <div>
 <div className="flex items-center gap-3 mb-3">
 <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
 <Sparkles className="w-5 h-5 text-emerald-600" />
 </div>
 <Link href="/profile" className="flex items-center gap-1.5 text-slate-500 hover:text-slate-900 text-sm font-medium transition-colors">
 <ArrowLeft className="w-4 h-4" />
 {vi ? "Quay lại" : "Back"}
 </Link>
 </div>
 <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 mb-1">
 {t("points.title")}
 </h1>
 <p className="text-sm text-slate-500">
 {t("points.subtitle")}
 </p>
 </div>

 {/* Current Balance Highlight */}
 <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 min-w-[200px] text-center">
 <p className="text-slate-600 text-xs font-bold uppercase tracking-wider mb-1">{t("points.currentBalance")}</p>
 <p className="text-2xl font-extrabold text-slate-900 tracking-tight">{currentPoints.toLocaleString(vi ? "vi-VN" : "en-US")}</p>
 <p className="text-slate-500 text-xs font-bold mt-1">LIKEFOOD Xu</p>
 </div>
 </div>

 {/* Stats Cards */}
 <div className="grid grid-cols-2 gap-3 mt-5">
 <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-slate-900">
 <div className="flex items-center gap-2 mb-2">
 <Plus className="w-4 h-4 text-emerald-600" />
 <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t("points.totalEarned")}</span>
 </div>
 <p className="text-2xl font-extrabold text-emerald-600">+{totalEarned.toLocaleString(vi ? "vi-VN" : "en-US")}</p>
 </div>
 <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-slate-900">
 <div className="flex items-center gap-2 mb-2">
 <Minus className="w-4 h-4 text-rose-600" />
 <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t("points.totalSpent")}</span>
 </div>
 <p className="text-2xl font-extrabold text-rose-600">-{totalSpent.toLocaleString(vi ? "vi-VN" : "en-US")}</p>
 </div>
 </div>
 </div>
 </div>

 <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 mt-6">
 {/* How to Earn Section */}
 <div className="mb-6 rounded-2xl bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 border border-amber-100 p-5 md:p-6">
 <h2 className="text-lg md:text-xl font-extrabold uppercase tracking-wide text-amber-900 mb-5 flex items-center gap-2">
 <Zap className="w-5 h-5 text-amber-500" />
 {vi ? "Cách kiếm LIKEFOOD Xu" : "How to earn LIKEFOOD Xu"}
 </h2>
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
 {[
 {
 icon: <ShoppingCart className="w-5 h-5 text-amber-600" />,
 title: vi ? "Mua sắm" : "Shopping",
 desc: vi ? "Nhận 1 xu cho mỗi $1 chi tiêu" : "Earn 1 Xu per $1 spent",
 },
 {
 icon: <Star className="w-5 h-5 text-amber-600" />,
 title: vi ? "Đánh giá" : "Reviews",
 desc: vi ? "Nhận 5 xu khi đánh giá sản phẩm" : "Get 5 Xu per product review",
 },
 {
 icon: <Users className="w-5 h-5 text-amber-600" />,
 title: vi ? "Giới thiệu" : "Referrals",
 desc: vi ? "Nhận 50 xu khi bạn bè mua hàng" : "Get 50 Xu when friends order",
 },
 ].map((item, i) => (
 <div key={i} className="flex items-start gap-3 bg-white rounded-xl p-4 shadow-sm border border-amber-100/50">
 <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
 {item.icon}
 </div>
 <div>
 <p className="font-extrabold text-slate-900 text-sm">{item.title}</p>
 <p className="text-xs text-slate-500 font-medium">{item.desc}</p>
 </div>
 </div>
 ))}
 </div>
 </div>

 {/* Filters */}
 <div className="mb-6 flex flex-wrap gap-3">
 {filterOptions.map((option) => (
 <button
 key={option.value}
 onClick={() => setFilter(option.value)}
 className={`h-9 px-4 rounded-xl font-semibold text-sm transition-all ${
 filter === option.value
 ? "bg-primary text-white shadow-sm"
 : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
 }`}
 >
 {option.label}
 </button>
 ))}
 </div>

 {/* Loading */}
 {isLoading && (
 <div className="flex flex-col items-center justify-center py-10">
 <Loader2 className="w-10 h-10 text-amber-500 animate-spin mb-4" />
 <p className="text-slate-500 font-medium">{vi ? "Đang tải lịch sử..." : "Loading history..."}</p>
 </div>
 )}

 {/* Transactions List */}
 {!isLoading && transactions.length === 0 ? (
 <Card className="rounded-2xl border border-slate-100 shadow-sm bg-white overflow-hidden">
 <CardContent className="py-10 px-6 text-center">
 <div className="w-12 h-12 bg-gradient-to-br from-amber-50 to-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
 <Gift className="w-6 h-6 text-amber-400" />
 </div>
 <h3 className="text-base font-bold text-slate-900 mb-1">
 {t("points.noTransactions")}
 </h3>
 <p className="text-sm text-slate-500 mb-5 max-w-md mx-auto">
 {vi
 ? "Mua sắm ngay để tích lũy LIKEFOOD Xu và đổi lấy ưu đãi hấp dẫn!"
 : "Start shopping to earn LIKEFOOD Xu and redeem exciting rewards!"}
 </p>
 <Link href="/products">
 <button className="px-5 py-2.5 bg-amber-500 text-slate-900 rounded-xl font-semibold hover:bg-amber-600 transition-all shadow-sm shadow-amber-500/20 text-sm">
 {t("points.shopNow")}
 </button>
 </Link>
 </CardContent>
 </Card>
 ) : !isLoading && (
 <Card className="rounded-2xl border border-slate-100 shadow-sm shadow-slate-100/50 bg-white overflow-hidden">
 <CardContent className="p-0">
 <div className="divide-y divide-slate-100">
 {transactions.map((transaction, index) => {
 const config = getTypeConfig(transaction.type);
 const isPositive = transaction.amount > 0;
 const isExpanded = expandedId === transaction.id;

 return (
 <motion.div
 key={transaction.id}
 initial={{ opacity: 0, x: -10 }}
 animate={{ opacity: 1, x: 0 }}
 transition={{ delay: index * 0.03 }}
 className="p-4 md:p-5 hover:bg-white transition-colors"
 >
 <div
 className="flex items-center justify-between cursor-pointer"
 onClick={() => setExpandedId(isExpanded ? null : transaction.id)}
 >
 <div className="flex items-center gap-4">
 <div className={`w-10 h-10 rounded-full ${config.bgColor} flex items-center justify-center`}>
 <config.icon className={`w-6 h-6 ${config.color}`} />
 </div>
 <div>
 <p className="font-bold text-slate-900">
 {config.label}
 </p>
 <p className="text-sm text-slate-500">
 {formatDate(transaction.createdAt)}
 </p>
 </div>
 </div>
 <div className="flex items-center gap-4">
 <p className={`text-lg font-extrabold ${isPositive ? "text-emerald-600" : "text-red-600"}`}>
 {isPositive ? "+" : ""}{transaction.amount}
 </p>
 {isExpanded ? (
 <ChevronUp className="w-5 h-5 text-slate-400" />
 ) : (
 <ChevronDown className="w-5 h-5 text-slate-400" />
 )}
 </div>
 </div>

 {isExpanded && transaction.description && (
 <div className="mt-4 p-4 bg-white rounded-2xl">
 <p className="text-sm text-slate-600">
 {transaction.description}
 </p>
 {transaction.orderId && (
 <Link
 href={`/orders/${transaction.orderId}`}
 className="inline-block mt-2 text-sm text-primary hover:underline font-bold"
 >
 {t("points.viewOrder")} →
 </Link>
 )}
 </div>
 )}
 </motion.div>
 );
 })}
 </div>
 </CardContent>
 </Card>
 )}
 </div>
 </div>
 );
}

