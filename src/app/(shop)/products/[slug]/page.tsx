/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Product Detail Page — Server Component
 * Fetches product data server-side for SEO, then passes to interactive client component.
 */

import { getSimilarProducts } from "@/lib/ai/recommendation-engine";
import { recToCard } from "@/lib/recommendations/to-card";
import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import ProductDetailClient from "./ProductDetailClient";
import { ProductJsonLd, BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { truncateDescription } from "@/lib/seo-utils";
import { withVerifiedPurchase } from "@/lib/reviews/verified";
import { effectivePrice, getActiveFlashPrices } from "@/lib/ai/catalog";

// PERF-004: ISR — revalidate every 5 minutes
export const revalidate = 300;

// PERF-004: Generate static params for top products at build time
export async function generateStaticParams() {
 try {
 const products = await prisma.product.findMany({
 where: { isDeleted: false, isVisible: true },
 select: { slug: true },
 take: 50,
 orderBy: { soldCount: "desc" },
 });
 return products
 .filter((p) => p.slug)
 .map((p) => ({ slug: p.slug! }));
 } catch {
 // Fallback to runtime rendering when DB is unavailable during image build.
 return [];
 }
}

// SEO-003: Dynamic metadata per product
export async function generateMetadata({
 params,
}: {
 params: Promise<{ slug: string }>;
}): Promise<Metadata> {
 const cookieStore = await cookies();
 const isEn = cookieStore.get("language")?.value === "en";
 const { slug } = await params;
 const product = await getProduct(slug);
 // Missing product: 404 (thrown here too so the status is set before the page streams)
 if (!product) notFound();

 const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://likefood.app";
 const url = `${baseUrl}/products/${product.slug || product.id}`;
 // salePrice from getProduct is the price paid now (flash/sale window aware) when lower
 const price = product.salePrice ?? product.price;
 const productName = (isEn && product.nameEn) ? product.nameEn : product.name;
 const productDescription = (isEn && product.descriptionEn) ? product.descriptionEn : product.description;

 const desc = truncateDescription(productDescription || "", 155)
 || (isEn
 ? `Buy high-quality ${productName} at LIKEFOOD`
 : `Mua ${productName} chất lượng cao tại LIKEFOOD`);

 const ogImages = product.image
 ? [{ url: product.image, width: 800, height: 800, alt: productName }]
 : [{ url: `${baseUrl}/og-image.png`, width: 1200, height: 630, alt: productName }];

 return {
 // Root layout template adds " | LIKEFOOD"
 title: productName,
 description: desc,
 openGraph: {
 title: productName,
 description: desc,
 url,
 type: "article",
 locale: isEn ? "en_US" : "vi_VN",
 alternateLocale: isEn ? "vi_VN" : "en_US",
 siteName: "LIKEFOOD",
 images: ogImages,
 },
 twitter: {
 card: "summary_large_image",
 title: productName,
 description: desc,
 images: [ogImages[0].url],
 },
 alternates: {
 canonical: url,
 },
 other: {
 "product:price:amount": price.toFixed(2),
 "product:price:currency": "USD",
 },
 };
}

// Deduplicated per request: generateMetadata and the page share one lookup.
const getProduct = cache(async function getProduct(slug: string) {
 const product = await prisma.product.findFirst({
 where: {
 OR: [
 ...(Number.isFinite(Number(slug)) ? [{ id: Number(slug) }] : []),
 { slug: slug },
 ],
 isDeleted: false,
 isVisible: true,
 },
 include: {
 categoryRel: true,
 productImages: {
 orderBy: [
 { isPrimary: "desc" },
 { order: "asc" },
 ],
 },
 productVariants: {
 where: { isActive: true },
 orderBy: { createdAt: "asc" },
 },
 specifications: {
 orderBy: { order: "asc" },
 },
 productTags: {
 include: { tag: true },
 },
 reviews: {
 where: { status: "APPROVED" },
 include: {
 user: { select: { id: true, name: true, image: true } },
 media: { orderBy: { order: "asc" } },
 },
 orderBy: { createdAt: "desc" },
 take: 10,
 },
 },
 });

 if (!product) return null;

 // Rating distribution from approved reviews only, so the summary on the page
 // always matches the review list customers can actually read.
 const ratingGroups = await prisma.review.groupBy({
 by: ["rating"],
 where: { productId: product.id, status: "APPROVED" },
 _count: { rating: true },
 });
 const ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
 for (const g of ratingGroups) {
 if (g.rating >= 1 && g.rating <= 5) ratingDistribution[g.rating] = g._count.rating;
 }
 const approvedTotal = Object.values(ratingDistribution).reduce((a, b) => a + b, 0);
 const approvedAvg = approvedTotal > 0
 ? Object.entries(ratingDistribution).reduce((sum, [star, n]) => sum + Number(star) * n, 0) / approvedTotal
 : 0;

 const productMetrics = product as unknown as {
 ratingAvg?: number | null;
 ratingCount?: number | null;
 originalPrice?: number | null;
 salePrice?: number | null;
 soldCount?: number | null;
 };

 // Use live numbers from approved reviews (the stored ratingAvg/ratingCount
 // aggregate can drift from what is actually published).
 const avgRating = approvedAvg;
 const reviewCount = approvedTotal;

 // Flash sale check
 // Same rule as cart and checkout: active flash price > sale price in its window > regular
 const now = new Date();
 const flash = (await getActiveFlashPrices([product.id], now)).get(product.id) ?? null;
 const payPrice = effectivePrice(product, flash, now);
 const isFlashSale = !!flash && payPrice === flash.flashSalePrice;

 return {
 ...product,
 avgRating: Math.round((avgRating as number) * 10) / 10,
 reviewCount,
 images: product.productImages,
 variants: product.productVariants,
 tags: product.productTags?.map((pt) => pt.tag).filter(Boolean) ?? [],
 specifications: product.specifications ?? [],
 shipping: null,
 originalPrice: productMetrics.originalPrice || null,
 salePrice: payPrice < product.price ? payPrice : null,
 soldCount: productMetrics.soldCount || 0,
 isFlashSale: !!isFlashSale,
 saleStartAt: product.saleStartAt,
 saleEndAt: isFlashSale && flash ? flash.endAt : product.saleEndAt,
 // Serialize dates/Decimals for client component
 ratingAvg: Math.round(avgRating * 10) / 10,
 ratingCount: reviewCount,
 ratingDistribution,
 reviews: (await withVerifiedPurchase(product.reviews)).map((r) => ({
 ...r,
 createdAt: r.createdAt.toISOString(),
 updatedAt: r.updatedAt.toISOString(),
 repliedAt: r.repliedAt ? r.repliedAt.toISOString() : null,
 })),
 createdAt: product.createdAt.toISOString(),
 updatedAt: product.updatedAt.toISOString(),
 };
});

async function getRelatedProducts(product: { id: number; category: string }) {
 try {
 // Similar products (category + tags + name + price), visible & in stock, flash-sale aware
 const similar = await getSimilarProducts(product.id, 4);
 return similar.map(recToCard);
 } catch {
 return [];
 }
}

export default async function ProductDetailPage({
 params,
}: {
 params: Promise<{ slug: string }>;
}) {
 const { slug } = await params;
 const isEn = (await cookies()).get("language")?.value === "en";
 const product = await getProduct(slug);

 if (!product) {
 notFound();
 }
 const productName = (isEn && product.nameEn) ? product.nameEn : product.name;
 const productDescription = (isEn && product.descriptionEn) ? product.descriptionEn : product.description;

 const relatedProducts = await getRelatedProducts({ id: product.id, category: product.category });

 // Serialize for client: convert any remaining Date/Decimal to plain values
 const serializedProduct = JSON.parse(JSON.stringify(product));
 const serializedRelated = JSON.parse(JSON.stringify(relatedProducts));

 const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://likefood.app";
 const productUrl = `${baseUrl}/products/${product.slug || product.id}`;
 const categoryName = (isEn && product.categoryRel?.nameEn) || product.categoryRel?.name || product.category || null;
 const categorySlug = product.categoryRel?.slug || null;
 const imageUrl = product.image
 ? (product.image.startsWith("http") ? product.image : `${baseUrl}${product.image}`)
 : `${baseUrl}/og-image.png`;

 return (
 <>
 {/* SEO-001: JSON-LD Structured Data */}
 <ProductJsonLd
 name={productName}
 description={productDescription || ""}
 image={imageUrl}
 price={product.price}
 salePrice={product.salePrice}
 availability={product.inventory > 0 ? "InStock" : "OutOfStock"}
 ratingValue={product.avgRating}
 ratingCount={product.reviewCount}
 brand="LIKEFOOD"
 sku={String(product.id)}
 url={productUrl}
 />
 <BreadcrumbJsonLd
 items={[
 { name: isEn ? "Home" : "Trang chủ", url: baseUrl },
 { name: isEn ? "Products" : "Sản phẩm", url: `${baseUrl}/products` },
 ...(categoryName && categorySlug
 ? [{ name: categoryName, url: `${baseUrl}/products?category=${encodeURIComponent(categorySlug)}` }]
 : []),
 { name: productName, url: productUrl },
 ]}
 />
 <ProductDetailClient
 initialProduct={serializedProduct}
 initialRelated={serializedRelated}
 />
 </>
 );
}
