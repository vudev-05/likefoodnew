-- LIKEFOOD AI upgrade: customer scores, marketing email log, anonymous behavior id (additive)
-- AlterTable
ALTER TABLE `su_kien_hanh_vi` ADD COLUMN `ma_khach_an_danh` VARCHAR(64) NULL;

-- CreateTable
CREATE TABLE `diem_khach_hang` (
    `ma_diem` INTEGER NOT NULL AUTO_INCREMENT,
    `ma_nguoi_dung` INTEGER NOT NULL,
    `diem_quan_tam` INTEGER NOT NULL DEFAULT 0,
    `muc_do` VARCHAR(20) NOT NULL DEFAULT 'COLD',
    `ma_san_pham_quan_tam` INTEGER NULL,
    `diem_san_pham_quan_tam` INTEGER NOT NULL DEFAULT 0,
    `danh_muc_quan_tam` VARCHAR(191) NULL,
    `chi_tiet_diem` LONGTEXT NULL,
    `so_su_kien_30_ngay` INTEGER NOT NULL DEFAULT 0,
    `so_don_hang` INTEGER NOT NULL DEFAULT 0,
    `tong_chi_tieu` DOUBLE NOT NULL DEFAULT 0,
    `hoat_dong_cuoi` DATETIME(3) NULL,
    `don_hang_cuoi` DATETIME(3) NULL,
    `diem_uu_tien_tu_van` INTEGER NOT NULL DEFAULT 0,
    `ly_do_tu_van` TEXT NULL,
    `lan_gui_mail_cuoi` DATETIME(3) NULL,
    `so_mail_da_gui` INTEGER NOT NULL DEFAULT 0,
    `ngay_tinh_diem` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `ngay_cap_nhat` DATETIME(3) NOT NULL,

    UNIQUE INDEX `diem_khach_hang_ma_nguoi_dung_key`(`ma_nguoi_dung`),
    INDEX `diem_khach_hang_diem_quan_tam_idx`(`diem_quan_tam`),
    INDEX `diem_khach_hang_diem_uu_tien_tu_van_idx`(`diem_uu_tien_tu_van`),
    INDEX `diem_khach_hang_muc_do_idx`(`muc_do`),
    PRIMARY KEY (`ma_diem`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `nhat_ky_mail_marketing` (
    `ma_nhat_ky_mail` INTEGER NOT NULL AUTO_INCREMENT,
    `ma_nguoi_dung` INTEGER NOT NULL,
    `ma_san_pham` INTEGER NULL,
    `kich_hoat` VARCHAR(30) NOT NULL,
    `diem_luc_gui` INTEGER NOT NULL DEFAULT 0,
    `trang_thai` VARCHAR(20) NOT NULL,
    `tieu_de` VARCHAR(255) NULL,
    `loi` TEXT NULL,
    `ngay_tao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `nhat_ky_mail_marketing_ma_nguoi_dung_ngay_tao_idx`(`ma_nguoi_dung`, `ngay_tao`),
    INDEX `nhat_ky_mail_marketing_trang_thai_idx`(`trang_thai`),
    PRIMARY KEY (`ma_nhat_ky_mail`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `su_kien_hanh_vi_ma_khach_an_danh_idx` ON `su_kien_hanh_vi`(`ma_khach_an_danh`);

-- AddForeignKey
ALTER TABLE `diem_khach_hang` ADD CONSTRAINT `diem_khach_hang_ma_nguoi_dung_fkey` FOREIGN KEY (`ma_nguoi_dung`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `nhat_ky_mail_marketing` ADD CONSTRAINT `nhat_ky_mail_marketing_ma_nguoi_dung_fkey` FOREIGN KEY (`ma_nguoi_dung`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE CASCADE ON UPDATE CASCADE;

