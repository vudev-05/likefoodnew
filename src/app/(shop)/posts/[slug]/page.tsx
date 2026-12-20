/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { cache } from "react";
import { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import PostDetailClient from "./PostDetailClient";
import RelatedPosts from "@/components/seo/RelatedPosts";

export const revalidate = 3600; // 1 hour for blog posts

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://likefood.app";

interface PageProps {
 params: Promise<{ slug: string }>;
}

const normalizeMediaPath = (value?: string | null): string | null => {
 if (!value) return null;
 const trimmed = value.trim();
 if (!trimmed) return null;
 if (trimmed.startsWith("/uploads/")) return `/api${trimmed}`;
 return trimmed;
};

const absoluteUrl = (path: string) => (path.startsWith("http") ? path : `${BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`);

/** Published post by slug, or by numeric id (legacy links). Deduped between metadata and page. */
const getPost = cache(async (slug: string) => {
 const decoded = decodeURIComponent(slug);
 const numericId = /^\d+$/.test(decoded) ? Number(decoded) : null;
 const post = await prisma.post.findFirst({
 where: {
 // Only query by id when the slug is numeric: Number("abc") is NaN and makes Prisma throw
 OR: [{ slug: decoded }, ...(numericId !== null ? [{ id: numericId }] : [])],
 isPublished: true,
 },
 include: { images: { orderBy: { order: "asc" } } },
 });
 if (!post) return null;
 return {
 ...post,
 image: normalizeMediaPath(post.image),
 images: post.images.map((img) => ({ ...img, imageUrl: normalizeMediaPath(img.imageUrl) || "" })),
 };
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
 const { slug } = await params;
 const lang = (await cookies()).get("language")?.value === "en" ? "en" : "vi";

 const post = await getPost(slug);
 // Missing post: 404 (thrown here too so the status is set before the page streams)
 if (!post) notFound();

 const url = `${BASE_URL}/posts/${post.slug}`;
 const postTitle = (lang === "en" && post.titleEn) ? post.titleEn : post.title;
 const postSummary = (lang === "en" && post.summaryEn) ? post.summaryEn : post.summary;
 const description = postSummary || (lang === "en" ? `Read "${postTitle}" on the LIKEFOOD Blog` : `Đọc bài viết "${postTitle}" trên LIKEFOOD Blog`);
 const cover = post.image ? absoluteUrl(post.image) : `${BASE_URL}/og-image.png`;

 return {
 title: postTitle,
 description,
 alternates: { canonical: url },
 openGraph: {
 title: postTitle,
 description,
 type: "article",
 locale: lang === "en" ? "en_US" : "vi_VN",
 alternateLocale: lang === "en" ? "vi_VN" : "en_US",
 siteName: "LIKEFOOD",
 url,
 images: [{ url: cover, width: 1200, height: 630, alt: postTitle }],
 authors: [post.authorName || "LIKEFOOD"],
 publishedTime: post.publishedAt.toISOString(),
 modifiedTime: post.updatedAt.toISOString(),
 },
 twitter: {
 card: "summary_large_image",
 title: postTitle,
 description,
 images: [cover],
 },
 };
}

export default async function PostDetailPage({ params }: PageProps) {
 const { slug } = await params;
 const isEn = (await cookies()).get("language")?.value === "en";

 const post = await getPost(slug);
 if (!post) notFound();
 // Legacy numeric links → canonical slug URL
 if (decodeURIComponent(slug) !== post.slug) permanentRedirect(`/posts/${post.slug}`);

 const postTitle = (isEn && post.titleEn) ? post.titleEn : post.title;
 const postSummary = (isEn && post.summaryEn) ? post.summaryEn : post.summary;
 const url = `${BASE_URL}/posts/${post.slug}`;

 const blogJsonLd = {
 "@context": "https://schema.org",
 "@type": "BlogPosting",
 headline: postTitle,
 description: postSummary || "",
 image: post.image ? absoluteUrl(post.image) : `${BASE_URL}/og-image.png`,
 inLanguage: isEn ? "en" : "vi",
 author: { "@type": "Person", name: post.authorName || "LIKEFOOD" },
 publisher: {
 "@type": "Organization",
 name: "LIKEFOOD",
 url: BASE_URL,
 logo: { "@type": "ImageObject", url: `${BASE_URL}/logo.png` },
 },
 datePublished: post.publishedAt.toISOString(),
 dateModified: post.updatedAt.toISOString(),
 mainEntityOfPage: { "@type": "WebPage", "@id": url },
 };

 const breadcrumbJsonLd = {
 "@context": "https://schema.org",
 "@type": "BreadcrumbList",
 itemListElement: [
 { "@type": "ListItem", position: 1, name: "LIKEFOOD", item: BASE_URL },
 { "@type": "ListItem", position: 2, name: isEn ? "Blog" : "Bài viết", item: `${BASE_URL}/posts` },
 { "@type": "ListItem", position: 3, name: postTitle, item: url },
 ],
 };

 // Serializable post for the client: rendered on the server (h1, body) without a client fetch
 const initialPost = {
 id: post.id,
 title: post.title,
 titleEn: post.titleEn,
 slug: post.slug,
 summary: post.summary ?? undefined,
 summaryEn: post.summaryEn,
 content: post.content,
 contentEn: post.contentEn,
 image: post.image ?? undefined,
 authorName: post.authorName ?? undefined,
 category: post.category ?? undefined,
 categoryEn: post.categoryEn,
 publishedAt: post.publishedAt.toISOString(),
 images: post.images.map((img) => ({
 id: img.id,
 imageUrl: img.imageUrl,
 altText: img.altText,
 altTextEn: img.altTextEn,
 order: img.order,
 })),
 };

 return (
 <>
 <script
 type="application/ld+json"
 dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd).replace(/</g, "\\u003c") }}
 />
 <script
 type="application/ld+json"
 dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }}
 />
 <PostDetailClient slug={post.slug} initialPost={initialPost} />
 <div className="bg-slate-50 pb-12 -mt-6">
 <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
 <RelatedPosts currentSlug={post.slug} maxPosts={4} />
 </div>
 </div>
 </>
 );
}
