-- =====================================================================
-- LIKEFOOD - Sua duong dan anh bi thieu file (audit ngay 16/12/2026)
-- File: prisma/sql/content/2026-12-16_fix_images.sql
-- Chi UPDATE nhung dong ma file anh hien tai KHONG ton tai trong public/.
-- Moi UPDATE co dieu kien "AND duong_dan_anh/anh_dai_dien = <duong dan cu>" nen
-- chay lai nhieu lan an toan, va khong ghi de neu admin da tu doi anh.
--
-- KET QUA AUDIT (file thuc te trong public/):
--   san_pham.anh_dai_dien      : 116/116 ton tai (0 thieu)
--   anh_san_pham               : 0 dong (bang rong)
--   bai_viet.anh_dai_dien      : 103/106 ton tai, 3 thieu (/images/blog/*.jpg)
--   anh_bai_viet               : 0 dong (bang rong)
--   banner_quang_cao           : 0/7 ton tai, 7 thieu (/images/banner*.jpg, /images/banners/*)
--   danh_muc_san_pham.duong_dan_anh: 1 dong co anh (/doanvat.jpeg, ton tai), 8 dong NULL
--   Noi dung bai viet (noi_dung/noi_dung_en): khong co anh nhung (<img>/![]()).
-- =====================================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
START TRANSACTION;

-- ---------------------------------------------------------------------
-- 1) BANNER (7 dong, tat ca deu tro toi file khong ton tai)
-- ---------------------------------------------------------------------
-- #1 "Dac San Viet Nam - Huong Vi Que Nha"          /images/banner1.jpg -> /banner-1.jpeg
UPDATE banner_quang_cao SET duong_dan_anh = '/banner-1.jpeg', ngay_cap_nhat = NOW(3)
 WHERE ma_banner = 1 AND duong_dan_anh = '/images/banner1.jpg';
-- #2 "Flash Sale - Giam Den 50%"                     /images/banner2.jpg -> /banner-2.jpeg
UPDATE banner_quang_cao SET duong_dan_anh = '/banner-2.jpeg', ngay_cap_nhat = NOW(3)
 WHERE ma_banner = 2 AND duong_dan_anh = '/images/banner2.jpg';
-- #3 "Hai San Kho Chinh Goc Phu Quoc"                /images/banner3.jpg -> /banner-3.jpeg (anh tom kho, muc, ca kho)
UPDATE banner_quang_cao SET duong_dan_anh = '/banner-3.jpeg', ngay_cap_nhat = NOW(3)
 WHERE ma_banner = 3 AND duong_dan_anh = '/images/banner3.jpg';
-- #4 "Trai Cay Say Healthy - Khong Duong"            /images/banner4.jpg -> /traicaysay.png (anh to trai cay say)
UPDATE banner_quang_cao SET duong_dan_anh = '/traicaysay.png', ngay_cap_nhat = NOW(3)
 WHERE ma_banner = 4 AND duong_dan_anh = '/images/banner4.jpg';
-- #5 "DAC SAN VIET CHINH GOC"                        /images/banners/banner-1.jpg -> /banner.png
UPDATE banner_quang_cao SET duong_dan_anh = '/banner.png', ngay_cap_nhat = NOW(3)
 WHERE ma_banner = 5 AND duong_dan_anh = '/images/banners/banner-1.jpg';
-- #6 "DON HANG MY TU $500 FREE SHIP"                 /images/banners/banner-2.jpg -> /banner-4.jpeg
UPDATE banner_quang_cao SET duong_dan_anh = '/banner-4.jpeg', ngay_cap_nhat = NOW(3)
 WHERE ma_banner = 6 AND duong_dan_anh = '/images/banners/banner-2.jpg';
-- #7 "CA KHO MIEN TAY HUT CHAN KHONG" (placement=category) /images/banners/banner-3.jpg -> /cakho.png
UPDATE banner_quang_cao SET duong_dan_anh = '/cakho.png', ngay_cap_nhat = NOW(3)
 WHERE ma_banner = 7 AND duong_dan_anh = '/images/banners/banner-3.jpg';

-- ---------------------------------------------------------------------
-- 2) BAI VIET (3 dong)
-- ---------------------------------------------------------------------
-- #104 bi-quyet-chon-kho-ca-sac-ngon-chuan-vi-mien-tay -> anh kho ca sac boi
UPDATE bai_viet SET anh_dai_dien = '/products/ca-sac-boi.jpg', ngay_cap_nhat = NOW(3)
 WHERE duong_dan_tinh = 'bi-quyet-chon-kho-ca-sac-ngon-chuan-vi-mien-tay'
   AND anh_dai_dien = '/images/blog/bi-quyet-chon-kho-ca-sac-ngon-chuan-vi-mien-tay.jpg';
-- #105 cach-lam-goi-xoai-tom-kho-chua-ngot-cuc-dua-com -> anh tom kho
UPDATE bai_viet SET anh_dai_dien = '/muckho.png', ngay_cap_nhat = NOW(3)
 WHERE duong_dan_tinh = 'cach-lam-goi-xoai-tom-kho-chua-ngot-cuc-dua-com'
   AND anh_dai_dien = '/images/blog/cach-lam-goi-xoai-tom-kho-chua-ngot-cuc-dua-com.jpg';
-- #106 xu-huong-mang-dac-san-viet-sang-my-lam-qua-bieu-tet -> anh khay mut/trai cay say
UPDATE bai_viet SET anh_dai_dien = '/traicaysay.jpeg', ngay_cap_nhat = NOW(3)
 WHERE duong_dan_tinh = 'xu-huong-mang-dac-san-viet-sang-my-lam-qua-bieu-tet'
   AND anh_dai_dien = '/images/blog/xu-huong-mang-dac-san-viet-sang-my-lam-qua-bieu-tet.jpg';

-- ---------------------------------------------------------------------
-- 3) SAN PHAM / ANH SAN PHAM / ANH BAI VIET: khong co file thieu -> khong UPDATE.
-- 4) DANH MUC: 8 danh muc dang NULL anh (khong phai loi file thieu). Neu muon gan anh
--    dai dien cho danh muc, bo comment khoi duoi (chi cap nhat dong dang NULL):
-- UPDATE danh_muc_san_pham SET duong_dan_anh = CASE duong_dan_tinh
--     WHEN 'ca-kho'            THEN '/cakho.jpeg'
--     WHEN 'tom-muc-kho'       THEN '/muckho.png'
--     WHEN 'trai-cay-say'      THEN '/traicaysay.jpeg'
--     WHEN 'tra-banh-mut'      THEN '/banhkeo.jpeg'
--     WHEN 'gia-vi-viet'       THEN '/giavi.jpeg'
--     WHEN 'gao-nong-san'      THEN '/gao-nong-san.png'
--     WHEN 'do-uong'           THEN '/do-uong.png'
--     WHEN 'dac-san-vung-mien' THEN '/dac-san-vung-mien.png'
--   END, ngay_cap_nhat = NOW(3)
--  WHERE duong_dan_anh IS NULL
--    AND duong_dan_tinh IN ('ca-kho','tom-muc-kho','trai-cay-say','tra-banh-mut','gia-vi-viet','gao-nong-san','do-uong','dac-san-vung-mien');
-- ---------------------------------------------------------------------

COMMIT;
