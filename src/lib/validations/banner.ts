/**
 * LIKEFOOD - Banner validation (shared by POST /api/banners and PATCH /api/banners/[id])
 */

import { z } from "zod";

/** Đường dẫn nội bộ an toàn: bắt đầu bằng "/" nhưng không phải "//" (protocol-relative) */
export function isSafeRelativePath(v: string): boolean {
    return v.startsWith("/") && !v.startsWith("//") && !/\s/.test(v);
}

/** ISO string (or anything Date.parse accepts); "" / null = no date. */
const dateInput = z
    .preprocess((v) => (v === "" ? null : v), z.string().refine((v) => !Number.isNaN(Date.parse(v)), { message: "Ngày không hợp lệ" }).nullable())
    .optional();

export const ALLOWED_PLACEMENTS = ["home", "category", "product", "flash-sale"] as const;

export const bannerSchema = z.object({
    // Chấp nhận đường dẫn nội bộ ("/banner.png") hoặc URL https đầy đủ
    imageUrl: z
        .string()
        .min(1)
        .max(191)
        .refine((v) => isSafeRelativePath(v) || /^https?:\/\//i.test(v), { message: "imageUrl phải là URL hợp lệ hoặc đường dẫn bắt đầu bằng /" }),
    title: z.string().max(200).default(""),
    titleEn: z.string().max(191).optional().nullable(),
    subtitle: z.string().max(500).optional().nullable(),
    subtitleEn: z.string().max(191).optional().nullable(),
    ctaText: z.string().max(100).optional().nullable(),
    ctaTextEn: z.string().max(100).optional().nullable(),
    ctaLink: z
        .string()
        .max(191)
        .refine((v) => isSafeRelativePath(v) || /^https:\/\/[^\s]+$/i.test(v), { message: "ctaLink phải bắt đầu bằng https:// hoặc là đường dẫn nội bộ bắt đầu bằng /" })
        .optional()
        .nullable(),
    startAt: dateInput,
    endAt: dateInput,
    priority: z.number().int().min(0).max(100).default(0),
    placement: z.enum(ALLOWED_PLACEMENTS).default("home"),
});

/** Partial update: every field optional, no defaults applied. */
export const bannerUpdateSchema = z.object({
    imageUrl: bannerSchema.shape.imageUrl.optional(),
    title: z.string().max(200).optional(),
    titleEn: bannerSchema.shape.titleEn,
    subtitle: bannerSchema.shape.subtitle,
    subtitleEn: bannerSchema.shape.subtitleEn,
    ctaText: bannerSchema.shape.ctaText,
    ctaTextEn: bannerSchema.shape.ctaTextEn,
    ctaLink: bannerSchema.shape.ctaLink,
    startAt: dateInput,
    endAt: dateInput,
    priority: z.coerce.number().int().min(0).max(100).optional(),
    isActive: z.boolean().optional(),
    placement: z.enum(ALLOWED_PLACEMENTS).optional(),
});
