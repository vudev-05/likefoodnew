-- =====================================================================================
-- LIKEFOOD - REMOVE DEMO DATA
--   customers + reviews (2026-12-16_demo_customers_reviews.sql)
--   behaviour events    (2026-12-16_demo_behavior_events.sql)
-- =====================================================================================
-- Deletes everything owned by demo users (e-mail LIKE '%@demo.likefood.test') and every
-- demo behaviour event (session id starting with 'demo_'). Real users are untouched.
-- Review media and reviews are deleted explicitly. Every other table referencing nguoi_dung
-- (cart, wishlist, orders, notifications, referral tables, customer scores, marketing log...)
-- has ON DELETE CASCADE or SET NULL, so deleting the users cleans those up automatically.
-- Afterwards the cached rating columns on san_pham are recomputed from APPROVED reviews.
-- No temporary tables (CREATE TEMPORARY TABLE has hung this MariaDB before).
-- RUN: C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 weblikefood < prisma/sql/demo/2026-12-16_remove_demo_data.sql
-- =====================================================================================

SET NAMES utf8mb4;
START TRANSACTION;

DELETE FROM su_kien_hanh_vi WHERE ma_phien_lam_viec LIKE 'demo\_%';
DELETE e FROM su_kien_hanh_vi e
  JOIN nguoi_dung u ON u.ma_nguoi_dung = e.ma_nguoi_dung
  WHERE u.thu_dien_tu LIKE '%@demo.likefood.test';

DELETE m FROM phuong_tien_danh_gia m
  JOIN danh_gia_san_pham r ON r.ma_danh_gia = m.ma_danh_gia
  JOIN nguoi_dung u ON u.ma_nguoi_dung = r.ma_nguoi_dung
  WHERE u.thu_dien_tu LIKE '%@demo.likefood.test';
DELETE r FROM danh_gia_san_pham r
  JOIN nguoi_dung u ON u.ma_nguoi_dung = r.ma_nguoi_dung
  WHERE u.thu_dien_tu LIKE '%@demo.likefood.test';

DELETE FROM nguoi_dung WHERE thu_dien_tu LIKE '%@demo.likefood.test';

-- ---------------------------------------------------------------- refresh cached rating columns
UPDATE san_pham p
LEFT JOIN (SELECT ma_san_pham, ROUND(AVG(so_sao), 1) AS avg_rating, COUNT(*) AS cnt
           FROM danh_gia_san_pham WHERE trang_thai = 'APPROVED' GROUP BY ma_san_pham) s
       ON s.ma_san_pham = p.ma_san_pham
SET p.diem_danh_gia_trung_binh = COALESCE(s.avg_rating, 0),
    p.so_luot_danh_gia = COALESCE(s.cnt, 0);

COMMIT;
