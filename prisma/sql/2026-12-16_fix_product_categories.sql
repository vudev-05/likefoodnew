-- LIKEFOOD - Fix wrong product categories, 2026-12-16
-- Products #2-#15 had their categories assigned in a rotating pattern by the seed
-- (e.g. dried shrimp in "Trà & Bánh mứt", dried squid in "Gia vị Việt").
-- #88 (butter corn) is a snack and #94 (sea salt) is a seasoning.
-- Updates both the text column phan_loai (used by the ?category= filter) and the
-- relation ma_danh_muc. Each UPDATE only touches the listed product. Safe to re-run.
-- Run: C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 weblikefood < prisma/sql/2026-12-16_fix_product_categories.sql
--
-- Categories: 1 Cá khô | 2 Tôm & Mực khô | 3 Trái cây sấy | 4 Trà & Bánh mứt | 5 Gia vị Việt
--             6 Gạo & Nông sản | 7 Đồ uống | 8 Đặc sản vùng miền | 9 Đồ ăn vặt

SET NAMES utf8mb4;
START TRANSACTION;

UPDATE san_pham SET ma_danh_muc=1, phan_loai='Cá khô'         WHERE ma_san_pham=2;   -- Khô Cá Sặc Bổi Cà Mau
UPDATE san_pham SET ma_danh_muc=1, phan_loai='Cá khô'         WHERE ma_san_pham=3;   -- Khô Cá Tra Phồng
UPDATE san_pham SET ma_danh_muc=2, phan_loai='Tôm & Mực khô'  WHERE ma_san_pham=4;   -- Tôm Khô Cà Mau Loại 1
UPDATE san_pham SET ma_danh_muc=2, phan_loai='Tôm & Mực khô'  WHERE ma_san_pham=5;   -- Mực Khô Câu Phú Quốc
UPDATE san_pham SET ma_danh_muc=2, phan_loai='Tôm & Mực khô'  WHERE ma_san_pham=6;   -- Tôm Rim Me Sài Gòn
UPDATE san_pham SET ma_danh_muc=3, phan_loai='Trái cây sấy'   WHERE ma_san_pham=7;   -- Xoài Sấy Dẻo Cam Ranh
UPDATE san_pham SET ma_danh_muc=3, phan_loai='Trái cây sấy'   WHERE ma_san_pham=8;   -- Chuối Sấy Giòn Tiền Giang
UPDATE san_pham SET ma_danh_muc=3, phan_loai='Trái cây sấy'   WHERE ma_san_pham=9;   -- Mít Sấy Giòn Đồng Nai
UPDATE san_pham SET ma_danh_muc=4, phan_loai='Trà & Bánh mứt' WHERE ma_san_pham=10;  -- Mứt Dừa Non Bến Tre
UPDATE san_pham SET ma_danh_muc=4, phan_loai='Trà & Bánh mứt' WHERE ma_san_pham=11;  -- Trà Sen Tây Hồ
UPDATE san_pham SET ma_danh_muc=9, phan_loai='Đồ ăn vặt'      WHERE ma_san_pham=12;  -- Bánh Tráng Mè Tây Ninh
UPDATE san_pham SET ma_danh_muc=5, phan_loai='Gia vị Việt'    WHERE ma_san_pham=13;  -- Nước Mắm Phú Quốc 40 Độ Đạm
UPDATE san_pham SET ma_danh_muc=5, phan_loai='Gia vị Việt'    WHERE ma_san_pham=14;  -- Muối Tôm Tây Ninh
UPDATE san_pham SET ma_danh_muc=5, phan_loai='Gia vị Việt'    WHERE ma_san_pham=15;  -- Sa Tế Chay Đà Nẵng
UPDATE san_pham SET ma_danh_muc=9, phan_loai='Đồ ăn vặt'      WHERE ma_san_pham=88;  -- Bắp Rang Bơ Tây Nguyên
UPDATE san_pham SET ma_danh_muc=5, phan_loai='Gia vị Việt'    WHERE ma_san_pham=94;  -- Muối Biển Hạt To Cần Giờ

COMMIT;

-- Keep the "Danh mục / Category" line in the descriptions of the moved products in step
START TRANSACTION;
UPDATE san_pham SET mo_ta=REPLACE(mo_ta,'• Danh mục: Gạo & Nông sản','• Danh mục: Đồ ăn vặt'), mo_ta_en=REPLACE(mo_ta_en,'• Category: Rice & Farm Products','• Category: Snacks') WHERE ma_san_pham=88;
UPDATE san_pham SET mo_ta=REPLACE(mo_ta,'• Danh mục: Gạo & Nông sản','• Danh mục: Gia vị Việt'), mo_ta_en=REPLACE(mo_ta_en,'• Category: Rice & Farm Products','• Category: Vietnamese Seasonings') WHERE ma_san_pham=94;
COMMIT;
