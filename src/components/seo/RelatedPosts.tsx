/**
 * LIKEFOOD - Related Posts Component (Server Component)
 * Internal linking strategy: shows related blog posts at bottom of pages
 * Helps SEO by creating strong internal link structure
 */

import prisma from "@/lib/prisma";
import Link from "next/link";
import { cookies } from "next/headers";

interface RelatedPostsProps {
  currentSlug?: string;
  category?: string;
  maxPosts?: number;
}

export default async function RelatedPosts({
  currentSlug,
  category,
  maxPosts = 4,
}: RelatedPostsProps) {
  const isEn = (await cookies()).get("language")?.value === "en";
  try {
    const posts = await prisma.post.findMany({
      where: {
        isPublished: true,
        ...(currentSlug ? { NOT: { slug: currentSlug } } : {}),
        ...(category ? { category } : {}),
      },
      orderBy: { publishedAt: "desc" },
      take: maxPosts,
      select: {
        id: true,
        title: true,
        titleEn: true,
        slug: true,
        summary: true,
        summaryEn: true,
        category: true,
        categoryEn: true,
        image: true,
        publishedAt: true,
      },
    });

    if (posts.length === 0) return null;

    const localized = posts.map((post) => ({
      ...post,
      title: (isEn && post.titleEn) || post.title,
      summary: (isEn && post.summaryEn) || post.summary,
      category: (isEn && post.categoryEn) || post.category,
    }));

    return (
      <section className="mt-6 md:mt-8" aria-label={isEn ? "Related articles" : "Bài viết liên quan"}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg md:text-xl font-extrabold uppercase tracking-wide text-slate-800">
            {isEn ? "Related Articles" : "Bài Viết Liên Quan"}
          </h2>
          <Link
            href="/posts"
            className="px-3.5 py-2 text-sm font-semibold bg-white border border-slate-200 rounded-xl hover:border-emerald-200 hover:text-emerald-700 transition-colors"
          >
            {isEn ? "View all" : "Xem tất cả"}
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {localized.map((post) => (
            <Link
              key={post.id}
              href={`/posts/${post.slug}`}
              className="group flex flex-col bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden hover:shadow-md hover:border-emerald-200 transition-all"
              title={post.title}
            >
              {post.image && (
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full aspect-[16/10] object-cover bg-slate-100"
                  loading="lazy"
                  width={300}
                  height={200}
                />
              )}
              <div className="p-4">
                {post.category && (
                  <span className="inline-block text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full mb-2">
                    {post.category}
                  </span>
                )}
                <h3 className="text-sm md:text-base font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors">
                  {post.title}
                </h3>
                {post.summary && (
                  <p className="mt-1 text-sm text-slate-500 leading-relaxed line-clamp-2">
                    {post.summary.length > 100
                      ? post.summary.slice(0, 100) + "..."
                      : post.summary}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>
    );
  } catch {
    return null;
  }
}
