"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { motion } from "framer-motion";
import { EASE_OUT } from "@/lib/motion";
import ImageWithFallback from "@/components/shared/ImageWithFallback";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import FeaturedProductFrame from "./FeaturedProductFrame";
import type { FeaturedProduct } from "./types";
import PriceDisplay from "@/components/ui/price-display";
import { useLanguage } from "@/lib/i18n/context";

interface FeaturedProductSlideProps {
    product: FeaturedProduct;
    direction: number;
    onAddToCart: (product: FeaturedProduct) => void;
}

export default function FeaturedProductSlide({ product, direction, onAddToCart }: FeaturedProductSlideProps) {
    const { t, isVietnamese } = useLanguage();
    return (
        <motion.div
            initial={{ opacity: 0, x: direction > 0 ? 16 : -16, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: direction > 0 ? -16 : 16, scale: 0.98 }}
            transition={{
                type: "tween",
                duration: 0.4,
                ease: EASE_OUT,
                opacity: { duration: 0.3 }
            }}
            className="w-full h-full flex flex-col items-center justify-between relative"
            style={{
                paddingTop: 'clamp(0.6rem,1.2vw,1.2rem)',
                paddingBottom: '0',
                willChange: 'transform, opacity',
            }}
        >
            {/* Large Product Image with Frame */}
            <motion.div
                className="relative w-full aspect-square flex items-center justify-center"
            style={{
                maxWidth: 'clamp(200px, 35vw, 300px)',
                willChange: 'transform'
            }}
            >
                <FeaturedProductFrame isCenter={true}>
                    <motion.div
                        className="relative w-full h-full flex items-center justify-center z-10"
                        style={{ willChange: 'transform' }}
                    >
                        <motion.div
                            whileHover={{ scale: 1.03 }}
                            transition={{ duration: 0.3, ease: EASE_OUT }}
                            className="relative w-full h-full overflow-hidden shadow-xl"
                            style={{
                                borderRadius: '1.5rem',
                                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1), 0 0 20px rgba(16, 185, 129, 0.05)'
                            }}
                        >
                            <ImageWithFallback
                                src={product.image}
                                alt={!isVietnamese && product.nameEn ? product.nameEn : product.name}
                                fill
                                className="object-cover"
                                priority
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                style={{ willChange: 'transform' }}
                            />
                        </motion.div>
                    </motion.div>
                </FeaturedProductFrame>
            </motion.div>

            {/* Text Details */}
            <div className="w-full text-center flex-1 flex flex-col justify-center" style={{ gap: 'clamp(0.3rem,0.5vw,0.5rem)', maxWidth: 'clamp(250px, 80vw, 380px)', marginTop: 'clamp(0.8rem, 1.5vw, 1.5rem)' }}>
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.08, ease: EASE_OUT }}
                    className="space-y-4"
                >
                    <h3 className="font-extrabold uppercase tracking-tight text-slate-900 leading-[0.85] relative inline-block"
                        style={{ fontSize: 'clamp(1.2rem, 3vw, 2.5rem)', marginBottom: 'clamp(0.2rem,0.4vw,0.4rem)' }}>
                        <span className="relative z-10 bg-gradient-to-r from-cyan-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                            {!isVietnamese && product.nameEn ? product.nameEn : product.name}
                        </span>
                    </h3>
                    <div>
                        <Link
                            href={`/products?category=${encodeURIComponent(product.category || "")}`}
                            className="text-slate-400 font-extrabold uppercase tracking-wider hover:text-primary transition-colors duration-150 inline-block relative group"
                            style={{ fontSize: 'clamp(0.7rem, 1.2vw, 1rem)' }}
                        >
                            {product.colorLabel || (!isVietnamese && product.categoryEn ? product.categoryEn : product.category) || t('shop.premiumQuality')}
                        </Link>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25, delay: 0.1, ease: EASE_OUT }}
                    className="w-full flex justify-center"
                >
                    <PriceDisplay
                        currentPrice={product.price}
                        originalPrice={product.basePrice && product.basePrice > product.price ? product.basePrice : undefined}
                        isOnSale={!!(product.basePrice && product.basePrice > product.price)}
                        size="lg"
                        showDiscountBadge={false}
                        className="justify-center"
                    />
                </motion.div>
            </div>

            {/* Buttons */}
            <div className="w-full relative" style={{ marginTop: 'clamp(0.6rem, 1.2vw, 1.2rem)' }}>
                <div className="relative z-10 w-full mx-auto flex flex-nowrap items-center justify-center" style={{ gap: 'clamp(0.5rem, 1vw, 1rem)', paddingBottom: 'clamp(0.2rem, 0.4vw, 0.4rem)', maxWidth: 'clamp(280px, 90vw, 400px)' }}>
                    <Link href={`/products/${product.slug}`}>
                        <Button
                            variant="outline"
                            className="rounded-full border-2 border-purple-500 text-purple-600 font-bold uppercase tracking-wider hover:bg-purple-500 hover:text-white active:scale-[0.98] transition-colors duration-150 shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/50 bg-white relative z-20 overflow-hidden group"
                            style={{ paddingLeft: 'clamp(1.5rem, 3vw, 4rem)', paddingRight: 'clamp(1.5rem, 3vw, 4rem)', height: 'clamp(2.5rem, 4vw, 3.8rem)', fontSize: 'clamp(0.6rem, 0.8vw, 0.9rem)' }}
                        >
                            {t('shopPage.viewDetails')}
                        </Button>
                    </Link>
                    <Button
                        onClick={() => onAddToCart(product)}
                        className="rounded-full bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white font-bold uppercase tracking-wider shadow-lg shadow-orange-500/30 hover:shadow-2xl hover:shadow-red-500/50 hover:brightness-110 active:scale-[0.98] transition-[filter,box-shadow,transform] duration-150"
                        style={{ paddingLeft: 'clamp(1.5rem, 3vw, 4rem)', paddingRight: 'clamp(1.5rem, 3vw, 4rem)', height: 'clamp(2.5rem, 4vw, 3.8rem)', fontSize: 'clamp(0.6rem, 0.8vw, 0.9rem)' }}
                    >
                        {t('shop.addToCart')}
                    </Button>
                </div>
            </div>
        </motion.div>
    );
}
