"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
 ChevronLeft,
 Facebook,
 Twitter,
 Sparkles,
 Copy,
 Check,
 X,
 ChevronRight as RightArrow,
 Images,
 Share2,
 BookOpen,
 ArrowUp,
} from "lucide-react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { EASE_OUT, VIEWPORT_ONCE } from "@/lib/motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useLanguage } from "@/lib/i18n/context";
import { pickLang } from "@/lib/i18n/localized";

interface PostImage {
 id: number;
 imageUrl: string;
 altText?: string | null;
 altTextEn?: string | null;
 order: number;
}

interface Post {
 id: number;
 title: string;
 titleEn?: string | null;
 slug: string;
 summary?: string;
 summaryEn?: string | null;
 content: string;
 contentEn?: string | null;
 image?: string;
 authorName?: string;
 category?: string;
 categoryEn?: string | null;
 publishedAt: string;
 images?: PostImage[];
}

// Stagger animation variants
const containerVariants = {
 hidden: { opacity: 0 },
 visible: {
 opacity: 1,
 transition: { staggerChildren: 0.08, delayChildren: 0.1 },
 },
};

const itemVariants = {
 hidden: { opacity: 0, y: 12, scale: 0.96 },
 visible: {
 opacity: 1,
 y: 0,
 scale: 1,
 transition: { duration: 0.4, ease: EASE_OUT },
 },
};

// Lightbox slide directions
const slideVariants = {
 enter: (direction: number) => ({
 x: direction > 0 ? 400 : -400,
 opacity: 0,
 scale: 0.96,
 }),
 center: {
 x: 0,
 opacity: 1,
 scale: 1,
 transition: { duration: 0.4, ease: EASE_OUT },
 },
 exit: (direction: number) => ({
 x: direction < 0 ? 400 : -400,
 opacity: 0,
 scale: 0.9,
 transition: { duration: 0.3 },
 }),
};

export default function PostDetailClient({ slug, initialPost }: { slug: string; initialPost?: Post | null }) {
 const { t, language } = useLanguage();
 // The server page passes the post so the article (h1, body) is server-rendered
 const [rawPost, setPost] = useState<Post | null>(initialPost ?? null);
 // Localized view of the post: English columns when language is en and non-empty
 const post = useMemo<Post | null>(() => {
 if (!rawPost) return null;
 return {
 ...rawPost,
 title: pickLang(rawPost.title, rawPost.titleEn, language),
 summary: pickLang(rawPost.summary, rawPost.summaryEn, language),
 content: pickLang(rawPost.content, rawPost.contentEn, language),
 category: pickLang(rawPost.category, rawPost.categoryEn, language),
 images: rawPost.images?.map((img) => ({ ...img, altText: pickLang(img.altText, img.altTextEn, language) })),
 };
 }, [rawPost, language]);
 const [isLoading, setIsLoading] = useState(!initialPost);
 const [copied, setCopied] = useState(false);
 const [lightboxOpen, setLightboxOpen] = useState(false);
 const [lightboxIndex, setLightboxIndex] = useState(0);
 const [[slideDirection], setSlideDirection] = useState([0]);
 const [showScrollTop, setShowScrollTop] = useState(false);
 const heroRef = useRef<HTMLDivElement>(null);
 const articleRef = useRef<HTMLElement>(null);

 // Reading progress
 const { scrollYProgress } = useScroll();
 const progressWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

 // Parallax for hero
 const { scrollY } = useScroll();
 const heroY = useTransform(scrollY, [0, 600], [0, 40]);
 const heroOpacity = useTransform(scrollY, [0, 400], [1, 0.3]);

 // Combine cover image + gallery images for lightbox
 const allImages: string[] = post
 ? [
 ...(post.image ? [post.image] : []),
 ...(post.images?.map((img) => img.imageUrl) || []),
 ]
 : [];

 const openLightbox = useCallback((index: number) => {
 setLightboxIndex(index);
 setSlideDirection([0]);
 setLightboxOpen(true);
 document.body.style.overflow = "hidden";
 }, []);

 const closeLightbox = useCallback(() => {
 setLightboxOpen(false);
 document.body.style.overflow = "";
 }, []);

 const nextImage = useCallback(() => {
 setSlideDirection([1]);
 setLightboxIndex((prev) => (prev + 1) % allImages.length);
 }, [allImages.length]);

 const prevImage = useCallback(() => {
 setSlideDirection([-1]);
 setLightboxIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
 }, [allImages.length]);

 // Keyboard navigation for lightbox
 useEffect(() => {
 if (!lightboxOpen) return;
 const handleKeyDown = (e: KeyboardEvent) => {
 if (e.key === "Escape") closeLightbox();
 if (e.key === "ArrowRight") nextImage();
 if (e.key === "ArrowLeft") prevImage();
 };
 window.addEventListener("keydown", handleKeyDown);
 return () => window.removeEventListener("keydown", handleKeyDown);
 }, [lightboxOpen, closeLightbox, nextImage, prevImage]);

 // Scroll to top button visibility
 useEffect(() => {
 const handleScroll = () => setShowScrollTop(window.scrollY > 600);
 window.addEventListener("scroll", handleScroll, { passive: true });
 return () => window.removeEventListener("scroll", handleScroll);
 }, []);

 // Share functions
 const shareToFacebook = () => {
 const url = encodeURIComponent(window.location.href);
 window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, "_blank", "width=600,height=400");
 };

 const shareToTwitter = () => {
 const text = encodeURIComponent(post?.title || "");
 const url = encodeURIComponent(window.location.href);
 window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank", "width=600,height=400");
 };

 const copyLink = async () => {
 try {
 await navigator.clipboard.writeText(window.location.href);
 setCopied(true);
 setTimeout(() => setCopied(false), 2000);
 } catch (err) {
 console.error("Failed to copy:", err);
 }
 };

 const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

 useEffect(() => {
 if (initialPost) return;
 const fetchPost = async () => {
 try {
 const res = await fetch(`/api/posts/${slug}`);
 const data = await res.json();
 setPost(res.ok ? data : null);
 } catch (error) {
 console.error("Fetch post detail error:", error);
 } finally {
 setIsLoading(false);
 }
 };
 fetchPost();
 }, [slug, initialPost]);

 if (isLoading) {
 return (
 <div className="min-h-[60vh] flex flex-col items-center justify-center bg-slate-50">
 <motion.div
 initial={{ opacity: 0, scale: 0.96 }}
 animate={{ opacity: 1, scale: 1 }}
 className="flex flex-col items-center gap-4"
 >
 <div className="relative">
 <div className="w-12 h-12 rounded-full border-4 border-emerald-100 border-t-emerald-600 animate-spin" />
 <BookOpen className="w-5 h-5 text-emerald-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
 </div>
 <p className="text-slate-500 font-semibold text-sm animate-pulse">
 {language === "vi" ? "Đang tải bài viết..." : "Loading article..."}
 </p>
 </motion.div>
 </div>
 );
 }

 if (!post) {
 return (
 <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-10 text-center bg-slate-50">
 <motion.div
 initial={{ opacity: 0, y: 12 }}
 animate={{ opacity: 1, y: 0 }}
 className="max-w-md bg-white border border-slate-100 rounded-2xl shadow-sm p-6"
 >
 <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
 <Sparkles className="w-6 h-6 text-slate-400" />
 </div>
 <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 mb-1">
 {t("shopPage.postNotFound")}
 </h1>
 <p className="text-sm text-slate-500 mb-5">
 {t("shopPage.postNotFoundDesc")}
 </p>
 <Link href="/posts">
 <button className="h-10 px-4 bg-white border border-slate-200 text-slate-700 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-colors">
 {t("shopPage.backToAllPosts")}
 </button>
 </Link>
 </motion.div>
 </div>
 );
 }

 const galleryImages = post.images || [];
 const hasGallery = galleryImages.length > 0;

 return (
 <div className="min-h-screen bg-slate-50 pb-12 selection:bg-emerald-200 selection:text-emerald-900 w-full overflow-x-hidden">
 {/* Reading Progress Bar */}
 <motion.div
 className="fixed top-0 left-0 right-0 h-[3px] bg-emerald-500 z-[100] origin-left"
 style={{ width: progressWidth }}
 />

 {/* Compact page header + cover banner */}
 <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6">
 <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-3 min-w-0">
 <Link href="/" className="hover:text-emerald-700 transition-colors shrink-0">{language === "vi" ? "Trang chủ" : "Home"}</Link>
 <RightArrow className="w-3 h-3 shrink-0" />
 <Link href="/posts" className="hover:text-emerald-700 transition-colors shrink-0">{language === "vi" ? "Bài viết" : "Posts"}</Link>
 <RightArrow className="w-3 h-3 shrink-0" />
 <span className="font-medium text-slate-700 truncate">{post.title}</span>
 </nav>
 <div
 ref={heroRef}
 className="relative h-52 sm:h-64 lg:h-80 w-full overflow-hidden rounded-2xl bg-slate-900"
 >
 {post.image ? (
 <motion.div
 className="absolute inset-0"
 style={{ y: heroY }}
 >
 <Image
 src={post.image}
 alt={post.title}
 fill
 className="object-cover scale-110"
 priority
 sizes="(max-width: 1320px) 100vw, 1320px"
 />
 <motion.div
 className="absolute inset-0 bg-black/20"
 style={{ opacity: heroOpacity }}
 />
 </motion.div>
 ) : (
 <div className="w-full h-full bg-gradient-to-br from-emerald-700 to-slate-900" />
 )}

 {/* Gradient overlay for legible title */}
 <div className="absolute inset-0 bg-gradient-to-t from-slate-900/85 via-slate-900/30 to-transparent" />

 <div className="absolute inset-x-0 bottom-0 flex flex-col items-start px-5 py-5 md:px-6 md:py-6 z-10">
 {/* Category badge */}
 <motion.div
 initial={{ opacity: 0, y: -12, scale: 0.96 }}
 animate={{ opacity: 1, y: 0, scale: 1 }}
 transition={{ duration: 0.4 }}
 className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 rounded-full text-white text-xs font-semibold uppercase tracking-wider border border-white/25 mb-2"
 >
 <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
 <span>{post.category || t("shopPage.specialtyStories")}</span>
 </motion.div>

 {/* Title with reveal animation */}
 <motion.h1
 initial={{ opacity: 0, y: 12 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ delay: 0.15, duration: 0.4, ease: EASE_OUT }}
 className="text-2xl md:text-3xl font-extrabold text-white leading-tight tracking-tight max-w-4xl drop-shadow"
 >
 {post.title}
 </motion.h1>

 </div>
 </div>
 </div>

 {/* Main Content */}
 <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 max-w-[1320px] mt-4 md:mt-6">
 <main className="flex flex-col lg:flex-row gap-4 lg:gap-6">

 {/* Left/Main Column: Article */}
 <article ref={articleRef} className="w-full lg:flex-1 min-w-0 bg-white rounded-2xl shadow-sm border border-slate-100 p-5 md:p-6 lg:p-8">
 {/* Mobile back button */}
 <motion.div
 initial={{ opacity: 0, x: -12 }}
 animate={{ opacity: 1, x: 0 }}
 className="mb-4 block lg:hidden"
 >
 <Link href="/posts" className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 transition-colors">
 <ChevronLeft className="w-4 h-4" /> {t("shopPage.allPosts")}
 </Link>
 </motion.div>

 {/* Summary / Blockquote */}
 {post.summary && (
 <motion.div
 initial={{ opacity: 0, x: -12 }}
 animate={{ opacity: 1, x: 0 }}
 transition={{ delay: 0.2, duration: 0.4 }}
 className="relative text-base md:text-lg font-medium text-slate-700 leading-relaxed pl-4 mb-6 italic"
 >
 {/* Accent border */}
 <div className="absolute left-0 top-0 bottom-0 w-1 rounded-full bg-emerald-500" />
 <div className="bg-emerald-50/60 rounded-xl p-4">
 &ldquo;{post.summary}&rdquo;
 </div>
 </motion.div>
 )}

 {/* Image Gallery with staggered animations */}
 {hasGallery && (
 <motion.div
 className="mb-8"
 initial="hidden"
 whileInView="visible"
 viewport={VIEWPORT_ONCE}
 variants={containerVariants}
 >
 <motion.div variants={itemVariants} className="flex items-center gap-2.5 mb-3">
 <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center">
 <Images className="w-4 h-4 text-emerald-600" />
 </div>
 <h3 className="text-base font-bold text-slate-900">
 {t("shopPage.articleImages")} <span className="text-emerald-600 font-extrabold">({galleryImages.length})</span>
 </h3>
 </motion.div>
 <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
 {galleryImages.map((img, index) => (
 <motion.button
 key={img.id}
 type="button"
 variants={itemVariants}
 onClick={() => openLightbox(post.image ? index + 1 : index)}
 className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 ring-1 ring-slate-200 hover:ring-2 hover:ring-emerald-400 transition-all shadow-sm hover:shadow-md"
 whileHover={{ y: -2 }}
 whileTap={{ scale: 0.97 }}
 >
 <Image
 src={img.imageUrl}
 alt={img.altText || `${t("shopPage.imageLabel")} ${index + 1}`}
 fill
 className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
 sizes="(max-width: 768px) 50vw, 33vw"
 />
 {/* Hover overlay with glassmorphism */}
 <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-end justify-center pb-4">
 <span className="text-slate-900 text-xs font-semibold bg-white px-3 py-1.5 rounded-full translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
 {t("shopPage.viewFullImage")}
 </span>
 </div>
 {/* Image number badge */}
 <div className="absolute top-2 right-2 w-6 h-6 rounded-lg bg-black/50 flex items-center justify-center text-white text-xs font-bold">
 {index + 1}
 </div>
 </motion.button>
 ))}
 </div>
 </motion.div>
 )}

 {/* Prose Content */}
 <motion.div
 initial={{ opacity: 0, y: 12 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ delay: 0.3, duration: 0.4 }}
 className="prose prose-slate md:prose-lg max-w-none text-slate-800 leading-relaxed prose-headings:font-extrabold prose-headings:tracking-tight prose-h2:text-xl md:prose-h2:text-2xl prose-h3:text-lg prose-a:text-emerald-600 prose-img:rounded-2xl prose-img:shadow-sm prose-strong:font-bold prose-p:leading-[1.8] prose-li:leading-[1.8] prose-h2:border-b prose-h2:border-slate-100 prose-h2:pb-2 prose-h2:mt-8 prose-h3:mt-6 prose-blockquote:border-emerald-400 prose-blockquote:bg-emerald-50/30 prose-blockquote:rounded-r-xl prose-blockquote:py-1"
 >
 <div className="break-words space-y-4">
 <ReactMarkdown remarkPlugins={[remarkGfm]}>
 {post.content}
 </ReactMarkdown>
 </div>
 </motion.div>

 {/* Social Share Section */}
 <motion.div
 initial={{ opacity: 0, y: 12 }}
 whileInView={{ opacity: 1, y: 0 }}
 viewport={VIEWPORT_ONCE}
 transition={{ duration: 0.4 }}
 className="mt-8 p-4 md:p-5 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4"
 >
 <div className="space-y-1 text-center md:text-left">
 <div className="flex items-center gap-2 justify-center md:justify-start">
 <Share2 className="w-4 h-4 text-emerald-600" />
 <h4 className="text-base font-extrabold text-slate-900 tracking-tight">
 {t("shopPage.shareTheValue")}
 </h4>
 </div>
 <p className="text-slate-500 text-sm max-w-md">
 {t("shopPage.shareDescription")}
 </p>
 </div>
 <div className="flex items-center gap-2">
 <motion.button
 onClick={shareToFacebook}
 className="w-10 h-10 rounded-xl bg-white text-[#1877F2] flex items-center justify-center border border-slate-200 hover:bg-slate-50"
 whileHover={{ y: -2 }}
 whileTap={{ scale: 0.95 }}
 aria-label={t("shopPage.shareOnFacebook")}
 >
 <Facebook className="w-4 h-4" />
 </motion.button>
 <motion.button
 onClick={shareToTwitter}
 className="w-10 h-10 rounded-xl bg-white text-[#1DA1F2] flex items-center justify-center border border-slate-200 hover:bg-slate-50"
 whileHover={{ y: -2 }}
 whileTap={{ scale: 0.95 }}
 aria-label={t("shopPage.shareOnTwitter")}
 >
 <Twitter className="w-4 h-4" />
 </motion.button>
 <motion.button
 onClick={copyLink}
 className={`w-10 h-10 rounded-xl flex items-center justify-center border border-slate-200 hover:bg-slate-50 transition-colors ${copied ? "bg-emerald-50 text-emerald-600 ring-2 ring-emerald-200" : "bg-white text-emerald-600"}`}
 whileHover={{ y: -2 }}
 whileTap={{ scale: 0.95 }}
 aria-label={t("shopPage.copyLink")}
 >
 <AnimatePresence mode="wait">
 {copied ? (
 <motion.div key="check" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ duration: 0.15 }}>
 <Check className="w-4 h-4" />
 </motion.div>
 ) : (
 <motion.div key="copy" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
 <Copy className="w-4 h-4" />
 </motion.div>
 )}
 </AnimatePresence>
 </motion.button>
 </div>
 </motion.div>
 </article>

 {/* Right Column: Sticky Sidebar */}
 <aside className="w-full lg:w-72 xl:w-80 shrink-0 relative">
 <div className="sticky top-28 space-y-4">

 {/* Return Button Desktop */}
 <motion.div
 initial={{ opacity: 0, x: 12 }}
 animate={{ opacity: 1, x: 0 }}
 transition={{ delay: 0.3 }}
 className="hidden lg:block"
 >
 <Link href="/posts">
 <button className="w-full h-10 px-4 bg-white border border-slate-200 text-slate-700 rounded-xl font-semibold text-sm hover:bg-slate-50 hover:text-emerald-700 transition-colors flex items-center justify-center gap-2 group">
 <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> {t("shopPage.allPosts")}
 </button>
 </Link>
 </motion.div>

 {/* Cover image preview with Ken Burns effect */}
 {post.image && (
 <motion.button
 initial={{ opacity: 0, y: 12 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ delay: 0.16 }}
 type="button"
 onClick={() => openLightbox(0)}
 className="w-full relative aspect-[4/3] rounded-2xl overflow-hidden ring-1 ring-slate-200 hover:ring-2 hover:ring-emerald-400 transition-all group cursor-pointer shadow-sm hover:shadow-md"
 >
 <Image
 src={post.image}
 alt={post.title}
 fill
 className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
 sizes="300px"
 />
 <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-end justify-center pb-4">
 <span className="text-slate-900 text-xs font-semibold bg-white px-3 py-1.5 rounded-full translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
 {t("shopPage.viewFullImage")}
 </span>
 </div>
 </motion.button>
 )}

 {/* Discover More Box */}
 <motion.div
 initial={{ opacity: 0, y: 12 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ delay: 0.2 }}
 className="bg-gradient-to-b from-emerald-600 to-emerald-700 rounded-2xl p-5 text-center text-white shadow-sm"
 >
 <div className="space-y-3">
 <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center mx-auto">
 <Sparkles className="w-5 h-5 text-white" />
 </div>
 <h3 className="text-base font-extrabold tracking-tight">
 {t("shopPage.curatedSpecialties")}<br />{t("shopPage.curatedSubtitle")}
 </h3>
 <p className="text-emerald-50 text-sm leading-relaxed">
 {t("shopPage.curatedDescription")}
 </p>
 <Link href="/products" className="block mt-3">
 <motion.button
 className="w-full h-10 bg-white text-emerald-700 rounded-xl font-semibold text-sm hover:bg-emerald-50 transition-colors"
 whileHover={{ y: -2 }}
 whileTap={{ scale: 0.98 }}
 >
 {t("shopPage.shopNow")}
 </motion.button>
 </Link>
 </div>
 </motion.div>

 </div>
 </aside>
 </main>
 </div>

 {/* Scroll to Top Button */}
 <AnimatePresence>
 {showScrollTop && (
 <motion.button
 initial={{ opacity: 0, scale: 0.96, y: 12 }}
 animate={{ opacity: 1, scale: 1, y: 0 }}
 exit={{ opacity: 0, scale: 0.96, y: 12 }}
 onClick={scrollToTop}
 className="fixed right-5 bottom-[calc(9rem+env(safe-area-inset-bottom))] lg:right-8 lg:bottom-[5.75rem] z-40 w-10 h-10 rounded-full bg-white text-slate-700 shadow-md border border-slate-200 flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-colors"
 whileHover={{ y: -2 }}
 whileTap={{ scale: 0.95 }}
 >
 <ArrowUp className="w-4 h-4" />
 </motion.button>
 )}
 </AnimatePresence>

 {/* Lightbox Modal with Slide Transitions */}
 <AnimatePresence>
 {lightboxOpen && allImages.length > 0 && (
 <motion.div
 initial={{ opacity: 0 }}
 animate={{ opacity: 1 }}
 exit={{ opacity: 0 }}
 transition={{ duration: 0.3 }}
 className="fixed inset-0 z-[200] bg-black/95  flex items-center justify-center"
 onClick={closeLightbox}
 >
 {/* Close button */}
 <motion.button
 initial={{ opacity: 0, scale: 0.96 }}
 animate={{ opacity: 1, scale: 1 }}
 transition={{ delay: 0.2 }}
 onClick={closeLightbox}
 className="absolute top-4 right-4 z-50 w-10 h-10 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors flex items-center justify-center border border-white/20"
 aria-label={language === "vi" ? "Đóng" : "Close"}
 >
 <X className="w-5 h-5" />
 </motion.button>

 {/* Counter */}
 <motion.div
 initial={{ opacity: 0, y: -12 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ delay: 0.2 }}
 className="absolute top-4 left-4 z-50 px-3 py-1.5 rounded-full bg-white/10 text-white text-sm font-semibold border border-white/20"
 >
 {lightboxIndex + 1} / {allImages.length}
 </motion.div>

 {/* Thumbnail strip */}
 {allImages.length > 1 && (
 <motion.div
 initial={{ opacity: 0, y: 12 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ delay: 0.3 }}
 className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/10 border border-white/20 max-w-[90vw] overflow-x-auto"
 >
 {allImages.map((imgSrc, idx) => (
 <button
 key={idx}
 onClick={(e) => {
 e.stopPropagation();
 setSlideDirection([idx > lightboxIndex ? 1 : -1]);
 setLightboxIndex(idx);
 }}
 className={`relative w-12 h-12 md:w-14 md:h-14 rounded-xl overflow-hidden flex-shrink-0 transition-all duration-300 ${idx === lightboxIndex
 ? "ring-2 ring-emerald-400 scale-110 shadow-lg shadow-emerald-400/30"
 : "ring-1 ring-white/20 opacity-60 hover:opacity-100"
 }`}
 >
 <Image
 src={imgSrc}
 alt={`${t("shopPage.imageLabel")} ${idx + 1}`}
 fill
 className="object-cover"
 sizes="60px"
 />
 </button>
 ))}
 </motion.div>
 )}

 {/* Previous button */}
 {allImages.length > 1 && (
 <motion.button
 initial={{ opacity: 0, x: -12 }}
 animate={{ opacity: 1, x: 0 }}
 transition={{ delay: 0.2 }}
 onClick={(e) => { e.stopPropagation(); prevImage(); }}
 className="absolute left-4 z-50 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors flex items-center justify-center border border-white/20"
 aria-label={language === "vi" ? "Ảnh trước" : "Previous"}
 >
 <ChevronLeft className="w-5 h-5" />
 </motion.button>
 )}

 {/* Image with slide transition */}
 <AnimatePresence initial={false} custom={slideDirection} mode="popLayout">
 <motion.div
 key={lightboxIndex}
 custom={slideDirection}
 variants={slideVariants}
 initial="enter"
 animate="center"
 exit="exit"
 className="relative max-w-[85vw] max-h-[75vh] w-full h-full"
 onClick={(e) => e.stopPropagation()}
 >
 <Image
 src={allImages[lightboxIndex]}
 alt={`${t("shopPage.imageLabel")} ${lightboxIndex + 1}`}
 fill
 className="object-contain drop-shadow-2xl"
 sizes="85vw"
 priority
 />
 </motion.div>
 </AnimatePresence>

 {/* Next button */}
 {allImages.length > 1 && (
 <motion.button
 initial={{ opacity: 0, x: 12 }}
 animate={{ opacity: 1, x: 0 }}
 transition={{ delay: 0.2 }}
 onClick={(e) => { e.stopPropagation(); nextImage(); }}
 className="absolute right-4 z-50 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors flex items-center justify-center border border-white/20"
 aria-label={language === "vi" ? "Ảnh tiếp theo" : "Next"}
 >
 <RightArrow className="w-5 h-5" />
 </motion.button>
 )}
 </motion.div>
 )}
 </AnimatePresence>
 </div>
 );
}
