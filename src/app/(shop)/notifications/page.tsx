"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Bell, Package, Tag, Megaphone, CheckCheck, Trash2, Loader2, ChevronRight, Clock, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { logger } from "@/lib/logger";
import { useLanguage } from "@/lib/i18n/context";

interface Notification {
 id: number;
 type: "order" | "promo" | "system";
 title: string;
 message: string;
 titleEn?: string | null;
 messageEn?: string | null;
 link: string | null;
 isRead: boolean;
 createdAt: string;
}

import { LucideIcon } from "lucide-react";

const typeConfig: Record<string, { icon: LucideIcon; color: string }> = {
 order: { icon: Package, color: "bg-sky-50 text-sky-600" },
 promo: { icon: Tag, color: "bg-rose-50 text-rose-600" },
 system: { icon: Megaphone, color: "bg-emerald-50 text-emerald-600" },
};

export default function NotificationsPage() {
 const router = useRouter();
 const { data: session, status: sessionStatus } = useSession();
 const [notifications, setNotifications] = useState<Notification[]>([]);
 const [loading, setLoading] = useState(true);
 const [activeFilter, setActiveFilter] = useState("all");
 const [unreadCount, setUnreadCount] = useState(0);
 const { t, language } = useLanguage();

 const filterOptions = [
 { id: "all", label: t("notifications.filterAll") },
 { id: "unread", label: t("notifications.filterUnread") },
 { id: "order", label: t("notifications.filterOrder") },
 { id: "promo", label: t("notifications.filterPromo") },
 { id: "system", label: t("notifications.filterSystem") },
 ];

 // Format relative time
 function formatRelativeTime(dateString: string): string {
 const date = new Date(dateString);
 const now = new Date();
 const diffMs = now.getTime() - date.getTime();
 const diffMins = Math.floor(diffMs / (1000 * 60));
 const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
 const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

 if (diffMins < 1) return t("notifications.justNow");
 if (diffMins < 60) return `${diffMins} ${t("notifications.minutesAgo")}`;
 if (diffHours < 24) return `${diffHours} ${t("notifications.hoursAgo")}`;
 if (diffDays === 1) return t("notifications.yesterday");
 if (diffDays < 7) return `${diffDays} ${t("notifications.daysAgo")}`;
 return date.toLocaleDateString(language === "vi" ? "vi-VN" : "en-US");
 }

 // Group by date
 function groupByDate(notifs: Notification[]): Record<string, Notification[]> {
 const groups: Record<string, Notification[]> = {};
 const locale = language === "vi" ? "vi-VN" : "en-US";

 notifs.forEach(notif => {
 const date = new Date(notif.createdAt);
 const today = new Date();
 const yesterday = new Date(today);
 yesterday.setDate(yesterday.getDate() - 1);

 let dateLabel: string;
 if (date.toDateString() === today.toDateString()) {
 dateLabel = t("notifications.today");
 } else if (date.toDateString() === yesterday.toDateString()) {
 dateLabel = t("notifications.yesterday");
 } else {
 dateLabel = date.toLocaleDateString(locale);
 }

 if (!groups[dateLabel]) groups[dateLabel] = [];
 groups[dateLabel].push(notif);
 });

 return groups;
 }

 // Fetch notifications from API
 const fetchNotifications = useCallback(async () => {
 if (!session?.user) return;

 try {
 const res = await fetch(`/api/user/notifications?filter=${activeFilter}`);
 const data = await res.json();

 if (data.notifications) {
 setNotifications(data.notifications);
 setUnreadCount(data.unreadCount || 0);
 }
 } catch (error) {
 logger.error('Failed to fetch notifications', error as Error, { context: 'notifications-page' });
 toast.error(t("notifications.loadError"));
 } finally {
 setLoading(false);
 }
 }, [session?.user, activeFilter, t]);

 useEffect(() => {
 if (sessionStatus === "unauthenticated") {
 router.push("/login?callbackUrl=/notifications");
 return;
 }

 if (sessionStatus === "authenticated") {
 fetchNotifications();
 }
 }, [sessionStatus, router, fetchNotifications]);

 // Re-fetch when filter changes
 useEffect(() => {
 if (sessionStatus === "authenticated") {
 setLoading(true);
 fetchNotifications();
 }
 }, [activeFilter, sessionStatus, fetchNotifications]);

 const markAsRead = async (id: string) => {
 try {
 await fetch('/api/user/notifications', {
 method: 'PATCH',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ notificationId: id })
 });

 setNotifications(prev =>
 prev.map(n => String(n.id) === String(id) ? { ...n, isRead: true } : n)
 );
 setUnreadCount(prev => Math.max(0, prev - 1));
 } catch (error) {
 logger.error('Failed to mark as read', error as Error, { context: 'notifications-page' });
 }
 };

 const markAllAsRead = async () => {
 try {
 await fetch('/api/user/notifications', {
 method: 'PATCH',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ markAll: true })
 });

 setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
 setUnreadCount(0);
 toast.success(t("notifications.markedAllRead"));
 } catch (error) {
 logger.error('Failed to mark all as read', error as Error, { context: 'notifications-page' });
 toast.error(t("notifications.errorOccurred"));
 }
 };

 const deleteNotification = async (id: string, e: React.MouseEvent) => {
 e.stopPropagation();

 try {
 await fetch('/api/user/notifications', {
 method: 'DELETE',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ notificationId: id })
 });

 const notif = notifications.find(n => String(n.id) === String(id));
 setNotifications(prev => prev.filter(n => String(n.id) !== String(id)));
 if (!notif?.isRead) {
 setUnreadCount(prev => Math.max(0, prev - 1));
 }
 toast.success(t("notifications.deleted"));
 } catch (error) {
 logger.error('Failed to delete notification', error as Error, { context: 'notifications-page' });
 toast.error(t("notifications.errorOccurred"));
 }
 };

 const handleNotificationClick = (notif: Notification) => {
 if (!notif.isRead) {
 markAsRead(String(notif.id));
 }
 if (notif.link) {
 router.push(notif.link);
 }
 };

 const groupedNotifications = groupByDate(notifications);

 if (sessionStatus === "loading") {
 return (
 <div className="min-h-[60vh] flex items-center justify-center bg-slate-50">
 <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
 </div>
 );
 }

 return (
 <div className="min-h-screen bg-slate-50 pb-12">
 {/* Page header */}
 <div>
 <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 max-w-[1320px] pt-4 md:pt-6">
 <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
 <Link href="/" className="hover:text-emerald-700 transition-colors">{language === "en" ? "Home" : "Trang chủ"}</Link>
 <ChevronRight className="w-3 h-3" />
 <span className="font-medium text-slate-700">{t("notifications.title")} {t("notifications.titleHighlight")}</span>
 </nav>
 <motion.div
 initial={{ opacity: 0, y: 10 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.4 }}
 className="max-w-3xl"
 >
 <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full mb-2">
 <Bell className="w-3.5 h-3.5 text-emerald-600" />
 <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">{t("notifications.latestUpdates")}</span>
 {unreadCount > 0 && (
 <span className="px-1.5 py-0.5 bg-rose-500 text-white text-xs font-bold leading-none rounded-full">{unreadCount}</span>
 )}
 </div>
 <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
 {t("notifications.title")} <span className="text-emerald-600">{t("notifications.titleHighlight")}</span>
 </h1>
 <p className="text-sm md:text-base text-slate-500 mt-1">
 {t("notifications.subtitle")}
 </p>
 </motion.div>
 </div>
 </div>

 {/* Content */}
 <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 max-w-[1320px] mt-5">
 <div className="w-full">
 {/* Toolbar */}
 <div className="flex items-center justify-between gap-3 mb-5 bg-white border border-slate-100 rounded-2xl p-3 shadow-sm">
 {/* Filters */}
 <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
 {filterOptions.map((filter) => (
 <button
 key={filter.id}
 onClick={() => setActiveFilter(filter.id)}
 className={`h-9 px-3.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${activeFilter === filter.id
 ? "bg-emerald-600 text-white"
 : "bg-slate-50 text-slate-600 hover:bg-slate-100"
 }`}
 >
 {filter.label}
 {filter.id === "unread" && unreadCount > 0 && (
 <span className="ml-1.5 px-1.5 py-0.5 bg-white/90 text-emerald-700 border border-slate-200 rounded-full text-xs leading-none">{unreadCount}</span>
 )}
 </button>
 ))}
 </div>

 {/* Actions */}
 <div className="flex items-center gap-2">
 <button
 onClick={fetchNotifications}
 aria-label={language === "vi" ? "Làm mới" : "Refresh"}
 className="w-9 h-9 flex items-center justify-center text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors"
 >
 <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
 </button>
 {unreadCount > 0 && (
 <button
 onClick={markAllAsRead}
 className="flex items-center gap-1.5 h-9 px-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors whitespace-nowrap"
 >
 <CheckCheck className="w-4 h-4" />
 <span className="hidden sm:inline">{t("notifications.markAllRead")}</span>
 </button>
 )}
 </div>
 </div>

 {/* Loading State */}
 {loading && (
 <div className="flex flex-col items-center justify-center py-16 bg-white border border-slate-100 rounded-2xl shadow-sm">
 <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mb-3" />
 <p className="text-sm text-slate-500">{t("notifications.loading")}</p>
 </div>
 )}

 {/* Notifications */}
 {!loading && Object.keys(groupedNotifications).length > 0 ? (
 <div className="space-y-6">
 {Object.entries(groupedNotifications).map(([date, notifs]) => (
 <div key={date}>
 <div className="flex items-center gap-2 mb-3">
 <Clock className="w-4 h-4 text-slate-400" />
 <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{date}</span>
 <div className="flex-1 h-px bg-slate-100" />
 </div>

 <div className="space-y-2">
 {notifs.map((notif, index) => {
 const config = typeConfig[notif.type] || typeConfig.system;
 const IconComponent = config.icon;

 return (
 <motion.div
 key={notif.id}
 initial={{ opacity: 0, x: -12 }}
 animate={{ opacity: 1, x: 0 }}
 transition={{ delay: index * 0.05 }}
 onClick={() => handleNotificationClick(notif)}
 className={`group relative flex items-start gap-3 p-4 bg-white border rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer ${!notif.isRead ? "border-emerald-200 bg-emerald-50/30" : "border-slate-100"
 }`}
 >
 {/* Icon */}
 <div className={`w-10 h-10 rounded-xl ${config.color} flex items-center justify-center flex-shrink-0`}>
 <IconComponent className="w-5 h-5" />
 </div>

 {/* Content */}
 <div className="flex-1 min-w-0">
 <div className="flex items-start justify-between gap-3">
 <div>
 <div className="flex items-center gap-2 mb-1">
 <h4 className={`text-sm font-bold ${!notif.isRead ? "text-slate-900" : "text-slate-600"}`}>
 {language === "en" && notif.titleEn?.trim() ? notif.titleEn : notif.title}
 </h4>
 {!notif.isRead && (
 <span className="w-2 h-2 bg-emerald-500 rounded-full flex-shrink-0" />
 )}
 </div>
 <p className="text-sm text-slate-500 line-clamp-2">{language === "en" && notif.messageEn?.trim() ? notif.messageEn : notif.message}</p>
 <span className="text-xs text-slate-400 mt-1.5 block">
 {formatRelativeTime(notif.createdAt)}
 </span>
 </div>

 {/* Actions */}
 <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
 <button
 onClick={(e) => deleteNotification(String(notif.id), e)}
 aria-label={language === "vi" ? "Xóa thông báo" : "Delete notification"}
 className="w-9 h-9 flex items-center justify-center hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-xl transition-colors"
 >
 <Trash2 className="w-4 h-4" />
 </button>
 {notif.link && (
 <ChevronRight className="w-4 h-4 text-slate-300" />
 )}
 </div>
 </div>
 </div>
 </motion.div>
 );
 })}
 </div>
 </div>
 ))}
 </div>
 ) : !loading && (
 <motion.div
 initial={{ opacity: 0, scale: 0.95 }}
 animate={{ opacity: 1, scale: 1 }}
 className="bg-white border border-slate-100 rounded-2xl shadow-sm py-10 px-6 text-center"
 >
 <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
 <Bell className="w-6 h-6 text-slate-400" />
 </div>
 <h3 className="text-base font-bold text-slate-900 mb-1">
 {t("notifications.noNotifications")}
 </h3>
 <p className="text-sm text-slate-500 mb-4">
 {activeFilter === "unread"
 ? t("notifications.allRead")
 : t("notifications.noInCategory")}
 </p>
 {activeFilter === "all" && (
 <Link href="/products">
 <button className="h-10 px-4 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors">
 {t("notifications.exploreProducts")}
 </button>
 </Link>
 )}
 </motion.div>
 )}
 </div>
 </div>
 </div>
 );
}

