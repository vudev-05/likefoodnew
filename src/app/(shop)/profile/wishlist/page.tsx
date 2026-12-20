"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart, Trash2, ArrowLeft, Loader2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { logger } from "@/lib/logger";
import LoadingState from "@/components/ui/loading-state";
import EmptyState from "@/components/ui/empty-state";
import PriceDisplay from "@/components/ui/price-display";
import { useLanguage } from "@/lib/i18n/context";

interface WishlistProduct {
 id: number;
 slug?: string | null;
 name: string;
 price: number;
 category: string;
 image?: string | null;
 inventory: number;
 description?: string | null;
 originalPrice?: number | null;
 salePrice?: number | null;
 isFlashSale?: boolean;
 ratingAvg?: number | null;
}

export default function WishlistPage() {
 const router = useRouter();
 const { status: sessionStatus } = useSession();
 const { addItem } = useCart();
 const { t, isVietnamese, language } = useLanguage();
 const [products, setProducts] = useState<WishlistProduct[]>([]);
 const [isLoading, setIsLoading] = useState(true);
 const [removingId, setRemovingId] = useState<number | null>(null);

 const fetchWishlist = useCallback(async () => {
 try {
 setIsLoading(true);
 const res = await fetch("/api/user/wishlist");
 if (res.ok) {
 const data = await res.json();
 setProducts(Array.isArray(data) ? data : []);
 }
 } catch (error) {
 logger.error("Failed to fetch wishlist", error as Error, { context: 'wishlist-page' });
 } finally {
 setIsLoading(false);
 }
 // The API localizes product/category names from the language cookie,
 // so refetch when the user switches language.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [language]);

 useEffect(() => {
 if (sessionStatus === "unauthenticated") {
 router.push("/login?callbackUrl=/profile/wishlist");
 return;
 }

 if (sessionStatus === "authenticated") {
 fetchWishlist();
 }
 }, [sessionStatus, router, fetchWishlist]);

 const handleRemoveFromWishlist = async (productId: number) => {
 try {
 setRemovingId(productId);
 const res = await fetch(`/api/user/wishlist?productId=${productId}`, {
 method: "DELETE",
 });
 if (res.ok) {
 setProducts(prev => prev.filter(p => p.id !== productId));
 toast.success(t('shop.removedFromWishlist'));
 }
 } catch (error) {
 logger.error("Failed to remove from wishlist", error as Error, { context: 'wishlist-page' });
 toast.error(t('common.error'));
 } finally {
 setRemovingId(null);
 }
 };

 const handleAddToCart = (product: WishlistProduct) => {
 const hasSalePrice = product.salePrice != null && product.salePrice < product.price;
 const currentPrice = (hasSalePrice ? product.salePrice : product.price) ?? product.price;
 const originalPrice = product.originalPrice != null && product.originalPrice > currentPrice
 ? product.originalPrice
 : hasSalePrice
 ? product.price
 : undefined;
 addItem({
 productId: product.id,
 slug: product.slug || undefined,
 name: product.name,
 price: currentPrice,
 originalPrice,
 salePrice: originalPrice ? currentPrice : undefined,
 isOnSale: !!originalPrice,
 image: product.image || undefined,
 quantity: 1,
 inventory: product.inventory,
 category: product.category,
 });
 };

 if (sessionStatus === "loading" || isLoading) {
 return <LoadingState fullPage text={isVietnamese ? "Đang tải danh sách yêu thích..." : "Loading wishlist..."} />;
 }

 if (products.length === 0) {
 return (
 <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
 <EmptyState
 icon={Heart}
 title={isVietnamese ? "Chưa có sản phẩm yêu thích" : "No favorites yet"}
 description={isVietnamese ? "Hãy thêm sản phẩm bạn thích vào danh sách yêu thích để dễ dàng tìm lại sau nhé!" : "Add products you love to your favorites to easily find them later!"}
 action={
 <Link href="/products" prefetch={true}>
 <Button className="bg-primary text-white px-5 py-2.5 rounded-xl font-semibold shadow-sm hover:bg-primary/90 transition-all transform active:scale-[0.98] text-sm">
 {isVietnamese ? "Khám phá sản phẩm" : "Explore Products"}
 </Button>
 </Link>
 }
 />
 </div>
 );
 }

 return (
 <div className="min-h-screen bg-slate-50 pb-12">
 {/* Hero Section */}
 <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6">
 <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 md:p-6">
 <div className="flex items-center gap-3 mb-3">
 <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
 <Heart className="w-5 h-5 text-emerald-600" />
 </div>
 <Link href="/products" prefetch={true} className="flex items-center gap-1.5 text-slate-500 hover:text-slate-900 text-sm font-medium transition-colors">
 <ArrowLeft className="w-4 h-4" />
 {isVietnamese ? "Tiếp tục mua sắm" : "Continue Shopping"}
 </Link>
 </div>
 <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 mb-1">
 {isVietnamese ? "Danh sách yêu thích" : "Wishlist"} <span className="text-slate-500">({products.length})</span>
 </h1>
 <p className="text-sm text-slate-500">
 {isVietnamese ? "Những sản phẩm bạn đã lưu vào danh sách yêu thích" : "Products you've saved to your favorites"}
 </p>
 </div>
 </div>

 <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 mt-6">
 <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3">
 {products.map((product) => (
 (() => {
 const hasSalePrice = product.salePrice != null && product.salePrice < product.price;
 const currentPrice = (hasSalePrice ? product.salePrice : product.price) ?? product.price;
 const comparePrice = product.originalPrice != null && product.originalPrice > currentPrice
 ? product.originalPrice
 : hasSalePrice
 ? product.price
 : undefined;

 return (
 <div
 key={product.id}
 className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden group hover:shadow-md transition-all duration-300 flex flex-col"
 >
 <Link href={`/products/${product.slug || product.id}`} prefetch={true}>
 <div className="relative aspect-square bg-slate-100 overflow-hidden">
 {product.image ? (
 <Image
 src={product.image}
 alt={product.name}
 fill
 className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
 sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
 />
 ) : (
 <div className="absolute inset-0 flex items-center justify-center">
 <ShoppingBag className="w-10 h-10 text-slate-200" />
 </div>
 )}
 {product.isFlashSale && (
 <div className="absolute top-2 left-2 bg-rose-600 px-2 py-0.5 rounded-full text-[10px] font-bold text-white uppercase">
 {isVietnamese ? "Giảm sốc" : "Flash Sale"}
 </div>
 )}
 </div>
 </Link>

 <div className="p-3 flex flex-col flex-1">
 <Link href={`/products/${product.slug || product.id}`} prefetch={true}>
 <h3 className="text-sm font-semibold text-slate-800 hover:text-emerald-700 transition-colors line-clamp-2 mb-1.5 min-h-[2.5rem]">
 {product.name}
 </h3>
 </Link>

 <div className="mb-3 mt-auto">
 <PriceDisplay
 currentPrice={currentPrice}
 originalPrice={comparePrice}
 salePrice={comparePrice ? currentPrice : undefined}
 isOnSale={!!comparePrice}
 size="sm"
 showDiscountBadge={false}
 />
 </div>

 <div className="flex items-center gap-2">
 <Button
 onClick={() => handleAddToCart(product)}
 disabled={product.inventory <= 0}
 className="flex-1 h-9 px-2 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold text-xs"
 >
 <ShoppingCart className="w-4 h-4 mr-1" />
 {product.inventory > 0 ? t('shop.addToCart') : t('shop.outOfStock')}
 </Button>
 <Button
 variant="outline"
 size="icon"
 onClick={() => handleRemoveFromWishlist(product.id)}
 disabled={removingId === product.id}
 aria-label={t('shop.removeFromWishlist')}
 className="h-9 w-9 shrink-0 rounded-xl border border-slate-200 hover:border-red-500 hover:bg-red-50 hover:text-red-500 transition-all"
 >
 {removingId === product.id ? (
 <Loader2 className="w-4 h-4 animate-spin" />
 ) : (
 <Trash2 className="w-4 h-4" />
 )}
 </Button>
 </div>
 </div>
 </div>
 );
 })()
 ))}
 </div>
 </div>
 </div>
 );
}

