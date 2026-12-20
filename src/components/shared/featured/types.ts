/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

export interface FeaturedProduct {
    id: number;
    slug?: string;
    name: string;
    nameEn?: string | null;
    price: number;
    basePrice?: number;
    image?: string | null;
    category?: string;
    categoryEn?: string | null;
    description?: string | null;
    descriptionEn?: string | null;
    colorLabel?: string;
}

