-- =====================================================================
-- LIKEFOOD - Flash sale live now + keep product sales valid
-- File: prisma/sql/content/2026-12-16_flash_sale_live.sql
-- Times are UTC (Prisma reads/writes DateTime as UTC). Idempotent.
--  1) Sale prices whose end date already passed were still shown as "sale" on the
--     product page and cart. Their end date is moved to 2027-02-20 23:59:59 (the end
--     of the Tet promo season, same as the TET2027/NEWYEAR5 vouchers) so the price
--     shown, the cart and checkout all agree. Edit in Admin > Products if needed.
--  2) "Flash Sale Giữa Tháng 12": 16/12 -> 17/12 (fills the gap before the Tet
--     flash sale that starts 18/12).
--  3) "Flash Sale Sắm Tết 2027": 01/01 -> 05/02/2027 (after the Tet flash sale).
--  Flash price = ROUND(current selling price x (1 - %)) - 0.01, limit = MIN(limit, stock).
-- =====================================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
START TRANSACTION;

-- 1) extend expired product sales
UPDATE san_pham
SET ngay_ket_thuc_khuyen_mai = '2027-02-20 23:59:59.000', ngay_cap_nhat = NOW(3)
WHERE da_xoa = 0 AND dang_khuyen_mai = 1 AND gia_khuyen_mai > 0
  AND ngay_ket_thuc_khuyen_mai IS NOT NULL AND ngay_ket_thuc_khuyen_mai < UTC_TIMESTAMP();

INSERT INTO chien_dich_flash_sale (ten_chien_dich, ten_chien_dich_en, ngay_bat_dau, ngay_ket_thuc, dang_hoat_dong, ngay_tao, ngay_cap_nhat)
SELECT 'Flash Sale Giữa Tháng 12', 'Mid-December Flash Sale', '2026-12-16 00:00:00.000', '2026-12-17 23:59:59.000', 1, NOW(3), NOW(3) FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM chien_dich_flash_sale WHERE ten_chien_dich = 'Flash Sale Giữa Tháng 12');
SET @cid = (SELECT ma_chien_dich FROM chien_dich_flash_sale WHERE ten_chien_dich = 'Flash Sale Giữa Tháng 12' ORDER BY ma_chien_dich LIMIT 1);
INSERT INTO san_pham_flash_sale (ma_chien_dich, ma_san_pham, gia_khuyen_mai, gioi_han_so_luong, so_luong_da_ban, ngay_tao, ngay_cap_nhat)
SELECT @cid, sp.ma_san_pham,
       ROUND(cur.gia * (1 - t.pct / 100)) - 0.01,
       LEAST(t.lim, sp.so_luong_ton_kho), 0, NOW(3), NOW(3)
FROM (
  SELECT 'nuoc-dua-tuoi-dong-hop-ben-tre' AS slug, 15 AS pct, 60 AS lim
  UNION ALL SELECT 'tra-bi-dao-mat-ong' AS slug, 15 AS pct, 50 AS lim
  UNION ALL SELECT 'tra-sua-hoa-tan-thai-lan' AS slug, 12 AS pct, 50 AS lim
  UNION ALL SELECT 'dau-phong-da-ca-ot-toi' AS slug, 20 AS pct, 60 AS lim
  UNION ALL SELECT 'banh-cuon-ha-noi-kho' AS slug, 15 AS pct, 60 AS lim
  UNION ALL SELECT 'gia-vi-bun-bo-hue-cay' AS slug, 15 AS pct, 50 AS lim
  UNION ALL SELECT 'kho-ca-basa-chau-doc' AS slug, 10 AS pct, 30 AS lim
  UNION ALL SELECT 'ca-phe-robusta-buon-ma-thuot' AS slug, 15 AS pct, 40 AS lim
  UNION ALL SELECT 'hoa-qua-say-mix-tong-hop' AS slug, 20 AS pct, 50 AS lim
  UNION ALL SELECT 'nem-ninh-hoa-khanh-hoa' AS slug, 12 AS pct, 25 AS lim
  UNION ALL SELECT 'hat-dieu-rang-muoi-binh-phuoc' AS slug, 12 AS pct, 50 AS lim
  UNION ALL SELECT 'muc-rim-cay-nha-trang' AS slug, 10 AS pct, 35 AS lim
) t
JOIN san_pham sp ON sp.duong_dan_tinh = t.slug COLLATE utf8mb4_unicode_ci
JOIN (SELECT ma_san_pham,
             CASE WHEN dang_khuyen_mai = 1 AND gia_khuyen_mai > 0 AND gia_khuyen_mai < gia_ban
                       AND (ngay_ket_thuc_khuyen_mai IS NULL OR ngay_ket_thuc_khuyen_mai >= UTC_TIMESTAMP())
                  THEN gia_khuyen_mai ELSE gia_ban END AS gia
      FROM san_pham) cur ON cur.ma_san_pham = sp.ma_san_pham
WHERE @cid IS NOT NULL AND sp.hien_thi = 1 AND sp.da_xoa = 0 AND sp.so_luong_ton_kho > 0
  AND ROUND(cur.gia * (1 - t.pct / 100)) - 0.01 > 0
  AND ROUND(cur.gia * (1 - t.pct / 100)) - 0.01 < cur.gia
  AND NOT EXISTS (SELECT 1 FROM san_pham_flash_sale f WHERE f.ma_chien_dich = @cid AND f.ma_san_pham = sp.ma_san_pham);


INSERT INTO chien_dich_flash_sale (ten_chien_dich, ten_chien_dich_en, ngay_bat_dau, ngay_ket_thuc, dang_hoat_dong, ngay_tao, ngay_cap_nhat)
SELECT 'Flash Sale Sắm Tết 2027', 'Tet Shopping Flash Sale 2027', '2027-01-01 00:00:00.000', '2027-02-05 23:59:59.000', 1, NOW(3), NOW(3) FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM chien_dich_flash_sale WHERE ten_chien_dich = 'Flash Sale Sắm Tết 2027');
SET @cid = (SELECT ma_chien_dich FROM chien_dich_flash_sale WHERE ten_chien_dich = 'Flash Sale Sắm Tết 2027' ORDER BY ma_chien_dich LIMIT 1);
INSERT INTO san_pham_flash_sale (ma_chien_dich, ma_san_pham, gia_khuyen_mai, gioi_han_so_luong, so_luong_da_ban, ngay_tao, ngay_cap_nhat)
SELECT @cid, sp.ma_san_pham,
       ROUND(cur.gia * (1 - t.pct / 100)) - 0.01,
       LEAST(t.lim, sp.so_luong_ton_kho), 0, NOW(3), NOW(3)
FROM (
  SELECT 'kho-heo-mat-ong-nam-cung' AS slug, 10 AS pct, 30 AS lim
  UNION ALL SELECT 'tra-hoa-cuc-la-ma' AS slug, 10 AS pct, 40 AS lim
  UNION ALL SELECT 'kho-ca-thu-da-nang' AS slug, 8 AS pct, 20 AS lim
  UNION ALL SELECT 'com-lam-ong-tre-tay-bac' AS slug, 15 AS pct, 30 AS lim
  UNION ALL SELECT 'dau-hu-kho-tam-gia-vi' AS slug, 15 AS pct, 50 AS lim
  UNION ALL SELECT 'banh-trang-tron-tay-ninh' AS slug, 20 AS pct, 80 AS lim
  UNION ALL SELECT 'sau-rieng-say-kho-cai-mon' AS slug, 10 AS pct, 25 AS lim
  UNION ALL SELECT 'lap-xuong-tuoi-can-tho' AS slug, 10 AS pct, 30 AS lim
  UNION ALL SELECT 'nuoc-mam-phu-quoc-40-do-dam' AS slug, 10 AS pct, 40 AS lim
  UNION ALL SELECT 'vai-say-kho-luc-ngan' AS slug, 10 AS pct, 40 AS lim
  UNION ALL SELECT 'tra-atiso-da-lat' AS slug, 12 AS pct, 50 AS lim
  UNION ALL SELECT 'chuoi-say-gion-tien-giang' AS slug, 20 AS pct, 80 AS lim
) t
JOIN san_pham sp ON sp.duong_dan_tinh = t.slug COLLATE utf8mb4_unicode_ci
JOIN (SELECT ma_san_pham,
             CASE WHEN dang_khuyen_mai = 1 AND gia_khuyen_mai > 0 AND gia_khuyen_mai < gia_ban
                       AND (ngay_ket_thuc_khuyen_mai IS NULL OR ngay_ket_thuc_khuyen_mai >= UTC_TIMESTAMP())
                  THEN gia_khuyen_mai ELSE gia_ban END AS gia
      FROM san_pham) cur ON cur.ma_san_pham = sp.ma_san_pham
WHERE @cid IS NOT NULL AND sp.hien_thi = 1 AND sp.da_xoa = 0 AND sp.so_luong_ton_kho > 0
  AND ROUND(cur.gia * (1 - t.pct / 100)) - 0.01 > 0
  AND ROUND(cur.gia * (1 - t.pct / 100)) - 0.01 < cur.gia
  AND NOT EXISTS (SELECT 1 FROM san_pham_flash_sale f WHERE f.ma_chien_dich = @cid AND f.ma_san_pham = sp.ma_san_pham);

COMMIT;
