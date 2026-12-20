-- =====================================================================
-- LIKEFOOD - Product weight variants (bien_the_san_pham)
-- File: prisma/sql/content/2026-12-16_product_variants.sql (generated)
-- Rule (edit prices later in Admin > Products > Variants):
--   * Variant 1 = the current pack size, price adjustment 0, stock = product stock.
--   * Variant 2 = double pack (2x weight): adjustment = 0.8 x the lower of regular/sale price,
--     so the 2x pack is always cheaper than buying two 1-packs (>= 10% off regular),
--     stock = half the product stock.
-- Only products sold by grams (not ml/kg items) that have no variants yet.
-- Rollback: DELETE FROM bien_the_san_pham WHERE ma_sku LIKE 'LF-%-V_';
--   (only if no order/cart rows reference them yet)
-- =====================================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
START TRANSACTION;
INSERT INTO bien_the_san_pham (ma_san_pham, khoi_luong, khoi_luong_en, huong_vi, huong_vi_en, gia_dieu_chinh, so_luong_ton_kho, ma_sku, dang_hoat_dong, ngay_tao, ngay_cap_nhat)
SELECT v.pid, v.w, v.w, NULL, NULL,
       CASE WHEN v.k = 1 THEN 0 ELSE ROUND(LEAST(p.gia_ban, COALESCE(NULLIF(p.gia_khuyen_mai, 0), p.gia_ban)) * 0.8, 2) END,
       CASE WHEN v.k = 1 THEN p.so_luong_ton_kho ELSE FLOOR(p.so_luong_ton_kho / 2) END,
       CONCAT('LF-', v.pid, '-V', v.k), 1, NOW(3) + INTERVAL v.k SECOND, NOW(3)
FROM (
  SELECT 1 AS pid, 1 AS k, '500g' AS w
  UNION ALL SELECT 1, 2, '1kg'
  UNION ALL SELECT 2 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 2, 2, '600g'
  UNION ALL SELECT 3 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 3, 2, '400g'
  UNION ALL SELECT 4 AS pid, 1 AS k, '500g' AS w
  UNION ALL SELECT 4, 2, '1kg'
  UNION ALL SELECT 5 AS pid, 1 AS k, '500g' AS w
  UNION ALL SELECT 5, 2, '1kg'
  UNION ALL SELECT 6 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 6, 2, '600g'
  UNION ALL SELECT 7 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 7, 2, '400g'
  UNION ALL SELECT 8 AS pid, 1 AS k, '150g' AS w
  UNION ALL SELECT 8, 2, '300g'
  UNION ALL SELECT 9 AS pid, 1 AS k, '180g' AS w
  UNION ALL SELECT 9, 2, '360g'
  UNION ALL SELECT 10 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 10, 2, '600g'
  UNION ALL SELECT 11 AS pid, 1 AS k, '100g' AS w
  UNION ALL SELECT 11, 2, '200g'
  UNION ALL SELECT 12 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 12, 2, '400g'
  UNION ALL SELECT 14 AS pid, 1 AS k, '150g' AS w
  UNION ALL SELECT 14, 2, '300g'
  UNION ALL SELECT 15 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 15, 2, '400g'
  UNION ALL SELECT 16 AS pid, 1 AS k, '400g' AS w
  UNION ALL SELECT 16, 2, '800g'
  UNION ALL SELECT 17 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 17, 2, '600g'
  UNION ALL SELECT 18 AS pid, 1 AS k, '250g' AS w
  UNION ALL SELECT 18, 2, '500g'
  UNION ALL SELECT 19 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 19, 2, '600g'
  UNION ALL SELECT 20 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 20, 2, '400g'
  UNION ALL SELECT 21 AS pid, 1 AS k, '500g' AS w
  UNION ALL SELECT 21, 2, '1kg'
  UNION ALL SELECT 22 AS pid, 1 AS k, '400g' AS w
  UNION ALL SELECT 22, 2, '800g'
  UNION ALL SELECT 23 AS pid, 1 AS k, '250g' AS w
  UNION ALL SELECT 23, 2, '500g'
  UNION ALL SELECT 24 AS pid, 1 AS k, '500g' AS w
  UNION ALL SELECT 24, 2, '1kg'
  UNION ALL SELECT 25 AS pid, 1 AS k, '150g' AS w
  UNION ALL SELECT 25, 2, '300g'
  UNION ALL SELECT 26 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 26, 2, '600g'
  UNION ALL SELECT 27 AS pid, 1 AS k, '400g' AS w
  UNION ALL SELECT 27, 2, '800g'
  UNION ALL SELECT 28 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 28, 2, '600g'
  UNION ALL SELECT 29 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 29, 2, '400g'
  UNION ALL SELECT 30 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 30, 2, '400g'
  UNION ALL SELECT 31 AS pid, 1 AS k, '500g' AS w
  UNION ALL SELECT 31, 2, '1kg'
  UNION ALL SELECT 32 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 32, 2, '600g'
  UNION ALL SELECT 33 AS pid, 1 AS k, '500g' AS w
  UNION ALL SELECT 33, 2, '1kg'
  UNION ALL SELECT 34 AS pid, 1 AS k, '150g' AS w
  UNION ALL SELECT 34, 2, '300g'
  UNION ALL SELECT 35 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 35, 2, '600g'
  UNION ALL SELECT 36 AS pid, 1 AS k, '250g' AS w
  UNION ALL SELECT 36, 2, '500g'
  UNION ALL SELECT 37 AS pid, 1 AS k, '150g' AS w
  UNION ALL SELECT 37, 2, '300g'
  UNION ALL SELECT 38 AS pid, 1 AS k, '180g' AS w
  UNION ALL SELECT 38, 2, '360g'
  UNION ALL SELECT 39 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 39, 2, '400g'
  UNION ALL SELECT 40 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 40, 2, '400g'
  UNION ALL SELECT 41 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 41, 2, '400g'
  UNION ALL SELECT 42 AS pid, 1 AS k, '150g' AS w
  UNION ALL SELECT 42, 2, '300g'
  UNION ALL SELECT 43 AS pid, 1 AS k, '180g' AS w
  UNION ALL SELECT 43, 2, '360g'
  UNION ALL SELECT 44 AS pid, 1 AS k, '180g' AS w
  UNION ALL SELECT 44, 2, '360g'
  UNION ALL SELECT 45 AS pid, 1 AS k, '150g' AS w
  UNION ALL SELECT 45, 2, '300g'
  UNION ALL SELECT 46 AS pid, 1 AS k, '150g' AS w
  UNION ALL SELECT 46, 2, '300g'
  UNION ALL SELECT 47 AS pid, 1 AS k, '250g' AS w
  UNION ALL SELECT 47, 2, '500g'
  UNION ALL SELECT 48 AS pid, 1 AS k, '100g' AS w
  UNION ALL SELECT 48, 2, '200g'
  UNION ALL SELECT 49 AS pid, 1 AS k, '100g' AS w
  UNION ALL SELECT 49, 2, '200g'
  UNION ALL SELECT 50 AS pid, 1 AS k, '100g' AS w
  UNION ALL SELECT 50, 2, '200g'
  UNION ALL SELECT 51 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 51, 2, '400g'
  UNION ALL SELECT 52 AS pid, 1 AS k, '400g' AS w
  UNION ALL SELECT 52, 2, '800g'
  UNION ALL SELECT 53 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 53, 2, '400g'
  UNION ALL SELECT 54 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 54, 2, '400g'
  UNION ALL SELECT 55 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 55, 2, '600g'
  UNION ALL SELECT 56 AS pid, 1 AS k, '250g' AS w
  UNION ALL SELECT 56, 2, '500g'
  UNION ALL SELECT 57 AS pid, 1 AS k, '100g' AS w
  UNION ALL SELECT 57, 2, '200g'
  UNION ALL SELECT 58 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 58, 2, '400g'
  UNION ALL SELECT 59 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 59, 2, '600g'
  UNION ALL SELECT 60 AS pid, 1 AS k, '500g' AS w
  UNION ALL SELECT 60, 2, '1kg'
  UNION ALL SELECT 62 AS pid, 1 AS k, '100g' AS w
  UNION ALL SELECT 62, 2, '200g'
  UNION ALL SELECT 64 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 64, 2, '400g'
  UNION ALL SELECT 65 AS pid, 1 AS k, '100g' AS w
  UNION ALL SELECT 65, 2, '200g'
  UNION ALL SELECT 66 AS pid, 1 AS k, '100g' AS w
  UNION ALL SELECT 66, 2, '200g'
  UNION ALL SELECT 67 AS pid, 1 AS k, '250g' AS w
  UNION ALL SELECT 67, 2, '500g'
  UNION ALL SELECT 68 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 68, 2, '400g'
  UNION ALL SELECT 69 AS pid, 1 AS k, '100g' AS w
  UNION ALL SELECT 69, 2, '200g'
  UNION ALL SELECT 70 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 70, 2, '600g'
  UNION ALL SELECT 71 AS pid, 1 AS k, '250g' AS w
  UNION ALL SELECT 71, 2, '500g'
  UNION ALL SELECT 72 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 72, 2, '400g'
  UNION ALL SELECT 73 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 73, 2, '400g'
  UNION ALL SELECT 74 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 74, 2, '400g'
  UNION ALL SELECT 75 AS pid, 1 AS k, '150g' AS w
  UNION ALL SELECT 75, 2, '300g'
  UNION ALL SELECT 76 AS pid, 1 AS k, '100g' AS w
  UNION ALL SELECT 76, 2, '200g'
  UNION ALL SELECT 77 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 77, 2, '400g'
  UNION ALL SELECT 78 AS pid, 1 AS k, '150g' AS w
  UNION ALL SELECT 78, 2, '300g'
  UNION ALL SELECT 79 AS pid, 1 AS k, '150g' AS w
  UNION ALL SELECT 79, 2, '300g'
  UNION ALL SELECT 80 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 80, 2, '400g'
  UNION ALL SELECT 81 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 81, 2, '400g'
  UNION ALL SELECT 82 AS pid, 1 AS k, '150g' AS w
  UNION ALL SELECT 82, 2, '300g'
  UNION ALL SELECT 83 AS pid, 1 AS k, '50g' AS w
  UNION ALL SELECT 83, 2, '100g'
  UNION ALL SELECT 84 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 84, 2, '600g'
  UNION ALL SELECT 88 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 88, 2, '400g'
  UNION ALL SELECT 89 AS pid, 1 AS k, '500g' AS w
  UNION ALL SELECT 89, 2, '1kg'
  UNION ALL SELECT 90 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 90, 2, '600g'
  UNION ALL SELECT 91 AS pid, 1 AS k, '500g' AS w
  UNION ALL SELECT 91, 2, '1kg'
  UNION ALL SELECT 92 AS pid, 1 AS k, '500g' AS w
  UNION ALL SELECT 92, 2, '1kg'
  UNION ALL SELECT 93 AS pid, 1 AS k, '500g' AS w
  UNION ALL SELECT 93, 2, '1kg'
  UNION ALL SELECT 94 AS pid, 1 AS k, '500g' AS w
  UNION ALL SELECT 94, 2, '1kg'
  UNION ALL SELECT 95 AS pid, 1 AS k, '500g' AS w
  UNION ALL SELECT 95, 2, '1kg'
  UNION ALL SELECT 96 AS pid, 1 AS k, '500g' AS w
  UNION ALL SELECT 96, 2, '1kg'
  UNION ALL SELECT 97 AS pid, 1 AS k, '250g' AS w
  UNION ALL SELECT 97, 2, '500g'
  UNION ALL SELECT 98 AS pid, 1 AS k, '250g' AS w
  UNION ALL SELECT 98, 2, '500g'
  UNION ALL SELECT 99 AS pid, 1 AS k, '100g' AS w
  UNION ALL SELECT 99, 2, '200g'
  UNION ALL SELECT 100 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 100, 2, '400g'
  UNION ALL SELECT 102 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 102, 2, '400g'
  UNION ALL SELECT 105 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 105, 2, '600g'
  UNION ALL SELECT 106 AS pid, 1 AS k, '100g' AS w
  UNION ALL SELECT 106, 2, '200g'
  UNION ALL SELECT 107 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 107, 2, '600g'
  UNION ALL SELECT 108 AS pid, 1 AS k, '500g' AS w
  UNION ALL SELECT 108, 2, '1kg'
  UNION ALL SELECT 109 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 109, 2, '400g'
  UNION ALL SELECT 110 AS pid, 1 AS k, '200g' AS w
  UNION ALL SELECT 110, 2, '400g'
  UNION ALL SELECT 111 AS pid, 1 AS k, '300g' AS w
  UNION ALL SELECT 111, 2, '600g'
  UNION ALL SELECT 112 AS pid, 1 AS k, '400g' AS w
  UNION ALL SELECT 112, 2, '800g'
  UNION ALL SELECT 113 AS pid, 1 AS k, '400g' AS w
  UNION ALL SELECT 113, 2, '800g'
) v JOIN san_pham p ON p.ma_san_pham = v.pid AND p.da_xoa = 0
WHERE NOT EXISTS (SELECT 1 FROM bien_the_san_pham b WHERE b.ma_san_pham = v.pid);
COMMIT;
