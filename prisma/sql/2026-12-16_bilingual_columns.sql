-- LIKEFOOD - Bilingual (vi/en) columns, 2026-12-16
-- Matches prisma/schema.prisma. Safe to run more than once (MariaDB/MySQL 8 "IF NOT EXISTS").
-- Run with:  npx prisma db push      (preferred)
--       or:  mysql -u root weblikefood < prisma/sql/2026-12-16_bilingual_columns.sql
-- English columns are optional: the site falls back to the Vietnamese column when they are empty.

-- Homepage sections (title / subtitle / description shown on the home page)
ALTER TABLE `khung_trang_chu`
  ADD COLUMN IF NOT EXISTS `tieu_de_en` VARCHAR(255) NULL AFTER `tieu_de`,
  ADD COLUMN IF NOT EXISTS `phu_de_en`  VARCHAR(500) NULL AFTER `phu_de`,
  ADD COLUMN IF NOT EXISTS `mo_ta_en`   TEXT         NULL AFTER `mo_ta`;

-- Flash sale campaign name
ALTER TABLE `chien_dich_flash_sale`
  ADD COLUMN IF NOT EXISTS `ten_chien_dich_en` VARCHAR(191) NULL AFTER `ten_chien_dich`;

-- Image alt text (accessibility + English SEO)
ALTER TABLE `anh_san_pham`
  ADD COLUMN IF NOT EXISTS `van_ban_thay_the_en` VARCHAR(191) NULL AFTER `van_ban_thay_the`;
ALTER TABLE `anh_bai_viet`
  ADD COLUMN IF NOT EXISTS `van_ban_thay_the_en` VARCHAR(191) NULL AFTER `van_ban_thay_the`;

-- Customer notifications (system-generated; English text is written alongside Vietnamese)
ALTER TABLE `thong_bao`
  ADD COLUMN IF NOT EXISTS `tieu_de_en`  VARCHAR(191) NULL AFTER `tieu_de`,
  ADD COLUMN IF NOT EXISTS `noi_dung_en` TEXT         NULL AFTER `noi_dung`;
