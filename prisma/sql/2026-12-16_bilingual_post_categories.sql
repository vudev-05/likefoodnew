-- LIKEFOOD - Normalize English blog categories (bai_viet.danh_muc_en), 2026-12-16
-- Many posts had the generic default "Food"/"News" whatever their Vietnamese category.
-- Each UPDATE maps one Vietnamese category to one English name and only replaces the
-- generic defaults (or empty), so hand-written English categories are kept. Safe to re-run.
-- Run with:
--   C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 weblikefood < prisma/sql/2026-12-16_bilingual_post_categories.sql

SET NAMES utf8mb4;
START TRANSACTION;

UPDATE bai_viet SET danh_muc_en='Food Guides'           WHERE danh_muc='Cẩm nang ẩm thực'   AND (danh_muc_en IS NULL OR danh_muc_en IN ('', 'Food', 'News'));
UPDATE bai_viet SET danh_muc_en='Recipes'               WHERE danh_muc='Công thức món ngon' AND (danh_muc_en IS NULL OR danh_muc_en IN ('', 'Food', 'News'));
UPDATE bai_viet SET danh_muc_en='Recipes'               WHERE danh_muc='Công thức nấu ăn'   AND (danh_muc_en IS NULL OR danh_muc_en IN ('', 'Food', 'News'));
UPDATE bai_viet SET danh_muc_en='Regional Specialties'  WHERE danh_muc='Đặc sản vùng miền'  AND (danh_muc_en IS NULL OR danh_muc_en IN ('', 'Food', 'News'));
UPDATE bai_viet SET danh_muc_en='Snacks'                WHERE danh_muc='Đồ ăn vặt'          AND (danh_muc_en IS NULL OR danh_muc_en IN ('', 'Food', 'News'));
UPDATE bai_viet SET danh_muc_en='Beverages'             WHERE danh_muc='Đồ uống'            AND (danh_muc_en IS NULL OR danh_muc_en IN ('', 'Food', 'News'));
UPDATE bai_viet SET danh_muc_en='Rice & Agricultural Products' WHERE danh_muc='Gạo & Nông sản' AND (danh_muc_en IS NULL OR danh_muc_en IN ('', 'Food', 'News'));
UPDATE bai_viet SET danh_muc_en='Vietnamese Spices'     WHERE danh_muc='Gia vị Việt'        AND (danh_muc_en IS NULL OR danh_muc_en IN ('', 'Food', 'News'));
UPDATE bai_viet SET danh_muc_en='Dried Seafood'         WHERE danh_muc='Hải sản khô'        AND (danh_muc_en IS NULL OR danh_muc_en IN ('', 'Food', 'News'));
UPDATE bai_viet SET danh_muc_en='Health'                WHERE danh_muc='Sức khỏe'           AND (danh_muc_en IS NULL OR danh_muc_en IN ('', 'Food', 'News'));
UPDATE bai_viet SET danh_muc_en='News & Events'         WHERE danh_muc='Tin tức sự kiện'    AND (danh_muc_en IS NULL OR danh_muc_en IN ('', 'Food', 'News'));
UPDATE bai_viet SET danh_muc_en='Tea & Confectionery'   WHERE danh_muc='Trà & Bánh mứt'     AND (danh_muc_en IS NULL OR danh_muc_en IN ('', 'Food', 'News'));
UPDATE bai_viet SET danh_muc_en='Dried Fruits'          WHERE danh_muc='Trái cây sấy'       AND (danh_muc_en IS NULL OR danh_muc_en IN ('', 'Food', 'News'));

COMMIT;
