-- =====================================================================
-- LIKEFOOD - 8 bai viet blog moi (thang 12/2026), song ngu VI/EN
-- File: prisma/sql/content/2026-12-16_posts.sql
-- Bang: bai_viet (model post)
-- Idempotent: moi INSERT chi chay neu duong_dan_tinh (slug) chua ton tai.
-- Noi dung dang Markdown nhe (doan van cach nhau 1 dong trong, danh sach "- ",
-- lien ket san pham dang [Ten](/products/slug)) - trang chi tiet bai viet
-- render bang ReactMarkdown nen lien ket bam duoc.
-- Chay: mysql -u root --default-character-set=utf8mb4 weblikefood < 2026-12-16_posts.sql
-- =====================================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
START TRANSACTION;


-- ---------------------------------------------------------------------
-- qua-tet-2027-goi-y-dac-san-viet-cho-gia-dinh-tai-my  (2026-12-01)
-- ---------------------------------------------------------------------
INSERT INTO bai_viet (tieu_de, tieu_de_en, duong_dan_tinh, tom_tat, tom_tat_en, noi_dung, noi_dung_en, anh_dai_dien, ten_tac_gia, danh_muc, danh_muc_en, da_xuat_ban, ngay_xuat_ban, ngay_tao, ngay_cap_nhat)
SELECT 'Quà Tết 2027: Gợi ý đặc sản Việt cho gia đình và người thân tại Mỹ', 'Lunar New Year 2027 Gift Guide: Vietnamese Specialties for Family in the US', 'qua-tet-2027-goi-y-dac-san-viet-cho-gia-dinh-tai-my', 'Tết Đinh Mùi 2027 rơi vào ngày 6/2/2027. Gợi ý cách chọn quà Tết bằng đặc sản Việt theo từng người nhận: ông bà, cha mẹ, đồng nghiệp và bạn bè người Mỹ.', 'Lunar New Year 2027 falls on February 6, 2027. Ideas for choosing Vietnamese specialty gifts for every person on your list: grandparents, parents, coworkers and American friends.',
'Tết Nguyên Đán 2027 (năm Đinh Mùi) rơi vào thứ Bảy, ngày 6 tháng 2 năm 2027. Với người Việt ở Mỹ, đây là dịp sum họp, gọi điện về quê và cũng là lúc lo quà biếu cho ông bà, cha mẹ, anh chị em, bạn bè và cả đồng nghiệp. Một món quà mang hương vị quê nhà thường được nhớ lâu hơn một món đồ đắt tiền. Dưới đây là vài gợi ý để bạn chọn quà Tết bằng đặc sản Việt cho từng người nhận.

Quà cho ông bà, cha mẹ

Người lớn tuổi thường thích những món quen thuộc gắn với ký ức ngày Tết. Một bộ trà ngon như [Trà Sen Tây Hồ](/products/tra-sen-tay-ho) hoặc [Trà Móc Câu Thái Nguyên](/products/tra-moc-cau-thai-nguyen) đi kèm một hộp [Mứt Dừa Non Bến Tre](/products/mut-dua-non-ben-tre) là lựa chọn an toàn: dễ dùng, để được lâu và hợp với buổi tiếp khách đầu năm. Nếu gia đình vẫn giữ thói quen bày khay mứt, bạn có thể thêm [Hạt Dưa Rang Muối Tết](/products/hat-dua-rang-muoi-tet) và [Mứt Gừng Sả Hội An](/products/mut-gung-sa-hoi-an) cho đủ vị.

Quà cho gia đình đông người

Với những nhà hay nấu nướng, quà thực phẩm khô dùng được cả tháng Tết sẽ rất thiết thực. [Tôm Khô Cà Mau Loại 1](/products/tom-kho-ca-mau-loai-1), [Mực Khô Câu Phú Quốc](/products/muc-kho-cau-phu-quoc) hay [Lạp Xưởng Tươi Cần Thơ](/products/lap-xuong-tuoi-can-tho) đều là những món góp mặt trong mâm cỗ, từ dưa món, bánh tét đến đĩa mực nướng nhâm nhi. Một chai [Nước Mắm Phú Quốc 40 Độ Đạm](/products/nuoc-mam-phu-quoc-40-do-dam) cũng là món quà "nhỏ mà có võ" cho người thích vào bếp.

Quà cho đồng nghiệp và bạn bè người Mỹ

Khi tặng người chưa quen ẩm thực Việt, hãy chọn món dễ ăn, không quá mặn hay nặng mùi. [Xoài Sấy Dẻo Cam Ranh](/products/xoai-say-deo-cam-ranh), [Hạt Điều Rang Muối Bình Phước](/products/hat-dieu-rang-muoi-binh-phuoc), [Bánh Pía Sóc Trăng Sầu Riêng](/products/banh-pia-soc-trang-sau-rieng) (nếu người nhận thích sầu riêng) hoặc một gói [Cà Phê Robusta Buôn Ma Thuột](/products/ca-phe-robusta-buon-ma-thuot) đều dễ làm quen. Bạn có thể kèm một tấm thiệp nhỏ giải thích ý nghĩa Tết và lời chúc "An khang thịnh vượng" để món quà thêm phần ý nghĩa.

Mẹo gói quà cho đẹp

Hãy chọn hộp hoặc giỏ có tông đỏ và vàng, hai màu tượng trưng cho may mắn và sung túc trong ngày Tết. Xếp món nặng ở dưới, món nhẹ ở trên, chèn giấy rơm cho chắc. Nên giữ nguyên bao bì gốc của sản phẩm để người nhận xem được hạn dùng và hướng dẫn bảo quản. Tránh gói chung đồ khô có mùi mạnh như mắm với trà hoặc bánh.

Đặt sớm để kịp Tết

Cuối tháng 12 đến đầu tháng 2 là mùa cao điểm của các hãng vận chuyển tại Mỹ vì trùng Giáng Sinh, Năm Mới Dương lịch và Tết. Bạn nên lên danh sách quà từ giữa tháng 12 và đặt hàng sớm để có thời gian nhận, kiểm tra và gói lại. LIKEFOOD miễn phí vận chuyển cho đơn hàng từ $500 tiền hàng, rất tiện nếu bạn gom quà cho cả đại gia đình vào một đơn.

Chúc bạn và gia đình một mùa Tết Đinh Mùi 2027 ấm áp, đủ đầy hương vị quê nhà.',
'Lunar New Year 2027 (the Year of the Goat, Dinh Mui) falls on Saturday, February 6, 2027. For Vietnamese families in the US it is a time to gather, call relatives back home and prepare gifts for grandparents, parents, siblings, friends and coworkers. A gift that tastes like home is often remembered longer than an expensive one. Here are some ideas for choosing Vietnamese specialty gifts for everyone on your list.

Gifts for grandparents and parents

Older relatives usually love familiar flavors tied to their Tet memories. A good tea such as [Tay Ho Lotus Tea](/products/tra-sen-tay-ho) or [Thai Nguyen Moc Cau Green Tea](/products/tra-moc-cau-thai-nguyen), paired with a box of [Ben Tre Young Coconut Candy](/products/mut-dua-non-ben-tre), is a safe choice: easy to enjoy, keeps well and suits the New Year guest table. If the family still sets out a candy tray, add [Tet Salted Roasted Watermelon Seeds](/products/hat-dua-rang-muoi-tet) and [Hoi An Candied Ginger with Lemongrass](/products/mut-gung-sa-hoi-an) for a full range of flavors.

Gifts for big households

For families who cook a lot, dried foods that last through the holiday are very practical. [Ca Mau Premium Dried Shrimp](/products/tom-kho-ca-mau-loai-1), [Phu Quoc Line-Caught Dried Squid](/products/muc-kho-cau-phu-quoc) and [Can Tho Fresh Chinese Sausage](/products/lap-xuong-tuoi-can-tho) all appear on the Tet table, from pickled vegetables and banh tet to grilled squid with drinks. A bottle of [Phu Quoc Fish Sauce 40N](/products/nuoc-mam-phu-quoc-40-do-dam) is a small but much-appreciated gift for anyone who loves to cook.

Gifts for coworkers and American friends

For people new to Vietnamese food, pick items that are easy to like and not too salty or pungent. [Cam Ranh Soft Dried Mango](/products/xoai-say-deo-cam-ranh), [Binh Phuoc Salted Roasted Cashews](/products/hat-dieu-rang-muoi-binh-phuoc), [Soc Trang Durian Pia Cake](/products/banh-pia-soc-trang-sau-rieng) (for durian fans) or a bag of [Buon Ma Thuot Robusta Coffee](/products/ca-phe-robusta-buon-ma-thuot) are good introductions. Add a small card explaining Tet and the greeting "An khang thinh vuong" (peace and prosperity) to make the gift more meaningful.

Wrapping tips

Choose a box or basket in red and gold, the colors of luck and abundance at Tet. Put heavier items at the bottom and lighter ones on top, and fill gaps with paper shred. Keep each product in its original packaging so the recipient can see the best-by date and storage instructions. Avoid packing strong-smelling items like fermented fish paste together with tea or cakes.

Order early for Tet

Late December through early February is peak season for US carriers because Christmas, New Year''s and Tet all fall close together. Make your gift list by mid-December and order early so you have time to receive, check and rewrap everything. LIKEFOOD offers free shipping on orders with a merchandise subtotal of $500 or more, which is handy if you are buying gifts for the whole extended family in one order.

Wishing you and your family a warm Lunar New Year 2027, full of the flavors of home.',
'/dac-san-vung-mien.png', 'LIKEFOOD', 'Đặc sản vùng miền', 'Regional Specialties', 1, '2026-12-01 09:00:00.000', '2026-12-01 09:00:00.000', NOW(3)
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM bai_viet WHERE duong_dan_tinh = 'qua-tet-2027-goi-y-dac-san-viet-cho-gia-dinh-tai-my');

-- ---------------------------------------------------------------------
-- danh-sach-nguyen-lieu-goi-banh-tet-banh-chung-tet-2027  (2026-12-03)
-- ---------------------------------------------------------------------
INSERT INTO bai_viet (tieu_de, tieu_de_en, duong_dan_tinh, tom_tat, tom_tat_en, noi_dung, noi_dung_en, anh_dai_dien, ten_tac_gia, danh_muc, danh_muc_en, da_xuat_ban, ngay_xuat_ban, ngay_tao, ngay_cap_nhat)
SELECT 'Danh sách nguyên liệu gói bánh tét, bánh chưng cho Tết 2027 tại Mỹ', 'Shopping List for Making Banh Tet and Banh Chung for Lunar New Year 2027', 'danh-sach-nguyen-lieu-goi-banh-tet-banh-chung-tet-2027', 'Muốn tự gói bánh tét, bánh chưng ở Mỹ? Đây là danh sách nguyên liệu cần chuẩn bị, mua ở đâu và mẹo lên kế hoạch để kịp nấu trước ngày 6/2/2027.', 'Want to make banh tet or banh chung at home in the US? Here is the full ingredient list, where to find each item and a simple plan to have them ready before February 6, 2027.',
'Gói bánh chưng (miền Bắc) hay bánh tét (miền Nam) là một trong những hoạt động đầm ấm nhất ngày Tết. Ở Mỹ, nhiều gia đình vẫn giữ truyền thống này, nhưng khó nhất thường là gom đủ nguyên liệu. Bài viết này giúp bạn lập danh sách đi chợ để chuẩn bị cho Tết Đinh Mùi, ngày 6 tháng 2 năm 2027.

Nguyên liệu chính

- Gạo nếp: chọn nếp hạt tròn, dẻo và thơm. [Nếp Cái Hoa Vàng Hải Hậu](/products/nep-cai-hoa-vang-hai-hau) là giống nếp quen thuộc để gói bánh chưng. Với một nồi khoảng 8 đến 10 đòn bánh tét cỡ vừa, nhiều gia đình chuẩn bị chừng 4 đến 5 kg nếp.
- Đậu: bánh chưng truyền thống dùng đậu xanh cà vỏ. Với bánh tét, ngoài đậu xanh, nhiều nhà ở miền Nam còn trộn [Đậu Đen Xanh Lòng Đà Lạt](/products/dau-den-xanh-long-da-lat) vào nếp để làm bánh tét nếp đậu đen.
- Thịt heo ba chỉ: mua ở chợ châu Á hoặc siêu thị gần nhà, chọn miếng có nạc mỡ xen kẽ.
- Lá: lá dong cho bánh chưng, lá chuối cho bánh tét. Ở Mỹ, lá chuối đông lạnh khá dễ tìm tại các chợ châu Á; lá dong hiếm hơn nên cần hỏi trước.
- Lạt buộc: dây lạt tre hoặc dây cotton dùng trong bếp.

Gia vị ướp nhân

- Hạt tiêu: tiêu xay mới dậy mùi hơn hẳn tiêu xay sẵn. Bạn có thể dùng [Tiêu Phú Quốc Nguyên Hạt](/products/tieu-phu-quoc-nguyen-hat) và xay ngay trước khi ướp.
- Muối: một ít [Muối Biển Hạt To Cần Giờ](/products/muoi-bien-hat-to-can-gio) để trộn vào nếp và đậu.
- Nước mắm: vài muỗng [Nước Mắm Phú Quốc 40 Độ Đạm](/products/nuoc-mam-phu-quoc-40-do-dam) giúp thịt đậm đà.
- Hành tím, đường: mua tại chợ địa phương.

Biến tấu nhân bánh tét

Ở miền Tây, bánh tét có nhiều kiểu nhân. Bánh tét nhân mặn có thể thêm trứng muối, [Lạp Xưởng Tươi Cần Thơ](/products/lap-xuong-tuoi-can-tho) hoặc [Tôm Khô Cà Mau Loại 1](/products/tom-kho-ca-mau-loai-1) để tăng vị ngọt. Bánh tét nhân ngọt thường dùng chuối chín. Nếu thích, bạn có thể làm vài đòn mỗi loại để cả nhà cùng thử.

Dụng cụ cần có

Một nồi lớn (hoặc nồi áp suất nếu bạn muốn rút ngắn thời gian), khuôn gói bánh chưng nếu chưa quen gói tay, kéo, khăn sạch để lau lá và màng bọc thực phẩm để bảo quản bánh sau khi nấu.

Lịch chuẩn bị gợi ý

- Giữa đến cuối tháng 12: đặt các nguyên liệu khô như nếp, đậu, tiêu, nước mắm, lạp xưởng, tôm khô. Đồ khô bảo quản được lâu nên mua sớm sẽ đỡ lo hết hàng mùa cao điểm.
- Khoảng một tuần trước Tết: mua lá và thịt tươi.
- Hai đến ba ngày trước Tết (khoảng ngày 3 đến 4/2/2027): ngâm nếp, đãi đậu, ướp thịt, gói và nấu bánh.

Sau khi nấu, để bánh nguội hẳn rồi bảo quản ở nơi thoáng mát hoặc trong ngăn mát tủ lạnh, dùng dần trong mấy ngày Tết. Bánh tét chiên giòn ăn kèm dưa món hay củ kiệu cũng là món "chữa cháy" tuyệt vời khi bánh còn nhiều.

LIKEFOOD miễn phí vận chuyển cho đơn hàng từ $500 tiền hàng, nên bạn có thể rủ người thân, hàng xóm cùng gom đơn nguyên liệu gói bánh cho tiện.',
'Wrapping banh chung (the square cake of the North) or banh tet (the log-shaped cake of the South) is one of the warmest Tet traditions. Many Vietnamese families in the US still make them at home, and the hardest part is usually gathering all the ingredients. This guide gives you a shopping list to get ready for Lunar New Year, February 6, 2027.

Main ingredients

- Glutinous (sticky) rice: choose round, fragrant grains. [Hai Hau Golden Flower Sticky Rice](/products/nep-cai-hoa-vang-hai-hau) is the classic variety for banh chung. For a pot of about 8 to 10 medium banh tet logs, many families prepare around 4 to 5 kg (9 to 11 lb) of rice.
- Beans: traditional banh chung uses peeled split mung beans. For banh tet, many Southern families also mix [Da Lat Green-Kernel Black Beans](/products/dau-den-xanh-long-da-lat) into the rice to make black-bean banh tet.
- Pork belly: buy at an Asian market or your local grocery; look for even layers of lean and fat.
- Leaves: dong leaves for banh chung and banana leaves for banh tet. Frozen banana leaves are easy to find in Asian markets in the US; dong leaves are rarer, so ask ahead.
- Ties: bamboo strips or cotton kitchen twine.

Seasoning for the filling

- Black pepper: freshly ground pepper is far more aromatic. Use [Phu Quoc Whole Black Peppercorns](/products/tieu-phu-quoc-nguyen-hat) and grind just before marinating.
- Salt: a little [Can Gio Coarse Sea Salt](/products/muoi-bien-hat-to-can-gio) to season the rice and beans.
- Fish sauce: a few spoons of [Phu Quoc Fish Sauce 40N](/products/nuoc-mam-phu-quoc-40-do-dam) gives the pork depth.
- Shallots and sugar: from your local market.

Banh tet filling variations

In the Mekong Delta, banh tet comes in many styles. Savory versions may add salted egg yolk, [Can Tho Fresh Chinese Sausage](/products/lap-xuong-tuoi-can-tho) or [Ca Mau Premium Dried Shrimp](/products/tom-kho-ca-mau-loai-1) for extra sweetness. Sweet banh tet is usually filled with ripe banana. Try a few logs of each so everyone can taste.

Equipment

A large stockpot (or a pressure cooker to save time), a square mold for banh chung if you are new to hand-wrapping, scissors, clean towels to wipe the leaves, and plastic wrap for storing the cooked cakes.

Suggested timeline

- Mid to late December: order dry ingredients such as sticky rice, beans, pepper, fish sauce, sausage and dried shrimp. They keep well, so buying early avoids peak-season sellouts.
- About one week before Tet: buy leaves and fresh pork.
- Two to three days before Tet (around February 3 to 4, 2027): soak the rice, rinse the beans, marinate the pork, then wrap and cook.

Once cooked, let the cakes cool completely and store them in a cool place or in the refrigerator, slicing as needed through the holiday. Pan-fried banh tet slices with pickled vegetables are a great way to finish leftovers.

LIKEFOOD offers free shipping on orders with a merchandise subtotal of $500 or more, so you can team up with relatives or neighbors and place one combined order for your Tet cooking supplies.',
'/gao-nong-san.png', 'LIKEFOOD', 'Công thức nấu ăn', 'Recipes', 1, '2026-12-03 09:00:00.000', '2026-12-03 09:00:00.000', NOW(3)
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM bai_viet WHERE duong_dan_tinh = 'danh-sach-nguyen-lieu-goi-banh-tet-banh-chung-tet-2027');

-- ---------------------------------------------------------------------
-- bao-quan-hai-san-kho-mua-dong-tai-my  (2026-12-05)
-- ---------------------------------------------------------------------
INSERT INTO bai_viet (tieu_de, tieu_de_en, duong_dan_tinh, tom_tat, tom_tat_en, noi_dung, noi_dung_en, anh_dai_dien, ten_tac_gia, danh_muc, danh_muc_en, da_xuat_ban, ngay_xuat_ban, ngay_tao, ngay_cap_nhat)
SELECT 'Cách bảo quản hải sản khô trong mùa đông ở Mỹ để giữ trọn hương vị', 'How to Store Dried Seafood During a US Winter and Keep Its Flavor', 'bao-quan-hai-san-kho-mua-dong-tai-my', 'Mùa đông ở Mỹ khô lạnh nhưng nhà luôn bật sưởi. Hướng dẫn bảo quản tôm khô, mực khô, cá khô đúng cách trước và sau khi mở bao bì.', 'US winters are cold and dry outside, but heated indoors. A practical guide to storing dried shrimp, dried squid and dried fish before and after opening.',
'Cuối năm là lúc nhiều gia đình người Việt ở Mỹ mua hải sản khô để dành cho Tết: tôm khô nấu canh, mực khô nướng nhâm nhi, cá khô chiên ăn với cơm. Mùa đông ở nhiều tiểu bang ngoài trời lạnh và khô, nhưng trong nhà lại bật sưởi liên tục, bếp nấu nướng nhiều, nên nếu để không đúng chỗ, đồ khô vẫn có thể bị ám mùi, mềm hoặc mất vị. Dưới đây là vài nguyên tắc đơn giản.

1. Đọc kỹ bao bì trước tiên

Mỗi sản phẩm có hướng dẫn bảo quản và hạn dùng riêng in trên bao bì. Đây luôn là thông tin quan trọng nhất. Các mẹo dưới đây chỉ mang tính tham khảo chung và không thay thế hướng dẫn của nhà sản xuất.

2. Khi chưa mở bao bì

Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Đừng để gần lò sưởi, máy sấy quần áo, nóc tủ lạnh hay cạnh bếp, vì những chỗ này nóng hơn hẳn phần còn lại của nhà. Tủ đựng đồ khô hoặc ngăn tủ ở phòng ít dùng là vị trí phù hợp. Gói hút chân không như [Khô Cá Lóc Một Nắng](/products/kho-ca-loc-mot-nang) hay [Khô Cá Dứa Kiên Giang](/products/kho-ca-dua-kien-giang) nên được giữ nguyên cho đến khi dùng.

3. Sau khi mở bao bì

Đây là lúc dễ hỏng nhất. Hãy chia phần vừa đủ dùng, phần còn lại cho vào túi zip hoặc hộp kín, ép bớt không khí rồi cất ngăn mát tủ lạnh. Với lượng lớn như [Tôm Khô Cà Mau Loại 1](/products/tom-kho-ca-mau-loai-1) hay [Mực Khô Câu Phú Quốc](/products/muc-kho-cau-phu-quoc), bạn có thể chia thành nhiều túi nhỏ và để ngăn đông, mỗi lần lấy một túi, tránh rã đông rồi cấp đông lại nhiều lần.

4. Hạn chế ám mùi

Hải sản khô có mùi đặc trưng và cũng dễ hút mùi lạ. Nên dùng hộp thủy tinh hoặc hộp nhựa có nắp kín, để riêng với bơ, phô mai, trái cây và bánh ngọt. Các loại mắm như [Mắm Ruốc Huế Nguyên Chất](/products/mam-ruoc-hue-nguyen-chat) nên được bọc thêm một lớp túi trước khi cho vào tủ lạnh.

5. Dùng muỗng, tay sạch và khô

Hơi ẩm là kẻ thù của đồ khô. Khi lấy tôm khô hay [Ruốc Tôm Khô Huế](/products/ruoc-tom-kho-hue), hãy dùng muỗng khô, sạch và đậy nắp ngay sau khi dùng.

6. Ghi ngày mở bao bì

Dán một mảnh giấy ghi ngày mở lên túi hoặc hộp. Mẹo nhỏ này giúp bạn biết món nào cần dùng trước, nhất là khi tủ lạnh dịp Tết chật kín đồ ăn.

7. Kiểm tra trước khi chế biến

Trước khi nấu, hãy nhìn và ngửi. Nếu thấy đốm mốc, mùi lạ, chảy nhớt hoặc đổi màu bất thường, đừng sử dụng.

8. Sơ chế đúng cách

Cá khô, mực khô nên được rửa nhanh hoặc ngâm sơ để bớt mặn trước khi chiên, nướng. Tôm khô ngâm nước ấm vài phút sẽ mềm, dễ xào hoặc nấu canh, và nước ngâm có thể dùng làm nước dùng.

Mua vừa đủ dùng

Một cách bảo quản tốt nhất là mua lượng vừa đủ dùng trong vài tuần. Nếu muốn dự trữ cho cả mùa Tết, hãy chia nhỏ ngay khi nhận hàng. LIKEFOOD miễn phí vận chuyển cho đơn từ $500 tiền hàng, rất tiện khi gom đồ khô cho cả gia đình hoặc chia cùng bạn bè.',
'The end of the year is when many Vietnamese families in the US stock up on dried seafood for Tet: dried shrimp for soups, dried squid for grilling, dried fish for frying with rice. In many states winter means cold, dry air outside but heaters running nonstop inside, plus a busy kitchen. Store dried foods in the wrong spot and they can pick up odors, turn soft or lose flavor. Here are a few simple rules.

1. Read the package first

Every product has its own storage instructions and best-by date printed on the package. That is always the most important information. The tips below are general guidance and do not replace the manufacturer''s instructions.

2. Before opening

Keep packages in a cool, dry place away from direct sunlight. Avoid spots near heaters, the clothes dryer, the top of the refrigerator or beside the stove, which are much warmer than the rest of the house. A pantry or a cabinet in a less-used room works well. Vacuum-sealed packs such as [Lightly Sun-Dried Snakehead Fish](/products/kho-ca-loc-mot-nang) or [Kien Giang Dried Pineapple Fish](/products/kho-ca-dua-kien-giang) should stay sealed until you are ready to cook.

3. After opening

This is when quality drops fastest. Take out what you need, put the rest in a zip bag or airtight container, press out the air and refrigerate. For larger amounts such as [Ca Mau Premium Dried Shrimp](/products/tom-kho-ca-mau-loai-1) or [Phu Quoc Line-Caught Dried Squid](/products/muc-kho-cau-phu-quoc), divide into small bags and freeze, taking out one bag at a time and avoiding repeated thawing and refreezing.

4. Keep odors in check

Dried seafood has a distinctive aroma and also absorbs other smells. Use glass or plastic containers with tight lids and keep them away from butter, cheese, fruit and pastries. Fermented pastes like [Pure Hue Shrimp Paste](/products/mam-ruoc-hue-nguyen-chat) should get an extra bag before going into the fridge.

5. Use clean, dry utensils

Moisture is the enemy of dried food. When scooping dried shrimp or [Hue Dried Shrimp Floss](/products/ruoc-tom-kho-hue), use a clean dry spoon and close the lid right away.

6. Label the opening date

Stick a note with the date you opened the bag. This small habit tells you what to use first, especially when the fridge is packed during Tet.

7. Check before cooking

Look and smell before you cook. If you see mold spots, notice an off smell, sliminess or unusual discoloration, do not use it.

8. Prepare it the right way

Rinse or briefly soak dried fish and squid to reduce saltiness before frying or grilling. Dried shrimp softens after a few minutes in warm water, ready for stir-fries or soups, and the soaking water makes a flavorful stock.

Buy what you will use

One of the best storage tips is to buy what you will use within a few weeks. If you want to stock up for the whole Tet season, portion everything as soon as it arrives. LIKEFOOD offers free shipping on orders with a merchandise subtotal of $500 or more, which makes it easy to buy dried goods for the whole family or split an order with friends.',
'/muckho.png', 'LIKEFOOD', 'Hải sản khô', 'Dried Seafood', 1, '2026-12-05 09:00:00.000', '2026-12-05 09:00:00.000', NOW(3)
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM bai_viet WHERE duong_dan_tinh = 'bao-quan-hai-san-kho-mua-dong-tai-my');

-- ---------------------------------------------------------------------
-- 5-mon-de-lam-voi-nuoc-mam-cho-bua-com-cuoi-nam  (2026-12-07)
-- ---------------------------------------------------------------------
INSERT INTO bai_viet (tieu_de, tieu_de_en, duong_dan_tinh, tom_tat, tom_tat_en, noi_dung, noi_dung_en, anh_dai_dien, ten_tac_gia, danh_muc, danh_muc_en, da_xuat_ban, ngay_xuat_ban, ngay_tao, ngay_cap_nhat)
SELECT '5 món dễ làm với nước mắm cho bữa cơm cuối năm', '5 Easy Dishes Made with Fish Sauce for Year-End Family Meals', '5-mon-de-lam-voi-nuoc-mam-cho-bua-com-cuoi-nam', 'Nước mắm ngon là linh hồn bếp Việt. Năm công thức đơn giản, nguyên liệu dễ mua ở Mỹ: nước mắm chấm, cánh gà chiên mắm, thịt kho trứng, trứng chiên nước mắm và rau luộc chấm mắm tỏi.', 'Good fish sauce is the soul of Vietnamese cooking. Five simple recipes with ingredients easy to find in the US: dipping sauce, fish sauce chicken wings, braised pork with eggs, fish sauce omelet and boiled greens with garlic fish sauce.',
'Trong căn bếp Việt, nước mắm có mặt ở gần như mọi bữa cơm. Cuối năm bận rộn, những món đơn giản nhưng đậm đà lại càng được yêu thích. Dưới đây là 5 món dễ làm, nguyên liệu dễ mua ở Mỹ, chỉ cần một chai nước mắm ngon như [Nước Mắm Phú Quốc 40 Độ Đạm](/products/nuoc-mam-phu-quoc-40-do-dam) hoặc [Nước Mắm Nha Trang 35 Độ](/products/nuoc-mam-nha-trang-35-do).

1. Nước mắm chấm chua ngọt

Đây là "nền" của rất nhiều món. Pha 2 muỗng canh nước mắm, 2 muỗng canh đường, 2 muỗng canh nước cốt chanh và khoảng 6 muỗng canh nước ấm. Khuấy tan đường rồi thêm tỏi băm, ớt băm. Nếm và điều chỉnh theo khẩu vị gia đình. Dùng với chả giò, bún, bánh xèo hay gỏi cuốn.

2. Cánh gà chiên nước mắm

Ướp cánh gà với chút muối, tiêu và tỏi khoảng 30 phút. Chiên hoặc nướng bằng nồi chiên không dầu cho vàng giòn. Trong chảo, phi thơm tỏi, cho 3 muỗng canh nước mắm, 2 muỗng canh đường và 1 muỗng canh nước, đun đến khi sánh lại thì cho cánh gà vào đảo đều. Rắc thêm tiêu xay từ [Tiêu Phú Quốc Nguyên Hạt](/products/tieu-phu-quoc-nguyen-hat) trước khi tắt bếp.

3. Thịt kho trứng

Món không thể thiếu trong mâm cơm Tết miền Nam. Thịt ba chỉ cắt miếng vuông, ướp nước mắm, đường, hành tím và tiêu. Thắng nước màu bằng đường, cho thịt vào xào săn, đổ nước dừa (có thể dùng [Nước Dừa Tươi Đóng Hộp Bến Tre](/products/nuoc-dua-tuoi-dong-hop-ben-tre)) ngập mặt thịt, thêm trứng luộc đã bóc vỏ. Kho lửa nhỏ đến khi thịt mềm, nước sánh và có màu cánh gián. Nêm lại bằng nước mắm cho vừa ăn. Nếu thích vị ngọt thanh, bạn có thể thay một phần đường bằng [Đường Thốt Nốt An Giang](/products/duong-thot-not-an-giang).

4. Trứng chiên nước mắm

Món "cứu cánh" cho những ngày bận. Đánh 3 quả trứng với 1 muỗng cà phê nước mắm, một ít hành lá cắt nhỏ và tiêu. Chiên vàng hai mặt trên chảo nóng. Ăn với cơm trắng nóng và dưa leo là đủ một bữa ấm bụng. Nhiều nhà còn thêm chút [Tôm Khô Cà Mau Loại 1](/products/tom-kho-ca-mau-loai-1) ngâm mềm, băm nhỏ để tăng vị.

5. Rau luộc chấm nước mắm tỏi ớt

Luộc rau muống, cải ngọt, bông cải hay đậu bắp tùy loại có ở chợ. Pha nước chấm đơn giản gồm nước mắm nguyên chất, tỏi băm và ớt lát. Món này giúp cân bằng mâm cơm nhiều đồ chiên, kho ngày Tết.

Mẹo chọn và dùng nước mắm

- Độ đạm (N) cao thường cho vị đậm, hậu ngọt. Nước mắm 40 độ đạm hợp để chấm nguyên chất hoặc nêm món kho; nước mắm 35 độ đạm dễ dùng cho nấu nướng hằng ngày.
- Cho nước mắm vào cuối khi nấu canh để giữ mùi thơm.
- Đậy kín nắp sau khi dùng, để nơi thoáng mát, tránh ánh nắng.

Nếu muốn thêm một chút cay nồng kiểu miền Trung, hãy thử pha nước mắm với [Sa Tế Chay Đà Nẵng](/products/sa-te-chay-da-nang). Chúc bạn có những bữa cơm cuối năm thật đậm đà và ấm cúng.',
'In a Vietnamese kitchen, fish sauce shows up at almost every meal. During the busy end of the year, simple but deeply flavorful dishes are even more welcome. Here are 5 easy dishes using ingredients you can find in the US, plus one good bottle of fish sauce such as [Phu Quoc Fish Sauce 40N](/products/nuoc-mam-phu-quoc-40-do-dam) or [Nha Trang Fish Sauce 35N](/products/nuoc-mam-nha-trang-35-do).

1. Sweet and sour dipping sauce (nuoc cham)

This is the base for many dishes. Mix 2 tablespoons fish sauce, 2 tablespoons sugar, 2 tablespoons lime juice and about 6 tablespoons warm water. Stir until the sugar dissolves, then add minced garlic and chili. Taste and adjust to your family''s liking. Serve with egg rolls, vermicelli bowls, banh xeo or fresh spring rolls.

2. Fish sauce chicken wings

Season chicken wings with a little salt, pepper and garlic for about 30 minutes. Fry or air-fry until golden and crisp. In a pan, sauté garlic, add 3 tablespoons fish sauce, 2 tablespoons sugar and 1 tablespoon water, and simmer until syrupy. Toss the wings in the glaze and finish with freshly ground [Phu Quoc Whole Black Peppercorns](/products/tieu-phu-quoc-nguyen-hat).

3. Braised pork belly with eggs (thit kho trung)

A must-have on the Southern Tet table. Cut pork belly into cubes and marinate with fish sauce, sugar, shallots and pepper. Make a caramel with sugar, sear the pork in it, then add coconut water (for example [Ben Tre Canned Fresh Coconut Water](/products/nuoc-dua-tuoi-dong-hop-ben-tre)) to cover, along with peeled hard-boiled eggs. Simmer on low heat until the pork is tender and the sauce turns a glossy amber. Adjust the seasoning with fish sauce. For a mellower sweetness, replace part of the sugar with [An Giang Palm Sugar](/products/duong-thot-not-an-giang).

4. Fish sauce omelet

The go-to dish for busy days. Beat 3 eggs with 1 teaspoon fish sauce, chopped green onion and pepper. Fry until golden on both sides in a hot pan. Serve with hot rice and cucumber slices for a comforting meal. Many families also add a little soaked, minced [Ca Mau Premium Dried Shrimp](/products/tom-kho-ca-mau-loai-1) for extra flavor.

5. Boiled greens with garlic chili fish sauce

Boil water spinach, choy sum, broccoli or okra, whatever your market has. For the dip, mix straight fish sauce with minced garlic and sliced chili. This dish balances a Tet table full of fried and braised foods.

Tips for choosing and using fish sauce

- A higher protein rating (N) usually means a richer taste and sweeter finish. 40N fish sauce is great for dipping or braising; 35N is easy for everyday cooking.
- Add fish sauce at the end when making soup to keep its aroma.
- Close the cap tightly after use and keep the bottle in a cool place away from sunlight.

For a little Central Vietnam heat, try mixing fish sauce with [Da Nang Vegetarian Chili Sate](/products/sa-te-chay-da-nang). Wishing you warm and flavorful family meals as the year comes to a close.',
'/giavi.png', 'LIKEFOOD', 'Gia vị Việt', 'Vietnamese Spices', 1, '2026-12-07 09:00:00.000', '2026-12-07 09:00:00.000', NOW(3)
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM bai_viet WHERE duong_dan_tinh = '5-mon-de-lam-voi-nuoc-mam-cho-bua-com-cuoi-nam');

-- ---------------------------------------------------------------------
-- pha-ca-phe-phin-viet-nam-tai-nha-mua-dong  (2026-12-09)
-- ---------------------------------------------------------------------
INSERT INTO bai_viet (tieu_de, tieu_de_en, duong_dan_tinh, tom_tat, tom_tat_en, noi_dung, noi_dung_en, anh_dai_dien, ten_tac_gia, danh_muc, danh_muc_en, da_xuat_ban, ngay_xuat_ban, ngay_tao, ngay_cap_nhat)
SELECT 'Pha cà phê phin Việt Nam tại nhà: Hướng dẫn cho những sáng mùa đông', 'Brewing Vietnamese Phin Coffee at Home: A Guide for Winter Mornings', 'pha-ca-phe-phin-viet-nam-tai-nha-mua-dong', 'Chỉ cần một chiếc phin nhôm và cà phê ngon, bạn có thể pha ly cà phê sữa đá hay cà phê đen nóng chuẩn vị Sài Gòn ngay tại Mỹ. Hướng dẫn từng bước và mẹo chọn cà phê.', 'With a simple aluminum phin filter and good coffee, you can make Saigon-style iced milk coffee or hot black coffee right at home in the US. Step-by-step instructions and tips for choosing beans.',
'Với nhiều người Việt xa quê, mùi cà phê phin buổi sáng là một phần ký ức. Mùa đông ở Mỹ, khi ngoài trời lạnh giá, ngồi chờ từng giọt cà phê rơi xuống ly là khoảnh khắc thư thả hiếm hoi. Tin vui là bạn hoàn toàn có thể pha cà phê phin chuẩn vị tại nhà.

Chuẩn bị

- Một chiếc phin nhôm hoặc inox cỡ 1 ly (thường bán tại các chợ châu Á hoặc mua online).
- Cà phê xay vừa, hạt to hơn cà phê pha máy espresso một chút. Bạn có thể chọn [Cà Phê Robusta Buôn Ma Thuột](/products/ca-phe-robusta-buon-ma-thuot) cho vị đậm, đắng rõ, hoặc [Cà Phê Arabica Đà Lạt](/products/ca-phe-arabica-da-lat) cho hương thơm và vị chua thanh. Nhiều người thích trộn hai loại theo tỷ lệ riêng.
- Nước sôi, sữa đặc có đường và đá (nếu uống cà phê sữa đá).

Các bước pha

Bước 1: Tráng phin và ly bằng nước sôi để làm nóng dụng cụ.

Bước 2: Cho khoảng 20 đến 25 gram cà phê (khoảng 2 đến 3 muỗng canh) vào phin, lắc nhẹ cho mặt cà phê phẳng rồi đặt nắp gài lên trên, ấn nhẹ tay.

Bước 3: Rót khoảng 20 ml nước sôi để "ủ" cà phê trong 20 đến 30 giây. Bột cà phê sẽ nở ra và tỏa mùi thơm.

Bước 4: Rót thêm nước sôi đến gần đầy phin, đậy nắp và chờ. Một ly cà phê phin chuẩn thường nhỏ giọt trong khoảng 4 đến 6 phút. Nếu chảy quá nhanh, lần sau hãy ấn nắp gài chặt hơn hoặc xay mịn hơn một chút; nếu quá chậm thì làm ngược lại.

Bước 5: Thưởng thức theo cách bạn thích.

Ba cách uống phổ biến

- Cà phê đen nóng: uống nguyên bản, có thể thêm chút đường.
- Cà phê sữa nóng: cho 1 đến 2 muỗng canh sữa đặc vào ly trước khi pha, khuấy đều khi cà phê nhỏ giọt xong. Hợp nhất với những sáng mùa đông.
- Cà phê sữa đá: pha như cà phê sữa nóng, khuấy đều rồi đổ vào ly đầy đá.

Biến tấu cho mùa lễ

Thử thêm một chút [Bột Cacao Nguyên Chất Đắk Lắk](/products/bot-cacao-nguyen-chat-dak-lak) vào cà phê sữa nóng để có ly mocha kiểu Việt, hoặc dùng [Mật Ong Rừng Tây Nguyên](/products/mat-ong-rung-tay-nguyen) thay đường cho cà phê đen. Khi có khách dịp Tết, một khay cà phê phin cùng [Mứt Dừa Non Bến Tre](/products/mut-dua-non-ben-tre) và [Hạt Điều Rang Muối Bình Phước](/products/hat-dieu-rang-muoi-binh-phuoc) là cách tiếp đãi rất Việt Nam.

Bảo quản cà phê

Sau khi mở gói, hãy chuyển cà phê vào hộp kín, để nơi khô ráo, tránh ánh nắng và tránh xa bếp. Không nên để cà phê gần các thực phẩm có mùi mạnh vì cà phê rất dễ hút mùi. Mua lượng vừa đủ dùng trong vài tuần để cà phê luôn thơm.

Cà phê phin cũng là món quà Tết dễ tặng: một chiếc phin nhỏ cùng một gói cà phê là đủ để bạn bè người Mỹ làm quen với văn hóa cà phê Việt Nam.',
'For many Vietnamese living abroad, the smell of phin coffee in the morning is a piece of home. During a cold US winter, waiting for each drop to fall into your cup is a rare moment of calm. The good news: you can easily brew authentic phin coffee at home.

What you need

- An aluminum or stainless steel phin filter, single-cup size (sold at Asian markets or online).
- Medium-ground coffee, slightly coarser than espresso. Choose [Buon Ma Thuot Robusta Coffee](/products/ca-phe-robusta-buon-ma-thuot) for a bold, clearly bitter cup, or [Da Lat Arabica Coffee](/products/ca-phe-arabica-da-lat) for more aroma and a gentle brightness. Many people like to blend the two in their own ratio.
- Boiling water, sweetened condensed milk and ice (for iced milk coffee).

Steps

Step 1: Rinse the phin and your cup with boiling water to warm them up.

Step 2: Add about 20 to 25 grams of coffee (2 to 3 tablespoons) to the phin, shake gently to level it, then place the press disc on top and press lightly.

Step 3: Pour about 20 ml of boiling water to bloom the coffee for 20 to 30 seconds. The grounds will swell and release their aroma.

Step 4: Fill the phin almost to the top with boiling water, cover and wait. A good phin cup usually drips for about 4 to 6 minutes. If it runs too fast, press the disc a bit harder or grind slightly finer next time; if it is too slow, do the opposite.

Step 5: Enjoy it your way.

Three classic ways to drink it

- Hot black coffee (ca phe den nong): enjoy it straight, with a little sugar if you like.
- Hot milk coffee (ca phe sua nong): put 1 to 2 tablespoons of condensed milk in the cup before brewing and stir once the dripping stops. Perfect for winter mornings.
- Iced milk coffee (ca phe sua da): brew as for hot milk coffee, stir well and pour over a glass full of ice.

Holiday twists

Add a little [Dak Lak Pure Cocoa Powder](/products/bot-cacao-nguyen-chat-dak-lak) to hot milk coffee for a Vietnamese-style mocha, or sweeten black coffee with [Central Highlands Wild Forest Honey](/products/mat-ong-rung-tay-nguyen) instead of sugar. When guests visit during Tet, a tray of phin coffee with [Ben Tre Young Coconut Candy](/products/mut-dua-non-ben-tre) and [Binh Phuoc Salted Roasted Cashews](/products/hat-dieu-rang-muoi-binh-phuoc) is a very Vietnamese way to welcome them.

Storing coffee

After opening, move the coffee to an airtight container and keep it in a dry place away from sunlight and the stove. Keep it away from strong-smelling foods, since coffee absorbs odors easily. Buy only what you will use within a few weeks to keep it fragrant.

Phin coffee also makes an easy Tet gift: a small phin plus a bag of coffee is all your American friends need to discover Vietnamese coffee culture.',
'/do-uong.png', 'LIKEFOOD', 'Đồ uống', 'Beverages', 1, '2026-12-09 09:00:00.000', '2026-12-09 09:00:00.000', NOW(3)
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM bai_viet WHERE duong_dan_tinh = 'pha-ca-phe-phin-viet-nam-tai-nha-mua-dong');

-- ---------------------------------------------------------------------
-- y-tuong-an-vat-trai-cay-say-mua-le-hoi  (2026-12-11)
-- ---------------------------------------------------------------------
INSERT INTO bai_viet (tieu_de, tieu_de_en, duong_dan_tinh, tom_tat, tom_tat_en, noi_dung, noi_dung_en, anh_dai_dien, ten_tac_gia, danh_muc, danh_muc_en, da_xuat_ban, ngay_xuat_ban, ngay_tao, ngay_cap_nhat)
SELECT '7 ý tưởng ăn vặt với trái cây sấy cho mùa lễ hội cuối năm', '7 Holiday Snack Ideas with Vietnamese Dried Fruits', 'y-tuong-an-vat-trai-cay-say-mua-le-hoi', 'Từ khay mứt tiếp khách, hộp quà nhỏ đến món tráng miệng nhanh, đây là 7 cách dùng trái cây sấy Việt Nam cho những buổi họp mặt Giáng Sinh, Năm Mới và Tết.', 'From a guest tray and small gift jars to quick desserts, here are 7 ways to enjoy Vietnamese dried fruits at Christmas, New Year''s and Lunar New Year gatherings.',
'Từ Giáng Sinh, Năm Mới đến Tết Nguyên Đán, cuối năm là mùa họp mặt liên tục. Trái cây sấy là món ăn vặt tiện lợi: không cần nấu, để được lâu, màu sắc đẹp và hợp khẩu vị cả người Việt lẫn bạn bè người Mỹ. Dưới đây là 7 ý tưởng để bạn biến những gói trái cây sấy thành món đãi khách hấp dẫn.

1. Khay trái cây sấy nhiều màu

Xếp [Xoài Sấy Dẻo Cam Ranh](/products/xoai-say-deo-cam-ranh) màu vàng, [Thanh Long Sấy Dẻo Bình Thuận](/products/thanh-long-say-deo-binh-thuan) màu hồng, [Mít Sấy Giòn Đồng Nai](/products/mit-say-gion-dong-nai) và [Chuối Sấy Giòn Tiền Giang](/products/chuoi-say-gion-tien-giang) theo từng ô trên một chiếc khay tròn. Khay nhiều màu vừa đẹp mắt vừa giúp khách dễ chọn món mình thích.

2. Bảng ăn vặt kiểu "grazing board"

Đây là kiểu bày món rất được ưa chuộng ở Mỹ. Kết hợp trái cây sấy với phô mai, bánh quy giòn, [Hạt Điều Rang Muối Bình Phước](/products/hat-dieu-rang-muoi-binh-phuoc) và [Hạt Mắc Ca Tây Nguyên](/products/hat-mac-ca-tay-nguyen). Vị ngọt dẻo của xoài, dứa sấy rất hợp với vị béo mặn của phô mai.

3. Hũ quà tặng nhỏ

Mua vài hũ thủy tinh nhỏ, xếp xen kẽ từng lớp [Dứa Sấy Dẻo Tiền Giang](/products/dua-say-deo-tien-giang), [Dừa Sấy Bến Tre](/products/dua-say-ben-tre) và [Vải Sấy Khô Lục Ngạn](/products/vai-say-kho-luc-ngan). Buộc thêm nơ đỏ và một tấm thiệp viết tay, bạn đã có món quà xinh xắn cho hàng xóm, đồng nghiệp hay thầy cô của con.

4. Trộn granola hoặc sữa chua buổi sáng

Cắt nhỏ xoài sấy, chuối sấy rồi rắc lên sữa chua hoặc yến mạch. Đây là cách đơn giản để bữa sáng ngày lễ thêm hương vị nhiệt đới.

5. Món tráng miệng nhanh

Nhúng một nửa miếng xoài sấy dẻo vào sô-cô-la đun chảy, để khô trên giấy nến. Chỉ mất khoảng 20 phút là bạn có một đĩa tráng miệng đẹp mắt cho tiệc cuối năm. Bạn cũng có thể làm tương tự với [Sapoche Sấy Dẻo Bình Thuận](/products/sapoche-say-deo-binh-thuan).

6. Túi ăn vặt cho chuyến đi xa

Mùa lễ cũng là mùa đi lại, lái xe về thăm gia đình. Chia [Hoa Quả Sấy Mix Tổng Hợp](/products/hoa-qua-say-mix-tong-hop) và [Khoai Lang Sấy Đà Lạt](/products/khoai-lang-say-da-lat) vào các túi zip nhỏ để cả nhà có món nhâm nhi trên đường.

7. Góc "thử vị lạ" cho bạn bè

Nếu bạn bè người Mỹ thích khám phá, hãy chuẩn bị một đĩa nhỏ [Sầu Riêng Sấy Khô Cái Mơn](/products/sau-rieng-say-kho-cai-mon) và [Nhãn Sấy Hưng Yên](/products/nhan-say-hung-yen). Đây thường là chủ đề trò chuyện vui vẻ trong buổi tiệc.

Mẹo bảo quản

Sau khi mở gói, hãy cho trái cây sấy vào hộp hoặc túi kín, để nơi khô ráo, tránh ánh nắng. Loại sấy giòn rất dễ bị mềm nếu tiếp xúc không khí lâu, nên đậy kín ngay sau khi lấy. Trái cây sấy dẻo có thể để ngăn mát tủ lạnh nếu nhà bạn ấm và bật sưởi nhiều. Luôn tham khảo hướng dẫn và hạn dùng trên bao bì.

Chúc bạn có một mùa lễ hội ngọt ngào và vui vẻ bên gia đình, bạn bè.',
'From Christmas and New Year''s to Lunar New Year, the end of the year is a nonstop season of gatherings. Dried fruit is a convenient snack: no cooking, long-lasting, colorful, and loved by both Vietnamese families and American friends. Here are 7 ideas to turn bags of dried fruit into an appealing spread for guests.

1. A colorful dried fruit tray

Arrange golden [Cam Ranh Soft Dried Mango](/products/xoai-say-deo-cam-ranh), pink [Binh Thuan Soft Dried Dragon Fruit](/products/thanh-long-say-deo-binh-thuan), [Dong Nai Crispy Jackfruit Chips](/products/mit-say-gion-dong-nai) and [Tien Giang Crispy Banana Chips](/products/chuoi-say-gion-tien-giang) in separate sections of a round tray. It looks festive and lets guests pick their favorites.

2. A holiday grazing board

This style of serving is very popular in the US. Combine dried fruit with cheese, crackers, [Binh Phuoc Salted Roasted Cashews](/products/hat-dieu-rang-muoi-binh-phuoc) and [Central Highlands Macadamia Nuts](/products/hat-mac-ca-tay-nguyen). The chewy sweetness of dried mango and pineapple pairs beautifully with salty, creamy cheese.

3. Small gift jars

Layer [Tien Giang Soft Dried Pineapple](/products/dua-say-deo-tien-giang), [Ben Tre Coconut Chips](/products/dua-say-ben-tre) and [Luc Ngan Dried Lychee](/products/vai-say-kho-luc-ngan) in small glass jars. Add a red ribbon and a handwritten card and you have a lovely gift for neighbors, coworkers or your children''s teachers.

4. Granola and yogurt topping

Chop dried mango and banana chips and sprinkle them over yogurt or oatmeal. It is an easy way to add a tropical touch to holiday breakfasts.

5. A quick dessert

Dip half of each soft dried mango slice in melted chocolate and let it set on parchment paper. In about 20 minutes you have an eye-catching dessert plate for your year-end party. It works with [Binh Thuan Soft Dried Sapodilla](/products/sapoche-say-deo-binh-thuan) too.

6. Road trip snack packs

The holidays mean travel and long drives to see family. Portion [Mixed Dried Fruit](/products/hoa-qua-say-mix-tong-hop) and [Da Lat Dried Sweet Potato](/products/khoai-lang-say-da-lat) into small zip bags so everyone has something to nibble on the road.

7. A "try something new" corner

If your American friends love to explore, set out a small plate of [Cai Mon Dried Durian](/products/sau-rieng-say-kho-cai-mon) and [Hung Yen Dried Longan](/products/nhan-say-hung-yen). They usually spark fun conversations at the party.

Storage tips

After opening, keep dried fruit in an airtight container or zip bag in a dry place away from sunlight. Crispy chips soften quickly when exposed to air, so close the bag right after use. Soft dried fruit can go in the refrigerator if your home is warm with the heat running. Always follow the instructions and best-by date on the package.

Wishing you a sweet and joyful holiday season with family and friends.',
'/traicaysay.png', 'LIKEFOOD', 'Trái cây sấy', 'Dried Fruits', 1, '2026-12-11 09:00:00.000', '2026-12-11 09:00:00.000', NOW(3)
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM bai_viet WHERE duong_dan_tinh = 'y-tuong-an-vat-trai-cay-say-mua-le-hoi');

-- ---------------------------------------------------------------------
-- mut-tet-net-dep-truyen-thong-ngay-xuan  (2026-12-13)
-- ---------------------------------------------------------------------
INSERT INTO bai_viet (tieu_de, tieu_de_en, duong_dan_tinh, tom_tat, tom_tat_en, noi_dung, noi_dung_en, anh_dai_dien, ten_tac_gia, danh_muc, danh_muc_en, da_xuat_ban, ngay_xuat_ban, ngay_tao, ngay_cap_nhat)
SELECT 'Mứt Tết: Nét đẹp truyền thống trên bàn tiếp khách ngày xuân', 'Mut Tet: The Tradition of Candied Fruits on the Lunar New Year Table', 'mut-tet-net-dep-truyen-thong-ngay-xuan', 'Khay mứt ngày Tết không chỉ để ăn mà còn mang lời chúc ngọt ngào cho năm mới. Tìm hiểu ý nghĩa các loại mứt quen thuộc và cách bày khay mứt cho Tết 2027 tại Mỹ.', 'The Tet candy tray is more than a snack; it carries sweet wishes for the new year. Learn the meaning behind classic mut and how to set up a candy tray for Lunar New Year 2027 in the US.',
'Nhắc đến Tết, nhiều người nhớ ngay đến hình ảnh khay mứt đặt giữa bàn khách, bên cạnh ấm trà nóng. Mứt Tết là một phần không thể thiếu của ngày xuân ở cả ba miền. Với người Việt ở Mỹ, bày một khay mứt trong phòng khách cũng là cách giữ không khí Tết và kể cho con cháu nghe về phong tục quê nhà.

Ý nghĩa của khay mứt

Theo quan niệm dân gian, những món ngọt đầu năm mang mong ước một năm mới ngọt ngào, êm ấm. Khay mứt thường có nhiều ngăn, đựng nhiều loại mứt và hạt khác nhau, tượng trưng cho sự đủ đầy. Khi khách đến chúc Tết, gia chủ mời trà, mời mứt, cùng nhau trò chuyện, đó là nét đẹp hiếu khách của người Việt.

Những loại mứt quen thuộc

- Mứt dừa: trắng tinh hoặc nhiều màu, dẻo thơm. [Mứt Dừa Non Bến Tre](/products/mut-dua-non-ben-tre) là món được nhiều gia đình chọn đầu tiên.
- Mứt gừng: vị cay nhẹ, ngọt dịu, rất hợp khi uống cùng trà nóng ngày se lạnh. Bạn có thể thử [Mứt Gừng Sả Hội An](/products/mut-gung-sa-hoi-an) với hương sả thơm nhẹ.
- Mứt tắc (quất): trái tròn, vàng cam, gợi hình ảnh sung túc. [Mứt Tắc (Quất) Mật Ong](/products/mut-tac-quat-mat-ong) có vị chua ngọt hài hòa.
- Mứt sen: hạt sen bùi, ngọt thanh. [Chè Khô Sen Long An](/products/che-kho-sen-long-an) là lựa chọn quen thuộc cho khay mứt miền Nam.
- Hạt dưa: nhỏ, đỏ, cắn tách tách vui tai, gắn với hình ảnh cả nhà quây quần. [Hạt Dưa Rang Muối Tết](/products/hat-dua-rang-muoi-tet) gần như luôn có trong khay mứt.
- Kẹo dừa: đặc sản Bến Tre, dễ ăn cho cả trẻ nhỏ. Thử [Kẹo Dừa Bến Tre Pandan](/products/keo-dua-ben-tre-pandan) vị lá dứa thơm.

Gợi ý bày khay mứt cho Tết 2027

Một khay mứt cân đối thường có cả vị ngọt, vị chua nhẹ, vị bùi và vị mặn. Bạn có thể bày theo công thức đơn giản:
- Hai ngăn mứt ngọt: mứt dừa, mứt sen.
- Một ngăn mứt có vị chua hoặc cay nhẹ: mứt tắc hoặc mứt gừng.
- Hai ngăn hạt: hạt dưa và [Hạt Điều Rang Muối Bình Phước](/products/hat-dieu-rang-muoi-binh-phuoc).
- Một ngăn trái cây sấy cho trẻ nhỏ và bạn bè người Mỹ: [Xoài Sấy Dẻo Cam Ranh](/products/xoai-say-deo-cam-ranh) hoặc [Dứa Sấy Dẻo Tiền Giang](/products/dua-say-deo-tien-giang).

Đặt khay mứt cạnh một ấm trà như [Trà Sen Tây Hồ](/products/tra-sen-tay-ho) hay [Trà Móc Câu Thái Nguyên](/products/tra-moc-cau-thai-nguyen) là đủ để căn phòng có ngay không khí Tết.

Giữ mứt luôn ngon

Chỉ bày lượng vừa đủ cho một buổi tiếp khách, phần còn lại để trong hộp kín. Mứt dẻo dễ bị dính hoặc chảy nước nếu để nơi nóng, nên tránh đặt khay gần lò sưởi. Đậy nắp khay khi không có khách và luôn xem hạn dùng trên bao bì.

Kể chuyện Tết cho con

Khi bày khay mứt, hãy rủ các con cùng xếp và kể cho con nghe ý nghĩa từng món. Những câu chuyện nhỏ như vậy giúp thế hệ sinh ra ở Mỹ hiểu và yêu hơn văn hóa Việt.

Chúc gia đình bạn một năm Đinh Mùi 2027 ngọt ngào như những khay mứt ngày xuân.',
'When people think of Tet, many picture a tray of mut (candied fruits and seeds) in the middle of the living room table, next to a pot of hot tea. Mut Tet is an essential part of spring in all three regions of Vietnam. For Vietnamese families in the US, setting out a candy tray is also a way to keep the Tet spirit alive and share hometown customs with children and grandchildren.

The meaning of the candy tray

In folk belief, sweets at the start of the year carry the hope for a sweet, peaceful year ahead. The tray usually has many compartments filled with different candies and seeds, symbolizing abundance. When guests come to offer New Year wishes, the hosts serve tea and mut and everyone chats together, a beautiful expression of Vietnamese hospitality.

Classic types of mut

- Coconut candy (mut dua): pure white or colorful, chewy and fragrant. [Ben Tre Young Coconut Candy](/products/mut-dua-non-ben-tre) is often the first thing families buy.
- Candied ginger (mut gung): gently spicy and sweet, lovely with hot tea on a chilly day. Try [Hoi An Candied Ginger with Lemongrass](/products/mut-gung-sa-hoi-an) with its light lemongrass aroma.
- Kumquat preserve (mut tac): round and golden orange, a symbol of prosperity. [Kumquat Preserve in Honey](/products/mut-tac-quat-mat-ong) balances sweet and tangy.
- Lotus seed candy (mut sen): nutty and mildly sweet. [Long An Dried Lotus Seed Sweets](/products/che-kho-sen-long-an) is a familiar choice for Southern-style trays.
- Watermelon seeds (hat dua): small, red and fun to crack, an image of the whole family gathered together. [Tet Salted Roasted Watermelon Seeds](/products/hat-dua-rang-muoi-tet) are almost always on the tray.
- Coconut candy chews (keo dua): a Ben Tre specialty that kids love. Try [Ben Tre Pandan Coconut Candy](/products/keo-dua-ben-tre-pandan) with fragrant pandan.

How to set up a candy tray for Tet 2027

A balanced tray includes sweet, slightly tangy, nutty and salty flavors. Here is a simple formula:
- Two sweet compartments: coconut candy and lotus seed candy.
- One tangy or gently spicy compartment: kumquat or ginger.
- Two seed and nut compartments: watermelon seeds and [Binh Phuoc Salted Roasted Cashews](/products/hat-dieu-rang-muoi-binh-phuoc).
- One dried fruit compartment for kids and American friends: [Cam Ranh Soft Dried Mango](/products/xoai-say-deo-cam-ranh) or [Tien Giang Soft Dried Pineapple](/products/dua-say-deo-tien-giang).

Place the tray next to a pot of [Tay Ho Lotus Tea](/products/tra-sen-tay-ho) or [Thai Nguyen Moc Cau Green Tea](/products/tra-moc-cau-thai-nguyen) and your living room instantly feels like Tet.

Keeping mut at its best

Set out only what you need for one visit and keep the rest in airtight containers. Chewy candies can turn sticky in warm spots, so keep the tray away from heaters. Cover it when there are no guests and always check the best-by date on the package.

Share the story with your kids

When you set up the tray, invite your children to help and tell them what each treat means. Small stories like these help a generation born in the US understand and love Vietnamese culture.

Wishing your family a Year of the Goat 2027 as sweet as a springtime candy tray.',
'/mut_traicay.png', 'LIKEFOOD', 'Trà & Bánh mứt', 'Tea & Confectionery', 1, '2026-12-13 09:00:00.000', '2026-12-13 09:00:00.000', NOW(3)
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM bai_viet WHERE duong_dan_tinh = 'mut-tet-net-dep-truyen-thong-ngay-xuan');

-- ---------------------------------------------------------------------
-- meo-dat-hang-mua-le-giao-hang-tai-my-tet-2027  (2026-12-15)
-- ---------------------------------------------------------------------
INSERT INTO bai_viet (tieu_de, tieu_de_en, duong_dan_tinh, tom_tat, tom_tat_en, noi_dung, noi_dung_en, anh_dai_dien, ten_tac_gia, danh_muc, danh_muc_en, da_xuat_ban, ngay_xuat_ban, ngay_tao, ngay_cap_nhat)
SELECT 'Mẹo đặt hàng mùa lễ: Nhận đặc sản đúng hẹn cho Giáng Sinh và Tết 2027', 'Holiday Ordering Tips: Get Your Vietnamese Specialties on Time for Christmas and Tet 2027', 'meo-dat-hang-mua-le-giao-hang-tai-my-tet-2027', 'Mùa lễ cuối năm là cao điểm của các hãng vận chuyển tại Mỹ. Những mẹo đơn giản giúp đơn hàng LIKEFOOD của bạn đến nơi suôn sẻ, từ thời điểm đặt, địa chỉ nhận đến cách kiểm tra hàng.', 'The year-end holidays are peak season for US carriers. Simple tips to help your LIKEFOOD order arrive smoothly, from when to order and how to enter your address to checking your package on arrival.',
'Từ giữa tháng 12 đến đầu tháng 2 là giai đoạn bận rộn nhất trong năm của các hãng vận chuyển tại Mỹ. Năm nay, Giáng Sinh, Năm Mới Dương lịch và Tết Nguyên Đán (ngày 6/2/2027) nối tiếp nhau, lượng bưu kiện tăng cao và thời tiết mùa đông ở nhiều tiểu bang có thể làm chậm lộ trình. Dưới đây là những mẹo giúp đơn hàng của bạn đến nơi suôn sẻ hơn.

1. Đặt hàng sớm

Đây là lời khuyên quan trọng nhất. Hãy lên danh sách món cần mua cho Tết, đặc biệt là quà biếu và nguyên liệu nấu cỗ, và đặt hàng càng sớm càng tốt. Đồ khô như tôm khô, mực khô, nếp, mứt, trà đều bảo quản được lâu nên bạn không cần chờ sát ngày. Đặt sớm cũng giúp bạn có thời gian kiểm tra, đổi món nếu cần.

2. Gom đơn để được miễn phí vận chuyển

LIKEFOOD miễn phí vận chuyển cho đơn hàng có tổng tiền hàng từ $500 trở lên. Nếu bạn mua quà cho cả đại gia đình hoặc rủ bạn bè, hàng xóm cùng mua, gom chung một đơn vừa tiết kiệm phí vận chuyển vừa dễ theo dõi. Với đơn dưới $500, phí vận chuyển sẽ hiển thị rõ ở bước thanh toán theo phương thức bạn chọn.

3. Chọn phương thức giao phù hợp

Ở trang thanh toán, bạn có thể chọn giao tiêu chuẩn, giao nhanh hoặc giao hỏa tốc tùy nhu cầu. Nếu ở gần cửa hàng, bạn cũng có thể chọn nhận tại cửa hàng. Thời gian giao thực tế phụ thuộc vào hãng vận chuyển và tình hình mùa cao điểm, vì vậy nếu cần hàng trước một ngày cụ thể, hãy đặt sớm hơn thường lệ.

4. Kiểm tra kỹ địa chỉ và số điện thoại

Rất nhiều đơn bị trễ chỉ vì thiếu số căn hộ (Apt, Unit, Suite) hoặc sai mã ZIP. Hãy kiểm tra lại địa chỉ trước khi bấm đặt hàng và để lại số điện thoại liên lạc được, để hãng vận chuyển có thể gọi khi cần.

5. Gửi quà trực tiếp cho người thân

Nếu bạn muốn tặng quà cho người thân ở tiểu bang khác, hãy nhập đúng địa chỉ người nhận và ghi chú tên người nhận rõ ràng. Bạn nên báo trước cho người thân để họ để ý thùng hàng, tránh bỏ quên ngoài trời lạnh.

6. Theo dõi đơn hàng

Sau khi đặt, bạn có thể theo dõi trạng thái đơn trong mục tài khoản. Khi đơn chuyển sang trạng thái đang giao, hãy để ý cửa nhà hoặc hộp thư, đặc biệt vào những ngày có tuyết.

7. Kiểm tra hàng khi nhận

Khi nhận hàng, hãy mở thùng sớm, kiểm tra số lượng và tình trạng sản phẩm. Nếu có vấn đề như thiếu món hoặc bao bì hư hỏng, hãy chụp ảnh và liên hệ đội ngũ chăm sóc khách hàng LIKEFOOD qua trang Liên hệ để được hỗ trợ.

8. Cất hàng đúng cách ngay khi nhận

Sau khi kiểm tra, hãy cất đồ khô vào nơi khô ráo, thoáng mát; các món cần bảo quản lạnh theo hướng dẫn trên bao bì thì cho vào tủ lạnh ngay.

Chúc bạn một mùa lễ an lành, mua sắm thuận tiện và đón Tết Đinh Mùi 2027 thật trọn vẹn bên gia đình.',
'Mid-December through early February is the busiest time of year for US carriers. This season Christmas, New Year''s Day and Lunar New Year (February 6, 2027) come one after another, package volumes surge, and winter weather in many states can slow routes down. Here are some tips to help your order arrive smoothly.

1. Order early

This is the most important tip. Make a list of what you need for Tet, especially gifts and ingredients for the holiday feast, and order as early as you can. Dried goods such as dried shrimp, dried squid, sticky rice, candied fruits and tea keep well, so there is no need to wait until the last minute. Ordering early also gives you time to check everything and make changes if needed.

2. Combine orders for free shipping

LIKEFOOD offers free shipping on orders with a merchandise subtotal of $500 or more. If you are buying gifts for the whole family or shopping together with friends and neighbors, combining everything into one order saves on shipping and is easier to track. For orders under $500, the shipping fee for your chosen method is shown clearly at checkout.

3. Choose the right delivery method

At checkout you can choose standard, express or overnight delivery depending on your needs. If you live nearby, you can also choose store pickup. Actual delivery times depend on the carrier and peak-season conditions, so if you need your order by a specific date, order earlier than usual.

4. Double-check your address and phone number

Many delays happen simply because an apartment number (Apt, Unit, Suite) is missing or the ZIP code is wrong. Review your address before placing the order and leave a phone number where you can be reached, so the carrier can call if needed.

5. Sending gifts directly to relatives

If you are sending gifts to family in another state, enter the recipient''s address carefully and include their full name. Let them know a package is coming so it does not sit outside in the cold.

6. Track your order

After ordering, you can follow your order status in your account. Once the order shows as shipping, keep an eye on your doorstep or mailbox, especially on snowy days.

7. Check your package on arrival

When the package arrives, open it soon and check the quantity and condition of each item. If something is missing or the packaging is damaged, take photos and contact the LIKEFOOD customer care team through the Contact page for help.

8. Store items properly right away

After checking, put dried goods in a cool, dry place, and refrigerate anything that the package says needs refrigeration.

Wishing you a peaceful holiday season, easy shopping and a joyful Lunar New Year 2027 with your family.',
'/donggoi/z7505564829120_e932e2efcc35d3f998dec98ed583760e.jpg', 'LIKEFOOD', 'Tin tức sự kiện', 'News & Events', 1, '2026-12-15 09:00:00.000', '2026-12-15 09:00:00.000', NOW(3)
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM bai_viet WHERE duong_dan_tinh = 'meo-dat-hang-mua-le-giao-hang-tai-my-tet-2027');

COMMIT;

-- Kiem tra:
-- SELECT ma_bai_viet, duong_dan_tinh, ngay_xuat_ban FROM bai_viet WHERE ngay_xuat_ban >= '2026-12-01' ORDER BY ngay_xuat_ban;
