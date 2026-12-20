-- =====================================================================
-- LIKEFOOD - Banner Tet 2027 + khung trang chu (homepage sections)
-- File: prisma/sql/content/2026-12-16_banners_sections.sql
-- Bang: banner_quang_cao (model banner)
-- Idempotent: moi banner chi duoc them neu chua co banner cung tieu_de + vi_tri_hien_thi.
--
-- LUU Y QUAN TRONG (doc truoc khi chay):
--  * GET /api/banners?placement=home tra ve toi da 3 banner dang hieu luc,
--    sap xep thu_tu_uu_tien GIAM DAN. 3 banner duoi day co uu tien 90/85/80
--    (banner cu: 0..4) nen se chiem ca 3 vi tri trong thoi gian 16/12/2026 -> 20/02/2027.
--  * HIEN TAI trang chu (src/app/(shop)/page.tsx) KHONG doc banner tu DB:
--    BannerCarousel dung 4 anh co dinh (/banner-1..4.jpeg) va PromoBanners viet cung.
--    Component doc DB la src/components/shared/HeroCarousel.tsx nhung khong duoc
--    import o dau ca. => Banner nay se thay trong Admin > CMS, va chi hien tren
--    trang chu khi dev gan HeroCarousel (hoac cho BannerCarousel doc /api/banners).
--  * Banner 3 nhac ma TET2027 / NEWYEAR5 -> chay 2026-12-16_promotions.sql truoc
--    (hoac cung luc) de ma ton tai.
--  * Thoi gian luu theo UTC (Prisma doc/ghi DateTime dang UTC).
--
-- KHUNG TRANG CHU (khung_trang_chu / homepageSection): KHONG TAO DONG NAO.
--  Ly do: trang chu khong render section dong. Chi co Admin (/admin/homepage),
--  /api/admin/homepage-sections va /api/homepage-sections dung bang nay; khong co
--  component nao o src/components/home/** hay src/app/(shop)/page.tsx goi
--  /api/homepage-sections. Them dong vao bang se khong thay doi gi tren website.
-- =====================================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
START TRANSACTION;

-- 1) Banner chinh Tet 2027 -> /products
INSERT INTO banner_quang_cao
  (duong_dan_anh, tieu_de, tieu_de_en, phu_de, phu_de_en, van_ban_nut, van_ban_nut_en, duong_dan_nut,
   ngay_bat_dau, ngay_ket_thuc, thu_tu_uu_tien, dang_hoat_dong, vi_tri_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT '/banner-4.jpeg',
       'Đón Tết Đinh Mùi 2027 - Quà Quê Ấm Áp',
       'Lunar New Year 2027 - Gifts That Taste Like Home',
       'Mứt Tết, trà, hải sản khô và đặc sản ba miền cho mâm cỗ và quà biếu. Miễn phí vận chuyển cho đơn từ $500.',
       'Candied fruits, tea, dried seafood and regional specialties for your Tet table and gifts. Free shipping on orders $500+.',
       'Mua quà Tết', 'Shop Tet Gifts', '/products',
       '2026-12-16 00:00:00.000', '2027-02-20 23:59:59.000', 90, 1, 'home', NOW(3), NOW(3)
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM banner_quang_cao WHERE tieu_de = 'Đón Tết Đinh Mùi 2027 - Quà Quê Ấm Áp' AND vi_tri_hien_thi = 'home');

-- 2) Flash Sale don Tet -> /flash-sale
INSERT INTO banner_quang_cao
  (duong_dan_anh, tieu_de, tieu_de_en, phu_de, phu_de_en, van_ban_nut, van_ban_nut_en, duong_dan_nut,
   ngay_bat_dau, ngay_ket_thuc, thu_tu_uu_tien, dang_hoat_dong, vi_tri_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT '/banner-3.jpeg',
       'Flash Sale Đón Tết 2027',
       'Lunar New Year 2027 Flash Sale',
       'Giá sốc cho các đặc sản bán chạy từ 18/12 đến 31/12/2026. Số lượng có hạn.',
       'Special prices on best-selling specialties, Dec 18-31, 2026. Limited quantities.',
       'Xem Flash Sale', 'View Flash Sale', '/flash-sale',
       '2026-12-16 00:00:00.000', '2027-02-20 23:59:59.000', 85, 1, 'home', NOW(3), NOW(3)
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM banner_quang_cao WHERE tieu_de = 'Flash Sale Đón Tết 2027' AND vi_tri_hien_thi = 'home');
-- Ghi chu: flash sale ket thuc 31/12/2026. Neu muon banner nay het han cung luc,
-- doi ngay_ket_thuc thanh '2026-12-31 23:59:59.000' (hoac tat dang_hoat_dong sau ngay 31/12).

-- 3) Voucher Tet -> /vouchers
INSERT INTO banner_quang_cao
  (duong_dan_anh, tieu_de, tieu_de_en, phu_de, phu_de_en, van_ban_nut, van_ban_nut_en, duong_dan_nut,
   ngay_bat_dau, ngay_ket_thuc, thu_tu_uu_tien, dang_hoat_dong, vi_tri_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT '/mut_traicay.png',
       'Lì Xì Đầu Năm: Mã TET2027 & NEWYEAR5',
       'New Year Lucky Codes: TET2027 & NEWYEAR5',
       'TET2027 giảm 10% (tối đa $15) cho đơn từ $60. NEWYEAR5 giảm $5 cho đơn từ $40. Hạn dùng đến 20/02/2027.',
       'TET2027: 10% off (up to $15) on orders $60+. NEWYEAR5: $5 off orders $40+. Valid through Feb 20, 2027.',
       'Lấy mã ngay', 'Get Your Code', '/vouchers',
       '2026-12-16 00:00:00.000', '2027-02-20 23:59:59.000', 80, 1, 'home', NOW(3), NOW(3)
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM banner_quang_cao WHERE tieu_de = 'Lì Xì Đầu Năm: Mã TET2027 & NEWYEAR5' AND vi_tri_hien_thi = 'home');

COMMIT;

-- Kiem tra:
-- SELECT ma_banner, tieu_de, thu_tu_uu_tien, ngay_bat_dau, ngay_ket_thuc, duong_dan_anh
--   FROM banner_quang_cao WHERE vi_tri_hien_thi = 'home' ORDER BY thu_tu_uu_tien DESC;
