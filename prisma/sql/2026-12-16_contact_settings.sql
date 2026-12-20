-- LIKEFOOD - Store contact settings (editable in Admin > Settings).
-- Additive only: existing rows are left untouched (INSERT IGNORE on unique `khoa`).
-- Read by /api/public/settings (SITE_SUPPORT_EMAIL / PHONE / ADDRESS),
-- lib/contact-info.ts (policy pages, contact schema, AI site knowledge).
SET NAMES utf8mb4;

INSERT IGNORE INTO cai_dat_he_thong (khoa, gia_tri, ngay_tao, ngay_cap_nhat) VALUES
  ('contact_email',   'tranquocvu3011@gmail.com',       NOW(3), NOW(3)),
  ('contact_phone',   '+1 402-315-8105',                NOW(3), NOW(3)),
  ('contact_address', 'Omaha, NE 68136, United States', NOW(3), NOW(3));
