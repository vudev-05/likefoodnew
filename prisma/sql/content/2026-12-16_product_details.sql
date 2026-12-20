-- =====================================================================
-- LIKEFOOD - Product details: specifications, gallery, tags, demo Q&A, demo carts
-- File: prisma/sql/content/2026-12-16_product_details.sql (generated)
-- Idempotent: each block only inserts rows that do not exist yet.
--  * Specs only use facts already in san_pham (origin from the product name, weight,
--    brand, category) plus generic storage/serving guidance per category.
--    Shelf life is NOT invented: it points to the date printed on the package.
--  * Q&A and carts belong to demo users (@demo.likefood.test); remove_demo_data.sql
--    deletes those users and therefore these rows (ON DELETE CASCADE).
-- =====================================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
START TRANSACTION;

-- 1) Specifications (only for products that have none yet)
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 1 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Đồng Tháp, Việt Nam' AS v, 'Dong Thap, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 1 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500g' AS v, '500g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 1 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 1 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Cá khô' AS v, 'Dried Fish' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 1 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 1 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn.' AS v, 'Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 1 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 1 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng than, chiên giòn hoặc nướng nồi chiên không dầu; chấm nước mắm me hoặc tương ớt.' AS v, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 1)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 1);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 2 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Cà Mau, Việt Nam' AS v, 'Ca Mau, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 2 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 2 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 2 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Cá khô' AS v, 'Dried Fish' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 2 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 2 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn.' AS v, 'Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 2 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 2 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng than, chiên giòn hoặc nướng nồi chiên không dầu; chấm nước mắm me hoặc tương ớt.' AS v, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 2)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 2);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 3 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 3 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 3 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 3 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Cá khô' AS v, 'Dried Fish' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 3 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 3 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn.' AS v, 'Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 3 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 3 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng than, chiên giòn hoặc nướng nồi chiên không dầu; chấm nước mắm me hoặc tương ớt.' AS v, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 3)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 3);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 4 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Cà Mau, Việt Nam' AS v, 'Ca Mau, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 4 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500g' AS v, '500g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 4 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 4 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Tôm & Mực khô' AS v, 'Dried Shrimp & Squid' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 4 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 4 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên để ngăn mát hoặc ngăn đông để giữ màu và vị ngọt.' AS v, 'Cool, dry place. After opening, refrigerate or freeze to keep the color and natural sweetness.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 4 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 4 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng xé ăn liền, rang me, xào hoặc nấu canh, nấu cháo để tạo vị ngọt.' AS v, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 4)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 4);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 5 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Phú Quốc, Việt Nam' AS v, 'Phu Quoc, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 5 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500g' AS v, '500g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 5 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Mekong Foods' AS v, 'Mekong Foods' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 5 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Tôm & Mực khô' AS v, 'Dried Shrimp & Squid' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 5 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 5 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên để ngăn mát hoặc ngăn đông để giữ màu và vị ngọt.' AS v, 'Cool, dry place. After opening, refrigerate or freeze to keep the color and natural sweetness.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 5 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 5 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng xé ăn liền, rang me, xào hoặc nấu canh, nấu cháo để tạo vị ngọt.' AS v, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 5)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 5);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 6 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Sài Gòn, Việt Nam' AS v, 'Saigon, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 6 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 6 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Nông Sản Sạch VN' AS v, 'Nông Sản Sạch VN' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 6 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Tôm & Mực khô' AS v, 'Dried Shrimp & Squid' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 6 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 6 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên để ngăn mát hoặc ngăn đông để giữ màu và vị ngọt.' AS v, 'Cool, dry place. After opening, refrigerate or freeze to keep the color and natural sweetness.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 6 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 6 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng xé ăn liền, rang me, xào hoặc nấu canh, nấu cháo để tạo vị ngọt.' AS v, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 6)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 6);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 7 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Cam Ranh, Việt Nam' AS v, 'Cam Ranh, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 7 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 7 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Phú Quốc Premium' AS v, 'Phú Quốc Premium' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 7 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trái cây sấy' AS v, 'Dried Fruits' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 7 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng. Sau khi mở, kẹp chặt miệng túi để trái cây không bị ẩm.' AS v, 'Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 7 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 7 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp như món ăn vặt, dùng kèm trà hoặc trộn sữa chua, ngũ cốc.' AS v, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 7)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 7);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 8 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Tiền Giang, Việt Nam' AS v, 'Tien Giang, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 8 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '150g' AS v, '150g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 8 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 8 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trái cây sấy' AS v, 'Dried Fruits' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 8 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng. Sau khi mở, kẹp chặt miệng túi để trái cây không bị ẩm.' AS v, 'Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 8 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 8 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp như món ăn vặt, dùng kèm trà hoặc trộn sữa chua, ngũ cốc.' AS v, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 8)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 8);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 9 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Đồng Nai, Việt Nam' AS v, 'Dong Nai, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 9 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '180g' AS v, '180g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 9 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 9 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trái cây sấy' AS v, 'Dried Fruits' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 9 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng. Sau khi mở, kẹp chặt miệng túi để trái cây không bị ẩm.' AS v, 'Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 9 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 9 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp như món ăn vặt, dùng kèm trà hoặc trộn sữa chua, ngũ cốc.' AS v, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 9)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 9);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 10 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Bến Tre, Việt Nam' AS v, 'Ben Tre, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 10 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 10 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 10 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trà & Bánh mứt' AS v, 'Teas & Sweets' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 10 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ẩm và mùi lạ; đậy kín sau khi dùng.' AS v, 'Cool, dry place away from moisture and strong odors; reseal after each use.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 10 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 10 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng kèm trà, bày mâm Tết hoặc làm quà biếu.' AS v, 'Enjoy with tea, on the Tet table, or as a gift.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 10)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 10);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 11 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Tây Hồ, Việt Nam' AS v, 'Tay Ho, Hanoi, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 11 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '100g' AS v, '100g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 11 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 11 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trà & Bánh mứt' AS v, 'Teas & Sweets' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 11 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ẩm và mùi lạ; đậy kín sau khi dùng.' AS v, 'Cool, dry place away from moisture and strong odors; reseal after each use.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 11 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 11 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Pha với nước khoảng 85–95°C, hãm 3–5 phút; có thể pha lại 2–3 lần.' AS v, 'Steep in water at about 85–95°C (185–203°F) for 3–5 minutes; can be re-steeped 2–3 times.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 11)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 11);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 12 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Tây Ninh, Việt Nam' AS v, 'Tay Ninh, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 12 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 12 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Mekong Foods' AS v, 'Mekong Foods' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 12 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ ăn vặt' AS v, 'Snacks' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 12 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn.' AS v, 'Cool, dry place away from sunlight; reseal the bag to keep it crunchy.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 12 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 12 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà.' AS v, 'Ready to eat — great for movie nights, picnics or gifting.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 12)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 12);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 13 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Phú Quốc, Việt Nam' AS v, 'Phu Quoc, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 13 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500ml' AS v, '500ml' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 13 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Nông Sản Sạch VN' AS v, 'Nông Sản Sạch VN' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 13 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gia vị Việt' AS v, 'Vietnamese Spices' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 13 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát.' AS v, 'Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 13 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 13 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt.' AS v, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 13)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 13);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 14 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Tây Ninh, Việt Nam' AS v, 'Tay Ninh, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 14 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '150g' AS v, '150g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 14 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Phú Quốc Premium' AS v, 'Phú Quốc Premium' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 14 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gia vị Việt' AS v, 'Vietnamese Spices' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 14 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát.' AS v, 'Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 14 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 14 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt.' AS v, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 14)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 14);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 15 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Đà Nẵng, Việt Nam' AS v, 'Da Nang, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 15 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 15 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 15 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gia vị Việt' AS v, 'Vietnamese Spices' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 15 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát.' AS v, 'Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 15 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 15 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt.' AS v, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 15)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 15);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 16 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Kiên Giang, Việt Nam' AS v, 'Kien Giang, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 16 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '400g' AS v, '400g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 16 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 16 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Cá khô' AS v, 'Dried Fish' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 16 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 16 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn.' AS v, 'Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 16 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 16 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng than, chiên giòn hoặc nướng nồi chiên không dầu; chấm nước mắm me hoặc tương ớt.' AS v, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 16)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 16);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 17 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Cà Mau, Việt Nam' AS v, 'Ca Mau, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 17 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 17 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 17 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Cá khô' AS v, 'Dried Fish' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 17 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 17 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn.' AS v, 'Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 17 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 17 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng than, chiên giòn hoặc nướng nồi chiên không dầu; chấm nước mắm me hoặc tương ớt.' AS v, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 17)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 17);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 18 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 18 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '250g' AS v, '250g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 18 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 18 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Cá khô' AS v, 'Dried Fish' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 18 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 18 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn.' AS v, 'Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 18 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 18 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng than, chiên giòn hoặc nướng nồi chiên không dầu; chấm nước mắm me hoặc tương ớt.' AS v, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 18)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 18);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 19 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Bình Định, Việt Nam' AS v, 'Binh Dinh, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 19 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 19 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Mekong Foods' AS v, 'Mekong Foods' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 19 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Cá khô' AS v, 'Dried Fish' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 19 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 19 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn.' AS v, 'Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 19 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 19 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng than, chiên giòn hoặc nướng nồi chiên không dầu; chấm nước mắm me hoặc tương ớt.' AS v, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 19)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 19);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 20 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Phan Thiết, Việt Nam' AS v, 'Phan Thiet, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 20 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 20 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Nông Sản Sạch VN' AS v, 'Nông Sản Sạch VN' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 20 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Cá khô' AS v, 'Dried Fish' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 20 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 20 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn.' AS v, 'Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 20 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 20 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng than, chiên giòn hoặc nướng nồi chiên không dầu; chấm nước mắm me hoặc tương ớt.' AS v, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 20)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 20);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 21 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Đà Nẵng, Việt Nam' AS v, 'Da Nang, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 21 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500g' AS v, '500g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 21 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Phú Quốc Premium' AS v, 'Phú Quốc Premium' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 21 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Cá khô' AS v, 'Dried Fish' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 21 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 21 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn.' AS v, 'Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 21 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 21 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng than, chiên giòn hoặc nướng nồi chiên không dầu; chấm nước mắm me hoặc tương ớt.' AS v, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 21)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 21);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 22 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Sông Tiền, Việt Nam' AS v, 'Tien River (Mekong Delta), Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 22 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '400g' AS v, '400g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 22 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 22 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Cá khô' AS v, 'Dried Fish' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 22 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 22 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn.' AS v, 'Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 22 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 22 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng than, chiên giòn hoặc nướng nồi chiên không dầu; chấm nước mắm me hoặc tương ớt.' AS v, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 22)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 22);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 23 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Trà Vinh, Việt Nam' AS v, 'Tra Vinh, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 23 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '250g' AS v, '250g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 23 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 23 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Cá khô' AS v, 'Dried Fish' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 23 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 23 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn.' AS v, 'Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 23 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 23 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Pha với nước khoảng 85–95°C, hãm 3–5 phút; có thể pha lại 2–3 lần.' AS v, 'Steep in water at about 85–95°C (185–203°F) for 3–5 minutes; can be re-steeped 2–3 times.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 23)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 23);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 24 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 24 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500g' AS v, '500g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 24 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 24 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Cá khô' AS v, 'Dried Fish' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 24 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 24 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn.' AS v, 'Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 24 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 24 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng than, chiên giòn hoặc nướng nồi chiên không dầu; chấm nước mắm me hoặc tương ớt.' AS v, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 24)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 24);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 25 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 25 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '150g' AS v, '150g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 25 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 25 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Cá khô' AS v, 'Dried Fish' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 25 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 25 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn.' AS v, 'Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 25 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 25 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng than, chiên giòn hoặc nướng nồi chiên không dầu; chấm nước mắm me hoặc tương ớt.' AS v, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 25)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 25);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 26 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Châu Đốc, Việt Nam' AS v, 'Chau Doc, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 26 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 26 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Mekong Foods' AS v, 'Mekong Foods' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 26 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Cá khô' AS v, 'Dried Fish' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 26 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 26 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn.' AS v, 'Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 26 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 26 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng than, chiên giòn hoặc nướng nồi chiên không dầu; chấm nước mắm me hoặc tương ớt.' AS v, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 26)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 26);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 27 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Phan Rang, Việt Nam' AS v, 'Phan Rang, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 27 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '400g' AS v, '400g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 27 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Nông Sản Sạch VN' AS v, 'Nông Sản Sạch VN' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 27 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Cá khô' AS v, 'Dried Fish' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 27 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 27 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn.' AS v, 'Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 27 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 27 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng than, chiên giòn hoặc nướng nồi chiên không dầu; chấm nước mắm me hoặc tương ớt.' AS v, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 27)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 27);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 28 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Bạc Liêu, Việt Nam' AS v, 'Bac Lieu, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 28 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 28 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Phú Quốc Premium' AS v, 'Phú Quốc Premium' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 28 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Tôm & Mực khô' AS v, 'Dried Shrimp & Squid' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 28 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 28 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên để ngăn mát hoặc ngăn đông để giữ màu và vị ngọt.' AS v, 'Cool, dry place. After opening, refrigerate or freeze to keep the color and natural sweetness.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 28 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 28 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng xé ăn liền, rang me, xào hoặc nấu canh, nấu cháo để tạo vị ngọt.' AS v, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 28)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 28);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 29 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Đồng Tháp, Việt Nam' AS v, 'Dong Thap, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 29 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 29 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 29 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Tôm & Mực khô' AS v, 'Dried Shrimp & Squid' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 29 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 29 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên để ngăn mát hoặc ngăn đông để giữ màu và vị ngọt.' AS v, 'Cool, dry place. After opening, refrigerate or freeze to keep the color and natural sweetness.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 29 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 29 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng xé ăn liền, rang me, xào hoặc nấu canh, nấu cháo để tạo vị ngọt.' AS v, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 29)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 29);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 30 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Nha Trang, Việt Nam' AS v, 'Nha Trang, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 30 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 30 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 30 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Tôm & Mực khô' AS v, 'Dried Shrimp & Squid' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 30 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 30 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên để ngăn mát hoặc ngăn đông để giữ màu và vị ngọt.' AS v, 'Cool, dry place. After opening, refrigerate or freeze to keep the color and natural sweetness.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 30 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 30 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng xé ăn liền, rang me, xào hoặc nấu canh, nấu cháo để tạo vị ngọt.' AS v, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 30)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 30);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 31 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Kiên Giang, Việt Nam' AS v, 'Kien Giang, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 31 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500g' AS v, '500g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 31 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 31 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Tôm & Mực khô' AS v, 'Dried Shrimp & Squid' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 31 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 31 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên để ngăn mát hoặc ngăn đông để giữ màu và vị ngọt.' AS v, 'Cool, dry place. After opening, refrigerate or freeze to keep the color and natural sweetness.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 31 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 31 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng xé ăn liền, rang me, xào hoặc nấu canh, nấu cháo để tạo vị ngọt.' AS v, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 31)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 31);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 32 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Vũng Tàu, Việt Nam' AS v, 'Vung Tau, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 32 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 32 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 32 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Tôm & Mực khô' AS v, 'Dried Shrimp & Squid' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 32 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 32 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên để ngăn mát hoặc ngăn đông để giữ màu và vị ngọt.' AS v, 'Cool, dry place. After opening, refrigerate or freeze to keep the color and natural sweetness.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 32 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 32 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng xé ăn liền, rang me, xào hoặc nấu canh, nấu cháo để tạo vị ngọt.' AS v, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 32)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 32);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 33 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Cần Giờ, Việt Nam' AS v, 'Can Gio, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 33 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500g' AS v, '500g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 33 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Mekong Foods' AS v, 'Mekong Foods' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 33 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Tôm & Mực khô' AS v, 'Dried Shrimp & Squid' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 33 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 33 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên để ngăn mát hoặc ngăn đông để giữ màu và vị ngọt.' AS v, 'Cool, dry place. After opening, refrigerate or freeze to keep the color and natural sweetness.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 33 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 33 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng xé ăn liền, rang me, xào hoặc nấu canh, nấu cháo để tạo vị ngọt.' AS v, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 33)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 33);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 34 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Bình Thuận, Việt Nam' AS v, 'Binh Thuan, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 34 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '150g' AS v, '150g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 34 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Nông Sản Sạch VN' AS v, 'Nông Sản Sạch VN' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 34 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Tôm & Mực khô' AS v, 'Dried Shrimp & Squid' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 34 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 34 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên để ngăn mát hoặc ngăn đông để giữ màu và vị ngọt.' AS v, 'Cool, dry place. After opening, refrigerate or freeze to keep the color and natural sweetness.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 34 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 34 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng xé ăn liền, rang me, xào hoặc nấu canh, nấu cháo để tạo vị ngọt.' AS v, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 34)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 34);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 35 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Phú Yên, Việt Nam' AS v, 'Phu Yen, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 35 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 35 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Phú Quốc Premium' AS v, 'Phú Quốc Premium' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 35 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Tôm & Mực khô' AS v, 'Dried Shrimp & Squid' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 35 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 35 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên để ngăn mát hoặc ngăn đông để giữ màu và vị ngọt.' AS v, 'Cool, dry place. After opening, refrigerate or freeze to keep the color and natural sweetness.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 35 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 35 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng xé ăn liền, rang me, xào hoặc nấu canh, nấu cháo để tạo vị ngọt.' AS v, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 35)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 35);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 36 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Huế, Việt Nam' AS v, 'Hue, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 36 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '250g' AS v, '250g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 36 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 36 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Tôm & Mực khô' AS v, 'Dried Shrimp & Squid' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 36 AS pid, 'Quy cách đóng gói' AS k, 'Packaging' AS ke, 'Túi hút chân không, đóng thùng carton khi giao' AS v, 'Vacuum-sealed bag, shipped in a carton box' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 36 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở túi nên để ngăn mát hoặc ngăn đông để giữ màu và vị ngọt.' AS v, 'Cool, dry place. After opening, refrigerate or freeze to keep the color and natural sweetness.' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 36 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 36 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nướng xé ăn liền, rang me, xào hoặc nấu canh, nấu cháo để tạo vị ngọt.' AS v, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness.' AS ve, 7 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 36)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 36);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 37 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Đà Lạt, Việt Nam' AS v, 'Da Lat, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 37 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '150g' AS v, '150g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 37 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 37 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trái cây sấy' AS v, 'Dried Fruits' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 37 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng. Sau khi mở, kẹp chặt miệng túi để trái cây không bị ẩm.' AS v, 'Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 37 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 37 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp như món ăn vặt, dùng kèm trà hoặc trộn sữa chua, ngũ cốc.' AS v, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 37)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 37);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 38 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Tiền Giang, Việt Nam' AS v, 'Tien Giang, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 38 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '180g' AS v, '180g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 38 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 38 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trái cây sấy' AS v, 'Dried Fruits' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 38 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng. Sau khi mở, kẹp chặt miệng túi để trái cây không bị ẩm.' AS v, 'Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 38 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 38 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp như món ăn vặt, dùng kèm trà hoặc trộn sữa chua, ngũ cốc.' AS v, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 38)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 38);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 39 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Lục Ngạn, Việt Nam' AS v, 'Luc Ngan, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 39 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 39 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 39 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trái cây sấy' AS v, 'Dried Fruits' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 39 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng. Sau khi mở, kẹp chặt miệng túi để trái cây không bị ẩm.' AS v, 'Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 39 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 39 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp như món ăn vặt, dùng kèm trà hoặc trộn sữa chua, ngũ cốc.' AS v, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 39)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 39);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 40 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Hưng Yên, Việt Nam' AS v, 'Hung Yen, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 40 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 40 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Mekong Foods' AS v, 'Mekong Foods' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 40 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trái cây sấy' AS v, 'Dried Fruits' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 40 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng. Sau khi mở, kẹp chặt miệng túi để trái cây không bị ẩm.' AS v, 'Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 40 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 40 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp như món ăn vặt, dùng kèm trà hoặc trộn sữa chua, ngũ cốc.' AS v, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 40)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 40);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 41 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Bắc Hà, Việt Nam' AS v, 'Bac Ha, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 41 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 41 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Nông Sản Sạch VN' AS v, 'Nông Sản Sạch VN' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 41 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trái cây sấy' AS v, 'Dried Fruits' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 41 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng. Sau khi mở, kẹp chặt miệng túi để trái cây không bị ẩm.' AS v, 'Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 41 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 41 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp như món ăn vặt, dùng kèm trà hoặc trộn sữa chua, ngũ cốc.' AS v, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 41)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 41);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 42 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Long An, Việt Nam' AS v, 'Long An, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 42 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '150g' AS v, '150g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 42 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Phú Quốc Premium' AS v, 'Phú Quốc Premium' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 42 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trái cây sấy' AS v, 'Dried Fruits' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 42 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng. Sau khi mở, kẹp chặt miệng túi để trái cây không bị ẩm.' AS v, 'Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 42 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 42 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp như món ăn vặt, dùng kèm trà hoặc trộn sữa chua, ngũ cốc.' AS v, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 42)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 42);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 43 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Bình Thuận, Việt Nam' AS v, 'Binh Thuan, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 43 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '180g' AS v, '180g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 43 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 43 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trái cây sấy' AS v, 'Dried Fruits' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 43 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng. Sau khi mở, kẹp chặt miệng túi để trái cây không bị ẩm.' AS v, 'Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 43 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 43 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp như món ăn vặt, dùng kèm trà hoặc trộn sữa chua, ngũ cốc.' AS v, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 43)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 43);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 44 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Bình Thuận, Việt Nam' AS v, 'Binh Thuan, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 44 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '180g' AS v, '180g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 44 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 44 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trái cây sấy' AS v, 'Dried Fruits' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 44 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng. Sau khi mở, kẹp chặt miệng túi để trái cây không bị ẩm.' AS v, 'Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 44 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 44 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp như món ăn vặt, dùng kèm trà hoặc trộn sữa chua, ngũ cốc.' AS v, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 44)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 44);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 45 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Bến Tre, Việt Nam' AS v, 'Ben Tre, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 45 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '150g' AS v, '150g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 45 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 45 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trái cây sấy' AS v, 'Dried Fruits' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 45 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng. Sau khi mở, kẹp chặt miệng túi để trái cây không bị ẩm.' AS v, 'Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 45 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 45 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp như món ăn vặt, dùng kèm trà hoặc trộn sữa chua, ngũ cốc.' AS v, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 45)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 45);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 46 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Cái Mơn, Việt Nam' AS v, 'Cai Mon, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 46 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '150g' AS v, '150g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 46 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 46 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trái cây sấy' AS v, 'Dried Fruits' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 46 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng. Sau khi mở, kẹp chặt miệng túi để trái cây không bị ẩm.' AS v, 'Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 46 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 46 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp như món ăn vặt, dùng kèm trà hoặc trộn sữa chua, ngũ cốc.' AS v, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 46)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 46);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 47 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 47 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '250g' AS v, '250g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 47 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Mekong Foods' AS v, 'Mekong Foods' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 47 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trái cây sấy' AS v, 'Dried Fruits' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 47 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng. Sau khi mở, kẹp chặt miệng túi để trái cây không bị ẩm.' AS v, 'Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 47 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 47 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp như món ăn vặt, dùng kèm trà hoặc trộn sữa chua, ngũ cốc.' AS v, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 47)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 47);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 48 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Mộc Châu, Việt Nam' AS v, 'Moc Chau, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 48 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '100g' AS v, '100g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 48 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Nông Sản Sạch VN' AS v, 'Nông Sản Sạch VN' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 48 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trà & Bánh mứt' AS v, 'Teas & Sweets' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 48 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ẩm và mùi lạ; đậy kín sau khi dùng.' AS v, 'Cool, dry place away from moisture and strong odors; reseal after each use.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 48 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 48 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Pha với nước khoảng 85–95°C, hãm 3–5 phút; có thể pha lại 2–3 lần.' AS v, 'Steep in water at about 85–95°C (185–203°F) for 3–5 minutes; can be re-steeped 2–3 times.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 48)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 48);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 49 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Đà Lạt, Việt Nam' AS v, 'Da Lat, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 49 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '100g' AS v, '100g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 49 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Phú Quốc Premium' AS v, 'Phú Quốc Premium' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 49 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trà & Bánh mứt' AS v, 'Teas & Sweets' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 49 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ẩm và mùi lạ; đậy kín sau khi dùng.' AS v, 'Cool, dry place away from moisture and strong odors; reseal after each use.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 49 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 49 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Pha với nước khoảng 85–95°C, hãm 3–5 phút; có thể pha lại 2–3 lần.' AS v, 'Steep in water at about 85–95°C (185–203°F) for 3–5 minutes; can be re-steeped 2–3 times.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 49)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 49);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 50 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 50 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '100g' AS v, '100g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 50 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 50 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trà & Bánh mứt' AS v, 'Teas & Sweets' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 50 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ẩm và mùi lạ; đậy kín sau khi dùng.' AS v, 'Cool, dry place away from moisture and strong odors; reseal after each use.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 50 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 50 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Pha với nước khoảng 85–95°C, hãm 3–5 phút; có thể pha lại 2–3 lần.' AS v, 'Steep in water at about 85–95°C (185–203°F) for 3–5 minutes; can be re-steeped 2–3 times.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 50)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 50);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 51 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 51 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 51 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 51 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trà & Bánh mứt' AS v, 'Teas & Sweets' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 51 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nhiệt độ phòng, đậy kín nắp, tránh ánh nắng; không cần để tủ lạnh.' AS v, 'Room temperature with the lid tightly closed, away from sunlight; no need to refrigerate.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 51 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 51 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Pha với nước khoảng 85–95°C, hãm 3–5 phút; có thể pha lại 2–3 lần.' AS v, 'Steep in water at about 85–95°C (185–203°F) for 3–5 minutes; can be re-steeped 2–3 times.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 51)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 51);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 52 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Sóc Trăng, Việt Nam' AS v, 'Soc Trang, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 52 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '400g' AS v, '400g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 52 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 52 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trà & Bánh mứt' AS v, 'Teas & Sweets' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 52 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ẩm và mùi lạ; đậy kín sau khi dùng.' AS v, 'Cool, dry place away from moisture and strong odors; reseal after each use.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 52 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 52 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng kèm trà, bày mâm Tết hoặc làm quà biếu.' AS v, 'Enjoy with tea, on the Tet table, or as a gift.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 52)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 52);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 53 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Hội An, Việt Nam' AS v, 'Hoi An, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 53 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 53 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 53 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trà & Bánh mứt' AS v, 'Teas & Sweets' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 53 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ẩm và mùi lạ; đậy kín sau khi dùng.' AS v, 'Cool, dry place away from moisture and strong odors; reseal after each use.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 53 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 53 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng kèm trà, bày mâm Tết hoặc làm quà biếu.' AS v, 'Enjoy with tea, on the Tet table, or as a gift.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 53)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 53);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 54 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Bến Tre, Việt Nam' AS v, 'Ben Tre, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 54 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 54 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Mekong Foods' AS v, 'Mekong Foods' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 54 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trà & Bánh mứt' AS v, 'Teas & Sweets' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 54 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ẩm và mùi lạ; đậy kín sau khi dùng.' AS v, 'Cool, dry place away from moisture and strong odors; reseal after each use.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 54 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 54 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng kèm trà, bày mâm Tết hoặc làm quà biếu.' AS v, 'Enjoy with tea, on the Tet table, or as a gift.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 54)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 54);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 55 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 55 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 55 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Nông Sản Sạch VN' AS v, 'Nông Sản Sạch VN' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 55 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trà & Bánh mứt' AS v, 'Teas & Sweets' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 55 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ẩm và mùi lạ; đậy kín sau khi dùng.' AS v, 'Cool, dry place away from moisture and strong odors; reseal after each use.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 55 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 55 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng kèm trà, bày mâm Tết hoặc làm quà biếu.' AS v, 'Enjoy with tea, on the Tet table, or as a gift.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 55)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 55);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 56 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 56 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '250g' AS v, '250g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 56 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Phú Quốc Premium' AS v, 'Phú Quốc Premium' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 56 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trà & Bánh mứt' AS v, 'Teas & Sweets' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 56 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nhiệt độ phòng, đậy kín nắp, tránh ánh nắng; không cần để tủ lạnh.' AS v, 'Room temperature with the lid tightly closed, away from sunlight; no need to refrigerate.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 56 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 56 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng kèm trà, bày mâm Tết hoặc làm quà biếu.' AS v, 'Enjoy with tea, on the Tet table, or as a gift.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 56)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 56);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 57 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Thái Nguyên, Việt Nam' AS v, 'Thai Nguyen, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 57 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '100g' AS v, '100g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 57 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 57 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trà & Bánh mứt' AS v, 'Teas & Sweets' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 57 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ẩm và mùi lạ; đậy kín sau khi dùng.' AS v, 'Cool, dry place away from moisture and strong odors; reseal after each use.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 57 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 57 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Pha với nước khoảng 85–95°C, hãm 3–5 phút; có thể pha lại 2–3 lần.' AS v, 'Steep in water at about 85–95°C (185–203°F) for 3–5 minutes; can be re-steeped 2–3 times.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 57)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 57);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 58 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Long An, Việt Nam' AS v, 'Long An, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 58 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 58 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 58 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Trà & Bánh mứt' AS v, 'Teas & Sweets' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 58 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ẩm và mùi lạ; đậy kín sau khi dùng.' AS v, 'Cool, dry place away from moisture and strong odors; reseal after each use.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 58 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 58 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Pha với nước khoảng 85–95°C, hãm 3–5 phút; có thể pha lại 2–3 lần.' AS v, 'Steep in water at about 85–95°C (185–203°F) for 3–5 minutes; can be re-steeped 2–3 times.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 58)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 58);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 59 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Huế, Việt Nam' AS v, 'Hue, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 59 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 59 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 59 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gia vị Việt' AS v, 'Vietnamese Spices' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 59 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát.' AS v, 'Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 59 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 59 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt.' AS v, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 59)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 59);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 60 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Châu Đốc, Việt Nam' AS v, 'Chau Doc, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 60 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500g' AS v, '500g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 60 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 60 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gia vị Việt' AS v, 'Vietnamese Spices' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 60 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát.' AS v, 'Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 60 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 60 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt.' AS v, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 60)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 60);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 61 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 61 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300ml' AS v, '300ml' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 61 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Mekong Foods' AS v, 'Mekong Foods' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 61 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gia vị Việt' AS v, 'Vietnamese Spices' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 61 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát.' AS v, 'Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 61 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 61 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt.' AS v, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 61)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 61);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 62 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 62 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '100g' AS v, '100g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 62 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Nông Sản Sạch VN' AS v, 'Nông Sản Sạch VN' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 62 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gia vị Việt' AS v, 'Vietnamese Spices' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 62 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát.' AS v, 'Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 62 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 62 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt.' AS v, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 62)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 62);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 63 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Nha Trang, Việt Nam' AS v, 'Nha Trang, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 63 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500ml' AS v, '500ml' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 63 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Phú Quốc Premium' AS v, 'Phú Quốc Premium' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 63 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gia vị Việt' AS v, 'Vietnamese Spices' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 63 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát.' AS v, 'Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 63 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 63 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt.' AS v, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 63)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 63);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 64 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Phú Quốc, Việt Nam' AS v, 'Phu Quoc, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 64 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 64 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 64 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gia vị Việt' AS v, 'Vietnamese Spices' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 64 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát.' AS v, 'Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 64 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 64 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt.' AS v, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 64)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 64);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 65 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Bắc Hà, Việt Nam' AS v, 'Bac Ha, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 65 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '100g' AS v, '100g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 65 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 65 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gia vị Việt' AS v, 'Vietnamese Spices' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 65 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát.' AS v, 'Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 65 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 65 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt.' AS v, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 65)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 65);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 66 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Huế, Việt Nam' AS v, 'Hue, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 66 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '100g' AS v, '100g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 66 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 66 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gia vị Việt' AS v, 'Vietnamese Spices' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 66 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát.' AS v, 'Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 66 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 66 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt.' AS v, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 66)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 66);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 67 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Hải Phòng, Việt Nam' AS v, 'Hai Phong, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 67 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '250g' AS v, '250g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 67 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 67 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gia vị Việt' AS v, 'Vietnamese Spices' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 67 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát.' AS v, 'Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 67 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 67 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt.' AS v, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 67)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 67);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 68 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Phú Quốc, Việt Nam' AS v, 'Phu Quoc, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 68 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 68 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Mekong Foods' AS v, 'Mekong Foods' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 68 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gia vị Việt' AS v, 'Vietnamese Spices' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 68 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát.' AS v, 'Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 68 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 68 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt.' AS v, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 68)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 68);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 69 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Tây Ninh, Việt Nam' AS v, 'Tay Ninh, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 69 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '100g' AS v, '100g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 69 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Nông Sản Sạch VN' AS v, 'Nông Sản Sạch VN' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 69 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gia vị Việt' AS v, 'Vietnamese Spices' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 69 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát.' AS v, 'Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 69 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 69 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt.' AS v, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 69)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 69);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 70 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Hà Tĩnh, Việt Nam' AS v, 'Ha Tinh, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 70 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 70 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Phú Quốc Premium' AS v, 'Phú Quốc Premium' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 70 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gia vị Việt' AS v, 'Vietnamese Spices' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 70 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát.' AS v, 'Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 70 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 70 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt.' AS v, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 70)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 70);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 71 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Bình Phước, Việt Nam' AS v, 'Binh Phuoc, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 71 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '250g' AS v, '250g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 71 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 71 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ ăn vặt' AS v, 'Snacks' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 71 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn.' AS v, 'Cool, dry place away from sunlight; reseal the bag to keep it crunchy.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 71 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 71 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà.' AS v, 'Ready to eat — great for movie nights, picnics or gifting.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 71)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 71);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 72 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 72 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 72 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 72 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ ăn vặt' AS v, 'Snacks' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 72 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn.' AS v, 'Cool, dry place away from sunlight; reseal the bag to keep it crunchy.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 72 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 72 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà.' AS v, 'Ready to eat — great for movie nights, picnics or gifting.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 72)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 72);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 73 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 73 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 73 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 73 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ ăn vặt' AS v, 'Snacks' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 73 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn.' AS v, 'Cool, dry place away from sunlight; reseal the bag to keep it crunchy.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 73 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 73 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà.' AS v, 'Ready to eat — great for movie nights, picnics or gifting.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 73)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 73);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 74 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Đồng Tháp, Việt Nam' AS v, 'Dong Thap, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 74 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 74 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 74 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ ăn vặt' AS v, 'Snacks' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 74 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn.' AS v, 'Cool, dry place away from sunlight; reseal the bag to keep it crunchy.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 74 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 74 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà.' AS v, 'Ready to eat — great for movie nights, picnics or gifting.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 74)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 74);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 75 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Tây Ninh, Việt Nam' AS v, 'Tay Ninh, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 75 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '150g' AS v, '150g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 75 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Mekong Foods' AS v, 'Mekong Foods' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 75 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ ăn vặt' AS v, 'Snacks' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 75 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn.' AS v, 'Cool, dry place away from sunlight; reseal the bag to keep it crunchy.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 75 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 75 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà.' AS v, 'Ready to eat — great for movie nights, picnics or gifting.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 75)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 75);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 76 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 76 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '100g' AS v, '100g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 76 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Nông Sản Sạch VN' AS v, 'Nông Sản Sạch VN' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 76 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ ăn vặt' AS v, 'Snacks' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 76 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn.' AS v, 'Cool, dry place away from sunlight; reseal the bag to keep it crunchy.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 76 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 76 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà.' AS v, 'Ready to eat — great for movie nights, picnics or gifting.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 76)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 76);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 77 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Tây Nguyên, Việt Nam' AS v, 'Central Highlands, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 77 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 77 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Phú Quốc Premium' AS v, 'Phú Quốc Premium' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 77 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ ăn vặt' AS v, 'Snacks' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 77 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn.' AS v, 'Cool, dry place away from sunlight; reseal the bag to keep it crunchy.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 77 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 77 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà.' AS v, 'Ready to eat — great for movie nights, picnics or gifting.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 77)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 77);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 78 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 78 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '150g' AS v, '150g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 78 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 78 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ ăn vặt' AS v, 'Snacks' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 78 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn.' AS v, 'Cool, dry place away from sunlight; reseal the bag to keep it crunchy.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 78 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 78 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà.' AS v, 'Ready to eat — great for movie nights, picnics or gifting.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 78)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 78);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 79 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 79 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '150g' AS v, '150g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 79 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 79 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ ăn vặt' AS v, 'Snacks' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 79 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn.' AS v, 'Cool, dry place away from sunlight; reseal the bag to keep it crunchy.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 79 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 79 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà.' AS v, 'Ready to eat — great for movie nights, picnics or gifting.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 79)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 79);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 80 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Đà Lạt, Việt Nam' AS v, 'Da Lat, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 80 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 80 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 80 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ ăn vặt' AS v, 'Snacks' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 80 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn.' AS v, 'Cool, dry place away from sunlight; reseal the bag to keep it crunchy.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 80 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 80 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà.' AS v, 'Ready to eat — great for movie nights, picnics or gifting.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 80)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 80);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 81 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Năm Cung, Việt Nam' AS v, 'Vietnam, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 81 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 81 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 81 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ ăn vặt' AS v, 'Snacks' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 81 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nhiệt độ phòng, đậy kín nắp, tránh ánh nắng; không cần để tủ lạnh.' AS v, 'Room temperature with the lid tightly closed, away from sunlight; no need to refrigerate.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 81 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 81 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà.' AS v, 'Ready to eat — great for movie nights, picnics or gifting.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 81)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 81);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 82 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 82 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '150g' AS v, '150g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 82 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Mekong Foods' AS v, 'Mekong Foods' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 82 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ ăn vặt' AS v, 'Snacks' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 82 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn.' AS v, 'Cool, dry place away from sunlight; reseal the bag to keep it crunchy.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 82 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 82 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà.' AS v, 'Ready to eat — great for movie nights, picnics or gifting.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 82)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 82);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 83 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 83 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '50g' AS v, '50g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 83 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Nông Sản Sạch VN' AS v, 'Nông Sản Sạch VN' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 83 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ ăn vặt' AS v, 'Snacks' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 83 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn.' AS v, 'Cool, dry place away from sunlight; reseal the bag to keep it crunchy.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 83 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 83 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà.' AS v, 'Ready to eat — great for movie nights, picnics or gifting.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 83)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 83);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 84 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 84 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 84 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Phú Quốc Premium' AS v, 'Phú Quốc Premium' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 84 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ ăn vặt' AS v, 'Snacks' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 84 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn.' AS v, 'Cool, dry place away from sunlight; reseal the bag to keep it crunchy.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 84 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 84 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà.' AS v, 'Ready to eat — great for movie nights, picnics or gifting.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 84)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 84);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 85 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'An Giang, Việt Nam' AS v, 'An Giang, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 85 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '2kg' AS v, '2kg' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 85 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 85 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gạo & Nông sản' AS v, 'Rice & Farm Produce' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 85 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh côn trùng; đựng trong thùng/hộp kín sau khi mở.' AS v, 'Cool, dry place away from pests; transfer to a sealed container after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 85 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 85 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Vo nhẹ 1–2 lần, nấu với lượng nước vừa đủ theo nồi cơm điện.' AS v, 'Rinse lightly 1–2 times and cook with your rice cooker''s water line.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 85)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 85);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 86 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Sóc Trăng, Việt Nam' AS v, 'Soc Trang, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 86 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '2kg' AS v, '2kg' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 86 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 86 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gạo & Nông sản' AS v, 'Rice & Farm Produce' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 86 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh côn trùng; đựng trong thùng/hộp kín sau khi mở.' AS v, 'Cool, dry place away from pests; transfer to a sealed container after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 86 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 86 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Vo nhẹ 1–2 lần, nấu với lượng nước vừa đủ theo nồi cơm điện.' AS v, 'Rinse lightly 1–2 times and cook with your rice cooker''s water line.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 86)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 86);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 87 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Hải Hậu, Việt Nam' AS v, 'Hai Hau, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 87 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '1kg' AS v, '1kg' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 87 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 87 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gạo & Nông sản' AS v, 'Rice & Farm Produce' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 87 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh côn trùng; đựng trong thùng/hộp kín sau khi mở.' AS v, 'Cool, dry place away from pests; transfer to a sealed container after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 87 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 87 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Vo nhẹ 1–2 lần, nấu với lượng nước vừa đủ theo nồi cơm điện.' AS v, 'Rinse lightly 1–2 times and cook with your rice cooker''s water line.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 87)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 87);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 88 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Tây Nguyên, Việt Nam' AS v, 'Central Highlands, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 88 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 88 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 88 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ ăn vặt' AS v, 'Snacks' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 88 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn.' AS v, 'Cool, dry place away from sunlight; reseal the bag to keep it crunchy.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 88 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 88 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà.' AS v, 'Ready to eat — great for movie nights, picnics or gifting.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 88)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 88);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 89 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Tây Ninh, Việt Nam' AS v, 'Tay Ninh, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 89 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500g' AS v, '500g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 89 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Mekong Foods' AS v, 'Mekong Foods' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 89 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gạo & Nông sản' AS v, 'Rice & Farm Produce' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 89 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh côn trùng; đựng trong thùng/hộp kín sau khi mở.' AS v, 'Cool, dry place away from pests; transfer to a sealed container after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 89 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 89 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Chế biến món cơm, xôi, chè, bánh hoặc món rang tùy loại.' AS v, 'Use for rice, sticky rice, sweet soups, cakes or roasted snacks depending on the item.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 89)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 89);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 90 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Thanh Hóa, Việt Nam' AS v, 'Thanh Hoa, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 90 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 90 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Nông Sản Sạch VN' AS v, 'Nông Sản Sạch VN' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 90 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gạo & Nông sản' AS v, 'Rice & Farm Produce' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 90 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh côn trùng; đựng trong thùng/hộp kín sau khi mở.' AS v, 'Cool, dry place away from pests; transfer to a sealed container after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 90 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 90 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Chế biến món cơm, xôi, chè, bánh hoặc món rang tùy loại.' AS v, 'Use for rice, sticky rice, sweet soups, cakes or roasted snacks depending on the item.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 90)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 90);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 91 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Đà Lạt, Việt Nam' AS v, 'Da Lat, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 91 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500g' AS v, '500g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 91 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Phú Quốc Premium' AS v, 'Phú Quốc Premium' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 91 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gạo & Nông sản' AS v, 'Rice & Farm Produce' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 91 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh côn trùng; đựng trong thùng/hộp kín sau khi mở.' AS v, 'Cool, dry place away from pests; transfer to a sealed container after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 91 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 91 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Chế biến món cơm, xôi, chè, bánh hoặc món rang tùy loại.' AS v, 'Use for rice, sticky rice, sweet soups, cakes or roasted snacks depending on the item.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 91)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 91);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 92 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 92 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500g' AS v, '500g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 92 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 92 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gạo & Nông sản' AS v, 'Rice & Farm Produce' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 92 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh côn trùng; đựng trong thùng/hộp kín sau khi mở.' AS v, 'Cool, dry place away from pests; transfer to a sealed container after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 92 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 92 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Vo nhẹ 1–2 lần, nấu với lượng nước vừa đủ theo nồi cơm điện.' AS v, 'Rinse lightly 1–2 times and cook with your rice cooker''s water line.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 92)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 92);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 93 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Tây Nguyên, Việt Nam' AS v, 'Central Highlands, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 93 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500g' AS v, '500g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 93 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 93 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gạo & Nông sản' AS v, 'Rice & Farm Produce' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 93 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh côn trùng; đựng trong thùng/hộp kín sau khi mở.' AS v, 'Cool, dry place away from pests; transfer to a sealed container after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 93 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 93 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Chế biến món cơm, xôi, chè, bánh hoặc món rang tùy loại.' AS v, 'Use for rice, sticky rice, sweet soups, cakes or roasted snacks depending on the item.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 93)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 93);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 94 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Cần Giờ, Việt Nam' AS v, 'Can Gio, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 94 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500g' AS v, '500g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 94 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 94 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gia vị Việt' AS v, 'Vietnamese Spices' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 94 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát.' AS v, 'Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 94 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 94 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt.' AS v, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 94)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 94);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 95 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'An Giang, Việt Nam' AS v, 'An Giang, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 95 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500g' AS v, '500g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 95 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 95 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gạo & Nông sản' AS v, 'Rice & Farm Produce' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 95 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh côn trùng; đựng trong thùng/hộp kín sau khi mở.' AS v, 'Cool, dry place away from pests; transfer to a sealed container after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 95 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 95 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Chế biến món cơm, xôi, chè, bánh hoặc món rang tùy loại.' AS v, 'Use for rice, sticky rice, sweet soups, cakes or roasted snacks depending on the item.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 95)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 95);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 96 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Tây Ninh, Việt Nam' AS v, 'Tay Ninh, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 96 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500g' AS v, '500g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 96 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Mekong Foods' AS v, 'Mekong Foods' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 96 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Gạo & Nông sản' AS v, 'Rice & Farm Produce' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 96 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh côn trùng; đựng trong thùng/hộp kín sau khi mở.' AS v, 'Cool, dry place away from pests; transfer to a sealed container after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 96 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 96 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Chế biến món cơm, xôi, chè, bánh hoặc món rang tùy loại.' AS v, 'Use for rice, sticky rice, sweet soups, cakes or roasted snacks depending on the item.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 96)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 96);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 97 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Đà Lạt, Việt Nam' AS v, 'Da Lat, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 97 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '250g' AS v, '250g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 97 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Nông Sản Sạch VN' AS v, 'Nông Sản Sạch VN' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 97 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ uống' AS v, 'Beverages' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 97 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp; đậy kín sau khi mở.' AS v, 'Cool, dry place away from direct sunlight; reseal after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 97 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 97 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Pha phin hoặc pha máy; khoảng 20–25g cà phê cho một ly.' AS v, 'Brew with a phin filter or espresso machine; about 20–25 g per cup.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 97)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 97);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 98 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Buôn Ma Thuột, Việt Nam' AS v, 'Buon Ma Thuot, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 98 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '250g' AS v, '250g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 98 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Phú Quốc Premium' AS v, 'Phú Quốc Premium' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 98 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ uống' AS v, 'Beverages' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 98 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp; đậy kín sau khi mở.' AS v, 'Cool, dry place away from direct sunlight; reseal after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 98 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 98 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Pha phin hoặc pha máy; khoảng 20–25g cà phê cho một ly.' AS v, 'Brew with a phin filter or espresso machine; about 20–25 g per cup.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 98)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 98);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 99 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 99 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '100g' AS v, '100g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 99 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 99 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ uống' AS v, 'Beverages' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 99 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở, bảo quản lạnh và dùng trong 24 giờ.' AS v, 'Store in a cool, dry place. Once opened, refrigerate and finish within 24 hours.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 99 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 99 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng ngay hoặc pha theo hướng dẫn trên bao bì; ngon hơn khi uống lạnh.' AS v, 'Enjoy as is or prepare per the package directions; best served chilled.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 99)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 99);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 100 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Đắk Lắk, Việt Nam' AS v, 'Dak Lak, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 100 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 100 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 100 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ uống' AS v, 'Beverages' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 100 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp; đậy kín sau khi mở.' AS v, 'Cool, dry place away from direct sunlight; reseal after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 100 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 100 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng ngay hoặc pha theo hướng dẫn trên bao bì; ngon hơn khi uống lạnh.' AS v, 'Enjoy as is or prepare per the package directions; best served chilled.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 100)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 100);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 101 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Tây Nguyên, Việt Nam' AS v, 'Central Highlands, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 101 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500ml' AS v, '500ml' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 101 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 101 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ uống' AS v, 'Beverages' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 101 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nhiệt độ phòng, đậy kín nắp, tránh ánh nắng; không cần để tủ lạnh.' AS v, 'Room temperature with the lid tightly closed, away from sunlight; no need to refrigerate.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 101 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 101 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng ngay hoặc pha theo hướng dẫn trên bao bì; ngon hơn khi uống lạnh.' AS v, 'Enjoy as is or prepare per the package directions; best served chilled.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 101)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 101);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 102 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Thái Lan' AS v, 'Thailand' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 102 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 102 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 102 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ uống' AS v, 'Beverages' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 102 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp; đậy kín sau khi mở.' AS v, 'Cool, dry place away from direct sunlight; reseal after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 102 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 102 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Pha với nước khoảng 85–95°C, hãm 3–5 phút; có thể pha lại 2–3 lần.' AS v, 'Steep in water at about 85–95°C (185–203°F) for 3–5 minutes; can be re-steeped 2–3 times.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 102)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 102);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 103 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Bến Tre, Việt Nam' AS v, 'Ben Tre, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 103 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '330ml' AS v, '330ml' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 103 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Mekong Foods' AS v, 'Mekong Foods' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 103 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ uống' AS v, 'Beverages' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 103 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát. Sau khi mở, bảo quản lạnh và dùng trong 24 giờ.' AS v, 'Store in a cool, dry place. Once opened, refrigerate and finish within 24 hours.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 103 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 103 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng ngay hoặc pha theo hướng dẫn trên bao bì; ngon hơn khi uống lạnh.' AS v, 'Enjoy as is or prepare per the package directions; best served chilled.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 103)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 103);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 104 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Tây Nguyên, Việt Nam' AS v, 'Central Highlands, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 104 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '1L' AS v, '1L' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 104 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Nông Sản Sạch VN' AS v, 'Nông Sản Sạch VN' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 104 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ uống' AS v, 'Beverages' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 104 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.' AS v, 'Store in a cool, dry place away from direct sunlight.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 104 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 104 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng ngay hoặc pha theo hướng dẫn trên bao bì; ngon hơn khi uống lạnh.' AS v, 'Enjoy as is or prepare per the package directions; best served chilled.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 104)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 104);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 105 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Bình Thuận, Việt Nam' AS v, 'Binh Thuan, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 105 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 105 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Phú Quốc Premium' AS v, 'Phú Quốc Premium' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 105 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ uống' AS v, 'Beverages' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 105 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp; đậy kín sau khi mở.' AS v, 'Cool, dry place away from direct sunlight; reseal after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 105 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 105 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng ngay hoặc pha theo hướng dẫn trên bao bì; ngon hơn khi uống lạnh.' AS v, 'Enjoy as is or prepare per the package directions; best served chilled.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 105)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 105);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 106 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 106 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '100g' AS v, '100g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 106 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 106 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đồ uống' AS v, 'Beverages' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 106 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp; đậy kín sau khi mở.' AS v, 'Cool, dry place away from direct sunlight; reseal after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 106 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 106 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Pha phin hoặc pha máy; khoảng 20–25g cà phê cho một ly.' AS v, 'Brew with a phin filter or espresso machine; about 20–25 g per cup.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 106)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 106);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 107 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Khánh Hòa, Việt Nam' AS v, 'Khanh Hoa, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 107 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 107 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 107 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đặc sản vùng miền' AS v, 'Regional Specialties' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 107 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Bảo quản ngăn mát tủ lạnh 0–4°C; dùng sớm sau khi mở bao bì.' AS v, 'Keep refrigerated at 0–4°C (32–39°F); consume soon after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 107 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 107 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng trực tiếp hoặc chế biến theo cách truyền thống của vùng miền.' AS v, 'Enjoy as is or prepare the traditional regional way.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 107)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 107);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 108 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Hà Nội, Việt Nam' AS v, 'Hanoi, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 108 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '500g' AS v, '500g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 108 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 108 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đặc sản vùng miền' AS v, 'Regional Specialties' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 108 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Bảo quản ngăn mát tủ lạnh 0–4°C; dùng sớm sau khi mở bao bì.' AS v, 'Keep refrigerated at 0–4°C (32–39°F); consume soon after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 108 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 108 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng trực tiếp hoặc chế biến theo cách truyền thống của vùng miền.' AS v, 'Enjoy as is or prepare the traditional regional way.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 108)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 108);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 109 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Hà Nội, Việt Nam' AS v, 'Hanoi, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 109 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 109 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 109 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đặc sản vùng miền' AS v, 'Regional Specialties' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 109 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; sau khi mở nên để ngăn mát và dùng sớm.' AS v, 'Cool, dry place; refrigerate after opening and enjoy soon.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 109 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 109 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng trực tiếp hoặc chế biến theo cách truyền thống của vùng miền.' AS v, 'Enjoy as is or prepare the traditional regional way.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 109)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 109);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 110 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Sơn La, Việt Nam' AS v, 'Son La, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 110 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 110 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Mekong Foods' AS v, 'Mekong Foods' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 110 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đặc sản vùng miền' AS v, 'Regional Specialties' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 110 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; sau khi mở nên để ngăn mát và dùng sớm.' AS v, 'Cool, dry place; refrigerate after opening and enjoy soon.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 110 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 110 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng trực tiếp hoặc chế biến theo cách truyền thống của vùng miền.' AS v, 'Enjoy as is or prepare the traditional regional way.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 110)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 110);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 111 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Tây Bắc, Việt Nam' AS v, 'Northwest Vietnam, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 111 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '300g' AS v, '300g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 111 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Nông Sản Sạch VN' AS v, 'Nông Sản Sạch VN' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 111 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đặc sản vùng miền' AS v, 'Regional Specialties' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 111 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; sau khi mở nên để ngăn mát và dùng sớm.' AS v, 'Cool, dry place; refrigerate after opening and enjoy soon.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 111 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 111 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng trực tiếp hoặc chế biến theo cách truyền thống của vùng miền.' AS v, 'Enjoy as is or prepare the traditional regional way.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 111)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 111);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 112 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Trà Vinh, Việt Nam' AS v, 'Tra Vinh, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 112 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '400g' AS v, '400g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 112 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Phú Quốc Premium' AS v, 'Phú Quốc Premium' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 112 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đặc sản vùng miền' AS v, 'Regional Specialties' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 112 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; sau khi mở nên để ngăn mát và dùng sớm.' AS v, 'Cool, dry place; refrigerate after opening and enjoy soon.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 112 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 112 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Pha với nước khoảng 85–95°C, hãm 3–5 phút; có thể pha lại 2–3 lần.' AS v, 'Steep in water at about 85–95°C (185–203°F) for 3–5 minutes; can be re-steeped 2–3 times.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 112)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 112);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 113 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Cần Thơ, Việt Nam' AS v, 'Can Tho, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 113 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '400g' AS v, '400g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 113 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Huế' AS v, 'Đặc Sản Huế' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 113 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đặc sản vùng miền' AS v, 'Regional Specialties' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 113 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Bảo quản ngăn mát tủ lạnh 0–4°C; dùng sớm sau khi mở bao bì.' AS v, 'Keep refrigerated at 0–4°C (32–39°F); consume soon after opening.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 113 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 113 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng trực tiếp hoặc chế biến theo cách truyền thống của vùng miền.' AS v, 'Enjoy as is or prepare the traditional regional way.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 113)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 113);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 114 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Miền Tây, Việt Nam' AS v, 'Mekong Delta, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 114 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '400g' AS v, '400g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 114 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Đặc Sản Quê Hương' AS v, 'Đặc Sản Quê Hương' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 114 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đặc sản vùng miền' AS v, 'Regional Specialties' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 114 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; sau khi mở nên để ngăn mát và dùng sớm.' AS v, 'Cool, dry place; refrigerate after opening and enjoy soon.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 114 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 114 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng trực tiếp hoặc chế biến theo cách truyền thống của vùng miền.' AS v, 'Enjoy as is or prepare the traditional regional way.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 114)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 114);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 115 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Sài Gòn, Việt Nam' AS v, 'Saigon, Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 115 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '200g' AS v, '200g' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 115 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'Hải Sản Miền Nam' AS v, 'Hải Sản Miền Nam' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 115 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đặc sản vùng miền' AS v, 'Regional Specialties' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 115 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; sau khi mở nên để ngăn mát và dùng sớm.' AS v, 'Cool, dry place; refrigerate after opening and enjoy soon.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 115 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 115 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng trực tiếp hoặc chế biến theo cách truyền thống của vùng miền.' AS v, 'Enjoy as is or prepare the traditional regional way.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 115)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 115);
INSERT INTO thong_so_ky_thuat (ma_san_pham, ten_thong_so, ten_thong_so_en, gia_tri, gia_tri_en, thu_tu_hien_thi, ngay_tao, ngay_cap_nhat)
SELECT v.* FROM (
  SELECT 116 AS pid, 'Xuất xứ' AS k, 'Origin' AS ke, 'Việt Nam' AS v, 'Vietnam' AS ve, 0 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 116 AS pid, 'Khối lượng tịnh' AS k, 'Net weight' AS ke, '1kg' AS v, '1kg' AS ve, 1 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 116 AS pid, 'Thương hiệu' AS k, 'Brand' AS ke, 'LIKEFOOD' AS v, 'LIKEFOOD' AS ve, 2 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 116 AS pid, 'Danh mục' AS k, 'Category' AS ke, 'Đặc sản vùng miền' AS v, 'Regional Specialties' AS ve, 3 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 116 AS pid, 'Bảo quản' AS k, 'Storage' AS ke, 'Nơi khô ráo, thoáng mát; sau khi mở nên để ngăn mát và dùng sớm.' AS v, 'Cool, dry place; refrigerate after opening and enjoy soon.' AS ve, 4 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 116 AS pid, 'Hạn sử dụng' AS k, 'Shelf life' AS ke, 'In trên bao bì sản phẩm' AS v, 'Printed on the package' AS ve, 5 AS o, NOW(3) AS c, NOW(3) AS u
  UNION ALL SELECT 116 AS pid, 'Gợi ý sử dụng' AS k, 'How to enjoy' AS ke, 'Dùng trực tiếp hoặc chế biến theo cách truyền thống của vùng miền.' AS v, 'Enjoy as is or prepare the traditional regional way.' AS ve, 6 AS o, NOW(3) AS c, NOW(3) AS u
) v WHERE EXISTS (SELECT 1 FROM san_pham WHERE ma_san_pham = 116)
  AND NOT EXISTS (SELECT 1 FROM thong_so_ky_thuat t WHERE t.ma_san_pham = 116);

-- 2) Gallery: register the current main image as the primary gallery image
INSERT INTO anh_san_pham (ma_san_pham, duong_dan_anh, van_ban_thay_the, van_ban_thay_the_en, thu_tu_hien_thi, la_anh_chinh, ngay_tao, ngay_cap_nhat)
SELECT p.ma_san_pham, p.anh_dai_dien, p.ten_san_pham, COALESCE(p.ten_san_pham_en, p.ten_san_pham), 0, 1, NOW(3), NOW(3)
FROM san_pham p WHERE p.anh_dai_dien IS NOT NULL AND p.anh_dai_dien <> ''
  AND NOT EXISTS (SELECT 1 FROM anh_san_pham a WHERE a.ma_san_pham = p.ma_san_pham);

-- 3) Tags (bilingual). Existing tag 'traditional' gets proper display names.
UPDATE nhan_san_pham SET ten_nhan = 'Truyền thống', ten_nhan_en = 'Traditional', ngay_cap_nhat = NOW(3) WHERE duong_dan_tinh = 'traditional' AND ten_nhan = 'traditional';
INSERT IGNORE INTO nhan_san_pham (ten_nhan, ten_nhan_en, duong_dan_tinh, dang_hoat_dong, ngay_tao, ngay_cap_nhat) VALUES
  ('Truyền thống', 'Traditional', 'traditional', 1, NOW(3), NOW(3)),
  ('Quà biếu', 'Gift idea', 'gift', 1, NOW(3), NOW(3)),
  ('Ăn lành mạnh', 'Healthy choice', 'diet', 1, NOW(3), NOW(3)),
  ('Vị cay', 'Spicy', 'spicy', 1, NOW(3), NOW(3)),
  ('Bán chạy', 'Best seller', 'best-seller', 1, NOW(3), NOW(3)),
  ('Món Tết', 'Lunar New Year', 'tet', 1, NOW(3), NOW(3)),
  ('Đặc sản miền Tây', 'Mekong Delta specialty', 'mekong-delta', 1, NOW(3), NOW(3)),
  ('Ăn liền', 'Ready to eat', 'ready-to-eat', 1, NOW(3), NOW(3));
-- product <-> tag links from san_pham.tu_khoa, category, product name and region
INSERT IGNORE INTO chi_tiet_nhan_san_pham (ma_san_pham, ma_nhan, ngay_tao)
SELECT v.pid, t.ma_nhan, NOW(3) FROM (
  SELECT 1 AS pid, 'gift' AS slug
  UNION ALL SELECT 1 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 1 AS pid, 'traditional' AS slug
  UNION ALL SELECT 2 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 2 AS pid, 'traditional' AS slug
  UNION ALL SELECT 4 AS pid, 'gift' AS slug
  UNION ALL SELECT 4 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 4 AS pid, 'spicy' AS slug
  UNION ALL SELECT 5 AS pid, 'gift' AS slug
  UNION ALL SELECT 5 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 6 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 6 AS pid, 'spicy' AS slug
  UNION ALL SELECT 7 AS pid, 'diet' AS slug
  UNION ALL SELECT 7 AS pid, 'gift' AS slug
  UNION ALL SELECT 7 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 8 AS pid, 'diet' AS slug
  UNION ALL SELECT 8 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 8 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 9 AS pid, 'diet' AS slug
  UNION ALL SELECT 9 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 10 AS pid, 'gift' AS slug
  UNION ALL SELECT 10 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 10 AS pid, 'tet' AS slug
  UNION ALL SELECT 10 AS pid, 'traditional' AS slug
  UNION ALL SELECT 11 AS pid, 'gift' AS slug
  UNION ALL SELECT 11 AS pid, 'tet' AS slug
  UNION ALL SELECT 12 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 13 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 13 AS pid, 'traditional' AS slug
  UNION ALL SELECT 14 AS pid, 'spicy' AS slug
  UNION ALL SELECT 15 AS pid, 'diet' AS slug
  UNION ALL SELECT 15 AS pid, 'spicy' AS slug
  UNION ALL SELECT 16 AS pid, 'gift' AS slug
  UNION ALL SELECT 16 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 16 AS pid, 'traditional' AS slug
  UNION ALL SELECT 17 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 17 AS pid, 'traditional' AS slug
  UNION ALL SELECT 18 AS pid, 'traditional' AS slug
  UNION ALL SELECT 21 AS pid, 'gift' AS slug
  UNION ALL SELECT 22 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 22 AS pid, 'traditional' AS slug
  UNION ALL SELECT 23 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 24 AS pid, 'gift' AS slug
  UNION ALL SELECT 25 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 25 AS pid, 'spicy' AS slug
  UNION ALL SELECT 26 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 28 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 28 AS pid, 'traditional' AS slug
  UNION ALL SELECT 29 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 30 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 30 AS pid, 'spicy' AS slug
  UNION ALL SELECT 31 AS pid, 'gift' AS slug
  UNION ALL SELECT 31 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 32 AS pid, 'gift' AS slug
  UNION ALL SELECT 32 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 34 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 34 AS pid, 'spicy' AS slug
  UNION ALL SELECT 35 AS pid, 'gift' AS slug
  UNION ALL SELECT 36 AS pid, 'traditional' AS slug
  UNION ALL SELECT 37 AS pid, 'diet' AS slug
  UNION ALL SELECT 37 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 38 AS pid, 'diet' AS slug
  UNION ALL SELECT 38 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 38 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 39 AS pid, 'gift' AS slug
  UNION ALL SELECT 39 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 40 AS pid, 'gift' AS slug
  UNION ALL SELECT 40 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 41 AS pid, 'diet' AS slug
  UNION ALL SELECT 41 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 42 AS pid, 'diet' AS slug
  UNION ALL SELECT 42 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 42 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 43 AS pid, 'diet' AS slug
  UNION ALL SELECT 43 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 44 AS pid, 'diet' AS slug
  UNION ALL SELECT 44 AS pid, 'gift' AS slug
  UNION ALL SELECT 44 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 45 AS pid, 'diet' AS slug
  UNION ALL SELECT 45 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 45 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 46 AS pid, 'gift' AS slug
  UNION ALL SELECT 46 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 46 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 47 AS pid, 'diet' AS slug
  UNION ALL SELECT 47 AS pid, 'gift' AS slug
  UNION ALL SELECT 47 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 48 AS pid, 'diet' AS slug
  UNION ALL SELECT 48 AS pid, 'tet' AS slug
  UNION ALL SELECT 49 AS pid, 'diet' AS slug
  UNION ALL SELECT 49 AS pid, 'gift' AS slug
  UNION ALL SELECT 49 AS pid, 'tet' AS slug
  UNION ALL SELECT 50 AS pid, 'diet' AS slug
  UNION ALL SELECT 50 AS pid, 'tet' AS slug
  UNION ALL SELECT 51 AS pid, 'diet' AS slug
  UNION ALL SELECT 51 AS pid, 'tet' AS slug
  UNION ALL SELECT 52 AS pid, 'gift' AS slug
  UNION ALL SELECT 52 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 52 AS pid, 'tet' AS slug
  UNION ALL SELECT 52 AS pid, 'traditional' AS slug
  UNION ALL SELECT 53 AS pid, 'tet' AS slug
  UNION ALL SELECT 53 AS pid, 'traditional' AS slug
  UNION ALL SELECT 54 AS pid, 'gift' AS slug
  UNION ALL SELECT 54 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 54 AS pid, 'tet' AS slug
  UNION ALL SELECT 55 AS pid, 'gift' AS slug
  UNION ALL SELECT 55 AS pid, 'tet' AS slug
  UNION ALL SELECT 55 AS pid, 'traditional' AS slug
  UNION ALL SELECT 56 AS pid, 'diet' AS slug
  UNION ALL SELECT 56 AS pid, 'tet' AS slug
  UNION ALL SELECT 57 AS pid, 'gift' AS slug
  UNION ALL SELECT 57 AS pid, 'tet' AS slug
  UNION ALL SELECT 58 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 58 AS pid, 'tet' AS slug
  UNION ALL SELECT 58 AS pid, 'traditional' AS slug
  UNION ALL SELECT 59 AS pid, 'spicy' AS slug
  UNION ALL SELECT 59 AS pid, 'traditional' AS slug
  UNION ALL SELECT 60 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 60 AS pid, 'traditional' AS slug
  UNION ALL SELECT 61 AS pid, 'spicy' AS slug
  UNION ALL SELECT 62 AS pid, 'spicy' AS slug
  UNION ALL SELECT 63 AS pid, 'traditional' AS slug
  UNION ALL SELECT 64 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 65 AS pid, 'traditional' AS slug
  UNION ALL SELECT 66 AS pid, 'spicy' AS slug
  UNION ALL SELECT 66 AS pid, 'traditional' AS slug
  UNION ALL SELECT 67 AS pid, 'traditional' AS slug
  UNION ALL SELECT 68 AS pid, 'gift' AS slug
  UNION ALL SELECT 68 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 70 AS pid, 'traditional' AS slug
  UNION ALL SELECT 71 AS pid, 'diet' AS slug
  UNION ALL SELECT 71 AS pid, 'gift' AS slug
  UNION ALL SELECT 71 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 72 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 72 AS pid, 'spicy' AS slug
  UNION ALL SELECT 73 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 73 AS pid, 'traditional' AS slug
  UNION ALL SELECT 74 AS pid, 'diet' AS slug
  UNION ALL SELECT 74 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 74 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 75 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 75 AS pid, 'spicy' AS slug
  UNION ALL SELECT 76 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 77 AS pid, 'diet' AS slug
  UNION ALL SELECT 77 AS pid, 'gift' AS slug
  UNION ALL SELECT 77 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 78 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 78 AS pid, 'spicy' AS slug
  UNION ALL SELECT 79 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 79 AS pid, 'spicy' AS slug
  UNION ALL SELECT 80 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 81 AS pid, 'gift' AS slug
  UNION ALL SELECT 81 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 82 AS pid, 'diet' AS slug
  UNION ALL SELECT 82 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 83 AS pid, 'diet' AS slug
  UNION ALL SELECT 83 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 84 AS pid, 'gift' AS slug
  UNION ALL SELECT 84 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 84 AS pid, 'tet' AS slug
  UNION ALL SELECT 84 AS pid, 'traditional' AS slug
  UNION ALL SELECT 85 AS pid, 'gift' AS slug
  UNION ALL SELECT 85 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 86 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 87 AS pid, 'tet' AS slug
  UNION ALL SELECT 87 AS pid, 'traditional' AS slug
  UNION ALL SELECT 88 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 90 AS pid, 'diet' AS slug
  UNION ALL SELECT 91 AS pid, 'diet' AS slug
  UNION ALL SELECT 92 AS pid, 'diet' AS slug
  UNION ALL SELECT 95 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 95 AS pid, 'traditional' AS slug
  UNION ALL SELECT 97 AS pid, 'gift' AS slug
  UNION ALL SELECT 98 AS pid, 'traditional' AS slug
  UNION ALL SELECT 99 AS pid, 'diet' AS slug
  UNION ALL SELECT 99 AS pid, 'traditional' AS slug
  UNION ALL SELECT 100 AS pid, 'diet' AS slug
  UNION ALL SELECT 101 AS pid, 'diet' AS slug
  UNION ALL SELECT 101 AS pid, 'gift' AS slug
  UNION ALL SELECT 103 AS pid, 'diet' AS slug
  UNION ALL SELECT 103 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 104 AS pid, 'gift' AS slug
  UNION ALL SELECT 104 AS pid, 'traditional' AS slug
  UNION ALL SELECT 105 AS pid, 'diet' AS slug
  UNION ALL SELECT 106 AS pid, 'gift' AS slug
  UNION ALL SELECT 107 AS pid, 'traditional' AS slug
  UNION ALL SELECT 108 AS pid, 'traditional' AS slug
  UNION ALL SELECT 109 AS pid, 'traditional' AS slug
  UNION ALL SELECT 110 AS pid, 'gift' AS slug
  UNION ALL SELECT 110 AS pid, 'traditional' AS slug
  UNION ALL SELECT 111 AS pid, 'traditional' AS slug
  UNION ALL SELECT 112 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 112 AS pid, 'traditional' AS slug
  UNION ALL SELECT 113 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 113 AS pid, 'tet' AS slug
  UNION ALL SELECT 113 AS pid, 'traditional' AS slug
  UNION ALL SELECT 114 AS pid, 'mekong-delta' AS slug
  UNION ALL SELECT 114 AS pid, 'traditional' AS slug
  UNION ALL SELECT 115 AS pid, 'ready-to-eat' AS slug
  UNION ALL SELECT 115 AS pid, 'traditional' AS slug
  UNION ALL SELECT 116 AS pid, 'gift' AS slug
) v JOIN nhan_san_pham t ON t.duong_dan_tinh = v.slug JOIN san_pham p ON p.ma_san_pham = v.pid;
-- best sellers: top 15 by units sold
INSERT IGNORE INTO chi_tiet_nhan_san_pham (ma_san_pham, ma_nhan, ngay_tao)
SELECT b.ma_san_pham, t.ma_nhan, NOW(3) FROM (SELECT ma_san_pham FROM san_pham WHERE da_xoa = 0 AND hien_thi = 1 ORDER BY so_luong_da_ban DESC LIMIT 15) b
JOIN nhan_san_pham t ON t.duong_dan_tinh = 'best-seller';

-- 4) Demo Q&A (209 rows) from demo users, answered by the shop. Skipped if demo Q&A already exists.
INSERT INTO hoi_dap_san_pham (ma_san_pham, ma_nguoi_dung, cau_hoi, cau_tra_loi, cong_khai, ngay_tao, ngay_cap_nhat)
SELECT v.pid, v.uid, v.q, v.a, 1, v.c, v.u FROM (
  SELECT 1 AS pid, 100 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-08-27 01:50:00.000' AS c, '2026-08-27 21:50:00.000' AS u
  UNION ALL SELECT 2 AS pid, 75 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-10-10 04:11:00.000' AS c, '2026-10-10 23:11:00.000' AS u
  UNION ALL SELECT 2 AS pid, 110 AS uid, 'What''s the best way to enjoy this?' AS q, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce. Enjoy!' AS a, '2026-12-08 22:18:00.000' AS c, '2026-12-09 12:18:00.000' AS u
  UNION ALL SELECT 3 AS pid, 80 AS uid, 'Shop có giao tới Virginia không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-11-25 01:29:00.000' AS c, '2026-11-25 08:29:00.000' AS u
  UNION ALL SELECT 3 AS pid, 125 AS uid, 'How should I store the Puffed Dried Pangasius after opening?' AS q, 'Hi! Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer. Thank you for shopping with LIKEFOOD.' AS a, '2026-11-29 07:31:00.000' AS c, '2026-11-29 15:31:00.000' AS u
  UNION ALL SELECT 3 AS pid, 110 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-09-10 20:36:00.000' AS c, '2026-09-11 00:36:00.000' AS u
  UNION ALL SELECT 4 AS pid, 124 AS uid, 'How should I store the Ca Mau Premium Dried Shrimp (Grade 1) after opening?' AS q, 'Hi! Cool, dry place. After opening, refrigerate or freeze to keep the color and natural sweetness. Thank you for shopping with LIKEFOOD.' AS a, '2026-09-07 01:21:00.000' AS c, '2026-09-07 07:21:00.000' AS u
  UNION ALL SELECT 4 AS pid, 74 AS uid, 'Mua làm quà biếu người lớn tuổi có hợp không ạ?' AS q, 'Dạ rất hợp ạ, đây là món được nhiều khách chọn làm quà biếu dịp lễ Tết. Anh/chị có thể kết hợp thêm trà hoặc bánh mứt cho phần quà đầy đặn hơn.' AS a, '2026-10-27 06:11:00.000' AS c, '2026-10-27 07:11:00.000' AS u
  UNION ALL SELECT 5 AS pid, 82 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-11-21 01:06:00.000' AS c, '2026-11-21 17:06:00.000' AS u
  UNION ALL SELECT 5 AS pid, 81 AS uid, 'Một gói 500g thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 500g phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-10-06 05:01:00.000' AS c, '2026-10-06 23:01:00.000' AS u
  UNION ALL SELECT 6 AS pid, 76 AS uid, 'Shop có giao tới Nebraska không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-09-17 06:15:00.000' AS c, '2026-09-17 14:15:00.000' AS u
  UNION ALL SELECT 7 AS pid, 100 AS uid, 'Do you ship to Virginia, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-09-02 23:01:00.000' AS c, '2026-09-03 16:01:00.000' AS u
  UNION ALL SELECT 7 AS pid, 81 AS uid, 'Món này ăn/chế biến thế nào cho ngon ạ?' AS q, 'Dạ, ăn trực tiếp như món ăn vặt, dùng kèm trà hoặc trộn sữa chua, ngũ cốc. Chúc anh/chị ngon miệng ạ!' AS a, '2026-12-11 21:27:00.000' AS c, '2026-12-12 01:27:00.000' AS u
  UNION ALL SELECT 8 AS pid, 119 AS uid, 'How should I store the Tien Giang Crispy Banana Chips after opening?' AS q, 'Hi! Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp. Thank you for shopping with LIKEFOOD.' AS a, '2026-09-01 04:46:00.000' AS c, '2026-09-01 23:46:00.000' AS u
  UNION ALL SELECT 8 AS pid, 124 AS uid, 'What''s the best way to enjoy this?' AS q, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal. Enjoy!' AS a, '2026-12-05 04:52:00.000' AS c, '2026-12-05 11:52:00.000' AS u
  UNION ALL SELECT 9 AS pid, 104 AS uid, 'How should I store the Dong Nai Crispy Jackfruit Chips after opening?' AS q, 'Hi! Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp. Thank you for shopping with LIKEFOOD.' AS a, '2026-12-10 05:23:00.000' AS c, '2026-12-10 09:23:00.000' AS u
  UNION ALL SELECT 9 AS pid, 103 AS uid, 'Do you ship to Texas, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-09-30 22:06:00.000' AS c, '2026-10-01 07:06:00.000' AS u
  UNION ALL SELECT 9 AS pid, 129 AS uid, 'What''s the best way to enjoy this?' AS q, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal. Enjoy!' AS a, '2026-09-30 05:34:00.000' AS c, '2026-09-30 18:34:00.000' AS u
  UNION ALL SELECT 10 AS pid, 109 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-11-12 23:49:00.000' AS c, '2026-11-13 18:49:00.000' AS u
  UNION ALL SELECT 11 AS pid, 84 AS uid, 'Shop có giao tới New York không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-09-18 00:13:00.000' AS c, '2026-09-18 12:13:00.000' AS u
  UNION ALL SELECT 11 AS pid, 85 AS uid, 'Trà Sen Tây Hồ sau khi mở túi thì bảo quản sao cho lâu ạ?' AS q, 'Dạ chào anh/chị, nơi khô ráo, thoáng mát, tránh ẩm và mùi lạ; đậy kín sau khi dùng. Cảm ơn anh/chị đã quan tâm ạ.' AS a, '2026-09-30 21:23:00.000' AS c, '2026-10-01 06:23:00.000' AS u
  UNION ALL SELECT 11 AS pid, 130 AS uid, 'Do you ship to Georgia, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-09-10 21:16:00.000' AS c, '2026-09-11 02:16:00.000' AS u
  UNION ALL SELECT 12 AS pid, 128 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-09-21 02:58:00.000' AS c, '2026-09-21 14:58:00.000' AS u
  UNION ALL SELECT 12 AS pid, 82 AS uid, 'Một gói 200g thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 200g phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-11-05 08:10:00.000' AS c, '2026-11-05 20:10:00.000' AS u
  UNION ALL SELECT 12 AS pid, 85 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-09-11 05:26:00.000' AS c, '2026-09-11 15:26:00.000' AS u
  UNION ALL SELECT 13 AS pid, 116 AS uid, 'Do you ship to Washington, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-09-10 02:27:00.000' AS c, '2026-09-10 18:27:00.000' AS u
  UNION ALL SELECT 13 AS pid, 92 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-09-30 01:39:00.000' AS c, '2026-09-30 11:39:00.000' AS u
  UNION ALL SELECT 14 AS pid, 115 AS uid, 'How should I store the Tay Ninh Shrimp Salt after opening?' AS q, 'Hi! Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes. Thank you for shopping with LIKEFOOD.' AS a, '2026-08-29 21:21:00.000' AS c, '2026-08-29 23:21:00.000' AS u
  UNION ALL SELECT 14 AS pid, 103 AS uid, 'Do you ship to Nebraska, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-08-19 07:40:00.000' AS c, '2026-08-19 08:40:00.000' AS u
  UNION ALL SELECT 15 AS pid, 72 AS uid, 'Shop có giao tới Virginia không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-11-27 03:24:00.000' AS c, '2026-11-27 17:24:00.000' AS u
  UNION ALL SELECT 16 AS pid, 129 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-11-17 21:43:00.000' AS c, '2026-11-18 03:43:00.000' AS u
  UNION ALL SELECT 16 AS pid, 126 AS uid, 'Do you ship to Washington, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-08-19 01:22:00.000' AS c, '2026-08-19 07:22:00.000' AS u
  UNION ALL SELECT 17 AS pid, 122 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-12-11 22:20:00.000' AS c, '2026-12-12 09:20:00.000' AS u
  UNION ALL SELECT 17 AS pid, 72 AS uid, 'Khô Cá Kèo Cà Mau sau khi mở túi thì bảo quản sao cho lâu ạ?' AS q, 'Dạ chào anh/chị, nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn. Cảm ơn anh/chị đã quan tâm ạ.' AS a, '2026-08-29 22:47:00.000' AS c, '2026-08-30 01:47:00.000' AS u
  UNION ALL SELECT 18 AS pid, 118 AS uid, 'How should I store the Dried Field Loach after opening?' AS q, 'Hi! Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer. Thank you for shopping with LIKEFOOD.' AS a, '2026-08-22 02:34:00.000' AS c, '2026-08-22 12:34:00.000' AS u
  UNION ALL SELECT 18 AS pid, 92 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-09-01 07:43:00.000' AS c, '2026-09-01 23:43:00.000' AS u
  UNION ALL SELECT 19 AS pid, 78 AS uid, 'Khô Cá Nục Bình Định sau khi mở túi thì bảo quản sao cho lâu ạ?' AS q, 'Dạ chào anh/chị, nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn. Cảm ơn anh/chị đã quan tâm ạ.' AS a, '2026-11-22 06:17:00.000' AS c, '2026-11-22 17:17:00.000' AS u
  UNION ALL SELECT 20 AS pid, 130 AS uid, 'What''s the best way to enjoy this?' AS q, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce. Enjoy!' AS a, '2026-10-29 02:50:00.000' AS c, '2026-10-29 03:50:00.000' AS u
  UNION ALL SELECT 20 AS pid, 81 AS uid, 'Shop có giao tới Georgia không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-12-11 08:04:00.000' AS c, '2026-12-11 09:04:00.000' AS u
  UNION ALL SELECT 21 AS pid, 116 AS uid, 'How should I store the Da Nang Dried Mackerel after opening?' AS q, 'Hi! Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer. Thank you for shopping with LIKEFOOD.' AS a, '2026-09-29 04:31:00.000' AS c, '2026-09-29 14:31:00.000' AS u
  UNION ALL SELECT 21 AS pid, 79 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-10-08 08:48:00.000' AS c, '2026-10-08 11:48:00.000' AS u
  UNION ALL SELECT 22 AS pid, 73 AS uid, 'Shop có giao tới Texas không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-09-24 08:43:00.000' AS c, '2026-09-24 15:43:00.000' AS u
  UNION ALL SELECT 22 AS pid, 129 AS uid, 'Do you ship to Georgia, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-12-13 04:31:00.000' AS c, '2026-12-13 11:31:00.000' AS u
  UNION ALL SELECT 23 AS pid, 121 AS uid, 'How should I store the Tra Vinh Dried Ca Thieu Fish after opening?' AS q, 'Hi! Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer. Thank you for shopping with LIKEFOOD.' AS a, '2026-12-04 01:47:00.000' AS c, '2026-12-04 13:47:00.000' AS u
  UNION ALL SELECT 24 AS pid, 73 AS uid, 'Khô Cá Lóc Một Nắng sau khi mở túi thì bảo quản sao cho lâu ạ?' AS q, 'Dạ chào anh/chị, nơi khô ráo, thoáng mát. Sau khi mở túi nên cho vào hộp kín và để ngăn mát để giữ độ ngon lâu hơn. Cảm ơn anh/chị đã quan tâm ạ.' AS a, '2026-09-25 00:57:00.000' AS c, '2026-09-25 09:57:00.000' AS u
  UNION ALL SELECT 24 AS pid, 96 AS uid, 'Shop có giao tới New York không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-11-07 20:18:00.000' AS c, '2026-11-08 01:18:00.000' AS u
  UNION ALL SELECT 25 AS pid, 114 AS uid, 'Do you ship to Florida, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-08-21 03:04:00.000' AS c, '2026-08-21 10:04:00.000' AS u
  UNION ALL SELECT 25 AS pid, 118 AS uid, 'What''s the best way to enjoy this?' AS q, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce. Enjoy!' AS a, '2026-10-02 23:34:00.000' AS c, '2026-10-03 01:34:00.000' AS u
  UNION ALL SELECT 26 AS pid, 86 AS uid, 'Món này ăn/chế biến thế nào cho ngon ạ?' AS q, 'Dạ, nướng than, chiên giòn hoặc nướng nồi chiên không dầu; chấm nước mắm me hoặc tương ớt. Chúc anh/chị ngon miệng ạ!' AS a, '2026-08-20 05:19:00.000' AS c, '2026-08-20 22:19:00.000' AS u
  UNION ALL SELECT 26 AS pid, 122 AS uid, 'How should I store the Chau Doc Dried Basa Fish after opening?' AS q, 'Hi! Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer. Thank you for shopping with LIKEFOOD.' AS a, '2026-10-08 08:44:00.000' AS c, '2026-10-09 01:44:00.000' AS u
  UNION ALL SELECT 27 AS pid, 109 AS uid, 'How should I store the Phan Rang Dried Ribbonfish after opening?' AS q, 'Hi! Cool, dry place. After opening, keep in an airtight container in the fridge to stay fresh longer. Thank you for shopping with LIKEFOOD.' AS a, '2026-10-09 23:51:00.000' AS c, '2026-10-10 00:51:00.000' AS u
  UNION ALL SELECT 27 AS pid, 104 AS uid, 'What''s the best way to enjoy this?' AS q, 'Grill, pan-fry or air-fry until crisp; serve with tamarind fish sauce or chili sauce. Enjoy!' AS a, '2026-09-12 03:01:00.000' AS c, '2026-09-12 12:01:00.000' AS u
  UNION ALL SELECT 28 AS pid, 80 AS uid, 'Shop có giao tới Nebraska không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-11-09 01:38:00.000' AS c, '2026-11-09 13:38:00.000' AS u
  UNION ALL SELECT 28 AS pid, 111 AS uid, 'Do you ship to Virginia, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-09-01 03:13:00.000' AS c, '2026-09-01 04:13:00.000' AS u
  UNION ALL SELECT 29 AS pid, 102 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-09-22 06:56:00.000' AS c, '2026-09-22 13:56:00.000' AS u
  UNION ALL SELECT 29 AS pid, 115 AS uid, 'What''s the best way to enjoy this?' AS q, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness. Enjoy!' AS a, '2026-10-03 01:21:00.000' AS c, '2026-10-03 02:21:00.000' AS u
  UNION ALL SELECT 29 AS pid, 88 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-10-27 21:43:00.000' AS c, '2026-10-28 13:43:00.000' AS u
  UNION ALL SELECT 30 AS pid, 121 AS uid, 'What''s the best way to enjoy this?' AS q, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness. Enjoy!' AS a, '2026-11-22 02:58:00.000' AS c, '2026-11-22 16:58:00.000' AS u
  UNION ALL SELECT 31 AS pid, 111 AS uid, 'Do you ship to Florida, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-10-18 05:11:00.000' AS c, '2026-10-18 10:11:00.000' AS u
  UNION ALL SELECT 31 AS pid, 121 AS uid, 'What''s the best way to enjoy this?' AS q, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness. Enjoy!' AS a, '2026-10-17 00:51:00.000' AS c, '2026-10-17 20:51:00.000' AS u
  UNION ALL SELECT 32 AS pid, 125 AS uid, 'What''s the best way to enjoy this?' AS q, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness. Enjoy!' AS a, '2026-09-05 05:51:00.000' AS c, '2026-09-05 15:51:00.000' AS u
  UNION ALL SELECT 32 AS pid, 93 AS uid, 'Một gói 300g thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 300g phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-11-21 22:29:00.000' AS c, '2026-11-22 11:29:00.000' AS u
  UNION ALL SELECT 32 AS pid, 130 AS uid, 'Do you ship to California, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-10-20 21:48:00.000' AS c, '2026-10-21 12:48:00.000' AS u
  UNION ALL SELECT 33 AS pid, 84 AS uid, 'Một gói 500g thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 500g phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-09-25 22:06:00.000' AS c, '2026-09-26 12:06:00.000' AS u
  UNION ALL SELECT 33 AS pid, 99 AS uid, 'What''s the best way to enjoy this?' AS q, 'Toast and shred as a snack, stir-fry with tamarind, or add to soups and congee for natural sweetness. Enjoy!' AS a, '2026-11-12 21:57:00.000' AS c, '2026-11-13 01:57:00.000' AS u
  UNION ALL SELECT 34 AS pid, 131 AS uid, 'Do you ship to Florida, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-10-27 00:44:00.000' AS c, '2026-10-27 17:44:00.000' AS u
  UNION ALL SELECT 34 AS pid, 75 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-09-04 20:59:00.000' AS c, '2026-09-05 01:59:00.000' AS u
  UNION ALL SELECT 35 AS pid, 120 AS uid, 'Do you ship to Nebraska, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-10-18 04:18:00.000' AS c, '2026-10-18 05:18:00.000' AS u
  UNION ALL SELECT 36 AS pid, 97 AS uid, 'Ruốc Tôm Khô Huế sau khi mở túi thì bảo quản sao cho lâu ạ?' AS q, 'Dạ chào anh/chị, nơi khô ráo, thoáng mát. Sau khi mở túi nên để ngăn mát hoặc ngăn đông để giữ màu và vị ngọt. Cảm ơn anh/chị đã quan tâm ạ.' AS a, '2026-12-09 00:41:00.000' AS c, '2026-12-09 13:41:00.000' AS u
  UNION ALL SELECT 37 AS pid, 104 AS uid, 'How should I store the Da Lat Dried Sweet Potato after opening?' AS q, 'Hi! Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp. Thank you for shopping with LIKEFOOD.' AS a, '2026-09-08 06:22:00.000' AS c, '2026-09-08 20:22:00.000' AS u
  UNION ALL SELECT 38 AS pid, 97 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-09-17 08:29:00.000' AS c, '2026-09-17 21:29:00.000' AS u
  UNION ALL SELECT 38 AS pid, 88 AS uid, 'Món này ăn/chế biến thế nào cho ngon ạ?' AS q, 'Dạ, ăn trực tiếp như món ăn vặt, dùng kèm trà hoặc trộn sữa chua, ngũ cốc. Chúc anh/chị ngon miệng ạ!' AS a, '2026-09-12 08:13:00.000' AS c, '2026-09-13 01:13:00.000' AS u
  UNION ALL SELECT 39 AS pid, 106 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-10-15 21:38:00.000' AS c, '2026-10-16 04:38:00.000' AS u
  UNION ALL SELECT 40 AS pid, 102 AS uid, 'What''s the best way to enjoy this?' AS q, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal. Enjoy!' AS a, '2026-09-01 21:28:00.000' AS c, '2026-09-02 12:28:00.000' AS u
  UNION ALL SELECT 40 AS pid, 74 AS uid, 'Shop có giao tới Florida không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-12-04 00:08:00.000' AS c, '2026-12-04 07:08:00.000' AS u
  UNION ALL SELECT 41 AS pid, 113 AS uid, 'How should I store the Bac Ha Dried Plums after opening?' AS q, 'Hi! Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp. Thank you for shopping with LIKEFOOD.' AS a, '2026-10-05 03:50:00.000' AS c, '2026-10-05 14:50:00.000' AS u
  UNION ALL SELECT 42 AS pid, 126 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-10-16 00:33:00.000' AS c, '2026-10-16 04:33:00.000' AS u
  UNION ALL SELECT 42 AS pid, 72 AS uid, 'Ổi Sấy Giòn Long An sau khi mở túi thì bảo quản sao cho lâu ạ?' AS q, 'Dạ chào anh/chị, nơi khô ráo, tránh ánh nắng. Sau khi mở, kẹp chặt miệng túi để trái cây không bị ẩm. Cảm ơn anh/chị đã quan tâm ạ.' AS a, '2026-09-10 04:00:00.000' AS c, '2026-09-10 22:00:00.000' AS u
  UNION ALL SELECT 43 AS pid, 83 AS uid, 'Một gói 180g thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 180g phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-08-23 06:15:00.000' AS c, '2026-08-23 09:15:00.000' AS u
  UNION ALL SELECT 43 AS pid, 116 AS uid, 'Do you ship to Washington, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-11-24 06:39:00.000' AS c, '2026-11-24 19:39:00.000' AS u
  UNION ALL SELECT 44 AS pid, 125 AS uid, 'How should I store the Binh Thuan Soft Dried Dragon Fruit after opening?' AS q, 'Hi! Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp. Thank you for shopping with LIKEFOOD.' AS a, '2026-09-06 01:40:00.000' AS c, '2026-09-06 03:40:00.000' AS u
  UNION ALL SELECT 45 AS pid, 85 AS uid, 'Một gói 150g thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 150g phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-11-26 06:20:00.000' AS c, '2026-11-26 18:20:00.000' AS u
  UNION ALL SELECT 45 AS pid, 113 AS uid, 'How should I store the Ben Tre Coconut Chips after opening?' AS q, 'Hi! Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp. Thank you for shopping with LIKEFOOD.' AS a, '2026-11-29 04:12:00.000' AS c, '2026-11-29 17:12:00.000' AS u
  UNION ALL SELECT 46 AS pid, 102 AS uid, 'Do you ship to Washington, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-11-24 02:45:00.000' AS c, '2026-11-24 16:45:00.000' AS u
  UNION ALL SELECT 47 AS pid, 126 AS uid, 'What''s the best way to enjoy this?' AS q, 'Eat straight from the bag, with tea, or mixed into yogurt and cereal. Enjoy!' AS a, '2026-10-16 07:01:00.000' AS c, '2026-10-16 17:01:00.000' AS u
  UNION ALL SELECT 47 AS pid, 113 AS uid, 'How should I store the Mixed Dried Fruit after opening?' AS q, 'Hi! Cool, dry place away from sunlight. Reseal tightly after opening so the fruit stays crisp. Thank you for shopping with LIKEFOOD.' AS a, '2026-09-22 22:21:00.000' AS c, '2026-09-23 11:21:00.000' AS u
  UNION ALL SELECT 48 AS pid, 99 AS uid, 'Do you ship to Florida, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-09-27 05:37:00.000' AS c, '2026-09-28 01:37:00.000' AS u
  UNION ALL SELECT 48 AS pid, 97 AS uid, 'Món này ăn/chế biến thế nào cho ngon ạ?' AS q, 'Dạ, pha với nước khoảng 85–95°C, hãm 3–5 phút; có thể pha lại 2–3 lần. Chúc anh/chị ngon miệng ạ!' AS a, '2026-10-16 22:00:00.000' AS c, '2026-10-17 16:00:00.000' AS u
  UNION ALL SELECT 49 AS pid, 78 AS uid, 'Shop có giao tới New York không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-09-22 04:21:00.000' AS c, '2026-09-22 13:21:00.000' AS u
  UNION ALL SELECT 49 AS pid, 104 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-10-22 07:08:00.000' AS c, '2026-10-22 13:08:00.000' AS u
  UNION ALL SELECT 49 AS pid, 73 AS uid, 'Trà Atiso Đà Lạt sau khi mở túi thì bảo quản sao cho lâu ạ?' AS q, 'Dạ chào anh/chị, nơi khô ráo, thoáng mát, tránh ẩm và mùi lạ; đậy kín sau khi dùng. Cảm ơn anh/chị đã quan tâm ạ.' AS a, '2026-10-26 20:34:00.000' AS c, '2026-10-27 01:34:00.000' AS u
  UNION ALL SELECT 50 AS pid, 127 AS uid, 'How should I store the Chamomile Tea after opening?' AS q, 'Hi! Cool, dry place away from moisture and strong odors; reseal after each use. Thank you for shopping with LIKEFOOD.' AS a, '2026-10-08 23:04:00.000' AS c, '2026-10-09 01:04:00.000' AS u
  UNION ALL SELECT 50 AS pid, 114 AS uid, 'Do you ship to California, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-08-23 01:46:00.000' AS c, '2026-08-23 08:46:00.000' AS u
  UNION ALL SELECT 51 AS pid, 119 AS uid, 'How should I store the Winter Melon Honey Tea after opening?' AS q, 'Hi! Room temperature with the lid tightly closed, away from sunlight; no need to refrigerate. Thank you for shopping with LIKEFOOD.' AS a, '2026-08-23 21:57:00.000' AS c, '2026-08-24 05:57:00.000' AS u
  UNION ALL SELECT 51 AS pid, 125 AS uid, 'Do you ship to Texas, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-09-26 04:26:00.000' AS c, '2026-09-27 00:26:00.000' AS u
  UNION ALL SELECT 52 AS pid, 72 AS uid, 'Mua làm quà biếu người lớn tuổi có hợp không ạ?' AS q, 'Dạ rất hợp ạ, đây là món được nhiều khách chọn làm quà biếu dịp lễ Tết. Anh/chị có thể kết hợp thêm trà hoặc bánh mứt cho phần quà đầy đặn hơn.' AS a, '2026-11-23 23:38:00.000' AS c, '2026-11-24 02:38:00.000' AS u
  UNION ALL SELECT 52 AS pid, 85 AS uid, 'Bánh Pía Sóc Trăng Sầu Riêng sau khi mở túi thì bảo quản sao cho lâu ạ?' AS q, 'Dạ chào anh/chị, nơi khô ráo, thoáng mát, tránh ẩm và mùi lạ; đậy kín sau khi dùng. Cảm ơn anh/chị đã quan tâm ạ.' AS a, '2026-10-23 02:27:00.000' AS c, '2026-10-23 16:27:00.000' AS u
  UNION ALL SELECT 53 AS pid, 131 AS uid, 'What''s the best way to enjoy this?' AS q, 'Enjoy with tea, on the Tet table, or as a gift. Enjoy!' AS a, '2026-10-15 05:38:00.000' AS c, '2026-10-15 12:38:00.000' AS u
  UNION ALL SELECT 53 AS pid, 83 AS uid, 'Mứt Gừng Sả Hội An sau khi mở túi thì bảo quản sao cho lâu ạ?' AS q, 'Dạ chào anh/chị, nơi khô ráo, thoáng mát, tránh ẩm và mùi lạ; đậy kín sau khi dùng. Cảm ơn anh/chị đã quan tâm ạ.' AS a, '2026-11-29 01:51:00.000' AS c, '2026-11-29 18:51:00.000' AS u
  UNION ALL SELECT 54 AS pid, 80 AS uid, 'Một gói 200g thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 200g phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-10-01 22:45:00.000' AS c, '2026-10-02 05:45:00.000' AS u
  UNION ALL SELECT 54 AS pid, 107 AS uid, 'How should I store the Ben Tre Pandan Coconut Candy after opening?' AS q, 'Hi! Cool, dry place away from moisture and strong odors; reseal after each use. Thank you for shopping with LIKEFOOD.' AS a, '2026-10-18 06:01:00.000' AS c, '2026-10-19 01:01:00.000' AS u
  UNION ALL SELECT 55 AS pid, 88 AS uid, 'Món này ăn/chế biến thế nào cho ngon ạ?' AS q, 'Dạ, dùng kèm trà, bày mâm Tết hoặc làm quà biếu. Chúc anh/chị ngon miệng ạ!' AS a, '2026-08-29 05:01:00.000' AS c, '2026-08-29 21:01:00.000' AS u
  UNION ALL SELECT 56 AS pid, 85 AS uid, 'Một gói 250g thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 250g phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-09-29 02:07:00.000' AS c, '2026-09-29 17:07:00.000' AS u
  UNION ALL SELECT 56 AS pid, 104 AS uid, 'How should I store the Kumquat Preserve in Honey after opening?' AS q, 'Hi! Room temperature with the lid tightly closed, away from sunlight; no need to refrigerate. Thank you for shopping with LIKEFOOD.' AS a, '2026-09-21 01:41:00.000' AS c, '2026-09-21 11:41:00.000' AS u
  UNION ALL SELECT 57 AS pid, 125 AS uid, 'Do you ship to Georgia, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-11-07 23:57:00.000' AS c, '2026-11-08 00:57:00.000' AS u
  UNION ALL SELECT 57 AS pid, 80 AS uid, 'Món này ăn/chế biến thế nào cho ngon ạ?' AS q, 'Dạ, pha với nước khoảng 85–95°C, hãm 3–5 phút; có thể pha lại 2–3 lần. Chúc anh/chị ngon miệng ạ!' AS a, '2026-12-02 06:37:00.000' AS c, '2026-12-02 15:37:00.000' AS u
  UNION ALL SELECT 57 AS pid, 109 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-10-28 07:58:00.000' AS c, '2026-10-28 22:58:00.000' AS u
  UNION ALL SELECT 58 AS pid, 99 AS uid, 'How should I store the Long An Dried Lotus Seed Sweets after opening?' AS q, 'Hi! Cool, dry place away from moisture and strong odors; reseal after each use. Thank you for shopping with LIKEFOOD.' AS a, '2026-11-20 23:19:00.000' AS c, '2026-11-21 14:19:00.000' AS u
  UNION ALL SELECT 58 AS pid, 107 AS uid, 'What''s the best way to enjoy this?' AS q, 'Steep in water at about 85–95°C (185–203°F) for 3–5 minutes; can be re-steeped 2–3 times. Enjoy!' AS a, '2026-10-07 01:37:00.000' AS c, '2026-10-07 06:37:00.000' AS u
  UNION ALL SELECT 59 AS pid, 96 AS uid, 'Một gói 300g thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 300g phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-10-03 05:31:00.000' AS c, '2026-10-03 20:31:00.000' AS u
  UNION ALL SELECT 59 AS pid, 109 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-09-22 22:48:00.000' AS c, '2026-09-23 17:48:00.000' AS u
  UNION ALL SELECT 60 AS pid, 102 AS uid, 'What''s the best way to enjoy this?' AS q, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups. Enjoy!' AS a, '2026-10-12 04:42:00.000' AS c, '2026-10-12 15:42:00.000' AS u
  UNION ALL SELECT 61 AS pid, 85 AS uid, 'Tương Ớt Sriracha Việt Nam sau khi mở túi thì bảo quản sao cho lâu ạ?' AS q, 'Dạ chào anh/chị, nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát. Cảm ơn anh/chị đã quan tâm ạ.' AS a, '2026-09-13 22:23:00.000' AS c, '2026-09-14 01:23:00.000' AS u
  UNION ALL SELECT 62 AS pid, 73 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-12-07 22:47:00.000' AS c, '2026-12-08 15:47:00.000' AS u
  UNION ALL SELECT 62 AS pid, 118 AS uid, 'Do you ship to Virginia, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-10-07 22:36:00.000' AS c, '2026-10-08 17:36:00.000' AS u
  UNION ALL SELECT 63 AS pid, 91 AS uid, 'Nước Mắm Nha Trang 35 Độ sau khi mở túi thì bảo quản sao cho lâu ạ?' AS q, 'Dạ chào anh/chị, nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát. Cảm ơn anh/chị đã quan tâm ạ.' AS a, '2026-08-23 01:16:00.000' AS c, '2026-08-23 18:16:00.000' AS u
  UNION ALL SELECT 63 AS pid, 89 AS uid, 'Shop có giao tới Florida không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-09-24 04:26:00.000' AS c, '2026-09-24 11:26:00.000' AS u
  UNION ALL SELECT 64 AS pid, 94 AS uid, 'Món này ăn/chế biến thế nào cho ngon ạ?' AS q, 'Dạ, nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt. Chúc anh/chị ngon miệng ạ!' AS a, '2026-11-26 23:06:00.000' AS c, '2026-11-27 00:06:00.000' AS u
  UNION ALL SELECT 64 AS pid, 116 AS uid, 'How should I store the Phu Quoc Seafood Seasoning after opening?' AS q, 'Hi! Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes. Thank you for shopping with LIKEFOOD.' AS a, '2026-11-16 08:58:00.000' AS c, '2026-11-16 17:58:00.000' AS u
  UNION ALL SELECT 64 AS pid, 130 AS uid, 'What''s the best way to enjoy this?' AS q, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups. Enjoy!' AS a, '2026-09-23 20:03:00.000' AS c, '2026-09-24 07:03:00.000' AS u
  UNION ALL SELECT 65 AS pid, 97 AS uid, 'Món này ăn/chế biến thế nào cho ngon ạ?' AS q, 'Dạ, nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt. Chúc anh/chị ngon miệng ạ!' AS a, '2026-12-13 00:18:00.000' AS c, '2026-12-13 07:18:00.000' AS u
  UNION ALL SELECT 65 AS pid, 131 AS uid, 'Do you ship to Texas, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-10-21 04:53:00.000' AS c, '2026-10-21 22:53:00.000' AS u
  UNION ALL SELECT 66 AS pid, 96 AS uid, 'Shop có giao tới New York không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-09-14 00:19:00.000' AS c, '2026-09-14 04:19:00.000' AS u
  UNION ALL SELECT 66 AS pid, 111 AS uid, 'What''s the best way to enjoy this?' AS q, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups. Enjoy!' AS a, '2026-08-24 05:01:00.000' AS c, '2026-08-24 19:01:00.000' AS u
  UNION ALL SELECT 67 AS pid, 74 AS uid, 'Món này ăn/chế biến thế nào cho ngon ạ?' AS q, 'Dạ, nêm nếm món kho, xào, nước chấm và các món nước truyền thống Việt. Chúc anh/chị ngon miệng ạ!' AS a, '2026-09-02 20:52:00.000' AS c, '2026-09-03 02:52:00.000' AS u
  UNION ALL SELECT 68 AS pid, 82 AS uid, 'Tiêu Phú Quốc Nguyên Hạt sau khi mở túi thì bảo quản sao cho lâu ạ?' AS q, 'Dạ chào anh/chị, nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát. Cảm ơn anh/chị đã quan tâm ạ.' AS a, '2026-08-24 05:12:00.000' AS c, '2026-08-24 10:12:00.000' AS u
  UNION ALL SELECT 68 AS pid, 72 AS uid, 'Một gói 200g thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 200g phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-09-22 20:09:00.000' AS c, '2026-09-23 12:09:00.000' AS u
  UNION ALL SELECT 69 AS pid, 114 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-10-23 20:25:00.000' AS c, '2026-10-23 22:25:00.000' AS u
  UNION ALL SELECT 69 AS pid, 109 AS uid, 'What''s the best way to enjoy this?' AS q, 'Season braised dishes, stir-fries, dipping sauces and traditional Vietnamese soups. Enjoy!' AS a, '2026-11-08 06:06:00.000' AS c, '2026-11-09 02:06:00.000' AS u
  UNION ALL SELECT 70 AS pid, 124 AS uid, 'How should I store the Ha Tinh Fermented Baby Shrimp after opening?' AS q, 'Hi! Cool, dry place; close tightly after use. Refrigerate opened sauces and fermented pastes. Thank you for shopping with LIKEFOOD.' AS a, '2026-08-26 23:06:00.000' AS c, '2026-08-27 16:06:00.000' AS u
  UNION ALL SELECT 71 AS pid, 73 AS uid, 'Một gói 250g thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 250g phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-11-26 03:20:00.000' AS c, '2026-11-26 19:20:00.000' AS u
  UNION ALL SELECT 71 AS pid, 82 AS uid, 'Món này ăn/chế biến thế nào cho ngon ạ?' AS q, 'Dạ, ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà. Chúc anh/chị ngon miệng ạ!' AS a, '2026-10-26 01:50:00.000' AS c, '2026-10-26 03:50:00.000' AS u
  UNION ALL SELECT 72 AS pid, 120 AS uid, 'Do you ship to Georgia, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-09-06 05:34:00.000' AS c, '2026-09-06 18:34:00.000' AS u
  UNION ALL SELECT 72 AS pid, 102 AS uid, 'What''s the best way to enjoy this?' AS q, 'Ready to eat — great for movie nights, picnics or gifting. Enjoy!' AS a, '2026-10-12 02:11:00.000' AS c, '2026-10-12 13:11:00.000' AS u
  UNION ALL SELECT 72 AS pid, 111 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-09-19 06:12:00.000' AS c, '2026-09-20 00:12:00.000' AS u
  UNION ALL SELECT 73 AS pid, 97 AS uid, 'Một gói 200g thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 200g phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-11-19 22:12:00.000' AS c, '2026-11-20 01:12:00.000' AS u
  UNION ALL SELECT 73 AS pid, 80 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-10-17 03:36:00.000' AS c, '2026-10-17 07:36:00.000' AS u
  UNION ALL SELECT 74 AS pid, 79 AS uid, 'Hạt Sen Sấy Khô Đồng Tháp sau khi mở túi thì bảo quản sao cho lâu ạ?' AS q, 'Dạ chào anh/chị, nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn. Cảm ơn anh/chị đã quan tâm ạ.' AS a, '2026-09-19 08:28:00.000' AS c, '2026-09-19 23:28:00.000' AS u
  UNION ALL SELECT 75 AS pid, 80 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-11-07 06:57:00.000' AS c, '2026-11-07 10:57:00.000' AS u
  UNION ALL SELECT 75 AS pid, 113 AS uid, 'Do you ship to New York, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-11-04 23:36:00.000' AS c, '2026-11-05 04:36:00.000' AS u
  UNION ALL SELECT 75 AS pid, 81 AS uid, 'Shop có giao tới Virginia không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-09-09 00:06:00.000' AS c, '2026-09-09 20:06:00.000' AS u
  UNION ALL SELECT 76 AS pid, 103 AS uid, 'How should I store the Cheese Potato Chips after opening?' AS q, 'Hi! Cool, dry place away from sunlight; reseal the bag to keep it crunchy. Thank you for shopping with LIKEFOOD.' AS a, '2026-11-07 23:42:00.000' AS c, '2026-11-08 11:42:00.000' AS u
  UNION ALL SELECT 76 AS pid, 122 AS uid, 'What''s the best way to enjoy this?' AS q, 'Ready to eat — great for movie nights, picnics or gifting. Enjoy!' AS a, '2026-09-18 01:21:00.000' AS c, '2026-09-18 21:21:00.000' AS u
  UNION ALL SELECT 77 AS pid, 83 AS uid, 'Hạt Mắc Ca Tây Nguyên sau khi mở túi thì bảo quản sao cho lâu ạ?' AS q, 'Dạ chào anh/chị, nơi khô ráo, tránh ánh nắng; kẹp kín miệng túi sau khi mở để giữ độ giòn. Cảm ơn anh/chị đã quan tâm ạ.' AS a, '2026-09-11 22:47:00.000' AS c, '2026-09-12 07:47:00.000' AS u
  UNION ALL SELECT 78 AS pid, 111 AS uid, 'Do you ship to New York, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-11-28 04:59:00.000' AS c, '2026-11-28 07:59:00.000' AS u
  UNION ALL SELECT 78 AS pid, 112 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-10-01 06:11:00.000' AS c, '2026-10-01 14:11:00.000' AS u
  UNION ALL SELECT 79 AS pid, 107 AS uid, 'What''s the best way to enjoy this?' AS q, 'Ready to eat — great for movie nights, picnics or gifting. Enjoy!' AS a, '2026-08-19 04:01:00.000' AS c, '2026-08-19 11:01:00.000' AS u
  UNION ALL SELECT 79 AS pid, 96 AS uid, 'Shop có giao tới Washington không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-12-10 08:02:00.000' AS c, '2026-12-10 21:02:00.000' AS u
  UNION ALL SELECT 80 AS pid, 74 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-11-29 01:37:00.000' AS c, '2026-11-29 09:37:00.000' AS u
  UNION ALL SELECT 80 AS pid, 83 AS uid, 'Món này ăn/chế biến thế nào cho ngon ạ?' AS q, 'Dạ, ăn trực tiếp, hợp xem phim, đi dã ngoại hoặc làm quà. Chúc anh/chị ngon miệng ạ!' AS a, '2026-11-30 02:48:00.000' AS c, '2026-11-30 07:48:00.000' AS u
  UNION ALL SELECT 80 AS pid, 104 AS uid, 'How should I store the Da Lat Dried Chestnuts after opening?' AS q, 'Hi! Cool, dry place away from sunlight; reseal the bag to keep it crunchy. Thank you for shopping with LIKEFOOD.' AS a, '2026-10-23 22:19:00.000' AS c, '2026-10-24 10:19:00.000' AS u
  UNION ALL SELECT 81 AS pid, 84 AS uid, 'Shop có giao tới Virginia không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-11-02 00:06:00.000' AS c, '2026-11-02 15:06:00.000' AS u
  UNION ALL SELECT 81 AS pid, 96 AS uid, 'Một gói 200g thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 200g phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-09-09 22:55:00.000' AS c, '2026-09-10 10:55:00.000' AS u
  UNION ALL SELECT 82 AS pid, 102 AS uid, 'Do you ship to Texas, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-09-13 08:23:00.000' AS c, '2026-09-13 22:23:00.000' AS u
  UNION ALL SELECT 83 AS pid, 102 AS uid, 'Do you ship to Washington, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-12-04 04:57:00.000' AS c, '2026-12-04 19:57:00.000' AS u
  UNION ALL SELECT 83 AS pid, 107 AS uid, 'How should I store the Crispy Seaweed Snack after opening?' AS q, 'Hi! Cool, dry place away from sunlight; reseal the bag to keep it crunchy. Thank you for shopping with LIKEFOOD.' AS a, '2026-09-02 08:56:00.000' AS c, '2026-09-03 00:56:00.000' AS u
  UNION ALL SELECT 84 AS pid, 130 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-10-04 08:47:00.000' AS c, '2026-10-04 22:47:00.000' AS u
  UNION ALL SELECT 85 AS pid, 83 AS uid, 'Mua làm quà biếu người lớn tuổi có hợp không ạ?' AS q, 'Dạ rất hợp ạ, đây là món được nhiều khách chọn làm quà biếu dịp lễ Tết. Anh/chị có thể kết hợp thêm trà hoặc bánh mứt cho phần quà đầy đặn hơn.' AS a, '2026-10-25 01:06:00.000' AS c, '2026-10-25 06:06:00.000' AS u
  UNION ALL SELECT 85 AS pid, 72 AS uid, 'Một gói 2kg thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 2kg phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-11-05 07:37:00.000' AS c, '2026-11-05 16:37:00.000' AS u
  UNION ALL SELECT 86 AS pid, 91 AS uid, 'Món này ăn/chế biến thế nào cho ngon ạ?' AS q, 'Dạ, vo nhẹ 1–2 lần, nấu với lượng nước vừa đủ theo nồi cơm điện. Chúc anh/chị ngon miệng ạ!' AS a, '2026-11-18 06:48:00.000' AS c, '2026-11-18 13:48:00.000' AS u
  UNION ALL SELECT 86 AS pid, 119 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-12-11 22:23:00.000' AS c, '2026-12-12 10:23:00.000' AS u
  UNION ALL SELECT 87 AS pid, 113 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-09-13 07:09:00.000' AS c, '2026-09-13 15:09:00.000' AS u
  UNION ALL SELECT 87 AS pid, 77 AS uid, 'Một gói 1kg thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 1kg phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-08-21 02:47:00.000' AS c, '2026-08-21 21:47:00.000' AS u
  UNION ALL SELECT 87 AS pid, 88 AS uid, 'Món này ăn/chế biến thế nào cho ngon ạ?' AS q, 'Dạ, vo nhẹ 1–2 lần, nấu với lượng nước vừa đủ theo nồi cơm điện. Chúc anh/chị ngon miệng ạ!' AS a, '2026-08-24 22:32:00.000' AS c, '2026-08-25 15:32:00.000' AS u
  UNION ALL SELECT 88 AS pid, 121 AS uid, 'Do you ship to New York, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-12-07 08:53:00.000' AS c, '2026-12-07 23:53:00.000' AS u
  UNION ALL SELECT 89 AS pid, 74 AS uid, 'Shop có giao tới Virginia không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-11-20 04:50:00.000' AS c, '2026-11-20 06:50:00.000' AS u
  UNION ALL SELECT 89 AS pid, 108 AS uid, 'Do you ship to California, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-12-07 04:51:00.000' AS c, '2026-12-07 13:51:00.000' AS u
  UNION ALL SELECT 89 AS pid, 97 AS uid, 'Món này ăn/chế biến thế nào cho ngon ạ?' AS q, 'Dạ, chế biến món cơm, xôi, chè, bánh hoặc món rang tùy loại. Chúc anh/chị ngon miệng ạ!' AS a, '2026-10-05 23:07:00.000' AS c, '2026-10-06 17:07:00.000' AS u
  UNION ALL SELECT 90 AS pid, 129 AS uid, 'What''s the best way to enjoy this?' AS q, 'Use for rice, sticky rice, sweet soups, cakes or roasted snacks depending on the item. Enjoy!' AS a, '2026-09-03 05:18:00.000' AS c, '2026-09-03 10:18:00.000' AS u
  UNION ALL SELECT 91 AS pid, 88 AS uid, 'Shop có giao tới Georgia không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-11-06 02:02:00.000' AS c, '2026-11-06 03:02:00.000' AS u
  UNION ALL SELECT 91 AS pid, 131 AS uid, 'What''s the best way to enjoy this?' AS q, 'Use for rice, sticky rice, sweet soups, cakes or roasted snacks depending on the item. Enjoy!' AS a, '2026-09-08 08:04:00.000' AS c, '2026-09-08 09:04:00.000' AS u
  UNION ALL SELECT 91 AS pid, 114 AS uid, 'How should I store the Da Lat Green-Kernel Black Beans after opening?' AS q, 'Hi! Cool, dry place away from pests; transfer to a sealed container after opening. Thank you for shopping with LIKEFOOD.' AS a, '2026-12-02 01:13:00.000' AS c, '2026-12-02 17:13:00.000' AS u
  UNION ALL SELECT 92 AS pid, 105 AS uid, 'What''s the best way to enjoy this?' AS q, 'Rinse lightly 1–2 times and cook with your rice cooker''s water line. Enjoy!' AS a, '2026-08-30 03:17:00.000' AS c, '2026-08-30 09:17:00.000' AS u
  UNION ALL SELECT 92 AS pid, 125 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-12-10 01:05:00.000' AS c, '2026-12-10 11:05:00.000' AS u
  UNION ALL SELECT 93 AS pid, 82 AS uid, 'Shop có giao tới Washington không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-12-07 08:59:00.000' AS c, '2026-12-07 20:59:00.000' AS u
  UNION ALL SELECT 93 AS pid, 126 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-10-10 01:51:00.000' AS c, '2026-10-10 05:51:00.000' AS u
  UNION ALL SELECT 93 AS pid, 119 AS uid, 'Do you ship to New York, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-12-05 05:17:00.000' AS c, '2026-12-05 20:17:00.000' AS u
  UNION ALL SELECT 94 AS pid, 87 AS uid, 'Muối Biển Hạt To Cần Giờ sau khi mở túi thì bảo quản sao cho lâu ạ?' AS q, 'Dạ chào anh/chị, nơi khô ráo, thoáng mát; đậy kín nắp sau khi dùng. Mắm/sốt đã mở nên để ngăn mát. Cảm ơn anh/chị đã quan tâm ạ.' AS a, '2026-12-03 01:08:00.000' AS c, '2026-12-03 04:08:00.000' AS u
  UNION ALL SELECT 94 AS pid, 79 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-10-12 03:20:00.000' AS c, '2026-10-12 05:20:00.000' AS u
  UNION ALL SELECT 95 AS pid, 78 AS uid, 'Shop có giao tới Florida không, khoảng mấy ngày nhận được ạ?' AS q, 'Dạ LIKEFOOD giao toàn bộ 50 bang nước Mỹ ạ. Thời gian nhận hàng tùy phương thức vận chuyển anh/chị chọn ở bước thanh toán; đơn từ $500 được miễn phí vận chuyển.' AS a, '2026-12-02 21:25:00.000' AS c, '2026-12-03 13:25:00.000' AS u
  UNION ALL SELECT 95 AS pid, 122 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-12-10 05:42:00.000' AS c, '2026-12-10 23:42:00.000' AS u
  UNION ALL SELECT 96 AS pid, 110 AS uid, 'Do you ship to Washington, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-11-24 03:24:00.000' AS c, '2026-11-24 06:24:00.000' AS u
  UNION ALL SELECT 97 AS pid, 87 AS uid, 'Một gói 250g thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 250g phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-11-29 05:16:00.000' AS c, '2026-11-29 16:16:00.000' AS u
  UNION ALL SELECT 97 AS pid, 117 AS uid, 'What''s the best way to enjoy this?' AS q, 'Brew with a phin filter or espresso machine; about 20–25 g per cup. Enjoy!' AS a, '2026-09-20 02:20:00.000' AS c, '2026-09-20 07:20:00.000' AS u
  UNION ALL SELECT 98 AS pid, 101 AS uid, 'How should I store the Buon Ma Thuot Robusta Coffee after opening?' AS q, 'Hi! Cool, dry place away from direct sunlight; reseal after opening. Thank you for shopping with LIKEFOOD.' AS a, '2026-11-20 07:46:00.000' AS c, '2026-11-20 22:46:00.000' AS u
  UNION ALL SELECT 99 AS pid, 93 AS uid, 'Một gói 100g thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 100g phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-09-10 00:43:00.000' AS c, '2026-09-10 14:43:00.000' AS u
  UNION ALL SELECT 100 AS pid, 79 AS uid, 'Món này ăn/chế biến thế nào cho ngon ạ?' AS q, 'Dạ, dùng ngay hoặc pha theo hướng dẫn trên bao bì; ngon hơn khi uống lạnh. Chúc anh/chị ngon miệng ạ!' AS a, '2026-08-26 21:16:00.000' AS c, '2026-08-27 11:16:00.000' AS u
  UNION ALL SELECT 101 AS pid, 85 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-09-18 22:37:00.000' AS c, '2026-09-19 07:37:00.000' AS u
  UNION ALL SELECT 101 AS pid, 108 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-10-04 07:47:00.000' AS c, '2026-10-04 15:47:00.000' AS u
  UNION ALL SELECT 101 AS pid, 81 AS uid, 'Một gói 500ml thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 500ml phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-11-10 00:31:00.000' AS c, '2026-11-10 17:31:00.000' AS u
  UNION ALL SELECT 102 AS pid, 86 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-11-26 22:25:00.000' AS c, '2026-11-26 23:25:00.000' AS u
  UNION ALL SELECT 102 AS pid, 103 AS uid, 'How should I store the Instant Thai Milk Tea after opening?' AS q, 'Hi! Cool, dry place away from direct sunlight; reseal after opening. Thank you for shopping with LIKEFOOD.' AS a, '2026-08-30 02:15:00.000' AS c, '2026-08-30 17:15:00.000' AS u
  UNION ALL SELECT 103 AS pid, 108 AS uid, 'How should I store the Ben Tre Canned Fresh Coconut Water after opening?' AS q, 'Hi! Store in a cool, dry place. Once opened, refrigerate and finish within 24 hours. Thank you for shopping with LIKEFOOD.' AS a, '2026-10-10 08:38:00.000' AS c, '2026-10-11 02:38:00.000' AS u
  UNION ALL SELECT 104 AS pid, 92 AS uid, 'Một gói 1L thì dùng được khoảng mấy bữa ạ?' AS q, 'Dạ gói 1L phù hợp cho khoảng 3–5 bữa của gia đình 3–4 người, tùy cách chế biến ạ. Nếu mua làm quà, anh/chị có thể chọn 2–3 gói.' AS a, '2026-11-10 01:56:00.000' AS c, '2026-11-10 13:56:00.000' AS u
  UNION ALL SELECT 105 AS pid, 117 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-09-24 23:31:00.000' AS c, '2026-09-25 15:31:00.000' AS u
  UNION ALL SELECT 106 AS pid, 101 AS uid, 'What''s the best way to enjoy this?' AS q, 'Brew with a phin filter or espresso machine; about 20–25 g per cup. Enjoy!' AS a, '2026-11-10 20:19:00.000' AS c, '2026-11-11 10:19:00.000' AS u
  UNION ALL SELECT 106 AS pid, 79 AS uid, 'Cà Phê Chồn Weasel Nguyên Chất sau khi mở túi thì bảo quản sao cho lâu ạ?' AS q, 'Dạ chào anh/chị, nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp; đậy kín sau khi mở. Cảm ơn anh/chị đã quan tâm ạ.' AS a, '2026-11-23 02:12:00.000' AS c, '2026-11-23 09:12:00.000' AS u
  UNION ALL SELECT 107 AS pid, 129 AS uid, 'Do you ship to Florida, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-10-01 08:11:00.000' AS c, '2026-10-01 23:11:00.000' AS u
  UNION ALL SELECT 108 AS pid, 102 AS uid, 'What''s the best way to enjoy this?' AS q, 'Enjoy as is or prepare the traditional regional way. Enjoy!' AS a, '2026-08-19 07:45:00.000' AS c, '2026-08-19 18:45:00.000' AS u
  UNION ALL SELECT 108 AS pid, 98 AS uid, 'Do you ship to Washington, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-08-24 02:29:00.000' AS c, '2026-08-24 13:29:00.000' AS u
  UNION ALL SELECT 108 AS pid, 119 AS uid, 'Do you ship to Virginia, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-10-29 07:39:00.000' AS c, '2026-10-30 00:39:00.000' AS u
  UNION ALL SELECT 109 AS pid, 116 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-12-05 00:58:00.000' AS c, '2026-12-05 08:58:00.000' AS u
  UNION ALL SELECT 109 AS pid, 130 AS uid, 'What''s the best way to enjoy this?' AS q, 'Enjoy as is or prepare the traditional regional way. Enjoy!' AS a, '2026-10-23 21:19:00.000' AS c, '2026-10-24 09:19:00.000' AS u
  UNION ALL SELECT 110 AS pid, 124 AS uid, 'Do you ship to Texas, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-11-27 01:01:00.000' AS c, '2026-11-27 04:01:00.000' AS u
  UNION ALL SELECT 110 AS pid, 98 AS uid, 'How should I store the Son La Smoked Dried Pork after opening?' AS q, 'Hi! Cool, dry place; refrigerate after opening and enjoy soon. Thank you for shopping with LIKEFOOD.' AS a, '2026-08-20 22:19:00.000' AS c, '2026-08-21 10:19:00.000' AS u
  UNION ALL SELECT 111 AS pid, 111 AS uid, 'Do you ship to Virginia, and how long does it take?' AS q, 'Yes, we ship to all 50 states. Delivery time depends on the shipping method you pick at checkout, and orders of $500 or more ship free.' AS a, '2026-09-17 06:40:00.000' AS c, '2026-09-17 14:40:00.000' AS u
  UNION ALL SELECT 112 AS pid, 95 AS uid, 'Mình chuyển khoản hoặc trả tiền khi nhận hàng được không shop?' AS q, 'Dạ được ạ. Shop nhận thẻ Visa/Mastercard/Amex qua Stripe, chuyển khoản MB Bank bằng mã QR và thanh toán khi nhận hàng (COD).' AS a, '2026-12-02 00:25:00.000' AS c, '2026-12-02 01:25:00.000' AS u
  UNION ALL SELECT 113 AS pid, 128 AS uid, 'How should I store the Can Tho Fresh Chinese Sausage after opening?' AS q, 'Hi! Keep refrigerated at 0–4°C (32–39°F); consume soon after opening. Thank you for shopping with LIKEFOOD.' AS a, '2026-10-05 03:25:00.000' AS c, '2026-10-05 23:25:00.000' AS u
  UNION ALL SELECT 113 AS pid, 127 AS uid, 'Can I pay by bank transfer or cash on delivery?' AS q, 'Yes. You can pay by card (Visa, Mastercard, Amex via Stripe), MB Bank transfer with a QR code, or cash on delivery (COD).' AS a, '2026-08-31 20:45:00.000' AS c, '2026-09-01 15:45:00.000' AS u
) v JOIN san_pham p ON p.ma_san_pham = v.pid JOIN nguoi_dung n ON n.ma_nguoi_dung = v.uid
WHERE NOT EXISTS (SELECT 1 FROM hoi_dap_san_pham h JOIN nguoi_dung du ON du.ma_nguoi_dung = h.ma_nguoi_dung WHERE du.thu_dien_tu LIKE '%@demo.likefood.test');

-- 5) Demo carts: demo users who added items to cart in their behaviour data but have no cart yet
INSERT INTO gio_hang (ma_nguoi_dung, ngay_tao, ngay_cap_nhat)
SELECT DISTINCT e.ma_nguoi_dung, MAX(e.ngay_tao), MAX(e.ngay_tao) FROM su_kien_hanh_vi e
JOIN nguoi_dung n ON n.ma_nguoi_dung = e.ma_nguoi_dung AND n.thu_dien_tu LIKE '%@demo.likefood.test'
WHERE e.loai_su_kien = 'add_to_cart' AND e.ma_phien_lam_viec LIKE 'demo\_%'
  AND NOT EXISTS (SELECT 1 FROM gio_hang g WHERE g.ma_nguoi_dung = e.ma_nguoi_dung)
GROUP BY e.ma_nguoi_dung;
INSERT IGNORE INTO chi_tiet_gio_hang (ma_gio_hang, ma_san_pham, ma_bien_the, so_luong, ngay_tao, ngay_cap_nhat)
SELECT g.ma_gio_hang, x.pid, NULL, LEAST(GREATEST(MAX(x.qty), 1), 5), MAX(x.t), MAX(x.t) FROM (
  SELECT e.ma_nguoi_dung uid, CAST(JSON_VALUE(e.du_lieu_su_kien, '$.productId') AS UNSIGNED) pid,
         CAST(COALESCE(JSON_VALUE(e.du_lieu_su_kien, '$.quantity'), 1) AS UNSIGNED) qty, e.ngay_tao t
  FROM su_kien_hanh_vi e WHERE e.loai_su_kien = 'add_to_cart' AND e.ma_phien_lam_viec LIKE 'demo\_%' AND e.ma_nguoi_dung IS NOT NULL
) x JOIN gio_hang g ON g.ma_nguoi_dung = x.uid
JOIN san_pham p ON p.ma_san_pham = x.pid AND p.da_xoa = 0 AND p.hien_thi = 1
WHERE NOT EXISTS (SELECT 1 FROM chi_tiet_gio_hang ci WHERE ci.ma_gio_hang = g.ma_gio_hang)
GROUP BY g.ma_gio_hang, x.pid;

COMMIT;
