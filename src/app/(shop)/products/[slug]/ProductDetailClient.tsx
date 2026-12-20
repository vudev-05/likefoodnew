"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Product Detail Page
 * Copyright (c) 2026 LIKEFOOD Team
 */

import { useState, useEffect, useMemo, useRef } from "react";
import { analytics } from "@/lib/analytics/sdk";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import {
    Star, Heart, Share2, ShoppingCart, Truck,
    Loader2, Zap, ChevronRight, ShoppingBag,
    RotateCcw, Lock, MapPin, Check, Info,
} from "lucide-react";

import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/hooks/useWishlist";
import ProductCard from "@/components/product/ProductCard";
import ImageGallery from "@/components/product/ImageGallery";
import VariantSelector from "@/components/product/VariantSelector";
import FlashSaleCountdown from "@/components/product/FlashSaleCountdown";
import ProductDescription from "@/components/product/detail/ProductDescription";
import ProductReviews, { type ProductReview } from "@/components/product/detail/ProductReviews";
import Link from "next/link";
import { toast } from "sonner";
import { RelatedProduct } from "@/types/product";
import { logger } from "@/lib/logger";

import { useLanguage } from "@/lib/i18n/context";
import { formatPrice, formatVndEquivalent } from "@/lib/currency";
import LoadingState from "@/components/ui/loading-state";
import ErrorState from "@/components/ui/error-state";
import QuantitySelector from "@/components/ui/quantity-selector";
import { WriteReviewButton } from "@/components/review/WriteReviewButton";

const ReviewSummaryAI = dynamic(() => import("@/components/product/ReviewSummaryAI"), {
    loading: () => <div className="h-20 rounded-2xl bg-slate-100 animate-pulse" />,
    ssr: false,
});
const ComboRecommendation = dynamic(() => import("@/components/shared/ComboRecommendation"), {
    loading: () => <div className="h-56 rounded-2xl bg-slate-100 animate-pulse" />,
    ssr: false,
});
const RecentlyViewed = dynamic(() => import("@/components/product/RecentlyViewed"), { ssr: false });

import { FREE_SHIPPING_THRESHOLD_USD } from "@/lib/commerce";

import StickyBuyBar from "@/components/product/StickyBuyBar";
const ProductQA = dynamic(() => import("@/components/product-qa/ProductQA").then((m) => m.ProductQA), { ssr: false });


interface ProductVariant {
    id: number;
    weight?: string | null;
    weightEn?: string | null;
    flavor?: string | null;
    flavorEn?: string | null;
    priceAdjustment: number;
    stock: number;
    isActive: boolean;
}

interface ProductImage {
    id: number;
    imageUrl: string;
    altText?: string | null;
    altTextEn?: string | null;
    order: number;
    isPrimary: boolean;
}

interface ProductSpecification {
    id: number;
    key: string;
    keyEn?: string | null;
    value: string;
    valueEn?: string | null;
    order: number;
}

interface Product {
    id: number;
    slug?: string | null;
    name: string;
    nameEn?: string | null;
    description: string;
    descriptionEn?: string | null;
    price: number;
    image?: string | null;
    category: string;
    categoryRel?: { name: string; nameEn?: string | null; slug?: string | null } | null;
    weight?: string | null;
    weightEn?: string | null;
    inventory: number;
    avgRating: number;
    reviewCount: number;
    ratingAvg?: number | null;
    ratingCount?: number;
    ratingDistribution?: Record<number, number>;
    reviews?: ProductReview[];
    variants?: ProductVariant[];
    images?: ProductImage[];
    specifications?: ProductSpecification[];
    soldCount?: number;
    isFlashSale?: boolean;
    saleEndAt?: string | null;
    isNew?: boolean;
    isOnSale?: boolean;
    salePrice?: number | null;
    originalPrice?: number | null;
}

export interface ProductDetailClientProps {
    initialProduct?: Product | null;
    initialRelated?: RelatedProduct[];
}

const CTA_ID = "product-main-cta";

export default function ProductDetailClient({ initialProduct, initialRelated }: ProductDetailClientProps) {
    const params = useParams();
    const slug = params.slug as string;
    const router = useRouter();
    const { addItem } = useCart();
    const { isInWishlist, toggleWishlist } = useWishlist();
    const [product, setProduct] = useState<Product | null>(initialProduct ?? null);
    const [relatedProducts, setRelatedProducts] = useState<RelatedProduct[]>(initialRelated ?? []);
    const [quantity, setQuantity] = useState(1);
    const [isLoading, setIsLoading] = useState(!initialProduct);
    const [error, setError] = useState<string | null>(null);
    const [isAddingToCart, setIsAddingToCart] = useState(false);
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
    const [activeSection, setActiveSection] = useState("description");

    const { t, language } = useLanguage();
    const isVi = language !== "en";

    // ──── Ratings: distribution from the server, or computed from loaded reviews ────
    const ratingDistribution = useMemo<Record<number, number>>(() => {
        if (product?.ratingDistribution) return product.ratingDistribution;
        const d: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        for (const r of product?.reviews ?? []) {
            if (r.rating >= 1 && r.rating <= 5) d[r.rating] += 1;
        }
        return d;
    }, [product?.ratingDistribution, product?.reviews]);
    const ratingTotal = Object.values(ratingDistribution).reduce((a, b) => a + b, 0);
    const ratingAverage = ratingTotal > 0
        ? Object.entries(ratingDistribution).reduce((s, [k, n]) => s + Number(k) * n, 0) / ratingTotal
        : 0;

    // ──── Analytics: track product view + time spent ────
    const viewStartRef = useRef<number>(0);

    useEffect(() => {
        if (!product) return;
        viewStartRef.current = Date.now();
        analytics.trackProductView(
            product.id,
            product.name,
            product.category,
            product.salePrice != null && product.salePrice < product.price
                ? product.salePrice
                : product.price,
            window.location.href
        );
        return () => {
            // Track time spent on product page when leaving
            if (viewStartRef.current > 0) {
                const durationMs = Date.now() - viewStartRef.current;
                const durationSec = Math.round(durationMs / 1000);
                if (durationSec >= 2) {
                    analytics.track("page_view", {
                        productId: product.id,
                        productName: product.name,
                        category: product.category,
                        durationSeconds: durationSec,
                        type: "product_detail_duration",
                    });
                }
            }
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [product?.id]);

    useEffect(() => {
        if (initialProduct) {
            if (typeof window !== 'undefined' && initialProduct) {
                const viewed = localStorage.getItem("recentlyViewed");
                const viewedIds = viewed ? JSON.parse(viewed) : [];
                const newViewed = [
                    initialProduct.id,
                    ...viewedIds.filter((id: string) => String(id) !== String(initialProduct.id))
                ].slice(0, 10);
                localStorage.setItem("recentlyViewed", JSON.stringify(newViewed));
            }
            return;
        }

        const fetchProduct = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const res = await fetch(`/api/products/${slug}`);
                if (res.ok) {
                    const data = await res.json();
                    setProduct(data);
                    if (typeof window !== 'undefined') {
                        const viewed = localStorage.getItem("recentlyViewed");
                        const viewedIds = viewed ? JSON.parse(viewed) : [];
                        const newViewed = [data.id, ...viewedIds.filter((id: string) => id !== data.id)].slice(0, 10);
                        localStorage.setItem("recentlyViewed", JSON.stringify(newViewed));
                    }
                } else if (res.status === 404) {
                    setError("not_found");
                    setTimeout(() => router.push("/products"), 2000);
                } else {
                    setError("load_error");
                }
            } catch (error) {
                logger.error("Failed to fetch product", error as Error, { context: "product-detail", slug });
                setError("network_error");
            } finally {
                setIsLoading(false);
            }
        };

        const fetchRelated = async () => {
            try {
                const res = await fetch(`/api/products/${slug}/related`);
                if (res.ok) {
                    const data = await res.json();
                    setRelatedProducts(data);
                }
            } catch (error) {
                logger.warn("Failed to fetch related products", { context: 'product-detail-page', error: error as Error });
            }
        };

        if (slug) {
            fetchProduct();
            fetchRelated();
        }
    }, [slug, router, initialProduct]);

    // ──── Highlight the section tab for the section in view ────
    useEffect(() => {
        if (!product || typeof window === "undefined") return;
        const ids = ["description", "specifications", "reviews", "qa"];
        let frame = 0;
        const update = () => {
            frame = 0;
            const line = window.innerHeight * 0.3;
            let current = "description";
            for (const id of ids) {
                const el = document.getElementById(id);
                if (el && el.getBoundingClientRect().top <= line) current = id;
            }
            setActiveSection(current);
        };
        const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", onScroll);
            if (frame) cancelAnimationFrame(frame);
        };
    }, [product]);

    // Pre-select the first available variant so the shown price, the cart line and checkout agree
    useEffect(() => {
        if (!product?.variants?.length) { setSelectedVariant(null); return; }
        setSelectedVariant((prev) => prev ?? product.variants!.find((v) => v.isActive && v.stock > 0) ?? null);
    }, [product]);

    const getCurrentPrice = () => {
        if (!product) return 0;
        const hasSalePrice = product.salePrice != null && product.salePrice < product.price;
        const basePrice = (hasSalePrice ? product.salePrice : product.price) ?? product.price;
        const variantAdjustment = selectedVariant?.priceAdjustment || 0;
        return basePrice + variantAdjustment;
    };

    const getCurrentInventory = () => {
        if (selectedVariant) return selectedVariant.stock;
        return product?.inventory || 0;
    };

    const getOriginalPrice = () => {
        if (!product) return 0;
        const current = getCurrentPrice();
        const adj = selectedVariant?.priceAdjustment || 0;
        if (product.originalPrice != null && product.originalPrice + adj > current) return product.originalPrice + adj;
        const hasSalePrice = product.salePrice != null && product.salePrice < product.price;
        return hasSalePrice ? product.price + adj : current;
    };

    const hasDiscount = () => getOriginalPrice() > getCurrentPrice();
    const getDiscountPercent = () => {
        if (!hasDiscount()) return 0;
        return Math.round(((getOriginalPrice() - getCurrentPrice()) / getOriginalPrice()) * 100);
    };

    const buildCartItem = () => {
        if (!product) return null;
        const currentPrice = getCurrentPrice();
        const currentInventory = getCurrentInventory();
        if (currentInventory === 0) { toast.error(t("shop.productOutOfStock")); return null; }
        const onSale = hasDiscount();
        return {
            productId: Number(product.id),
            variantId: selectedVariant ? Number(selectedVariant.id) : undefined,
            slug: product.slug || undefined,
            name: product.name + (selectedVariant ? ` - ${(selectedVariant.weight || selectedVariant.flavor) || ''}` : ''),
            nameEn: (product.nameEn || product.name) + (selectedVariant ? ` - ${(selectedVariant.weightEn || selectedVariant.weight || selectedVariant.flavorEn || selectedVariant.flavor) || ''}` : ''),
            price: currentPrice,
            originalPrice: onSale ? getOriginalPrice() : undefined,
            salePrice: onSale ? currentPrice : undefined,
            isOnSale: onSale,
            image: product.image || undefined,
            quantity,
            inventory: currentInventory,
            category: product.category ?? undefined,
        };
    };

    const handleAddToCart = () => {
        const item = buildCartItem();
        if (!item) return;
        setIsAddingToCart(true);
        addItem(item);
        setTimeout(() => setIsAddingToCart(false), 500);
    };

    const handleBuyNow = () => {
        const item = buildCartItem();
        if (!item) return;
        sessionStorage.setItem("buyNowItem", JSON.stringify(item));
        router.push("/checkout?buyNow=true");
    };

    const handleShare = async () => {
        const url = window.location.href;
        try {
            if (navigator.share) {
                await navigator.share({
                    title: (language === "en" && product?.nameEn) || product?.name,
                    text: (language === "en" && product?.descriptionEn) || product?.description,
                    url,
                });
            } else {
                await navigator.clipboard.writeText(url);
                toast.success(t("shop.linkCopied"));
            }
        } catch (error) {
            if (error instanceof Error && error.name !== 'AbortError') {
                toast.error(t("shop.shareError"));
            }
        }
    };

    if (isLoading) return <LoadingState fullPage text={t("shop.loadingProduct")} />;

    if (error || !product) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center bg-slate-50 px-4">
                <ErrorState
                    title={isVi ? "Rất tiếc!" : "Oops!"}
                    message={
                        error === "not_found" ? t("shop.productNotFound") :
                        error === "load_error" ? t("shop.errorLoadingProduct") :
                        error === "network_error" ? t("shop.errorTryAgain") :
                        error || t("shop.productNotFound")
                    }
                    onRetry={() => window.location.reload()}
                    retryLabel={isVi ? "Thử lại" : "Retry"}
                    className="max-w-md bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
                />
            </div>
        );
    }

    const localizedCategory = (language === "en" && product.categoryRel?.nameEn)
        ? product.categoryRel.nameEn
        : (product.categoryRel?.name
            || (t(`categories.${product.category}` as any) !== `categories.${product.category}` ? t(`categories.${product.category}` as any) : product.category));
    const localizedName = language === "en" && product.nameEn ? product.nameEn : product.name;
    // The other-language name helps customers who know the dish by its Vietnamese (or English) name.
    const secondaryName = language === "en"
        ? (product.nameEn && product.nameEn !== product.name ? product.name : null)
        : (product.nameEn && product.nameEn !== product.name ? product.nameEn : null);
    const localizedDescription = language === "en" && product.descriptionEn ? product.descriptionEn : product.description;
    const localizedWeight = language === "en" && product.weightEn ? product.weightEn : product.weight;

    const inventory = getCurrentInventory();
    const inStock = inventory > 0;
    const currentPrice = getCurrentPrice();
    const lineTotal = currentPrice * quantity;
    const freeShipReached = lineTotal >= FREE_SHIPPING_THRESHOLD_USD;
    const freeShipPct = Math.min((lineTotal / FREE_SHIPPING_THRESHOLD_USD) * 100, 100);
    const specs = product.specifications ?? [];
    const isWishlisted = isInWishlist(product.id);
    const showCountdown = Boolean(product.isFlashSale && product.saleEndAt);

    const galleryImages = (() => {
        const gallery = [...(product.images || [])]
            .filter(img => img.imageUrl && img.imageUrl.trim() !== '')
            .map(img => ({ ...img, altText: (language === "en" && img.altTextEn) ? img.altTextEn : (img.altText || localizedName) }));
        if (product.image) {
            const mainImageInGallery = gallery.find(img => img.imageUrl === product.image);
            if (!mainImageInGallery) {
                gallery.unshift({ id: -1, imageUrl: product.image, altText: localizedName, order: -1, isPrimary: true });
            } else {
                gallery.sort((a) => (a.imageUrl === product.image ? -1 : 1));
            }
        }
        return gallery;
    })();

    const sectionTabs = [
        { id: "description", label: isVi ? "Mô tả" : "Description" },
        ...(specs.length > 0 ? [{ id: "specifications", label: isVi ? "Thông số" : "Specifications" }] : []),
        { id: "reviews", label: isVi ? `Đánh giá (${ratingTotal})` : `Reviews (${ratingTotal})` },
        { id: "qa", label: isVi ? "Hỏi đáp" : "Q&A" },
    ];

    const trustItems = [
        { icon: Truck, label: isVi ? "Giao hàng toàn nước Mỹ" : "Ships across the USA", href: "/policies/shipping" },
        { icon: RotateCcw, label: isVi ? "Đổi trả theo chính sách" : "Returns per our policy", href: "/policies/return" },
        { icon: Lock, label: isVi ? "Thanh toán an toàn" : "Secure checkout", href: null },
        { icon: MapPin, label: isVi ? "Đặc sản Việt Nam" : "Vietnamese specialty", href: null },
    ];

    return (
        <div className="min-h-screen bg-slate-50 pb-12 selection:bg-emerald-100 selection:text-emerald-900">
            {/* Product + BreadcrumbList JSON-LD are rendered once, server-side, in page.tsx */}

            <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6 pb-24 lg:pb-8">
                {/* Breadcrumbs */}
                <nav aria-label={isVi ? "Đường dẫn" : "Breadcrumb"} className="mb-3">
                    <ol className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
                        <li><Link href="/" className="rounded hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">{isVi ? "Trang chủ" : "Home"}</Link></li>
                        <li aria-hidden><ChevronRight className="h-3.5 w-3.5" /></li>
                        <li><Link href="/products" className="rounded hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">{isVi ? "Sản phẩm" : "Products"}</Link></li>
                        <li aria-hidden className="hidden sm:block"><ChevronRight className="h-3.5 w-3.5" /></li>
                        <li className="hidden sm:block">
                            <Link href={`/products?category=${encodeURIComponent(product.category)}`} className="rounded hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">{localizedCategory}</Link>
                        </li>
                        <li aria-hidden><ChevronRight className="h-3.5 w-3.5" /></li>
                        <li className="min-w-0 truncate font-medium text-slate-800" aria-current="page">{localizedName}</li>
                    </ol>
                </nav>

                {/* ══════════ MAIN: Gallery + Buy box ══════════ */}
                <div className="grid grid-cols-1 gap-5 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm md:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
                    {/* Gallery */}
                    <div className="relative">
                        {galleryImages.length > 0 ? (
                            <ImageGallery images={galleryImages} productName={localizedName} />
                        ) : (
                            <div className="flex aspect-square items-center justify-center rounded-2xl bg-slate-50 ring-1 ring-slate-200/70">
                                <ShoppingBag className="h-16 w-16 text-slate-200" aria-hidden />
                            </div>
                        )}

                        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col items-start gap-2 sm:left-4 sm:top-4">
                            {hasDiscount() && (
                                <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-bold text-white shadow-sm">
                                    -{getDiscountPercent()}%
                                </span>
                            )}
                            {product.isFlashSale && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-bold text-white shadow-sm">
                                    <Zap className="h-3.5 w-3.5 fill-amber-300 text-amber-300" aria-hidden />
                                    Flash sale
                                </span>
                            )}
                        </div>

                        {!inStock && (
                            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex aspect-square items-center justify-center rounded-2xl bg-white/60 backdrop-blur-[2px]">
                                <span className="rounded-full bg-slate-900 px-4 py-1.5 text-sm font-bold text-white">{t("shop.outOfStock")}</span>
                            </div>
                        )}
                    </div>

                    {/* Buy box */}
                    <div className="lg:sticky lg:top-24 lg:self-start">
                        <div className="flex items-start justify-between gap-4">
                            <Link
                                href={`/products?category=${encodeURIComponent(product.category)}`}
                                className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/70 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                            >
                                {localizedCategory}
                            </Link>
                            <div className="flex shrink-0 items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (isWishlisted) analytics.trackRemoveFromWishlist(product.id, product.name, product.category);
                                        else analytics.trackAddToWishlist(product.id, product.name, product.category);
                                        toggleWishlist(product.id);
                                    }}
                                    aria-label={isWishlisted ? (isVi ? "Bỏ khỏi yêu thích" : "Remove from wishlist") : (isVi ? "Thêm vào yêu thích" : "Add to wishlist")}
                                    aria-pressed={isWishlisted}
                                    className={`flex h-9 w-9 items-center justify-center rounded-full ring-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                                        isWishlisted ? "bg-rose-50 text-rose-600 ring-rose-200" : "bg-white text-slate-500 ring-slate-200 hover:text-rose-600"
                                    }`}
                                >
                                    <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
                                </button>
                                <button
                                    type="button"
                                    onClick={handleShare}
                                    aria-label={isVi ? "Chia sẻ sản phẩm" : "Share product"}
                                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-500 ring-1 ring-slate-200 transition-colors hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                >
                                    <Share2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        <h1 className="mt-3 text-xl md:text-2xl font-extrabold leading-snug tracking-tight text-slate-900">
                            {localizedName}
                        </h1>
                        {secondaryName && (
                            <p className="mt-1 text-sm text-slate-500" lang={language === "en" ? "vi" : "en"}>{secondaryName}</p>
                        )}

                        {/* Rating + sold */}
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                            {ratingTotal > 0 ? (
                                <a href="#reviews" className="group inline-flex items-center gap-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
                                    <span className="inline-flex items-center gap-0.5" aria-hidden>
                                        {[1, 2, 3, 4, 5].map((i) => (
                                            <Star key={i} className={`h-4 w-4 ${i <= Math.round(ratingAverage) ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}`} />
                                        ))}
                                    </span>
                                    <span className="font-semibold text-slate-900">{ratingAverage.toFixed(1)}</span>
                                    <span className="text-slate-500 underline-offset-2 group-hover:underline">
                                        {isVi ? `${ratingTotal} đánh giá` : `${ratingTotal} review${ratingTotal === 1 ? "" : "s"}`}
                                    </span>
                                </a>
                            ) : (
                                <a href="#reviews" className="text-slate-500 underline-offset-2 hover:underline">{isVi ? "Chưa có đánh giá" : "No reviews yet"}</a>
                            )}
                            {(product.soldCount ?? 0) > 0 && (
                                <span className="text-slate-500">
                                    {isVi ? "Đã bán" : "Sold"} <span className="font-semibold text-slate-800">{product.soldCount!.toLocaleString(isVi ? "vi-VN" : "en-US")}</span>
                                </span>
                            )}
                            {localizedWeight && (
                                <span className="text-slate-500">
                                    {isVi ? "Khối lượng" : "Net weight"} <span className="font-semibold text-slate-800">{localizedWeight}</span>
                                </span>
                            )}
                        </div>

                        {/* Price */}
                        <div className="mt-4 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
                            {product.isFlashSale && (
                                <div className="-mx-4 -mt-4 mb-3 flex flex-wrap items-center justify-between gap-2 rounded-t-2xl bg-gradient-to-r from-rose-600 to-orange-500 px-4 py-2 text-white">
                                    <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                                        <Zap className="h-4 w-4 fill-amber-200 text-amber-200" aria-hidden />
                                        {isVi ? "Flash sale đang diễn ra" : "Flash sale is on"}
                                    </span>
                                    {showCountdown && (
                                        <span className="inline-flex items-center gap-2 text-xs font-medium">
                                            {isVi ? "Kết thúc sau" : "Ends in"}
                                            <FlashSaleCountdown endDate={product.saleEndAt!} compact />
                                        </span>
                                    )}
                                </div>
                            )}
                            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                                <span className="text-2xl md:text-3xl font-extrabold tracking-tight text-rose-600">
                                    {formatPrice(currentPrice)}
                                </span>
                                {hasDiscount() && (
                                    <>
                                        <span className="text-base text-slate-400 line-through">
                                            <span className="sr-only">{isVi ? "Giá gốc" : "Original price"} </span>
                                            {formatPrice(getOriginalPrice())}
                                        </span>
                                        <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-600">
                                            -{getDiscountPercent()}%
                                        </span>
                                    </>
                                )}
                            </div>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                                {hasDiscount() && (
                                    <span className="font-medium text-emerald-700">
                                        {isVi ? "Tiết kiệm" : "You save"} {formatPrice(getOriginalPrice() - currentPrice)}
                                    </span>
                                )}
                                <span className="text-slate-500" title={isVi ? "Quy đổi tham khảo, thanh toán bằng USD" : "Reference conversion; you pay in USD"}>
                                    {formatVndEquivalent(currentPrice)}
                                </span>
                            </div>
                        </div>

                        {/* Variants */}
                        {product.variants && product.variants.length > 0 && (
                            <div className="mt-4">
                                <VariantSelector
                                    variants={product.variants}
                                    basePrice={getCurrentPrice() - (selectedVariant?.priceAdjustment || 0)}
                                    selectedVariant={selectedVariant}
                                    onVariantChange={(variant) => { setSelectedVariant(variant); setQuantity(1); }}
                                />
                            </div>
                        )}

                        {/* Quantity + stock */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-medium text-slate-900">{t("common.quantity")}</p>
                                <p className={`mt-0.5 inline-flex items-center gap-1.5 text-sm ${inStock ? "text-emerald-700" : "text-rose-700"}`}>
                                    <span className={`h-2 w-2 rounded-full ${inStock ? "bg-emerald-500" : "bg-rose-500"}`} aria-hidden />
                                    {inStock
                                        ? (isVi ? `Còn hàng · ${inventory} ${t("shop.available")}` : `In stock · ${inventory} ${t("shop.available")}`)
                                        : t("shop.outOfStock")}
                                </p>
                            </div>
                            <QuantitySelector value={quantity} min={1} max={Math.max(inventory, 1)} onChange={setQuantity} size="md" disabled={!inStock} />
                        </div>

                        {/* CTAs */}
                        <div id={CTA_ID} className="mt-4 grid grid-cols-2 gap-2.5">
                            <button
                                type="button"
                                onClick={handleAddToCart}
                                disabled={!inStock || isAddingToCart}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-white px-3 text-sm sm:px-5 sm:text-base font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isAddingToCart ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ShoppingCart className="h-4 w-4" aria-hidden />}
                                {t("shop.addToCart")}
                            </button>
                            <button
                                type="button"
                                onClick={handleBuyNow}
                                disabled={!inStock}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-3 text-sm sm:px-5 sm:text-base font-semibold text-white shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Zap className="h-4 w-4 fill-amber-300 text-amber-300" aria-hidden />
                                {t("shop.buyNow")}
                            </button>
                        </div>

                        {/* Free shipping progress */}
                        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3">
                            <div className="flex items-center gap-2 text-sm">
                                <Truck className={`h-4 w-4 shrink-0 ${freeShipReached ? "text-emerald-600" : "text-slate-500"}`} aria-hidden />
                                {freeShipReached ? (
                                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                                        <Check className="h-4 w-4" aria-hidden />
                                        {t("cart.freeShipping")}
                                    </span>
                                ) : (
                                    <span className="text-slate-700">
                                        {t("cart.addMoreForFreeShip").replace("{amount}", formatPrice(FREE_SHIPPING_THRESHOLD_USD - lineTotal))}
                                    </span>
                                )}
                            </div>
                            {!freeShipReached && (
                                <div
                                    className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"
                                    role="progressbar"
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-valuenow={Math.round(freeShipPct)}
                                    aria-label={isVi ? "Tiến độ miễn phí vận chuyển" : "Free shipping progress"}
                                >
                                    <div style={{ width: `${freeShipPct}%` }} className="h-full rounded-full bg-emerald-500 transition-[width] duration-500" />
                                </div>
                            )}
                            <p className="mt-2 text-xs text-slate-500">
                                {isVi
                                    ? `Miễn phí vận chuyển nội địa Mỹ cho đơn từ ${formatPrice(FREE_SHIPPING_THRESHOLD_USD)}.`
                                    : `Free U.S. shipping on orders of ${formatPrice(FREE_SHIPPING_THRESHOLD_USD)} or more.`}
                            </p>
                        </div>

                        {/* Trust row */}
                        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-600">
                            {trustItems.map((item) => {
                                const content = (
                                    <>
                                        <item.icon className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden />
                                        <span>{item.label}</span>
                                    </>
                                );
                                return (
                                    <li key={item.label}>
                                        {item.href ? (
                                            <Link href={item.href} className="inline-flex items-center gap-2 rounded underline-offset-2 hover:text-emerald-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
                                                {content}
                                            </Link>
                                        ) : (
                                            <span className="inline-flex items-center gap-2">{content}</span>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>

                {/* ══════════ SECTION NAV ══════════ */}
                <nav
                    aria-label={isVi ? "Thông tin sản phẩm" : "Product information"}
                    style={{ top: "var(--lf-navbar-offset, 0px)" }}
                    className="sticky z-30 mt-6 md:mt-8 rounded-2xl border border-slate-100 bg-white/95 px-4 shadow-sm backdrop-blur md:px-5"
                >
                    <ul className="flex gap-6 overflow-x-auto text-sm [scrollbar-width:none]">
                        {sectionTabs.map((tab) => {
                            const active = activeSection === tab.id;
                            return (
                                <li key={tab.id}>
                                    <a
                                        href={`#${tab.id}`}
                                        aria-current={active ? "true" : undefined}
                                        className={`-mb-px block whitespace-nowrap border-b-2 py-3 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 ${
                                            active ? "border-emerald-600 text-emerald-700" : "border-transparent text-slate-500 hover:text-slate-900"
                                        }`}
                                    >
                                        {tab.label}
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                {/* ══════════ DESCRIPTION ══════════ */}
                <section id="description" aria-labelledby="description-title" className="scroll-mt-16 mt-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm md:p-5">
                    <h2 id="description-title" className="mb-4 text-lg md:text-xl font-extrabold uppercase tracking-wide text-slate-800">
                        {t("shop.productDescription")}
                    </h2>
                    <div className="max-w-4xl">
                        <ProductDescription text={localizedDescription} isVietnamese={isVi} />
                    </div>
                </section>

                {/* ══════════ SPECIFICATIONS ══════════ */}
                {specs.length > 0 && (
                    <section id="specifications" aria-labelledby="specs-title" className="scroll-mt-16 mt-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm md:p-5">
                        <h2 id="specs-title" className="mb-4 text-lg md:text-xl font-extrabold uppercase tracking-wide text-slate-800">
                            {isVi ? "Thông số sản phẩm" : "Specifications"}
                        </h2>
                        <dl className="max-w-3xl divide-y divide-slate-100 rounded-xl border border-slate-100 bg-white px-4">
                            {specs.map((spec) => (
                                <div key={spec.id} className="grid grid-cols-[minmax(8rem,35%)_1fr] gap-4 py-2.5 text-sm">
                                    <dt className="text-slate-500">{language === "en" && spec.keyEn ? spec.keyEn : spec.key}</dt>
                                    <dd className="font-medium text-slate-900">{language === "en" && spec.valueEn ? spec.valueEn : spec.value}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                )}

                {/* ══════════ COMBOS (frequently bought together + mix & match) ══════════ */}
                <div className="mt-6 md:mt-8">
                    <ComboRecommendation key={product.id} productId={product.id} limit={3} />
                </div>

                {/* ══════════ REVIEWS ══════════ */}
                <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-16 mt-6 md:mt-8 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm md:p-5">
                    <div className="mb-4">
                        <h2 id="reviews-title" className="text-lg md:text-xl font-extrabold uppercase tracking-wide text-slate-800">{t("shop.customerReviews")}</h2>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                            <Info className="h-4 w-4" aria-hidden />
                            {isVi
                                ? "Chỉ khách đã mua và nhận hàng mới có thể viết đánh giá. Đánh giá được duyệt trước khi hiển thị."
                                : "Only customers who bought and received this product can write a review. Reviews are moderated before they appear."}
                        </p>
                    </div>
                    <ProductReviews
                        key={product.id}
                        productId={product.id}
                        initialReviews={(product.reviews ?? []).map((r) => ({ ...r, isVerifiedPurchase: r.isVerifiedPurchase === true }))}
                        distribution={ratingDistribution}
                        isVietnamese={isVi}
                        action={
                            <WriteReviewButton
                                productId={product.id}
                                productName={localizedName}
                                productImage={product.image || undefined}
                            />
                        }
                        summarySlot={ratingTotal > 0 ? <ReviewSummaryAI productId={product.id} /> : null}
                    />
                </section>

                {/* ══════════ Q&A ══════════ */}
                {product.slug && <ProductQA productSlug={product.slug} productName={localizedName} />}

                {/* ══════════ RELATED PRODUCTS ══════════ */}
                {relatedProducts.length > 0 && (
                    <section aria-labelledby="related-title" className="mt-6 md:mt-8">
                        <div className="mb-4 flex items-center justify-between gap-4">
                            <h2 id="related-title" className="text-lg md:text-xl font-extrabold uppercase tracking-wide text-slate-800">{t("shop.youMayAlsoLike")}</h2>
                            <Link href={`/products?category=${encodeURIComponent(product.category)}`} className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:border-emerald-200 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
                                {t("common.viewAll")}
                                <ChevronRight className="h-4 w-4" aria-hidden />
                            </Link>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                            {relatedProducts.map((rp) => (
                                <ProductCard key={rp.id} product={rp} />
                            ))}
                        </div>
                    </section>
                )}

                {/* ══════════ RECENTLY VIEWED ══════════ */}
                <div className="mt-6 md:mt-8">
                    <RecentlyViewed excludeId={product.id} embedded />
                </div>
            </div>

            <StickyBuyBar
                productName={localizedName}
                price={currentPrice}
                originalPrice={hasDiscount() ? getOriginalPrice() : undefined}
                inStock={inStock}
                isAddingToCart={isAddingToCart}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
                t={t}
                watchElementId={CTA_ID}
            />
        </div>
    );
}
