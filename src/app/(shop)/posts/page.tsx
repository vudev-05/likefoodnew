"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useState, useEffect, useMemo, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { User, ArrowRight, Loader2, Search, Sparkles, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { VIEWPORT_ONCE } from "@/lib/motion";
import { useLanguage } from "@/lib/i18n/context";
import ImageWithFallback from "@/components/shared/ImageWithFallback";
import { pickLang } from "@/lib/i18n/localized";

interface Post {
 id: number;
 title: string;
 titleEn?: string | null;
 slug: string;
 summary?: string;
 summaryEn?: string | null;
 image?: string;
 authorName?: string;
 category?: string;
 categoryEn?: string | null;
 publishedAt: string;
 content?: string; // For read time calculation
}

interface PostCategory {
 name: string;
 nameEn: string | null;
 count?: number;
}

interface PostsResponse {
 posts?: Post[];
 total?: number;
 categories?: PostCategory[];
 pagination?: { page: number; limit: number; total: number; totalPages: number };
}

// /api/posts caps limit at 50; page through with "load more"
const PAGE_SIZE = 12;

export default function PostsPage() {
 const { t, language } = useLanguage();
 const isVi = language === "vi";
 const [posts, setPosts] = useState<Post[]>([]);
 const [isLoading, setIsLoading] = useState(true);
 const [isLoadingMore, setIsLoadingMore] = useState(false);
 const [searchQuery, setSearchQuery] = useState("");
 // Vietnamese category name as stored in the DB ("" = all); labels are localized below
 const [selectedCategory, setSelectedCategory] = useState("");
 const [apiCategories, setApiCategories] = useState<PostCategory[] | null>(null);
 const [page, setPage] = useState(1);
 const [totalPages, setTotalPages] = useState(1);
 const [total, setTotal] = useState(0);

 const fetchPage = useCallback(async (pageNum: number, category: string, signal?: AbortSignal): Promise<PostsResponse> => {
 const params = new URLSearchParams({ page: String(pageNum), limit: String(PAGE_SIZE) });
 if (category) params.set("category", category);
 const res = await fetch(`/api/posts?${params.toString()}`, { signal });
 if (!res.ok) throw new Error("Failed to fetch posts");
 return res.json();
 }, []);

 // First page whenever the category changes
 useEffect(() => {
 const controller = new AbortController();
 setIsLoading(true);
 fetchPage(1, selectedCategory, controller.signal)
 .then((data) => {
 setPosts(data.posts || []);
 setPage(1);
 setTotal(data.pagination?.total ?? data.total ?? (data.posts?.length || 0));
 setTotalPages(data.pagination?.totalPages ?? 1);
 if (Array.isArray(data.categories)) setApiCategories(data.categories);
 })
 .catch((error) => {
 if ((error as Error).name !== "AbortError") console.error("Fetch posts error:", error);
 })
 .finally(() => {
 if (!controller.signal.aborted) setIsLoading(false);
 });
 return () => controller.abort();
 }, [selectedCategory, fetchPage]);

 const loadMore = async () => {
 if (isLoadingMore || page >= totalPages) return;
 setIsLoadingMore(true);
 try {
 const next = page + 1;
 const data = await fetchPage(next, selectedCategory);
 setPosts(prev => {
 const seen = new Set(prev.map(p => p.id));
 return [...prev, ...(data.posts || []).filter(p => !seen.has(p.id))];
 });
 setPage(next);
 setTotalPages(data.pagination?.totalPages ?? totalPages);
 } catch (error) {
 console.error("Fetch more posts error:", error);
 } finally {
 setIsLoadingMore(false);
 }
 };

 // Category chips from the real distinct categories (API), else from the loaded posts
 const categoryChips = useMemo(() => {
 const source: PostCategory[] = apiCategories ?? (() => {
 const map = new Map<string, PostCategory>();
 for (const p of posts) {
 if (p.category && !map.has(p.category)) map.set(p.category, { name: p.category, nameEn: p.categoryEn ?? null });
 }
 return [...map.values()];
 })();
 return [
 { value: "", label: t("shop.postCatAll") },
 ...source.map(c => ({ value: c.name, label: pickLang(c.name, c.nameEn, language) })),
 ];
 }, [apiCategories, posts, language, t]);

 const selectedCategoryLabel = categoryChips.find(c => c.value === selectedCategory)?.label ?? selectedCategory;

 const filteredPosts = useMemo(() => {
 return posts
 .map(post => ({
 ...post,
 title: pickLang(post.title, post.titleEn, language),
 summary: pickLang(post.summary, post.summaryEn, language),
 category: pickLang(post.category, post.categoryEn, language),
 }))
 .filter(post => {
 const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
 post.summary?.toLowerCase().includes(searchQuery.toLowerCase());
 // Category filtering is done by the API; search applies to the loaded posts
 return matchesSearch;
 });
 }, [posts, searchQuery, language]);

 return (
 <>

      <div className="min-h-screen bg-slate-50 pb-12">
 {/* Page header */}
 <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6">
 <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
 <Link href="/" className="hover:text-emerald-700 transition-colors">{isVi ? "Trang chủ" : "Home"}</Link>
 <ChevronRight className="w-3 h-3" />
 <span className="font-medium text-slate-700">{isVi ? "Bài viết" : "Posts"}</span>
 </nav>
 <motion.div
 initial={{ opacity: 0, y: 10 }}
 animate={{ opacity: 1, y: 0 }}
 className="flex flex-col md:flex-row md:items-end md:justify-between gap-4"
 >
 <div className="min-w-0">
 <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full text-emerald-700 text-xs font-semibold uppercase tracking-wider mb-2">
 <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
 <span>{language === "vi" ? "Khám phá tri thức ẩm thực" : "Explore culinary knowledge"}</span>
 </div>

 <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
 {language === "vi" ? "Bài Viết &" : "Articles &"} <span className="text-emerald-600">{language === "vi" ? "Cẩm Nang" : "Guides"}</span>
 </h1>

 <p className="text-slate-500 max-w-2xl text-sm md:text-base mt-1 leading-relaxed">
 {t("shop.postsSubtitle")}
 </p>
 </div>

 {/* Search Bar */}
 <div className="w-full md:w-80 lg:w-96 shrink-0">
 <div className="relative group">
 <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-600 transition-colors" />
 <input
 type="text"
 placeholder={language === "vi" ? "Tìm kiếm bài viết..." : "Search articles..."}
 value={searchQuery}
 onChange={(e) => setSearchQuery(e.target.value)}
 className="w-full h-10 bg-white border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-sm text-slate-900 pl-10 pr-3 rounded-xl outline-none transition-all placeholder:text-slate-400"
 />
 </div>
 </div>
 </motion.div>
 </div>

 <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 max-w-[1320px] mt-5">
 {/* Category Tabs */}
 <div className="flex items-center justify-start gap-2 mb-5 overflow-x-auto scrollbar-hide pb-1">
 {categoryChips.map((cat) => (
 <button
 key={cat.value || "all"}
 onClick={() => setSelectedCategory(cat.value)}
 aria-pressed={selectedCategory === cat.value}
 className={`h-9 px-3.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 border ${selectedCategory === cat.value
 ? "bg-emerald-600 text-white border-emerald-600"
 : "bg-white text-slate-600 hover:text-emerald-700 hover:border-emerald-200 border-slate-200"
 }`}
 >
 {cat.label}
 </button>
 ))}
 </div>

 {isLoading ? (
 <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl shadow-sm border border-slate-100">
 <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mb-3" />
 <p className="text-slate-500 font-semibold tracking-wide text-sm">{language === "vi" ? "Đang tải bài viết..." : "Loading articles..."}</p>
 </div>
 ) : filteredPosts.length === 0 ? (
 <motion.div
 initial={{ opacity: 0, scale: 0.98 }}
 animate={{ opacity: 1, scale: 1 }}
 className="bg-white rounded-2xl py-10 px-6 text-center shadow-sm border border-slate-100"
 >
 <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
 <Search className="w-6 h-6 text-slate-400" />
 </div>
 <h2 className="text-base font-bold text-slate-900 mb-1">{language === "vi" ? "Không tìm thấy kết quả" : "No results found"}</h2>
 <p className="text-sm text-slate-500 max-w-md mx-auto mb-4">
 {language === "vi"
 ? `Rất tiếc, chúng tôi không tìm thấy bài viết nào khớp với từ khóa "${searchQuery}" trong danh mục "${selectedCategoryLabel}".`
 : `Sorry, we couldn't find any articles matching "${searchQuery}" in the "${selectedCategoryLabel}" category.`
 }
 </p>
 <button
 onClick={() => { setSearchQuery(""); setSelectedCategory(""); }}
 className="h-10 px-4 bg-white border border-slate-200 text-slate-700 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-colors"
 >
 {t("shop.clearAll")}
 </button>
 </motion.div>
 ) : (
 <>
 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
 <AnimatePresence mode="popLayout">
 {filteredPosts.map((post, idx) => (
 <motion.div
 key={post.id}
 layout
 initial={{ opacity: 0, y: 12 }}
 animate={{ opacity: 1, y: 0 }}
 exit={{ opacity: 0, scale: 0.95 }}
 transition={{ duration: 0.3, delay: idx * 0.05 }}
 >
 <Link
 href={`/posts/${post.slug}`}
 className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-emerald-200 transition-all duration-300 border border-slate-100 flex flex-col h-full"
 >
 <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
 {post.image ? (
 <ImageWithFallback
 src={post.image}
 fallbackSrc="/images/placeholder.jpg"
 alt={post.title}
 fill
 className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
 sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
 />
 ) : (
 <div className="w-full h-full flex items-center justify-center">
 <Image src="/logo.png" alt="Logo" width={100} height={40} className="opacity-20" />
 </div>
 )}
 <div className="absolute top-3 left-3">
 <span className="bg-white/95 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm">
 {post.category || t("shop.postCatNews")}
 </span>
 </div>
 </div>

 <div className="p-4 flex flex-col flex-1">

 <h3 className="text-base font-bold text-slate-900 leading-snug group-hover:text-emerald-700 transition-colors mb-2 line-clamp-2">
 {post.title}
 </h3>

 <p className="text-slate-500 text-sm line-clamp-2 mb-3 leading-relaxed">
 {post.summary}
 </p>

 <div className="mt-auto flex items-center justify-between group/btn pt-3 border-t border-slate-100">
 <div className="flex items-center gap-2">
 <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200">
 <User className="w-3.5 h-3.5 text-slate-500" />
 </div>
 <span className="text-xs font-semibold text-slate-600 truncate max-w-[100px]">{post.authorName || "LIKEFOOD"}</span>
 </div>
 <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
 {t("shop.readMore")} <ArrowRight className="w-3.5 h-3.5" />
 </span>
 </div>
 </div>
 </Link>
 </motion.div>
 ))}
 </AnimatePresence>
 </div>
 {page < totalPages && (
 <div className="mt-6 flex flex-col items-center gap-1.5">
 <button
 onClick={loadMore}
 disabled={isLoadingMore}
 className="inline-flex items-center gap-2 h-10 px-4 bg-white border border-slate-200 text-slate-700 rounded-xl font-semibold text-sm hover:bg-slate-50 hover:border-emerald-200 hover:text-emerald-700 transition-colors disabled:opacity-60"
 >
 {isLoadingMore && <Loader2 className="w-4 h-4 animate-spin" />}
 {isVi ? "Xem thêm bài viết" : "Load more articles"}
 </button>
 <span className="text-xs text-slate-500">
 {isVi ? `Đã hiển thị ${posts.length}/${total} bài viết` : `Showing ${posts.length} of ${total} articles`}
 </span>
 </div>
 )}
 </>
 )}

 {/* Newsletter / CTA Section */}
 {!isLoading && filteredPosts.length > 0 && (
 <motion.div
 initial={{ opacity: 0, y: 12 }}
 whileInView={{ opacity: 1, y: 0 }}
 viewport={VIEWPORT_ONCE}
 className="mt-6 md:mt-8 p-5 md:p-6 bg-white border border-slate-100 rounded-2xl text-center shadow-sm"
 >
 <div className="space-y-2">
 <h2 className="text-lg md:text-xl font-extrabold text-slate-800 tracking-tight">
 {language === "vi" ? "Đừng bỏ lỡ bài viết nào!" : "Don't miss any articles!"}
 </h2>
 <p className="text-slate-500 max-w-lg mx-auto text-sm">
 {language === "vi" ? "Đăng ký nhận bản tin để cập nhật những cẩm nang ẩm thực và ưu đãi đặc biệt dành riêng cho bạn." : "Subscribe to our newsletter for exclusive food guides and special offers."}
 </p>
 <div className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto pt-2">
 <input
 type="email"
 placeholder={language === "vi" ? "Địa chỉ Email của bạn" : "Your email address"}
 className="flex-1 h-10 px-3.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
 />
 <button className="h-10 px-4 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-primary/90 transition-colors whitespace-nowrap">
 {language === "vi" ? "Đăng ký" : "Subscribe"}
 </button>
 </div>
 </div>
 </motion.div>
 )}
 </div>

 </div>
 
      </>);
}

