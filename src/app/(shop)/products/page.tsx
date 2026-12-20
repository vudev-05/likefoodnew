"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useState, useEffect, useCallback, useRef, useMemo, Suspense } from "react";
import Link from "next/link";
import { Search, ChevronUp, Loader2, X, Filter } from "lucide-react";
import { formatPrice } from "@/lib/currency";
import { useDebounce } from "@/hooks/useDebounce";
import { useSearchParams, useRouter } from "next/navigation";
import { tracking } from "@/lib/tracking";
import { prefetchCommonRoutes } from "@/lib/prefetch";
import type { Product, ProductSearchHint } from "@/types/product";
import { logger } from "@/lib/logger";
import { useLanguage } from "@/lib/i18n/context";
import { motion, AnimatePresence } from "framer-motion";

// Sub-components
import FilterSidebar from "@/components/products/FilterSidebar";
import SortBar from "@/components/products/SortBar";
import ActiveFiltersBar from "@/components/products/ActiveFiltersBar";
import ProductGrid from "@/components/products/ProductGrid";

type DbCategory = { id: string; name: string; nameEn: string | null; slug: string };

// The selected category is always kept as its slug (state + URL + API); names are labels only.
// Fallback list (used when /api/categories is unavailable) mirrors prisma/seed-categories.ts.
const FALLBACK_CATEGORIES: DbCategory[] = [
    { id: "ca-kho", slug: "ca-kho", name: "Cá khô", nameEn: "Dried Fish" },
    { id: "tom-muc-kho", slug: "tom-muc-kho", name: "Tôm & Mực khô", nameEn: "Dried Shrimp & Squid" },
    { id: "trai-cay-say", slug: "trai-cay-say", name: "Trái cây sấy", nameEn: "Dried Fruits" },
    { id: "tra-banh-mut", slug: "tra-banh-mut", name: "Trà & Bánh mứt", nameEn: "Tea & Confectionery" },
    { id: "gia-vi-viet", slug: "gia-vi-viet", name: "Gia vị Việt", nameEn: "Vietnamese Spices" },
    { id: "do-an-vat", slug: "do-an-vat", name: "Đồ ăn vặt", nameEn: "Snacks" },
];

// Old slugs still found in bookmarks/links → current slugs
const LEGACY_CATEGORY_SLUGS: Record<string, string> = {
    "muc-kho": "tom-muc-kho",
    "banh-mut": "tra-banh-mut",
    "gia-vi": "gia-vi-viet",
};

// Aliases understood by /api/products that are not rows in the category table
const SPECIAL_CATEGORY_LABELS: Record<string, { vi: string; en: string }> = {
    gifts: { vi: "Quà tặng", en: "Gifts" },
    seafood: { vi: "Hải sản khô", en: "Dried seafood" },
};

const ALL_CATEGORY_LABELS = new Set(["Tất cả", "Tất cả danh mục", "All", "All Categories"]);

function ProductCatalogContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { t, language } = useLanguage();
    const querySearch = searchParams.get("search") || "";

    // Dynamic categories from DB (admin panel Category model)
    const [dbCategories, setDbCategories] = useState<DbCategory[]>([]);
    useEffect(() => {
        fetch('/api/categories')
            .then(r => r.ok ? r.json() : [])
            .then((data: unknown) => {
                if (Array.isArray(data) && data.length > 0) setDbCategories(data as DbCategory[]);
            })
            .catch(() => {});
    }, []);

    const categoryList = dbCategories.length > 0 ? dbCategories : FALLBACK_CATEGORIES;

    // Options shown in the sidebar: value = slug ("" = all), label = localized name
    const categoryOptions = useMemo(() => [
        { value: "", label: t("shopPage.allCategories") },
        ...categoryList.map(c => ({ value: c.slug, label: language === "en" && c.nameEn ? c.nameEn : c.name })),
    ], [categoryList, language, t]);

    // Normalize anything a link may carry (slug, VI/EN name, legacy slug) to a slug
    const toCategorySlug = useCallback((raw: string | null | undefined): string => {
        const value = (raw || "").trim();
        if (!value || ALL_CATEGORY_LABELS.has(value)) return "";
        if (LEGACY_CATEGORY_SLUGS[value]) return LEGACY_CATEGORY_SLUGS[value];
        const match = categoryList.find(c => c.slug === value || c.name === value || c.nameEn === value);
        return match ? match.slug : value;
    }, [categoryList]);

    const categoryLabel = useCallback((slug: string): string => {
        if (!slug) return t("shopPage.allCategories");
        const match = categoryList.find(c => c.slug === slug);
        if (match) return language === "en" && match.nameEn ? match.nameEn : match.name;
        const special = SPECIAL_CATEGORY_LABELS[slug];
        if (special) return language === "en" ? special.en : special.vi;
        return slug;
    }, [categoryList, language, t]);



    const SORT_OPTIONS = [
        { value: "newest", label: t("shopPage.sortNewest") },
        { value: "best-selling", label: t("shopPage.sortBestSelling") },
        { value: "top-rated", label: t("shopPage.sortTopRated") },
        { value: "price-asc", label: t("shopPage.sortPriceAsc") },
        { value: "price-desc", label: t("shopPage.sortPriceDesc") },
        { value: "name", label: t("shopPage.sortNameAZ") },
    ];
    const queryCategory = searchParams.get("category") || "";
    const queryFeatured = searchParams.get("featured") === "true";
    const queryTags = searchParams.get("tags") || searchParams.get("tag") || "";
    const queryMinPrice = searchParams.get("minPrice") || "";
    const queryMaxPrice = searchParams.get("maxPrice") || "";

    const queryRatingGte = searchParams.get("rating_gte");
    const queryInStock = searchParams.get("in_stock");
    const querySort = searchParams.get("sort") || "newest";
    const queryPage = (() => {
        const raw = searchParams.get("page");
        const num = raw ? parseInt(raw, 10) : 1;
        return Number.isNaN(num) || num < 1 ? 1 : num;
    })();

    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Search hints & recent searches
    const [searchHints, setSearchHints] = useState<ProductSearchHint[]>([]);
    const [showSearchHints, setShowSearchHints] = useState(false);
    const [recentSearches, setRecentSearches] = useState<string[]>([]);
    const [voucherFlags, setVoucherFlags] = useState<{ hasVoucher: boolean; hasFreeship: boolean }>({
        hasVoucher: false,
        hasFreeship: false,
    });

    // Filters
    const [searchQuery, setSearchQuery] = useState(querySearch);
    // Category slug ("" = all categories)
    const [selectedCategory, setSelectedCategory] = useState(() => toCategorySlug(queryCategory));
    const [featuredOnly, setFeaturedOnly] = useState(queryFeatured);
    const [tagFilter, setTagFilter] = useState(queryTags);
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [sort, setSort] = useState("newest");

    const [minRating, setMinRating] = useState<number>(0);
    const [inStockOnly, setInStockOnly] = useState(false);
    const [freeShippingOnly, setFreeShippingOnly] = useState(false);

    // Pagination
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    // UI States
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [showScrollTop, setShowScrollTop] = useState(false);
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const [itemsPerPage, setItemsPerPage] = useState(24);

    // Show/hide scroll-to-top button
    useEffect(() => {
        const handleScroll = () => setShowScrollTop(window.scrollY > 600);
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Debounce search query and price inputs
    const debouncedSearch = useDebounce(searchQuery, 500);
    const debouncedMinPrice = useDebounce(minPrice, 600);
    const debouncedMaxPrice = useDebounce(maxPrice, 600);

    // Track previous filter values to detect actual changes (for page reset)
    const prevFiltersRef = useRef<string>("");
    // Ref to read current page without adding to effect deps
    const pageRef = useRef(page);
    pageRef.current = page;

    // Prefetch common routes on mount for better performance
    useEffect(() => {
        prefetchCommonRoutes(router);
    }, [router]);

    // Load recent searches from localStorage on mount
    useEffect(() => {
        if (typeof window === "undefined") return;
        try {
            const stored = window.localStorage.getItem("lf_recent_searches");
            if (stored) {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed)) {
                    setRecentSearches(parsed.slice(0, 8));
                }
            }
        } catch {
            // ignore
        }
    }, []);

    // Fetch active voucher flags once (best-effort)
    useEffect(() => {
        let active = true;
        const run = async () => {
            try {
                const [allRes, shipRes] = await Promise.all([
                    fetch("/api/vouchers?category=all"),
                    fetch("/api/vouchers?category=shipping"),
                ]);
                const all = allRes.ok ? await allRes.json() : [];
                const ship = shipRes.ok ? await shipRes.json() : [];
                if (!active) return;
                setVoucherFlags({
                    hasVoucher: Array.isArray(all) && all.length > 0,
                    hasFreeship: Array.isArray(ship) && ship.length > 0,
                });
            } catch {
                // ignore
            }
        };
        run();
        return () => {
            active = false;
        };
    }, []);

    // Ref to prevent "Sync URL from state" overwriting the URL with stale state
    // immediately after a URL-driven navigation (race condition fix)
    const skipNextUrlSync = useRef(false);
    // Ref to ensure "Load recent filters" only runs once on mount
    const hasLoadedFiltersRef = useRef(false);
    // AbortController ref for cancelling stale fetch requests
    const abortControllerRef = useRef<AbortController | null>(null);

    // Sync local state from URL query (deep link + back/forward)
    useEffect(() => {
        skipNextUrlSync.current = true;
        setSearchQuery(querySearch);
        setSelectedCategory(toCategorySlug(queryCategory));
        setFeaturedOnly(queryFeatured);
        setTagFilter(queryTags);
        setMinPrice(queryMinPrice);
        setMaxPrice(queryMaxPrice);

        setMinRating(queryRatingGte ? Number(queryRatingGte) || 0 : 0);
        setInStockOnly(queryInStock === "true");
        setSort(querySort || "newest");
        setPage(queryPage);
    }, [
        querySearch,
        queryCategory,
        queryFeatured,
        queryTags,
        queryMinPrice,
        queryMaxPrice,

        queryRatingGte,
        queryInStock,
        querySort,
        queryPage,
        toCategorySlug,
    ]);

    // Sync URL from state (full filter/sort/page)
    useEffect(() => {
        // Skip once after URL→state sync to avoid overwriting the URL with stale state
        if (skipNextUrlSync.current) {
            skipNextUrlSync.current = false;
            return;
        }

        const params = new URLSearchParams();

        if (debouncedSearch) params.set("search", debouncedSearch);
        if (selectedCategory) params.set("category", selectedCategory);
        if (featuredOnly) params.set("featured", "true");
        if (tagFilter) params.set("tags", tagFilter);
        if (debouncedMinPrice) params.set("minPrice", debouncedMinPrice);
        if (debouncedMaxPrice) params.set("maxPrice", debouncedMaxPrice);

        if (minRating) params.set("rating_gte", minRating.toString());
        if (inStockOnly) params.set("in_stock", "true");
        if (freeShippingOnly) params.set("free_shipping", "true");
        if (sort && sort !== "newest") params.set("sort", sort);
        if (page > 1) params.set("page", page.toString());

        const newQuery = params.toString();
        // Normalize comparison: decode both to avoid %20 vs + encoding mismatch
        const normalizeQuery = (q: string) => new URLSearchParams(q).toString();
        if (normalizeQuery(newQuery) === normalizeQuery(searchParams.toString())) return;

        router.push(newQuery ? `/products?${newQuery}` : "/products", { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        debouncedSearch,
        selectedCategory,
        featuredOnly,
        tagFilter,
        debouncedMinPrice,
        debouncedMaxPrice,

        minRating,
        inStockOnly,
        freeShippingOnly,
        sort,
        page,
        router,
        searchParams,
    ]);

    // Fetch products from API
    const fetchProducts = useCallback(async (overridePage?: number) => {
        // Cancel any in-flight request to prevent stale responses overwriting newer ones
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        const controller = new AbortController();
        abortControllerRef.current = controller;

        setIsLoading(true);
        setError(null);

        const currentPage = overridePage ?? pageRef.current;

        try {
            const params = new URLSearchParams();

            if (debouncedSearch) params.append("search", debouncedSearch);
            // The API resolves the category by slug (also id/name)
            if (selectedCategory) params.append("category", selectedCategory);
            if (featuredOnly) params.append("featured", "true");
            if (tagFilter) params.append("tags", tagFilter);
            if (debouncedMinPrice) params.append("minPrice", debouncedMinPrice);
            if (debouncedMaxPrice) params.append("maxPrice", debouncedMaxPrice);

            // Param names expected by productQuerySchema (/api/products)
            if (minRating) params.append("ratingGte", minRating.toString());
            if (inStockOnly) params.append("inStock", "true");
            if (freeShippingOnly) params.append("freeShipping", "true");
            params.append("sort", sort);
            params.append("page", currentPage.toString());
            params.append("limit", itemsPerPage.toString());

            const res = await fetch(`/api/products?${params.toString()}`, { signal: controller.signal });

            if (!res.ok) {
                throw new Error("Failed to fetch products");
            }

            const data = await res.json();
            if (!controller.signal.aborted) {
                setProducts(data.products || []);
                setTotalPages(data.pagination?.totalPages || 1);
                setTotal(data.pagination?.total || 0);
            }
        } catch (err) {
            if (err instanceof Error && err.name === "AbortError") return;
            logger.error("Products fetch error", err as Error, {
                context: "products-page",
                search: debouncedSearch,
                category: selectedCategory,
                page: currentPage
            });
            if (!controller.signal.aborted) {
                setError(t("shopPage.loadError"));
            }
        } finally {
            if (!controller.signal.aborted) {
                setIsLoading(false);
            }
        }
    }, [ // eslint-disable-line react-hooks/exhaustive-deps
        debouncedSearch,
        selectedCategory,
        featuredOnly,
        tagFilter,
        debouncedMinPrice,
        debouncedMaxPrice,
        sort,

        minRating,
        inStockOnly,
        freeShippingOnly,
        itemsPerPage,
    ]);

    // Fetch search hints when user types
    useEffect(() => {
        let active = true;
        const fetchHints = async () => {
            if (!debouncedSearch || debouncedSearch.length < 2) {
                if (active) {
                    setSearchHints([]);
                }
                return;
            }
            try {
                const res = await fetch(`/api/products/search-hints?q=${encodeURIComponent(debouncedSearch)}`);
                if (!res.ok) return;
                const data = await res.json();
                if (active) {
                    setSearchHints(data.hints || []);
                }
            } catch {
                if (active) {
                    setSearchHints([]);
                }
            }
        };

        fetchHints();

        return () => {
            active = false;
        };
    }, [debouncedSearch]);

    // Close search hints when clicking outside
    const searchContainerRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const handler = (e: MouseEvent | TouchEvent) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
                setShowSearchHints(false);
            }
        };
        // Sử dụng cả mousedown và touchstart để hỗ trợ mobile
        document.addEventListener("mousedown", handler);
        document.addEventListener("touchstart", handler, { passive: true });
        return () => {
            document.removeEventListener("mousedown", handler);
            document.removeEventListener("touchstart", handler);
        };
    }, []);

    const lastTrackedList = useRef<{ category?: string; search?: string } | null>(null);

    // Single effect for filters change → reset page + fetch
    useEffect(() => {
        // Build a fingerprint of current filters to detect changes
        const filterKey = JSON.stringify([
            debouncedSearch, selectedCategory, featuredOnly, tagFilter, debouncedMinPrice, debouncedMaxPrice,
            minRating, inStockOnly, freeShippingOnly, sort, itemsPerPage
        ]);

        // If filters changed (not just page), reset to page 1 and fetch
        if (prevFiltersRef.current && prevFiltersRef.current !== filterKey) {
            setPage(1);
            // Fetch with page=1 immediately (don't wait for setPage re-render)
            fetchProducts(1);
        } else {
            // Initial load or same filters — fetch with current page
            fetchProducts();
        }
        prevFiltersRef.current = filterKey;

        // Track view_item_list event (debounced to avoid spam)
        const categoryParam = selectedCategory || undefined;
        const searchParam = debouncedSearch || undefined;
        const key = { category: categoryParam, search: searchParam };

        if (
            lastTrackedList.current &&
            lastTrackedList.current.category === key.category &&
            lastTrackedList.current.search === key.search
        ) {
            return;
        }

        tracking.viewItemList(categoryParam, searchParam);
        lastTrackedList.current = key;
    }, [fetchProducts, selectedCategory, featuredOnly, tagFilter, debouncedSearch, debouncedMinPrice, debouncedMaxPrice, minRating, inStockOnly, freeShippingOnly, sort, itemsPerPage]); // eslint-disable-line react-hooks/exhaustive-deps

    // Separate effect for page change only (user clicks pagination)
    useEffect(() => {
        // Skip initial render — handled by the filter effect above
        if (!prevFiltersRef.current) return;
        fetchProducts();
    }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleClearFilters = () => {
        setSearchQuery("");
        setSelectedCategory("");
        setFeaturedOnly(false);
        setTagFilter("");
        setMinPrice("");
        setMaxPrice("");

        setMinRating(0);
        setInStockOnly(false);
        setFreeShippingOnly(false);
        setSort("newest");
        setPage(1);
        router.push("/products", { scroll: false });
        // Clear recent filters
        localStorage.removeItem("recent_filters");
    };

    const hasActiveFilters =
        searchQuery !== "" ||
        selectedCategory !== "" ||
        featuredOnly ||
        tagFilter !== "" ||
        minPrice !== "" ||
        maxPrice !== "" ||

        minRating > 0 ||
        inStockOnly ||
        freeShippingOnly ||
        sort !== "newest";

    // Save recent filters
    useEffect(() => {
        if (!hasActiveFilters) return;
        const filters = {
            category: selectedCategory,
            minPrice,
            maxPrice,

            rating: minRating,
            inStock: inStockOnly,
            freeShipping: freeShippingOnly,
            sort,
        };
        localStorage.setItem("recent_filters", JSON.stringify(filters));
    }, [selectedCategory, minPrice, maxPrice, minRating, inStockOnly, freeShippingOnly, sort, hasActiveFilters]);

    // Load recent filters on mount ONLY — skip if the URL already carries any params
    useEffect(() => {
        if (hasLoadedFiltersRef.current) return;
        hasLoadedFiltersRef.current = true;
        // Don't restore saved filters when the user navigated here with explicit URL params
        if (searchParams.toString()) return;
        const saved = localStorage.getItem("recent_filters");
        if (saved) {
            try {
                const filters = JSON.parse(saved);
                if (filters.category) setSelectedCategory(toCategorySlug(filters.category));
                if (filters.minPrice) setMinPrice(filters.minPrice);
                if (filters.maxPrice) setMaxPrice(filters.maxPrice);

                if (filters.rating) setMinRating(filters.rating);
                if (filters.inStock) setInStockOnly(filters.inStock);
                if (filters.sort) setSort(filters.sort);
            } catch {
                logger.warn("Failed to load recent filters", { context: "products-page" });
            }
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const selectedCategoryLabel = categoryLabel(selectedCategory);
    const extraFilters = [
        ...(featuredOnly ? [{ key: "featured", label: language === "vi" ? "Nổi bật" : "Featured", onClear: () => { setFeaturedOnly(false); setPage(1); } }] : []),
        ...(tagFilter ? [{
            key: "tags",
            label: tagFilter.split(",").map(tag => tag.trim() === "gift" ? t("shopPage.tagGift") : `#${tag.trim()}`).join(", "),
            onClear: () => { setTagFilter(""); setPage(1); },
        }] : []),
    ];
    return (
        <>
        <div className="bg-slate-50 min-h-screen pb-12">
            <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <section className="pt-4 md:pt-6">
                <nav className="mb-3 flex items-center gap-1.5 text-xs text-slate-500" aria-label="Breadcrumb">
                    <Link href="/" className="hover:text-emerald-700 transition-colors">
                        {t("common.home")}
                    </Link>
                    <span className="text-slate-300">/</span>
                    <span className="text-slate-700 font-medium">{t("common.products")}</span>
                </nav>

                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
                        {t("shopPage.shopTitle")} <span className="text-emerald-600">LIKEFOOD</span>
                    </h1>
                    <p className="text-sm md:text-base text-slate-500 mt-1">
                        {t("shopPage.qualityProducts")}
                    </p>
                </div>
            </section>

            <div className="mt-4 md:mt-6">
                <div className="flex flex-col lg:flex-row gap-5">
                    <div className="lg:hidden flex items-center justify-between mb-2">
                        <button
                            onClick={() => setShowMobileFilters(v => !v)}
                            className="flex items-center gap-2 h-10 px-4 bg-white border border-slate-200 rounded-xl font-semibold text-sm text-slate-700 shadow-sm"
                        >
                            <Filter className="w-4 h-4" />
                            {language === "vi" ? "Bộ lọc" : "Filters"}
                            {hasActiveFilters && (
                                <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-extrabold flex items-center justify-center">
                                    {[selectedCategory !== "", featuredOnly, tagFilter !== "", debouncedMinPrice || debouncedMaxPrice, minRating > 0, inStockOnly, freeShippingOnly, sort !== "newest"].filter(Boolean).length}
                                </span>
                            )}
                        </button>
                        <span className="text-xs text-slate-500 font-medium">{total} {t("shopPage.productsLabel")}</span>
                    </div>

                    <div className={`w-full lg:w-60 shrink-0 ${showMobileFilters ? "block" : "hidden lg:block"}`}>
                        <FilterSidebar
                            categories={categoryOptions}
                            selectedCategory={selectedCategory}
                            minPrice={minPrice}
                            maxPrice={maxPrice}
                            minRating={minRating}
                            inStockOnly={inStockOnly}
                            freeShippingOnly={freeShippingOnly}
                            hasActiveFilters={hasActiveFilters}
                            onCategoryChange={setSelectedCategory}
                            onMinPriceChange={setMinPrice}
                            onMaxPriceChange={setMaxPrice}
                            onRatingChange={setMinRating}
                            onInStockChange={setInStockOnly}
                            onFreeShippingChange={setFreeShippingOnly}
                            onClearFilters={handleClearFilters}
                            onPageReset={() => setPage(1)}
                        />
                    </div>

                    <div className="flex-1 min-w-0">
                        <SortBar
                            total={total}
                            selectedCategory={selectedCategoryLabel}
                            debouncedSearch={debouncedSearch}
                            sort={sort}
                            sortOptions={SORT_OPTIONS}
                            onSortChange={setSort}
                            viewMode={viewMode}
                            onViewModeChange={setViewMode}
                            itemsPerPage={itemsPerPage}
                            onItemsPerPageChange={setItemsPerPage}
                            onPageReset={() => setPage(1)}
                        />

                        {hasActiveFilters && (
                            <ActiveFiltersBar
                                searchQuery={searchQuery}
                                selectedCategory={selectedCategoryLabel}
                                extraFilters={extraFilters}
                                minPrice={minPrice}
                                maxPrice={maxPrice}
                                minRating={minRating}
                                inStockOnly={inStockOnly}
                                freeShippingOnly={freeShippingOnly}
                                sort={sort}
                                sortOptions={SORT_OPTIONS}
                                onSearchClear={() => { setSearchQuery(""); setPage(1); }}
                                onCategoryClear={() => { setSelectedCategory(""); setPage(1); }}
                                onPriceClear={() => { setMinPrice(""); setMaxPrice(""); setPage(1); }}
                                onRatingClear={() => { setMinRating(0); setPage(1); }}
                                onInStockClear={() => { setInStockOnly(false); setPage(1); }}
                                onFreeShippingClear={() => { setFreeShippingOnly(false); setPage(1); }}
                                onSortClear={() => { setSort("newest"); setPage(1); }}
                                onClearAll={handleClearFilters}
                            />
                        )}

                        <ProductGrid
                            products={products}
                            isLoading={isLoading}
                            error={error}
                            viewMode={viewMode}
                            debouncedSearch={debouncedSearch}
                            hasActiveFilters={hasActiveFilters}
                            voucherFlags={voucherFlags}
                            page={page}
                            totalPages={totalPages}
                            onPageChange={setPage}
                            onRetry={fetchProducts}
                            onClearFilters={handleClearFilters}
                            onSearchChange={setSearchQuery}
                            onCategoryReset={() => setSelectedCategory("")}
                            onPageReset={() => setPage(1)}
                        />
                    </div>
                </div>
            </div>
            
            </div> {/* Close container */}
        </div> {/* Close page wrapper */}
        
        <AnimatePresence>
            {showScrollTop && (
                <motion.button
                    initial={{ opacity: 0, scale: 0.96, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 12 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className="fixed right-5 bottom-[calc(9rem+env(safe-area-inset-bottom))] lg:right-8 lg:bottom-[5.75rem] z-40 w-10 h-10 bg-slate-900 text-white rounded-full shadow-lg shadow-slate-900/20 flex items-center justify-center hover:bg-emerald-600 transition-colors"
                    aria-label={language === "vi" ? "Cuộn lên đầu trang" : "Scroll to top"}
                >
                    <ChevronUp className="w-5 h-5" />
                </motion.button>
            )}
        </AnimatePresence>
        </>
    );
}

export default function ProductCatalog() {
    return (
        <Suspense fallback={
            <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 max-w-[1320px] py-8">
                <div className="flex items-center justify-center h-96">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            </div>
        }>
            <ProductCatalogContent />
        </Suspense>
    );
}