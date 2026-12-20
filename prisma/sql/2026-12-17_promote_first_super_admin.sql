-- 2026-12-17: promote the first admin to SUPER_ADMIN (additive, idempotent).
-- src/proxy.ts and POST /api/admin/users now require role SUPER_ADMIN for user-role changes.
-- Before this change the proxy treated every ADMIN as "super admin" (typo). Run once if no SUPER_ADMIN exists;
-- the promoted user must sign out and back in so the JWT picks up the new role.
UPDATE nguoi_dung
SET vai_tro = 'SUPER_ADMIN'
WHERE vai_tro = 'ADMIN'
  AND NOT EXISTS (SELECT 1 FROM (SELECT ma_nguoi_dung FROM nguoi_dung WHERE vai_tro = 'SUPER_ADMIN') AS s)
ORDER BY ngay_tao ASC
LIMIT 1;
