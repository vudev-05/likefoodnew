/**
 * LIKEFOOD - Role helpers
 * Single source of truth for "is this an admin-level role" checks.
 * Admin-level roles: ADMIN and SUPER_ADMIN.
 */

export const ADMIN_ROLES = ["ADMIN", "SUPER_ADMIN"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

/** True for ADMIN and SUPER_ADMIN. Safe to call with undefined/null. */
export function isAdminRole(role?: string | null): boolean {
    return role === "ADMIN" || role === "SUPER_ADMIN";
}

/** True only for SUPER_ADMIN. */
export function isSuperAdminRole(role?: string | null): boolean {
    return role === "SUPER_ADMIN";
}
