/**
 * LIKEFOOD - Demo review data guard.
 *
 * Demo reviews (seeded for local UI testing only) are written by demo users whose email ends
 * with DEMO_EMAIL_DOMAIN. They must never be shown to, or counted for, real customers in production.
 */

import type { Prisma } from "@/generated/client";

/** Email domain of seeded demo users. `.test` is a reserved TLD, so it can never be a real address. */
export const DEMO_EMAIL_DOMAIN = "@demo.likefood.test";

/** True when demo reviews must be hidden (production builds). */
export function shouldHideDemoReviews(): boolean {
    return process.env.NODE_ENV === "production";
}

/** True when the email belongs to a seeded demo user. */
export function isDemoEmail(email: string | null | undefined): boolean {
    return !!email && email.toLowerCase().endsWith(DEMO_EMAIL_DOMAIN);
}

/**
 * Extra review filter that excludes demo users in production; `{}` otherwise.
 * Spread it into a `reviewWhereInput`: `{ productId, status: "APPROVED", ...excludeDemoReviewsWhere() }`.
 */
export function excludeDemoReviewsWhere(): Prisma.reviewWhereInput {
    if (!shouldHideDemoReviews()) return {};
    return { user: { NOT: { email: { endsWith: DEMO_EMAIL_DOMAIN } } } };
}
