-- =====================================================================
-- LIKEFOOD - Flash Sale don Tet 2027 + voucher Tet
-- File: prisma/sql/content/2026-12-16_promotions.sql
-- Bang: chien_dich_flash_sale, san_pham_flash_sale, phieu_giam_gia
-- Idempotent: chay lai nhieu lan khong tao trung (kiem tra ten chien dich,
--             cap (chien dich, san pham) va ma_code).
-- Thoi gian luu theo UTC (Prisma doc/ghi DateTime dang UTC). 2026-12-18 00:00 UTC
-- = 17/12 16:00 gio PST. Neu muon bat dau dung 0h gio My, cong them 5-8 tieng.
-- =====================================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

-- #####################################################################
-- ##  KHOI CAU HINH - CHU SHOP CO THE SUA TRUOC KHI CHAY               ##
-- #####################################################################

-- Chien dich flash sale
SET @fs_name    = 'Flash Sale Đón Tết 2027';
SET @fs_name_en = 'Lunar New Year 2027 Flash Sale';
SET @fs_start   = '2026-12-18 00:00:00.000';
SET @fs_end     = '2026-12-31 23:59:59.000';

-- Voucher TET2027: giam % co tran
SET @tet_pct      = 10;     -- % giam
SET @tet_max      = 15;     -- giam toi da ($)
SET @tet_min      = 60;     -- don toi thieu ($)
-- Voucher NEWYEAR5: giam co dinh
SET @ny_amount    = 5;      -- so tien giam ($)
SET @ny_min       = 40;     -- don toi thieu ($)
-- Chung cho 2 voucher
SET @v_start      = '2026-12-16 00:00:00.000';
SET @v_end        = '2027-02-20 23:59:59.000';
SET @v_limit      = 500;    -- tong so luot dung

-- San pham flash sale: (slug, % giam so voi GIA DANG BAN, gioi han so luong)
-- "Gia dang ban" = gia_khuyen_mai neu san pham dang khuyen mai, nguoc lai = gia_ban.
-- Gia flash = ROUND(gia_dang_ban * (1 - %/100)) - 0.01  (luon ket thuc bang .99)
-- gioi_han_so_luong thuc te = MIN(gia tri duoi day, ton kho hien tai).
-- (Danh sach nam ngay trong cau INSERT o buoc 2, dang bang dan xuat -
--  KHONG dung CREATE TEMPORARY TABLE vi tung lam treo MariaDB 10.4 cua XAMPP.)
-- slug, % giam, gioi han:
--   ca-com-rang-muoi-ot               15%  60
--   kho-ca-ngat-song-tien             12%  35
--   ruoc-tom-kho-hue                  15%  40
--   tom-rim-me-sai-gon                12%  35
--   dua-say-deo-tien-giang            15%  60
--   mut-dua-non-ben-tre               20%  60
--   che-kho-sen-long-an               15%  50
--   gia-vi-pho-bac-ha-noi             12%  60
--   cha-lua-ha-noi-bach-hoa           10%  30
--   banh-phong-tom-sa-giang           15%  70
--   hat-dua-rang-muoi-tet             15%  80
--   bot-cacao-nguyen-chat-dak-lak     12%  50
-- (Gia ben phai la du kien tinh theo du lieu ngay 16/12/2026.)

-- #####################################################################
-- ##  HET KHOI CAU HINH                                                 ##
-- #####################################################################

START TRANSACTION;

-- 1) Chien dich flash sale
INSERT INTO chien_dich_flash_sale (ten_chien_dich, ten_chien_dich_en, ngay_bat_dau, ngay_ket_thuc, dang_hoat_dong, ngay_tao, ngay_cap_nhat)
SELECT @fs_name, @fs_name_en, @fs_start, @fs_end, 1, NOW(3), NOW(3)
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM chien_dich_flash_sale WHERE ten_chien_dich = @fs_name);

SET @fs_id = (SELECT ma_chien_dich FROM chien_dich_flash_sale WHERE ten_chien_dich = @fs_name ORDER BY ma_chien_dich LIMIT 1);

-- 2) San pham trong chien dich
INSERT INTO san_pham_flash_sale (ma_chien_dich, ma_san_pham, gia_khuyen_mai, gioi_han_so_luong, so_luong_da_ban, ngay_tao, ngay_cap_nhat)
SELECT @fs_id,
       sp.ma_san_pham,
       ROUND(cur.gia_dang_ban * (1 - t.discount_pct / 100)) - 0.01 AS gia_flash,
       LEAST(t.stock_limit, sp.so_luong_ton_kho),
       0, NOW(3), NOW(3)
FROM (
  SELECT 'ca-com-rang-muoi-ot' AS slug, 15 AS discount_pct, 60 AS stock_limit
  UNION ALL SELECT 'kho-ca-ngat-song-tien', 12, 35
  UNION ALL SELECT 'ruoc-tom-kho-hue', 15, 40
  UNION ALL SELECT 'tom-rim-me-sai-gon', 12, 35
  UNION ALL SELECT 'dua-say-deo-tien-giang', 15, 60
  UNION ALL SELECT 'mut-dua-non-ben-tre', 20, 60
  UNION ALL SELECT 'che-kho-sen-long-an', 15, 50
  UNION ALL SELECT 'gia-vi-pho-bac-ha-noi', 12, 60
  UNION ALL SELECT 'cha-lua-ha-noi-bach-hoa', 10, 30
  UNION ALL SELECT 'banh-phong-tom-sa-giang', 15, 70
  UNION ALL SELECT 'hat-dua-rang-muoi-tet', 15, 80
  UNION ALL SELECT 'bot-cacao-nguyen-chat-dak-lak', 12, 50
) t
JOIN san_pham sp ON sp.duong_dan_tinh = t.slug COLLATE utf8mb4_unicode_ci
JOIN (
  SELECT ma_san_pham,
         CASE WHEN dang_khuyen_mai = 1 AND gia_khuyen_mai IS NOT NULL AND gia_khuyen_mai > 0
              THEN gia_khuyen_mai ELSE gia_ban END AS gia_dang_ban
  FROM san_pham
) cur ON cur.ma_san_pham = sp.ma_san_pham
WHERE @fs_id IS NOT NULL
  AND sp.hien_thi = 1 AND sp.da_xoa = 0 AND sp.so_luong_ton_kho > 0
  AND ROUND(cur.gia_dang_ban * (1 - t.discount_pct / 100)) - 0.01 > 0
  AND ROUND(cur.gia_dang_ban * (1 - t.discount_pct / 100)) - 0.01 < cur.gia_dang_ban
  AND NOT EXISTS (SELECT 1 FROM san_pham_flash_sale f WHERE f.ma_chien_dich = @fs_id AND f.ma_san_pham = sp.ma_san_pham);

-- 3) Voucher
-- loai_giam_gia: code chi nhan 'PERCENTAGE' (giam %) - moi gia tri khac bi tinh la giam co dinh ($).
-- danh_muc_ap_dung = 'all': hien o tab "Tat ca" trang /vouchers (cac gia tri khac nhu 'shipping', 'flash',
-- 'new' chi dung de loc tab; 'shipping' con duoc bo loc "free ship" trang san pham dung).
-- KHONG tao voucher mien phi van chuyen: quy tac phi ship co dinh trong code (mien phi tu $500).
INSERT INTO phieu_giam_gia (ma_code, loai_giam_gia, gia_tri_giam, gia_tri_don_hang_toi_thieu, muc_giam_toi_da,
                            ngay_bat_dau, ngay_ket_thuc, dang_hoat_dong, gioi_han_su_dung, so_luot_da_su_dung,
                            danh_muc_ap_dung, ngay_tao, ngay_cap_nhat)
SELECT 'TET2027', 'PERCENTAGE', @tet_pct, @tet_min, @tet_max, @v_start, @v_end, 1, @v_limit, 0, 'all', NOW(3), NOW(3)
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM phieu_giam_gia WHERE ma_code = 'TET2027');

INSERT INTO phieu_giam_gia (ma_code, loai_giam_gia, gia_tri_giam, gia_tri_don_hang_toi_thieu, muc_giam_toi_da,
                            ngay_bat_dau, ngay_ket_thuc, dang_hoat_dong, gioi_han_su_dung, so_luot_da_su_dung,
                            danh_muc_ap_dung, ngay_tao, ngay_cap_nhat)
SELECT 'NEWYEAR5', 'FIXED', @ny_amount, @ny_min, NULL, @v_start, @v_end, 1, @v_limit, 0, 'all', NOW(3), NOW(3)
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM phieu_giam_gia WHERE ma_code = 'NEWYEAR5');

COMMIT;


-- ---------------------------------------------------------------------
-- (TUY CHON - DANG TAT) Sua loi du lieu voucher cu:
-- Cac voucher cu WELCOME10, DACSAN20, VIETNAM30, TET2026, SUMMER25, NEWUSER15 dang luu
-- loai_giam_gia = 'PERCENT', trong khi code (api/coupons/validate, api/orders, ...) chi
-- so sanh voi 'PERCENTAGE' -> hien tai cac ma nay bi tinh thanh giam CO DINH $10/$20/$30...
-- Bo comment dong duoi neu muon chung giam theo % dung y do:
-- UPDATE phieu_giam_gia SET loai_giam_gia = 'PERCENTAGE', ngay_cap_nhat = NOW(3) WHERE loai_giam_gia = 'PERCENT';
-- ---------------------------------------------------------------------

-- Kiem tra:
-- SELECT c.ma_chien_dich, c.ten_chien_dich, s.ma_san_pham, p.ten_san_pham, p.gia_ban, p.gia_khuyen_mai,
--        s.gia_khuyen_mai AS gia_flash, s.gioi_han_so_luong
--   FROM chien_dich_flash_sale c JOIN san_pham_flash_sale s ON s.ma_chien_dich = c.ma_chien_dich
--   JOIN san_pham p ON p.ma_san_pham = s.ma_san_pham WHERE c.ten_chien_dich = 'Flash Sale Đón Tết 2027';
-- SELECT * FROM phieu_giam_gia WHERE ma_code IN ('TET2027','NEWYEAR5');
