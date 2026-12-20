-- LIKEFOOD - Resync honest rating stats for ALL products (2026-12-16)
--
-- san_pham.diem_danh_gia_trung_binh (ratingAvg) and san_pham.so_luot_danh_gia (ratingCount)
-- are recomputed from APPROVED rows of danh_gia_san_pham. Products without approved reviews
-- get 0 / 0. Same rule as src/lib/reviews/stats.ts -> recomputeProductRating().
--
-- PRODUCTION: demo users (email ending in @demo.likefood.test, see src/lib/reviews/demo.ts)
-- are excluded below. For a local/dev database where demo reviews should be counted,
-- remove the `AND nd.thu_dien_tu NOT LIKE '%@demo.likefood.test'` line.
--
-- Run:
--   C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 weblikefood < prisma/sql/2026-12-16_resync_rating_stats.sql

START TRANSACTION;

UPDATE san_pham sp
LEFT JOIN (
    SELECT dg.ma_san_pham,
           ROUND(AVG(dg.so_sao), 1) AS avg_rating,
           COUNT(*)                 AS review_count
    FROM danh_gia_san_pham dg
    JOIN nguoi_dung nd ON nd.ma_nguoi_dung = dg.ma_nguoi_dung
    WHERE dg.trang_thai = 'APPROVED'
      AND nd.thu_dien_tu NOT LIKE '%@demo.likefood.test'
    GROUP BY dg.ma_san_pham
) agg ON agg.ma_san_pham = sp.ma_san_pham
SET sp.diem_danh_gia_trung_binh = COALESCE(agg.avg_rating, 0),
    sp.so_luot_danh_gia         = COALESCE(agg.review_count, 0);

COMMIT;

-- Check: stored totals must now equal the approved review rows.
SELECT
    (SELECT SUM(so_luot_danh_gia) FROM san_pham)                       AS stored_rating_count,
    (SELECT COUNT(*) FROM danh_gia_san_pham dg
       JOIN nguoi_dung nd ON nd.ma_nguoi_dung = dg.ma_nguoi_dung
      WHERE dg.trang_thai = 'APPROVED'
        AND nd.thu_dien_tu NOT LIKE '%@demo.likefood.test')            AS approved_reviews;
