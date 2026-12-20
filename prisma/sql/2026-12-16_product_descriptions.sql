-- LIKEFOOD - Detailed bilingual product descriptions, 2026-12-16
-- Replaces mo_ta (vi) and mo_ta_en (en) for all products with longer descriptions:
-- intro + Highlights / How to Enjoy / Storage / Great For / Product Info sections.
-- The product page renders the emoji sections; the AI assistant reads them via get_product_details.
-- Run: C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 weblikefood < prisma/sql/2026-12-16_product_descriptions.sql

SET NAMES utf8mb4;
START TRANSACTION;
UPDATE san_pham SET mo_ta='Cá lóc khô Đồng Tháp được làm từ cá lóc tươi sống của vùng sông nước Đồng Tháp, làm sạch rồi phơi khô tự nhiên dưới nắng gió. Thịt cá ngọt, thơm và dai, giữ trọn hương vị đặc trưng của miền Tây. Món quà quê được nhiều người xa xứ tìm mua.
🌿 Đặc điểm nổi bật: Cá lóc nước ngọt vùng Đồng Tháp, phơi nắng gió tự nhiên theo cách truyền thống. Thớ thịt chắc, dai vừa, vị ngọt tự nhiên, khi nướng hay chiên dậy mùi thơm đặc trưng.
🍽️ Cách dùng:
• Nướng trên than hoặc lò nướng, đập dập, xé nhỏ, chấm tương ớt hay nước mắm me
• Chiên vàng giòn, ăn kèm cơm trắng nóng và dưa leo
• Trộn gỏi xoài xanh hoặc gỏi bắp chuối với cá lóc khô nướng xé
• Mẹo: ngâm nước ấm vài phút cho bớt mặn trước khi chiên
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Bữa cơm gia đình, đồ nhắm cuối tuần, quà biếu dịp Tết và những ai nhớ vị quê nhà miền Tây.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 500g
• Loại sản phẩm: Cá khô
• Xuất xứ: Đồng Tháp, Việt Nam', mo_ta_en='Dong Thap dried snakehead fish (cá lóc khô) is made from fresh, live Dong Thap snakehead, naturally dried under the sun and wind. The meat is sweet, fragrant and pleasantly chewy, with the true taste of the Mekong Delta. A beloved taste of home for Vietnamese families abroad.
🌿 Highlights: Freshwater snakehead from Dong Thap, sun- and wind-dried the traditional way. Firm, chewy flesh with natural sweetness and a rich aroma once grilled or fried.
🍽️ How to Enjoy:
• Grill, pound lightly, shred and dip in chili sauce or tamarind fish sauce
• Pan-fry until crispy and serve with steamed rice
• Toss into green mango or banana blossom salad
• Tip: soak briefly in warm water to reduce saltiness
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Family dinners, drinking snacks, Tet (Lunar New Year) gifts and anyone missing the Mekong Delta.
ℹ️ Product Info:
• Net weight: 500g (17.6 oz)
• Type: Dried fish
• Origin: Dong Thap, Vietnam' WHERE ma_san_pham=1;
UPDATE san_pham SET mo_ta='Khô cá sặc bổi là đặc sản nổi tiếng của Cà Mau, vùng đất cực Nam của Việt Nam. Cá sặc tươi được làm sạch, ướp muối rồi phơi khô tự nhiên dưới nắng. Vị mặn vừa phải, thịt thơm ngon, chiên lên giòn rụm, là món ăn dân dã mà đậm đà của miền Tây.
🌿 Đặc điểm nổi bật: Cá sặc tươi vùng Cà Mau, ướp muối và phơi nắng tự nhiên theo cách truyền thống. Độ mặn vừa, thịt thơm, khi chiên vàng thì giòn và dậy mùi rất hấp dẫn.
🍽️ Cách dùng:
• Chiên giòn, ăn kèm cơm trắng nóng và rau sống
• Nướng sơ, xé nhỏ trộn gỏi xoài xanh khô cá sặc – món đặc trưng miền Tây
• Ăn kèm cháo trắng cho bữa sáng nhẹ nhàng
• Chấm nước mắm tỏi ớt chua ngọt
• Mẹo: chiên lửa vừa để cá giòn đều mà không bị khét
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Bữa cơm gia đình đậm vị miền Tây, món nhậu dân dã, quà quê cho người xa xứ.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Loại sản phẩm: Cá khô
• Xuất xứ: Cà Mau, Việt Nam', mo_ta_en='Dried snakeskin gourami (khô cá sặc bổi) is a famous specialty of Ca Mau, Vietnam''s southernmost province. Fresh gourami is cleaned, salted and naturally sun-dried. Mildly salty and full of flavor, it fries up beautifully crispy.
🌿 Highlights: Fresh Ca Mau gourami, salted and sun-dried the traditional way. Balanced saltiness, savory flesh and an irresistible aroma when fried golden.
🍽️ How to Enjoy:
• Fry until crispy and serve with hot steamed rice and fresh greens
• Lightly grill, shred and toss into green mango salad with dried gourami, a Mekong Delta classic
• Dip in sweet-and-sour garlic chili fish sauce
• Tip: fry over medium heat so it crisps evenly without burning
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Southern-style family meals, rustic drinking snacks and a taste of home for Vietnamese living abroad.
ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Type: Dried fish
• Origin: Ca Mau, Vietnam' WHERE ma_san_pham=2;
UPDATE san_pham SET mo_ta='Khô cá tra phồng là món khô giòn tan được làm từ cá tra tươi, tẩm gia vị rồi chiên phồng. Miếng cá xốp nhẹ, giòn rụm, vị mặn ngọt đậm đà. Có thể ăn liền ngay khi mở túi hoặc chế biến thành món kho tiêu đưa cơm.
🌿 Đặc điểm nổi bật: Cá tra tươi được tẩm ướp gia vị và chiên cho phồng xốp. Kết cấu giòn tan, nhẹ, thơm mùi cá và gia vị, vị đậm đà dễ ăn.
🍽️ Cách dùng:
• Ăn liền như snack, nhâm nhi cùng trà hoặc bia
• Kho tiêu với chút nước mắm, đường, ăn cùng cơm trắng
• Ăn kèm cháo trắng hoặc cơm chiên
• Bày đĩa mồi đãi khách cùng các loại khô khác
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng. Sau khi mở, đóng kín miệng túi hoặc cho vào hộp kín để giữ độ giòn; nếu bị ỉu có thể sấy hoặc chiên lại nhanh.
✅ Phù hợp cho: Ăn vặt, đồ nhắm khi xem phim hay tụ tập bạn bè, bữa cơm nhanh gọn.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Loại sản phẩm: Cá khô ăn liền
• Xuất xứ: Miền Tây, Việt Nam', mo_ta_en='Puffed dried pangasius (khô cá tra phồng) is a crunchy snack made from fresh pangasius (swai) that is seasoned and fried until it puffs up. The pieces are light, airy and crisp with a savory, slightly sweet taste. Eat it straight from the bag or braise it with black pepper for a rice dish.
🌿 Highlights: Fresh pangasius, seasoned and fried until puffed. Airy, crunchy texture with a fragrant fish-and-spice flavor that is easy to love.
🍽️ How to Enjoy:
• Snack on it straight from the bag with tea or beer
• Braise with black pepper, a splash of fish sauce and a little sugar, then serve over rice
• Serve alongside rice porridge or fried rice
• Add to a party platter with other dried snacks
📦 Storage: Store in a cool, dry place away from sunlight. After opening, reseal the bag or use an airtight container to keep it crunchy; if it softens, re-crisp it quickly in the oven or a hot pan.
✅ Great For: Snacking, movie nights, get-togethers with friends and quick weeknight meals.
ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Type: Ready-to-eat dried fish snack
• Origin: Mekong Delta, Vietnam' WHERE ma_san_pham=3;
UPDATE san_pham SET mo_ta='Tôm khô Cà Mau loại 1 được chế biến từ tôm biển tươi sống của vùng biển Cà Mau, phơi khô tự nhiên. Con tôm chọn lọc loại 1, thịt ngọt, thơm, chắc, không tẩm hóa chất bảo quản. Đây là loại tôm khô được ưa chuộng để làm quà biếu và bày mâm Tết.
🌿 Đặc điểm nổi bật: Tôm biển tươi Cà Mau, phơi nắng tự nhiên, phân loại 1. Thịt tôm chắc, ngọt đậm, mùi thơm tự nhiên của tôm biển; không tẩm hóa chất bảo quản.
🍽️ Cách dùng:
• Ăn trực tiếp với củ kiệu – món tôm khô củ kiệu truyền thống ngày Tết
• Ngâm nước ấm cho mềm rồi nấu canh bí, canh rau, xào rau củ
• Trộn gỏi ngó sen, gỏi đu đủ hoặc nấu cháo, miến
• Rang mặn ngọt ăn kèm cơm trắng
• Mẹo: giữ lại nước ngâm tôm để nêm canh thêm ngọt
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Quà biếu sang trọng, mâm cỗ ngày Tết, bếp nhà cần nguyên liệu tạo vị ngọt tự nhiên.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 500g
• Loại sản phẩm: Tôm khô
• Xuất xứ: Cà Mau, Việt Nam', mo_ta_en='Ca Mau Grade 1 dried shrimp is made from fresh, live sea shrimp from the coast of Ca Mau and naturally sun-dried. These are top-grade shrimp: sweet, fragrant and firm, with no chemical preservatives. A go-to choice for gifting and Tet.
🌿 Highlights: Fresh Ca Mau sea shrimp, sun-dried and sorted as Grade 1. Firm meat, deep natural sweetness and the clean aroma of ocean shrimp; no chemical preservatives.
🍽️ How to Enjoy:
• Eat as is with pickled scallions (tôm khô củ kiệu), a classic Tet pairing
• Soak in warm water until soft, then add to soups and stir-fried vegetables
• Toss into lotus stem or papaya salad, or use in rice porridge and glass noodle dishes
• Tip: save the soaking water to add sweetness to soups
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Premium gifts, the Tet holiday table and home cooks who want natural savory sweetness in their dishes.
ℹ️ Product Info:
• Net weight: 500g (17.6 oz)
• Type: Dried shrimp
• Origin: Ca Mau, Vietnam' WHERE ma_san_pham=4;
UPDATE san_pham SET mo_ta='Mực khô câu Phú Quốc được làm từ mực tươi câu trực tiếp ngoài biển đảo Phú Quốc rồi phơi khô. Mực câu giữ được thân nguyên vẹn, thịt dày, ngọt và thơm. Nướng hay xào đều ngon, là món đặc sản biển được nhiều gia đình chọn làm quà.
🌿 Đặc điểm nổi bật: Mực câu từ vùng biển Phú Quốc, phơi khô tự nhiên. Thân mực dày, thịt ngọt, dai vừa phải, khi nướng tỏa mùi thơm hấp dẫn đặc trưng của mực khô.
🍽️ Cách dùng:
• Nướng than hoặc lò, đập dập, xé sợi, chấm tương ớt hoặc mayonnaise
• Ngâm mềm rồi xào hành, cần tây hoặc xào chua ngọt
• Thêm vào nồi nước dùng để tăng vị ngọt
• Nhâm nhi cùng bia với bạn bè
• Mẹo: nướng lửa vừa, trở đều tay để mực không bị cháy
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Quà biếu, món nhắm bia dịp tụ họp, người yêu thích hải sản khô Việt Nam.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 500g
• Loại sản phẩm: Mực khô
• Xuất xứ: Phú Quốc, Kiên Giang, Việt Nam', mo_ta_en='Phu Quoc line-caught dried squid is made from fresh squid caught by line in the waters around Phu Quoc island and then dried. Line-caught squid stays whole and intact, with thick, sweet, fragrant meat. A favorite seafood gift.
🌿 Highlights: Line-caught squid from Phu Quoc, naturally dried. Thick body, sweet meat with a satisfying chew and that irresistible roasted-squid aroma when grilled.
🍽️ How to Enjoy:
• Grill over charcoal or in the oven, pound lightly, tear into strips and dip in sriracha or mayo
• Soak until soft, then stir-fry with onion and celery or in a sweet-and-sour sauce
• Share as a beer snack with friends
• Tip: grill over medium heat and turn often so it doesn''t burn
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Gifting, beer nights and get-togethers, and anyone who loves Vietnamese dried seafood.
ℹ️ Product Info:
• Net weight: 500g (17.6 oz)
• Type: Dried squid
• Origin: Phu Quoc, Kien Giang, Vietnam' WHERE ma_san_pham=5;
UPDATE san_pham SET mo_ta='Tôm rim me là món đặc sản mang phong vị Sài Gòn: tôm được rim cùng nước me đến khi thấm đều, vị chua ngọt đậm đà. Món ăn sẵn tiện lợi, chỉ cần mở ra là có ngay món mặn đưa cơm. Ăn kèm cơm trắng thì cực kỳ hao cơm.
🌿 Đặc điểm nổi bật: Tôm được rim với me theo kiểu Sài Gòn, thấm vị chua của me, ngọt của đường và mặn của nước mắm. Thịt tôm săn, lớp sốt sánh, thơm mùi me.
🍽️ Cách dùng:
• Ăn kèm cơm trắng nóng – cách ngon nhất
• Dùng với cháo trắng hoặc xôi
• Làm đồ nhắm cùng bia
• Hâm nóng nhẹ trong chảo hoặc lò vi sóng nếu thích ăn nóng
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng. Sau khi mở, đậy kín và bảo quản trong ngăn mát tủ lạnh, dùng muỗng sạch, khô khi lấy.
✅ Phù hợp cho: Bữa cơm nhanh, người bận rộn, sinh viên xa nhà, người thích vị chua ngọt Sài Gòn.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Loại sản phẩm: Tôm rim ăn liền
• Xuất xứ: Sài Gòn (TP. Hồ Chí Minh), Việt Nam', mo_ta_en='Saigon tamarind-glazed shrimp (tôm rim me) is shrimp simmered in tamarind sauce until every piece soaks up the rich sweet-and-sour flavor. It comes ready to eat, so you have a savory main dish the moment you open it. Spoon it over steamed white rice and it disappears fast.
🌿 Highlights: Shrimp simmered Saigon-style with tamarind, sugar and fish sauce. Firm shrimp coated in a glossy, tangy-sweet sauce with a fragrant tamarind note.
🍽️ How to Enjoy:
• Serve over hot steamed rice, the classic way
• Pair with plain rice porridge or sticky rice
• Enjoy as a beer snack
• Warm briefly in a pan or microwave if you prefer it hot
📦 Storage: Keep in a cool, dry place away from sunlight. After opening, close tightly and refrigerate; use a clean, dry spoon each time.
✅ Great For: Quick meals, busy weeknights, students living away from home and fans of Saigon''s sweet-and-sour flavors.
ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Type: Ready-to-eat glazed shrimp
• Origin: Saigon (Ho Chi Minh City), Vietnam' WHERE ma_san_pham=6;
UPDATE san_pham SET mo_ta='Xoài sấy dẻo Cam Ranh được làm từ xoài cát Hòa Lộc chín mọng, một trong những giống xoài nổi tiếng thơm ngon nhất Việt Nam. Từng lát xoài sấy giữ độ dẻo mềm, màu vàng đẹp và vị ngọt thơm tự nhiên. Sản phẩm không thêm đường, không phụ gia, giữ trọn hương vị của trái xoài.
🌿 Đặc điểm nổi bật: Xoài cát Hòa Lộc chín, cắt lát và sấy dẻo. Vị ngọt thanh tự nhiên pha chút chua nhẹ, thơm mùi xoài chín, miếng xoài mềm dẻo dễ ăn.
🍽️ Cách dùng:
• Ăn trực tiếp như món ăn vặt
• Cắt nhỏ trộn sữa chua, granola hoặc yến mạch
• Thêm vào salad hoặc bày đĩa trái cây sấy đãi khách
• Ngâm mềm để làm topping chè hoặc sinh tố
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng. Sau khi mở túi, đóng kín miệng túi hoặc cho vào hộp kín để giữ độ ngon; nên dùng hết trong thời gian ngắn.
✅ Phù hợp cho: Ăn vặt cho cả nhà, hộp quà Tết, người thích món ăn vặt không thêm đường.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Loại sản phẩm: Trái cây sấy
• Xuất xứ: Cam Ranh (Khánh Hòa), Việt Nam', mo_ta_en='Cam Ranh soft dried mango is made from ripe, juicy Hoa Loc mangoes (xoài cát Hòa Lộc), one of Vietnam''s most celebrated mango varieties. Each slice stays soft and chewy with a beautiful golden color and natural sweet aroma. There is no added sugar and no additives, just the pure taste of mango.
🌿 Highlights: Ripe Hoa Loc mango, sliced and dried until soft. Naturally sweet with a light tang, a ripe-mango fragrance and a tender, chewy bite.
🍽️ How to Enjoy:
• Snack on it straight from the bag
• Chop and stir into yogurt, granola or oatmeal
• Add to salads or a dried fruit platter for guests
• Rehydrate to top Vietnamese sweet soups (chè) or smoothies
📦 Storage: Store in a cool, dry place away from sunlight. Once opened, reseal the bag or move it to an airtight container to keep it fresh, and enjoy it within a short time.
✅ Great For: Family snacking, Tet gift boxes and anyone looking for a snack with no added sugar.
ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Type: Dried fruit
• Origin: Cam Ranh (Khanh Hoa), Vietnam' WHERE ma_san_pham=7;
UPDATE san_pham SET mo_ta='Chuối sấy giòn Tiền Giang được làm từ chuối già hương chín mọng của vùng đất Tiền Giang trù phú ven sông Tiền. Những lát chuối giòn tan, ngọt tự nhiên và thơm mùi chuối chín. Đây là món ăn vặt lý tưởng cho cả người lớn lẫn trẻ nhỏ.
🌿 Đặc điểm nổi bật: Chuối già hương chín, thái lát mỏng và chế biến giòn. Vị ngọt tự nhiên của chuối, mùi thơm dịu, độ giòn rụm vui miệng.
🍽️ Cách dùng:
• Ăn trực tiếp như snack
• Rắc lên sữa chua, ngũ cốc hoặc yến mạch buổi sáng
• Mang theo khi đi làm, đi học, đi dã ngoại
• Bày đĩa mứt, hạt và trái cây sấy ngày Tết
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng. Sau khi mở túi, đóng kín miệng túi hoặc cho vào hộp kín để giữ độ ngon; nên dùng hết trong thời gian ngắn.
✅ Phù hợp cho: Ăn vặt hằng ngày, hộp cơm của trẻ, khay mứt Tết, người thích đồ giòn ngọt tự nhiên.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 150g
• Loại sản phẩm: Trái cây sấy
• Xuất xứ: Tiền Giang, Việt Nam', mo_ta_en='Tien Giang crispy banana chips are made from ripe, fragrant bananas (chuối già hương) from Tien Giang, a fertile fruit-growing province along the Tien River. The slices are light, crunchy and naturally sweet with a ripe banana aroma. A perfect snack for kids and adults alike.
🌿 Highlights: Ripe bananas, thinly sliced and made crispy. Natural banana sweetness, a gentle aroma and a satisfying crunch.
🍽️ How to Enjoy:
• Snack on them straight from the bag
• Sprinkle over yogurt, cereal or oatmeal
• Pack for work, school or picnics
• Add to a Tet tray of candied fruits, nuts and dried fruit
📦 Storage: Store in a cool, dry place away from sunlight. Once opened, reseal the bag or move it to an airtight container to keep it fresh, and enjoy it within a short time.
✅ Great For: Everyday snacking, kids'' lunch boxes, Tet candy trays and anyone who loves naturally sweet crunchy treats.
ℹ️ Product Info:
• Net weight: 150g (5.3 oz)
• Type: Dried fruit
• Origin: Tien Giang, Vietnam' WHERE ma_san_pham=8;
UPDATE san_pham SET mo_ta='Mít sấy giòn Đồng Nai được làm từ mít nghệ chín, loại mít múi vàng, dày và thơm. Mít được sấy bằng phương pháp sấy chân không nên giữ được màu vàng, mùi thơm đặc trưng và độ giòn rụm mà không có cảm giác dầu mỡ. Món ăn vặt quen thuộc, ai cũng dễ thích.
🌿 Đặc điểm nổi bật: Mít nghệ chín vùng Đồng Nai, sấy chân không. Miếng mít giòn xốp, ngọt tự nhiên, mùi thơm mít chín đặc trưng, không ngấy dầu.
🍽️ Cách dùng:
• Ăn trực tiếp như snack
• Kết hợp cùng các loại trái cây sấy, hạt trong khay đãi khách
• Rắc lên sữa chua, kem hoặc ngũ cốc
• Mang theo khi đi du lịch, dã ngoại
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng. Sau khi mở túi, đóng kín miệng túi hoặc cho vào hộp kín để giữ độ ngon; nên dùng hết trong thời gian ngắn.
✅ Phù hợp cho: Ăn vặt cả gia đình, khay bánh mứt Tết, quà tặng nhỏ, văn phòng.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 180g
• Loại sản phẩm: Trái cây sấy
• Xuất xứ: Đồng Nai, Việt Nam', mo_ta_en='Dong Nai crispy jackfruit chips are made from ripe golden jackfruit (mít nghệ), known for thick, fragrant pods. Vacuum-drying keeps the golden color, signature aroma and crunch without a greasy feel. A familiar snack that almost everyone loves.
🌿 Highlights: Ripe Dong Nai jackfruit, vacuum-dried. Light, crunchy pieces with natural sweetness and that unmistakable ripe-jackfruit fragrance, never oily.
🍽️ How to Enjoy:
• Snack on them straight from the bag
• Mix with other dried fruits and nuts on a party tray
• Sprinkle over yogurt, ice cream or cereal
• Take along on trips and picnics
📦 Storage: Store in a cool, dry place away from sunlight. Once opened, reseal the bag or move it to an airtight container to keep it fresh, and enjoy it within a short time.
✅ Great For: Family snacking, Tet treat trays, small gifts and the office snack drawer.
ℹ️ Product Info:
• Net weight: 180g (6.3 oz)
• Type: Dried fruit
• Origin: Dong Nai, Vietnam' WHERE ma_san_pham=9;
UPDATE san_pham SET mo_ta='Mứt dừa non Bến Tre được làm từ cơm dừa non tươi của xứ dừa Bến Tre, sên cùng đường phèn đến khi dẻo và thấm ngọt. Từng sợi mứt dẻo mềm, ngọt dịu và béo thơm mùi dừa. Đây là món mứt không thể thiếu trên khay bánh kẹo ngày Tết của người Việt.
🌿 Đặc điểm nổi bật: Cơm dừa non Bến Tre sên với đường phèn theo cách làm truyền thống. Miếng mứt mềm dẻo, ngọt thanh của đường phèn, béo và thơm vị dừa tươi.
🍽️ Cách dùng:
• Bày khay mứt Tết đãi khách cùng hạt dưa, mứt gừng, mứt sen
• Nhâm nhi cùng trà nóng, đặc biệt là trà sen hoặc trà xanh
• Ăn vặt ngọt sau bữa cơm
• Cắt nhỏ làm topping cho chè hoặc kem
📦 Bảo quản: Đậy kín, để nơi khô ráo, thoáng mát, tránh ánh nắng. Sau khi mở nên cất ngăn mát tủ lạnh để mứt giữ độ dẻo và hương thơm lâu hơn.
✅ Phù hợp cho: Khay bánh mứt ngày Tết, quà biếu, tiếp khách, người nhớ hương vị Tết quê nhà.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Loại sản phẩm: Bánh mứt
• Xuất xứ: Bến Tre, Việt Nam', mo_ta_en='Ben Tre young coconut candy (mứt dừa non) is made from tender young coconut from Ben Tre, Vietnam''s coconut capital, slow-cooked with rock sugar until soft and sweet. Each strip is soft, gently sweet and rich with coconut flavor. It is a must-have on the Vietnamese Tet candy tray.
🌿 Highlights: Young Ben Tre coconut cooked down with rock sugar the traditional way. Soft and chewy, with the clean sweetness of rock sugar and the creamy aroma of fresh coconut.
🍽️ How to Enjoy:
• Set out on a Tet candy tray with roasted seeds, candied ginger and lotus seeds
• Enjoy with hot tea, especially lotus or green tea
• Have a piece as a sweet treat after dinner
• Chop and use as a topping for chè or ice cream
📦 Storage: Keep sealed in a cool, dry place away from sunlight. After opening, refrigerate to keep it soft and fragrant longer.
✅ Great For: Tet candy trays, gifts, welcoming guests and anyone who misses the taste of Tet back home.
ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Type: Traditional candied treat (mứt)
• Origin: Ben Tre, Vietnam' WHERE ma_san_pham=10;
UPDATE san_pham SET mo_ta='Trà sen Tây Hồ là loại trà ướp hương nổi tiếng của Hà Nội, được làm bằng cách ướp trà móc câu thượng hạng với hoa sen tươi. Hương sen thanh tao quyện cùng vị trà xanh ngọt dịu, mang lại một chén trà thư thái. Từ lâu, trà sen đã gắn liền với nét thanh lịch của người Hà Nội.
🌿 Đặc điểm nổi bật: Trà móc câu thượng hạng được ướp cùng hoa sen tươi theo cách truyền thống. Nước trà xanh trong, hương sen dịu nhẹ, vị chát nhẹ rồi ngọt hậu.
🍽️ Cách dùng:
• Tráng ấm bằng nước sôi, cho khoảng 1–2 thìa trà vào ấm
• Pha với nước nóng khoảng 85–90°C, hãm 1–2 phút rồi rót thưởng thức
• Có thể pha thêm 2–3 nước tiếp theo
• Dùng cùng mứt dừa, mứt sen hoặc bánh đậu xanh
📦 Bảo quản: Đóng kín sau khi dùng, để nơi khô ráo, thoáng mát, tránh ánh nắng và tránh để gần các thực phẩm có mùi mạnh để giữ hương sen.
✅ Phù hợp cho: Quà biếu trang nhã, tiếp khách ngày Tết, thưởng trà mỗi sáng, người yêu văn hóa trà Việt.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 100g
• Loại sản phẩm: Trà
• Xuất xứ: Hồ Tây (Hà Nội), Việt Nam', mo_ta_en='Tay Ho lotus tea (trà sen Tây Hồ) is Hanoi''s famous scented tea, made by infusing premium Moc Cau green tea with fresh lotus flowers. The delicate lotus fragrance blends with the gentle sweetness of green tea for a calm, relaxing cup. Lotus tea has long been a symbol of Hanoi''s refined tea culture.
🌿 Highlights: Premium Moc Cau green tea scented with fresh lotus flowers the traditional way. Clear green-gold liquor, a soft floral aroma, light astringency and a sweet finish.
🍽️ How to Enjoy:
• Rinse the teapot with boiling water, then add 1–2 teaspoons of tea
• Brew with water around 185–195°F (85–90°C) for 1–2 minutes and pour
• Re-steep for 2–3 more infusions
• Pair with coconut candy, candied lotus seeds or mung bean cakes
📦 Storage: Reseal after each use and keep in a cool, dry place away from sunlight and strong-smelling foods to preserve the lotus aroma.
✅ Great For: Elegant gifts, serving guests during Tet, a morning tea ritual and lovers of Vietnamese tea culture.
ℹ️ Product Info:
• Net weight: 100g (3.5 oz)
• Type: Tea
• Origin: West Lake (Tay Ho), Hanoi, Vietnam' WHERE ma_san_pham=11;
UPDATE san_pham SET mo_ta='Bánh tráng mè Tây Ninh là đặc sản của vùng đất nổi tiếng với nghề làm bánh tráng. Bánh được tráng từ bột gạo, rắc mè, giòn tan và thơm lừng mùi mè rang. Có thể ăn liền như món ăn vặt hoặc dùng để cuốn thịt, rau sống đều ngon.
🌿 Đặc điểm nổi bật: Bánh tráng làm từ gạo, điểm mè theo kiểu truyền thống Tây Ninh. Giòn tan, thơm mùi mè rang, vị gạo mộc mạc dễ ăn.
🍽️ Cách dùng:
• Ăn liền như snack, hoặc nướng sơ trên lửa cho phồng giòn hơn
• Bẻ miếng xúc gỏi, gỏi hến hoặc gỏi xoài
• Nhúng nước cho mềm để cuốn thịt heo luộc, rau sống, chấm mắm nêm hoặc nước mắm
• Ăn kèm chè hoặc nhâm nhi cùng trà
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ẩm. Sau khi mở, gói kín bánh trong túi để bánh không bị ỉu hoặc mềm.
✅ Phù hợp cho: Ăn vặt, tiệc cuốn gia đình, người nhớ món quê Tây Ninh.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Loại sản phẩm: Bánh tráng
• Xuất xứ: Tây Ninh, Việt Nam', mo_ta_en='Tay Ninh sesame rice crackers (bánh tráng mè) come from a province famous for its rice paper craft. Made from rice and sprinkled with sesame seeds, they are crispy and fragrant with toasted sesame. Enjoy them as a snack or use them to wrap meat and fresh herbs.
🌿 Highlights: Rice paper with sesame seeds, made the traditional Tay Ninh way. Crispy, nutty with toasted sesame and a simple, wholesome rice flavor.
🍽️ How to Enjoy:
• Snack on them as is, or toast briefly over a flame to puff them up
• Break into pieces to scoop up salads, like clam or green mango salad
• Dip in water to soften and wrap boiled pork and fresh herbs, served with fish sauce dip
• Enjoy alongside chè or with a cup of tea
📦 Storage: Store in a cool, dry place away from humidity. After opening, keep tightly wrapped so they stay crisp.
✅ Great For: Snacking, family roll-your-own dinners and anyone who misses the flavors of Tay Ninh.
ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Type: Rice paper / rice crackers
• Origin: Tay Ninh, Vietnam' WHERE ma_san_pham=12;
UPDATE san_pham SET mo_ta='Nước mắm Phú Quốc 40 độ đạm là loại nước mắm cốt đặc biệt, được ủ từ cá cơm tươi theo truyền thống lâu đời của đảo Phú Quốc. Nước mắm có màu cánh gián đậm, mùi thơm nồng đặc trưng và vị ngọt hậu tự nhiên từ cá. Đây là gia vị linh hồn trong căn bếp Việt.
🌿 Đặc điểm nổi bật: Nước mắm cốt 40 độ đạm, ủ từ cá cơm tươi. Màu cánh gián đậm, đạm cao nên vị đậm đà, mặn rồi ngọt hậu, mùi thơm nồng đặc trưng của mắm Phú Quốc.
🍽️ Cách dùng:
• Pha nước mắm chấm chua ngọt với tỏi, ớt, chanh, đường cho bún, chả giò, cơm tấm
• Nêm canh, kho cá, kho thịt, xào rau
• Ướp thịt nướng, sườn nướng
• Chấm trực tiếp với thịt luộc, trứng luộc hoặc rau luộc
• Mẹo: nước mắm đạm cao rất đậm, chỉ cần dùng lượng ít
📦 Bảo quản: Đậy kín nắp sau khi dùng, để nơi thoáng mát, tránh ánh nắng trực tiếp. Khi trời lạnh có thể thấy ít tinh thể muối lắng ở đáy chai – đây là hiện tượng tự nhiên của nước mắm.
✅ Phù hợp cho: Mọi căn bếp Việt, người nấu ăn kỹ tính, quà biếu đặc sản Phú Quốc.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 500ml
• Loại sản phẩm: Nước mắm
• Xuất xứ: Phú Quốc, Kiên Giang, Việt Nam', mo_ta_en='Phu Quoc 40N fish sauce is a special first-press fish sauce rated 40 degrees of protein (40N), fermented from fresh anchovies. It has a deep amber color, a bold, distinctive aroma and a naturally sweet finish from the fish. It is the soul of the Vietnamese kitchen.
🌿 Highlights: First-press fish sauce at 40N, fermented from fresh anchovies. Deep amber color, high protein for a rich, savory taste that finishes sweet, with the signature Phu Quoc aroma.
🍽️ How to Enjoy:
• Mix nước chấm dipping sauce with garlic, chili, lime and sugar for vermicelli bowls, egg rolls and broken rice
• Season soups, braised fish or pork, and stir-fries
• Marinate grilled meats and pork ribs
• Tip: high-protein fish sauce is intense, so a little goes a long way
📦 Storage: Cap tightly and keep in a cool place away from direct sunlight. In cold weather a few salt crystals may settle at the bottom; this is natural.
✅ Great For: Every Vietnamese kitchen, serious home cooks and Phu Quoc specialty gifts.
ℹ️ Product Info:
• Net volume: 500ml (16.9 fl oz)
• Type: Fish sauce
• Origin: Phu Quoc, Kien Giang, Vietnam' WHERE ma_san_pham=13;
UPDATE san_pham SET mo_ta='Muối tôm Tây Ninh chính hiệu là món gia vị nổi tiếng của vùng đất Tây Ninh, được làm từ tôm khô xay nhuyễn trộn với muối và ớt hiểm. Muối có vị mặn, cay nồng, thơm mùi tôm đặc trưng. Chấm trái cây hay rắc lên cơm đều tuyệt vời.
🌿 Đặc điểm nổi bật: Tôm khô xay nhuyễn cùng ớt hiểm và muối theo kiểu Tây Ninh. Vị mặn cay đậm đà, hậu ngọt và thơm mùi tôm.
🍽️ Cách dùng:
• Chấm trái cây chua: xoài xanh, cóc, ổi, me, dứa
• Trộn bánh tráng – món bánh tráng trộn quen thuộc
• Rắc lên cơm trắng nóng hoặc cơm chiên
• Chấm trứng cút luộc, khoai luộc
📦 Bảo quản: Đậy kín nắp sau khi dùng, để nơi khô ráo, thoáng mát. Dùng muỗng khô, sạch để muối không bị ẩm vón cục.
✅ Phù hợp cho: Ăn vặt cùng bạn bè, người mê trái cây chấm muối, người nhớ hương vị tuổi học trò.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 150g
• Loại sản phẩm: Gia vị
• Xuất xứ: Tây Ninh, Việt Nam', mo_ta_en='Authentic Tay Ninh shrimp salt (muối tôm) is the province''s famous seasoning, made from finely ground dried shrimp mixed with salt and bird''s eye chili. It is salty, fiery and full of savory shrimp aroma. Wonderful for dipping fruit or sprinkling over rice.
🌿 Highlights: Ground dried shrimp, bird''s eye chili and salt, made the Tay Ninh way. Bold salty heat, a savory-sweet finish and shrimp fragrance.
🍽️ How to Enjoy:
• Dip sour fruits: green mango, ambarella, guava, tamarind, pineapple
• Toss with rice paper strips to make bánh tráng trộn, a favorite Vietnamese street snack
• Sprinkle over hot rice or fried rice
• Dip boiled quail eggs or sweet potatoes
📦 Storage: Close tightly after use and keep in a cool, dry place. Use a clean, dry spoon so the salt doesn''t clump.
✅ Great For: Snacking with friends, fans of fruit with chili salt and anyone nostalgic for Vietnamese school-day snacks.
ℹ️ Product Info:
• Net weight: 150g (5.3 oz)
• Type: Seasoning
• Origin: Tay Ninh, Vietnam' WHERE ma_san_pham=14;
UPDATE san_pham SET mo_ta='Sa tế chay Đà Nẵng được làm từ ớt, tỏi, sả và các gia vị tự nhiên, mang vị cay thơm đặc trưng của miền Trung. Sản phẩm không dùng dầu cọ và phù hợp với người ăn chay. Chỉ một muỗng nhỏ là món ăn thêm đậm đà, nồng ấm.
🌿 Đặc điểm nổi bật: Ớt, tỏi, sả và gia vị tự nhiên theo kiểu sa tế miền Trung. Vị cay nồng, thơm mùi sả tỏi, màu đỏ đẹp; không dầu cọ, phù hợp ăn chay.
🍽️ Cách dùng:
• Thêm vào tô bún, phở, mì Quảng, hủ tiếu chay hoặc mặn
• Làm nước chấm cho lẩu, đồ nướng, đậu hũ chiên
• Xào cùng nấm, đậu hũ, rau củ cho món chay đậm vị
• Ướp đồ nướng chay hoặc thịt nướng
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng. Sau khi mở, đậy kín và bảo quản trong ngăn mát tủ lạnh, dùng muỗng sạch, khô khi lấy.
✅ Phù hợp cho: Người ăn chay, ngày rằm mùng một, người mê vị cay, bếp gia đình.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Loại sản phẩm: Gia vị chay
• Xuất xứ: Đà Nẵng, Việt Nam', mo_ta_en='Da Nang vegetarian chili sate (sa tế chay) is made from chili, garlic, lemongrass and natural spices, with the signature heat and aroma of Central Vietnam. It contains no palm oil and is suitable for vegetarians. Just a small spoonful adds bold, warming flavor to any dish.
🌿 Highlights: Chili, garlic, lemongrass and natural spices in the Central Vietnamese sate style. Fiery and aromatic with lemongrass and garlic and a vibrant red color; no palm oil and vegetarian-friendly.
🍽️ How to Enjoy:
• Stir into pho, bun, mi Quang or hu tieu, vegetarian or not
• Use as a dip for hot pot, grilled foods or fried tofu
• Stir-fry with mushrooms, tofu and vegetables for flavorful vegetarian dishes
• Use in marinades for grilled vegetarian dishes or meats
📦 Storage: Keep in a cool, dry place away from sunlight. After opening, close tightly and refrigerate; use a clean, dry spoon each time.
✅ Great For: Vegetarians, Buddhist meatless days, spice lovers and everyday home cooking.
ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Type: Vegetarian condiment
• Origin: Da Nang, Vietnam' WHERE ma_san_pham=15;
UPDATE san_pham SET mo_ta='Khô cá dứa Kiên Giang được làm từ cá dứa – loài cá quý, hiếm của vùng sông nước miền Tây, thịt ngọt và béo. Cá được làm sạch, phơi khô tự nhiên dưới nắng. Đây là một trong những loại khô đặc sản được ưa chuộng nhất miền Tây, thường được chọn làm quà biếu.
🌿 Đặc điểm nổi bật: Cá dứa vùng Kiên Giang, phơi nắng tự nhiên theo cách truyền thống. Thịt dày, béo ngậy, ngọt đậm, khi chiên hay nướng có mùi thơm rất hấp dẫn.
🍽️ Cách dùng:
• Chiên vàng, ăn kèm cơm trắng nóng và dưa leo
• Nướng than, xé nhỏ chấm tương ớt hoặc nước mắm me
• Trộn gỏi xoài xanh với khô cá dứa nướng xé
• Làm món nhắm cùng bia
• Mẹo: chiên lửa nhỏ vì thịt cá béo, dễ cháy cạnh
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Quà biếu đặc sản, mâm cơm ngày Tết, người sành ăn khô miền Tây.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 400g
• Loại sản phẩm: Cá khô
• Xuất xứ: Kiên Giang, Việt Nam', mo_ta_en='Kien Giang dried ca dua, sometimes called "pineapple fish," is made from a prized and hard-to-find fish of the Mekong Delta waterways, known for sweet, rich meat. The fish is cleaned and naturally sun-dried. It is one of the Mekong Delta''s most sought-after dried specialties and a popular gift.
🌿 Highlights: Ca dua from Kien Giang, sun-dried the traditional way. Thick, rich, buttery flesh with deep natural sweetness and a mouthwatering aroma when fried or grilled.
🍽️ How to Enjoy:
• Pan-fry until golden and serve with hot rice and cucumber
• Grill over charcoal, shred and dip in chili sauce or tamarind fish sauce
• Toss shredded grilled fish into green mango salad
• Tip: fry over low heat since the rich flesh browns quickly
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Specialty gifts, Tet family meals and connoisseurs of Mekong Delta dried fish.
ℹ️ Product Info:
• Net weight: 400g (14.1 oz)
• Type: Dried fish
• Origin: Kien Giang, Vietnam' WHERE ma_san_pham=16;
UPDATE san_pham SET mo_ta='Khô cá kèo Cà Mau được làm từ cá kèo – loài cá đặc trưng của vùng đồng bằng sông Cửu Long. Cá tươi được làm sạch và phơi nắng tự nhiên. Khô cá kèo có vị đậm đà, xương giòn có thể ăn được, là món ăn dân dã gắn liền với ký ức miền Tây.
🌿 Đặc điểm nổi bật: Cá kèo tươi vùng Cà Mau, phơi nắng tự nhiên. Con cá nhỏ, thịt đậm vị, khi chiên giòn có thể ăn cả xương, thơm và rất đưa cơm.
🍽️ Cách dùng:
• Chiên giòn ăn kèm cơm trắng và nước mắm tỏi ớt
• Nướng than, chấm nước mắm me hoặc tương ớt
• Ăn kèm cháo trắng
• Làm món nhắm cùng bia
• Mẹo: rửa nhanh, để ráo rồi chiên lửa vừa cho giòn đều
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Bữa cơm gia đình, đồ nhắm dân dã, người nhớ món quê miền Tây.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Loại sản phẩm: Cá khô
• Xuất xứ: Cà Mau, Việt Nam', mo_ta_en='Ca Mau dried goby (khô cá kèo) is made from ca keo, a signature fish of the Mekong Delta. The fresh fish is cleaned and naturally sun-dried. It has a rich, savory flavor and crunchy bones you can eat, a rustic dish full of Mekong Delta memories.
🌿 Highlights: Fresh Ca Mau goby, sun-dried. Small fish with a deep savory flavor; fried crispy, the bones are edible, fragrant and perfect with rice.
🍽️ How to Enjoy:
• Fry crispy and serve with rice and garlic chili fish sauce
• Grill over charcoal and dip in tamarind fish sauce or chili sauce
• Pair with plain rice porridge
• Enjoy as a beer snack
• Tip: rinse quickly, pat dry and fry over medium heat for even crispness
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Family meals, rustic drinking snacks and anyone who misses home-style Mekong Delta food.
ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Type: Dried fish
• Origin: Ca Mau, Vietnam' WHERE ma_san_pham=17;
UPDATE san_pham SET mo_ta='Khô cá chạch đồng là đặc sản miền Tây, được làm từ cá chạch sống ở ruộng đồng, kênh rạch. Cá được làm sạch và phơi khô. Thịt cá ngọt thanh, ít xương, đặc biệt ngon khi nướng trên lửa than hoặc chiên giòn.
🌿 Đặc điểm nổi bật: Cá chạch đồng miền Tây, phơi khô theo cách truyền thống. Thân cá dài, thịt ngọt thanh, ít xương, khi nướng tỏa mùi thơm đặc trưng.
🍽️ Cách dùng:
• Nướng lửa than, chấm nước mắm me hoặc muối ớt
• Chiên giòn ăn kèm cơm trắng và rau sống
• Ăn kèm cháo trắng
• Làm món nhắm cùng bia rượu
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Bữa cơm gia đình, món nhắm, người yêu ẩm thực đồng quê miền Tây.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 250g
• Loại sản phẩm: Cá khô
• Xuất xứ: Miền Tây, Việt Nam', mo_ta_en='Dried field loach (khô cá chạch đồng) is a Mekong Delta specialty made from loach that live in rice paddies and canals. The fish is cleaned and dried. The meat is delicately sweet with few bones, especially good grilled over charcoal or fried until crispy.
🌿 Highlights: Mekong Delta field loach, dried the traditional way. Long, slender fish with delicately sweet meat, few bones and a lovely aroma when grilled.
🍽️ How to Enjoy:
• Grill over charcoal and dip in tamarind fish sauce or chili salt
• Fry crispy and serve with rice and fresh greens
• Pair with plain rice porridge
• Enjoy as a drinking snack
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Family meals, drinking snacks and fans of countryside Mekong Delta cooking.
ℹ️ Product Info:
• Net weight: 250g (8.8 oz)
• Type: Dried fish
• Origin: Mekong Delta, Vietnam' WHERE ma_san_pham=18;
UPDATE san_pham SET mo_ta='Khô cá nục Bình Định được làm từ cá nục biển vùng duyên hải miền Trung, phơi khô theo phương pháp truyền thống. Khô có vị mặn ngọt cân bằng, thịt chắc, thơm. Kho tiêu hay chiên đều đưa cơm, là món quen thuộc trong bữa cơm người miền Trung.
🌿 Đặc điểm nổi bật: Cá nục biển Bình Định, phơi khô truyền thống. Thịt chắc, vị mặn ngọt hài hòa, chiên hay kho đều dậy mùi thơm cá biển.
🍽️ Cách dùng:
• Kho tiêu với nước mắm, đường, hành tỏi, ăn cùng cơm trắng
• Chiên giòn chấm nước mắm tỏi ớt
• Nướng, xé nhỏ ăn kèm cháo trắng
• Rim cà chua cho bữa cơm đậm vị miền Trung
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Bữa cơm hằng ngày, người nhớ món quê miền Trung, gia đình thích khô biển.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Loại sản phẩm: Cá khô
• Xuất xứ: Bình Định, Việt Nam', mo_ta_en='Binh Dinh dried scad (khô cá nục) is made from scad caught off the coast of Central Vietnam and dried the traditional way. It has a balanced salty-sweet flavor and firm, savory meat. Braised with black pepper or fried, it is an everyday favorite on Central Vietnamese tables.
🌿 Highlights: Binh Dinh sea scad, traditionally dried. Firm flesh, a balanced salty-sweet taste and a clean ocean-fish aroma whether fried or braised.
🍽️ How to Enjoy:
• Braise with black pepper, fish sauce, sugar, shallots and garlic, then serve with rice
• Fry crispy and dip in garlic chili fish sauce
• Grill, shred and serve with rice porridge
• Simmer in tomato sauce for a hearty Central-style meal
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Everyday meals, anyone missing Central Vietnamese home cooking and families who love dried sea fish.
ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Type: Dried fish
• Origin: Binh Dinh, Vietnam' WHERE ma_san_pham=19;
UPDATE san_pham SET mo_ta='Khô cá cơm Phan Thiết được làm từ cá cơm – loại cá nhỏ của vùng biển Phan Thiết, cũng chính là nguyên liệu làm nên nước mắm Phan Thiết nổi tiếng. Cá được phơi khô, giữ vị ngọt tự nhiên và mùi thơm của cá biển. Món khô nhỏ gọn, dễ chế biến, rất hợp với bữa cơm gia đình.
🌿 Đặc điểm nổi bật: Cá cơm biển Phan Thiết phơi khô. Con cá nhỏ, thịt ngọt, khi rang lên giòn và thơm, dễ ăn cả con.
🍽️ Cách dùng:
• Rang muối hoặc rang tỏi ớt cho giòn, ăn kèm cơm trắng
• Ăn kèm cháo trắng nóng – cách ăn dân dã quen thuộc
• Rim mặn ngọt với nước mắm, đường, tiêu
• Rang giòn làm đồ nhắm cùng bia
• Mẹo: rửa nhanh, để thật ráo rồi rang lửa nhỏ để cá giòn đều
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Bữa cơm hằng ngày, bữa sáng với cháo, người thích món khô biển dân dã.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Loại sản phẩm: Cá khô
• Xuất xứ: Phan Thiết (Bình Thuận), Việt Nam', mo_ta_en='Phan Thiet dried anchovies (khô cá cơm) are small sea fish from the waters off Phan Thiet, the same fish behind the region''s famous fish sauce. They are dried to keep their natural sweetness and ocean aroma. Small, easy to cook and perfect for everyday family meals.
🌿 Highlights: Phan Thiet sea anchovies, dried. Tiny fish with sweet meat that turns crisp and fragrant when pan-roasted, easy to eat whole.
🍽️ How to Enjoy:
• Pan-roast with salt, or with garlic and chili, until crispy and serve with rice
• Pair with hot plain rice porridge, a simple Vietnamese classic
• Simmer in a sweet-savory glaze of fish sauce, sugar and black pepper
• Tip: rinse quickly, dry well and roast over low heat for even crispness
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Everyday meals, porridge breakfasts and fans of rustic dried seafood.
ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Type: Dried fish
• Origin: Phan Thiet (Binh Thuan), Vietnam' WHERE ma_san_pham=20;
UPDATE san_pham SET mo_ta='Khô cá thu Đà Nẵng được làm từ cá thu – loài cá biển thịt chắc, vị ngọt tự nhiên của vùng biển miền Trung. Cá được cắt lát và phơi khô, dù phơi một nắng hay hai nắng đều giữ được hương vị tươi ngon. Đây là loại khô cao cấp, thích hợp cả cho bữa cơm gia đình lẫn làm quà biếu.
🌿 Đặc điểm nổi bật: Cá thu biển miền Trung, phơi khô theo cách truyền thống. Thịt cá dày, chắc, ít xương dăm, vị ngọt đậm và béo nhẹ, chiên lên thơm lừng.
🍽️ Cách dùng:
• Chiên vàng hai mặt, ăn kèm cơm trắng và nước mắm tỏi ớt
• Nướng than hoặc lò, chấm tương ớt
• Kho tiêu hoặc kho cà chua đưa cơm
• Ăn kèm cháo trắng
• Mẹo: chiên lửa vừa, đậy nắp để thịt cá chín mềm bên trong
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Quà biếu, bữa cơm gia đình, người thích cá biển thịt chắc.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 500g
• Loại sản phẩm: Cá khô
• Xuất xứ: Đà Nẵng, Việt Nam', mo_ta_en='Da Nang dried mackerel (khô cá thu) is made from mackerel, a firm-fleshed, naturally sweet sea fish from the Central Vietnam coast. The fish is sliced and dried; whether lightly or fully dried, it keeps its fresh, delicious flavor. A premium dried fish for family meals and gifting alike.
🌿 Highlights: Central Vietnam mackerel, traditionally dried. Thick, firm flesh with few small bones, deep natural sweetness, a light richness and a wonderful aroma when fried.
🍽️ How to Enjoy:
• Pan-fry until golden on both sides and serve with rice and garlic chili fish sauce
• Grill over charcoal or in the oven and dip in chili sauce
• Braise with black pepper or tomatoes to serve over rice
• Tip: fry over medium heat with a lid so the inside stays tender
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Gifting, family meals and lovers of firm, meaty sea fish.
ℹ️ Product Info:
• Net weight: 500g (17.6 oz)
• Type: Dried fish
• Origin: Da Nang, Vietnam' WHERE ma_san_pham=21;
UPDATE san_pham SET mo_ta='Khô cá ngát là đặc sản của vùng sông Tiền, được làm từ cá ngát – loài cá da trơn có thịt dày, vị ngọt thanh. Cá được làm sạch và phơi khô theo cách truyền thống miền Tây. Món khô này đặc biệt hợp để nướng hoặc làm gỏi, mang hương vị đậm chất sông nước.
🌿 Đặc điểm nổi bật: Cá ngát sông Tiền phơi khô truyền thống. Thịt dày, ngọt thanh, ít xương, khi nướng thơm và xé sợi rất ngon.
🍽️ Cách dùng:
• Nướng than, xé sợi trộn gỏi xoài hoặc gỏi bắp cải
• Nướng chấm tương ớt hoặc nước mắm me
• Chiên giòn ăn kèm cơm trắng
• Làm món nhắm cùng bia
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Bữa cơm gia đình, tiệc nhậu cuối tuần, người yêu đặc sản miền Tây.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 400g
• Loại sản phẩm: Cá khô
• Xuất xứ: Sông Tiền (miền Tây), Việt Nam', mo_ta_en='Dried ca ngat (khô cá ngát) is a specialty of the Tien River region, made from ca ngat, a catfish with thick, delicately sweet meat. The fish is cleaned and dried the traditional Mekong Delta way. It is especially good grilled or shredded into salads, with a true river-country flavor.
🌿 Highlights: Tien River catfish, traditionally dried. Thick, delicately sweet meat with few bones that shreds beautifully after grilling.
🍽️ How to Enjoy:
• Grill over charcoal, shred and toss into green mango or cabbage salad
• Grill and dip in chili sauce or tamarind fish sauce
• Fry crispy and serve with steamed rice
• Serve as a beer snack
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Family meals, weekend get-togethers and fans of Mekong Delta specialties.
ℹ️ Product Info:
• Net weight: 400g (14.1 oz)
• Type: Dried fish
• Origin: Tien River, Mekong Delta, Vietnam' WHERE ma_san_pham=22;
UPDATE san_pham SET mo_ta='Khô cá thiểu Trà Vinh là đặc sản ít nơi có, được làm từ cá thiểu tươi rồi phơi khô. Miếng khô mỏng nhưng vị rất đậm đà, chiên giòn lên thơm ngon khó cưỡng. Đây là món khô dân dã mà người miền Tây xa quê thường nhớ đến.
🌿 Đặc điểm nổi bật: Cá thiểu Trà Vinh phơi khô. Miếng cá mỏng, vị đậm, khi chiên giòn rụm và dậy mùi thơm.
🍽️ Cách dùng:
• Chiên giòn ăn kèm cơm trắng nóng
• Chấm nước mắm tỏi ớt chua ngọt
• Ăn kèm cháo trắng
• Làm món nhắm cùng bia
• Mẹo: vì miếng mỏng, chiên lửa nhỏ và nhanh tay để không bị cháy
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Bữa cơm gia đình, món nhắm, người tìm đặc sản hiếm của miền Tây.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 250g
• Loại sản phẩm: Cá khô
• Xuất xứ: Trà Vinh, Việt Nam', mo_ta_en='Tra Vinh dried ca thieu (khô cá thiểu) is a specialty found in few places, made from fresh ca thieu fish and dried. The pieces are thin but full of rich, savory flavor, and they fry up irresistibly crispy. A rustic dish that Mekong Delta natives abroad often miss.
🌿 Highlights: Tra Vinh ca thieu, dried. Thin pieces with a bold, savory flavor that turn crunchy and fragrant when fried.
🍽️ How to Enjoy:
• Fry crispy and serve with hot steamed rice
• Dip in sweet-and-sour garlic chili fish sauce
• Pair with plain rice porridge
• Serve as a beer snack
• Tip: the pieces are thin, so fry quickly over low heat to avoid burning
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Family meals, drinking snacks and anyone hunting for rare Mekong Delta specialties.
ℹ️ Product Info:
• Net weight: 250g (8.8 oz)
• Type: Dried fish
• Origin: Tra Vinh, Vietnam' WHERE ma_san_pham=23;
UPDATE san_pham SET mo_ta='Khô cá lóc một nắng là cá lóc chỉ phơi nhẹ trong một nắng để giữ lại độ ẩm tự nhiên. Nhờ vậy thịt cá mềm hơn khô thường, ngọt và ít mặn, rất hợp để nướng hoặc hấp. Đây là món đặc sản miền Tây được nhiều gia đình chọn làm quà.
🌿 Đặc điểm nổi bật: Cá lóc phơi một nắng theo cách miền Tây. Thịt mềm, ẩm, ngọt tự nhiên, vị mặn nhẹ, khi nướng thơm mà không bị khô cứng.
🍽️ Cách dùng:
• Nướng than hoặc nồi chiên không dầu, chấm nước mắm me hoặc tương ớt
• Hấp gừng, sả ăn kèm cơm
• Chiên vàng ăn cùng cơm trắng và rau sống
• Xé nhỏ cuốn bánh tráng với rau thơm
📦 Bảo quản: Vì phơi nhẹ nên còn độ ẩm tự nhiên: hãy cất ngăn đông hoặc ngăn mát tủ lạnh ngay khi nhận hàng, để trong túi kín. Rã đông trong ngăn mát trước khi chế biến.
✅ Phù hợp cho: Quà biếu, bữa cơm gia đình, người thích khô mềm, ít mặn.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 500g
• Loại sản phẩm: Cá khô một nắng
• Xuất xứ: Miền Tây, Việt Nam', mo_ta_en='Lightly sun-dried snakehead fish (khô cá lóc một nắng) is dried for just one day in the sun so it keeps its natural moisture. The meat stays softer, sweeter and less salty than fully dried fish, ideal for grilling or steaming. A Mekong Delta specialty many families choose as a gift.
🌿 Highlights: Snakehead dried for a single day of sun, Mekong Delta style. Soft, moist flesh, natural sweetness and light saltiness; it stays tender when grilled.
🍽️ How to Enjoy:
• Grill over charcoal or in an air fryer and dip in tamarind fish sauce or chili sauce
• Steam with ginger and lemongrass and serve with rice
• Pan-fry until golden and serve with rice and fresh greens
• Shred and wrap in rice paper with fresh herbs
📦 Storage: Because it is only lightly dried and still holds some moisture, put it in the freezer or fridge as soon as it arrives, in a sealed bag. Thaw in the fridge before cooking.
✅ Great For: Gifting, family meals and anyone who prefers softer, less salty dried fish.
ℹ️ Product Info:
• Net weight: 500g (17.6 oz)
• Type: Lightly sun-dried fish
• Origin: Mekong Delta, Vietnam' WHERE ma_san_pham=24;
UPDATE san_pham SET mo_ta='Cá cơm rang muối ớt là món snack hải sản đậm đà: cá cơm được rang giòn cùng muối và ớt. Vị mặn, cay, thơm, giòn tan trong miệng. Mở túi là ăn được ngay, thích hợp làm món ăn vặt hoặc nhâm nhi cùng bia.
🌿 Đặc điểm nổi bật: Cá cơm nhỏ rang giòn với muối và ớt. Giòn rụm, vị mặn cay đậm đà, thơm mùi cá biển rang.
🍽️ Cách dùng:
• Ăn liền như snack
• Nhâm nhi cùng bia khi xem bóng đá, tụ tập bạn bè
• Ăn kèm cơm trắng hoặc cháo trắng
• Rắc lên cơm chiên hoặc xôi cho thêm vị giòn mặn
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng. Sau khi mở, đóng kín miệng túi hoặc cho vào hộp kín để giữ độ giòn.
✅ Phù hợp cho: Ăn vặt, đồ nhắm bia, người thích vị cay mặn, dân văn phòng.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 150g
• Loại sản phẩm: Cá khô ăn liền
• Xuất xứ: Việt Nam', mo_ta_en='Chili salt roasted anchovies (cá cơm rang muối ớt) are a bold seafood snack: small anchovies roasted until crisp with salt and chili. Salty, spicy, fragrant and crunchy in every bite. Ready to eat straight from the bag, great for snacking or with a cold beer.
🌿 Highlights: Small anchovies roasted crisp with salt and chili. Crunchy, boldly salty and spicy, with the aroma of toasted sea fish.
🍽️ How to Enjoy:
• Snack straight from the bag
• Enjoy with beer on game night or with friends
• Serve alongside steamed rice or plain rice porridge
• Sprinkle over fried rice or sticky rice for salty crunch
📦 Storage: Store in a cool, dry place away from sunlight. After opening, reseal the bag or use an airtight container to keep it crunchy.
✅ Great For: Snacking, beer nights, spice lovers and the office snack drawer.
ℹ️ Product Info:
• Net weight: 150g (5.3 oz)
• Type: Ready-to-eat dried fish snack
• Origin: Vietnam' WHERE ma_san_pham=25;
UPDATE san_pham SET mo_ta='Khô cá basa Châu Đốc được làm từ cá basa – loài cá nuôi bè nổi tiếng của An Giang trên dòng sông Hậu. Thịt cá trắng, ít xương, sau khi phơi khô có mùi thơm và vị béo nhẹ. Món khô dễ ăn, dễ chế biến, hợp khẩu vị cả gia đình.
🌿 Đặc điểm nổi bật: Cá basa từ vùng làng bè Châu Đốc, An Giang, phơi khô. Thịt trắng, ít xương, béo nhẹ, khi chiên vàng thơm và mềm.
🍽️ Cách dùng:
• Chiên vàng ăn kèm cơm trắng và nước mắm tỏi ớt
• Nướng, xé nhỏ trộn gỏi xoài
• Kho tiêu hoặc rim mặn ngọt
• Ăn kèm cháo trắng cho bữa sáng
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Bữa cơm gia đình, trẻ em và người lớn tuổi thích cá ít xương.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Loại sản phẩm: Cá khô
• Xuất xứ: Châu Đốc (An Giang), Việt Nam', mo_ta_en='Chau Doc dried basa (khô cá basa) comes from the famous floating fish farms of An Giang on the Hau River. The white meat has few bones and, once dried, a pleasant aroma and gentle richness. Easy to cook and easy to love for the whole family.
🌿 Highlights: Basa from the floating farms of Chau Doc, An Giang, dried. White, mild meat with few bones and a light richness that fries up golden and tender.
🍽️ How to Enjoy:
• Pan-fry until golden and serve with rice and garlic chili fish sauce
• Grill, shred and toss into green mango salad
• Braise with black pepper or simmer in a sweet-savory glaze
• Pair with plain rice porridge for breakfast
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Family meals, and kids or older relatives who prefer fish with few bones.
ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Type: Dried fish
• Origin: Chau Doc (An Giang), Vietnam' WHERE ma_san_pham=26;
UPDATE san_pham SET mo_ta='Khô cá hố Phan Rang được làm từ cá hố – loài cá biển thân dài, thịt trắng và ngọt của vùng biển Ninh Thuận. Cá được phơi dưới nắng gió miền Trung đến khi vàng ươm. Khô cá hố chiên giòn hay nướng đều thơm ngon, rất đưa cơm.
🌿 Đặc điểm nổi bật: Cá hố biển Phan Rang phơi nắng gió. Thịt trắng ngọt, thớ mịn, khi chiên vàng giòn bên ngoài, mềm bên trong.
🍽️ Cách dùng:
• Chiên giòn ăn kèm cơm trắng và nước mắm tỏi ớt
• Nướng than, chấm tương ớt
• Kho tiêu hoặc rim cà chua
• Ăn kèm cháo trắng
• Mẹo: cắt khúc vừa ăn trước khi chiên cho dễ trở mặt
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Bữa cơm gia đình, người nhớ món khô biển miền Trung.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 400g
• Loại sản phẩm: Cá khô
• Xuất xứ: Phan Rang (Ninh Thuận), Việt Nam', mo_ta_en='Phan Rang dried ribbonfish (khô cá hố), also called hairtail, is made from a long-bodied sea fish with sweet white meat from the Ninh Thuan coast. It is dried under the sun and wind of Central Vietnam to a golden finish. Fried crispy or grilled, it is fragrant and great with rice.
🌿 Highlights: Phan Rang ribbonfish, sun- and wind-dried. Sweet, fine-textured white meat that turns crisp outside and tender inside when fried.
🍽️ How to Enjoy:
• Fry crispy and serve with rice and garlic chili fish sauce
• Grill over charcoal and dip in chili sauce
• Braise with black pepper or simmer with tomatoes
• Pair with plain rice porridge
• Tip: cut into pieces before frying so they are easy to flip
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Family meals and anyone missing Central Vietnamese dried seafood.
ℹ️ Product Info:
• Net weight: 400g (14.1 oz)
• Type: Dried fish
• Origin: Phan Rang (Ninh Thuan), Vietnam' WHERE ma_san_pham=27;
UPDATE san_pham SET mo_ta='Tôm đất khô Bạc Liêu được làm từ tôm đất – loại tôm nhỏ đặc trưng của vùng Bạc Liêu, phơi khô. Con tôm nhỏ nhưng thịt chắc, vị ngọt đậm đà. Đây là nguyên liệu quen thuộc trong căn bếp miền Tây, dùng nấu canh chua, làm mắm hay rang muối đều ngon.
🌿 Đặc điểm nổi bật: Tôm đất Bạc Liêu phơi khô. Con tôm nhỏ, thịt chắc, vị ngọt đậm, thơm mùi tôm tự nhiên, nấu canh cho nước dùng ngọt.
🍽️ Cách dùng:
• Nấu canh chua, canh rau, canh bí cho nước dùng ngọt thanh
• Rang muối hoặc rang mặn ngọt ăn kèm cơm
• Dùng làm mắm tôm theo cách truyền thống
• Trộn gỏi hoặc nấu cháo
• Mẹo: ngâm nước ấm 10–15 phút cho tôm mềm trước khi nấu
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Bếp gia đình, người nấu món miền Tây truyền thống, bữa cơm hằng ngày.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Loại sản phẩm: Tôm khô
• Xuất xứ: Bạc Liêu, Việt Nam', mo_ta_en='Bac Lieu dried tom dat shrimp is made from tom dat, small shrimp typical of the Bac Lieu region, dried. They are small but firm with a rich, sweet flavor. A Mekong Delta pantry staple, great in sour soup (canh chua), for making fermented shrimp paste or roasted with salt.
🌿 Highlights: Bac Lieu tom dat shrimp, dried. Small, firm shrimp with deep natural sweetness and aroma that make soups taste sweet and savory.
🍽️ How to Enjoy:
• Add to canh chua and other vegetable soups for a sweet, savory broth
• Pan-roast with salt or in a sweet-savory glaze to serve with rice
• Use to make fermented shrimp paste the traditional way
• Tip: soak in warm water for 10–15 minutes to soften before cooking
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Home kitchens, cooks making traditional Mekong Delta dishes and everyday meals.
ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Type: Dried shrimp
• Origin: Bac Lieu, Vietnam' WHERE ma_san_pham=28;
UPDATE san_pham SET mo_ta='Tép khô Đồng Tháp là đặc sản sông nước, được làm từ tép đồng tươi rồi phơi khô tự nhiên. Con tép nhỏ, thịt ngọt, thơm, dễ chế biến thành nhiều món. Rang muối hay nấu canh bí đao đều tuyệt, mang hương vị bữa cơm quê miền Tây.
🌿 Đặc điểm nổi bật: Tép sông nước Đồng Tháp phơi nắng tự nhiên. Con tép nhỏ, vị ngọt tự nhiên, mùi thơm nhẹ, ăn được cả con.
🍽️ Cách dùng:
• Nấu canh bí đao, canh mướp, canh rau cho nước ngọt
• Rang muối hoặc rang mặn ngọt với hành, tiêu
• Xào cùng rau củ, bầu, bí
• Nấu cháo hoặc trộn gỏi
• Mẹo: rửa nhanh, ngâm nước ấm vài phút trước khi nấu canh
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Bữa cơm gia đình, món canh hằng ngày, người nhớ cơm quê miền Tây.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Loại sản phẩm: Tôm khô
• Xuất xứ: Đồng Tháp, Việt Nam', mo_ta_en='Dong Thap dried baby shrimp (tép khô) is a river-country specialty made from fresh freshwater baby shrimp, naturally sun-dried. These tiny shrimp are sweet and fragrant and easy to cook in many dishes. Roasted with salt or simmered in winter melon soup, they bring the taste of a Mekong Delta home kitchen.
🌿 Highlights: Dong Thap river baby shrimp, sun-dried. Tiny shrimp with natural sweetness and a light aroma, eaten whole.
🍽️ How to Enjoy:
• Simmer in winter melon, luffa or vegetable soup for a naturally sweet broth
• Pan-roast with salt, or in a sweet-savory glaze with shallots and pepper
• Stir-fry with vegetables such as squash or gourd
• Tip: rinse quickly and soak in warm water for a few minutes before making soup
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Family meals, everyday soups and anyone missing Mekong Delta home cooking.
ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Type: Dried shrimp
• Origin: Dong Thap, Vietnam' WHERE ma_san_pham=29;
UPDATE san_pham SET mo_ta='Mực rim cay Nha Trang là món snack hải sản đến từ thành phố biển Nha Trang. Mực được rim cùng gia vị cay nồng, hòa quyện vị ngọt và mặn. Món ăn sẵn tiện lợi, được giới trẻ đặc biệt yêu thích.
🌿 Đặc điểm nổi bật: Mực rim với ớt và gia vị theo kiểu Nha Trang. Miếng mực dai mềm, thấm sốt, vị cay nồng cân bằng với ngọt và mặn.
🍽️ Cách dùng:
• Ăn liền như món ăn vặt
• Nhâm nhi cùng bia hoặc nước ngọt
• Ăn kèm cơm trắng nóng
• Bày đĩa mồi đãi khách khi tụ tập
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng. Sau khi mở, đậy kín và bảo quản trong ngăn mát tủ lạnh, dùng muỗng sạch, khô khi lấy.
✅ Phù hợp cho: Ăn vặt, người mê vị cay, tiệc tùng, quà nhỏ cho bạn bè.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Loại sản phẩm: Mực rim ăn liền
• Xuất xứ: Nha Trang (Khánh Hòa), Việt Nam', mo_ta_en='Nha Trang spicy glazed squid (mực rim cay) is a seafood snack from the beach city of Nha Trang. The squid is simmered with fiery seasonings that balance heat with sweet and salty notes. Ready to eat and a big hit with younger snackers.
🌿 Highlights: Squid simmered with chili and seasonings, Nha Trang style. Chewy, tender pieces soaked in sauce, with bold heat balanced by sweet and salty flavors.
🍽️ How to Enjoy:
• Snack straight from the pack
• Enjoy with beer or soda
• Serve over hot steamed rice
• Put out on a snack platter for guests
📦 Storage: Keep in a cool, dry place away from sunlight. After opening, close tightly and refrigerate; use a clean, dry spoon each time.
✅ Great For: Snacking, spice lovers, parties and small gifts for friends.
ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Type: Ready-to-eat glazed squid
• Origin: Nha Trang (Khanh Hoa), Vietnam' WHERE ma_san_pham=30;
UPDATE san_pham SET mo_ta='Mực một nắng Kiên Giang là mực tươi chỉ phơi qua một nắng để thịt vẫn mềm và giữ vị ngọt tự nhiên. Khi nướng lên, mực tỏa mùi thơm phức, thịt ngọt, dai mềm. Chấm muối tiêu chanh là ngon tuyệt, là món đặc sản biển được nhiều người săn tìm làm quà.
🌿 Đặc điểm nổi bật: Mực vùng biển Kiên Giang, phơi một nắng. Thịt dày, mềm, ngọt, không khô cứng như mực khô thường, nướng lên thơm lừng.
🍽️ Cách dùng:
• Nướng than hoặc nồi chiên không dầu, chấm muối tiêu chanh hoặc tương ớt
• Chiên sơ hoặc áp chảo với bơ tỏi
• Hấp gừng sả
• Xào chua ngọt hoặc xào rau củ
• Mẹo: không nướng quá lâu để thịt mực giữ được độ mềm
📦 Bảo quản: Vì phơi nhẹ nên còn độ ẩm tự nhiên: hãy cất ngăn đông hoặc ngăn mát tủ lạnh ngay khi nhận hàng, để trong túi kín. Rã đông trong ngăn mát trước khi chế biến.
✅ Phù hợp cho: Quà biếu, tiệc nướng, bữa nhậu cuối tuần, người yêu hải sản.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 500g
• Loại sản phẩm: Mực một nắng
• Xuất xứ: Kiên Giang, Việt Nam', mo_ta_en='Kien Giang lightly sun-dried squid (mực một nắng) is fresh squid dried for just one day in the sun, so the meat stays tender and naturally sweet. Grilled, it is wonderfully fragrant, sweet and pleasantly chewy. Dipped in salt, pepper and lime, it is simply the best, a seafood specialty people seek out as a gift.
🌿 Highlights: Kien Giang squid dried for a single day of sun. Thick, tender, sweet meat, never tough like fully dried squid, and amazing aroma on the grill.
🍽️ How to Enjoy:
• Grill over charcoal or in an air fryer and dip in salt-pepper-lime or chili sauce
• Pan-sear with garlic butter
• Steam with ginger and lemongrass
• Stir-fry sweet-and-sour or with vegetables
• Tip: don''t overcook so the squid stays tender
📦 Storage: Because it is only lightly dried and still holds some moisture, put it in the freezer or fridge as soon as it arrives, in a sealed bag. Thaw in the fridge before cooking.
✅ Great For: Gifting, cookouts, weekend get-togethers and seafood lovers.
ℹ️ Product Info:
• Net weight: 500g (17.6 oz)
• Type: Lightly sun-dried squid
• Origin: Kien Giang, Vietnam' WHERE ma_san_pham=31;
UPDATE san_pham SET mo_ta='Ghẹ rang muối Vũng Tàu là món ghẹ biển rang muối được đóng hộp tiện lợi, mang hương vị của thành phố biển Vũng Tàu. Thịt ghẹ thơm ngon, vị mặn ngọt đặc trưng của món rang muối. Mở hộp là có ngay món hải sản để nhắm bia hoặc ăn cùng cơm.
🌿 Đặc điểm nổi bật: Ghẹ biển rang muối theo kiểu Vũng Tàu, đóng hộp. Thịt ghẹ ngọt, thấm vị muối rang mặn ngọt hài hòa, thơm mùi hải sản.
🍽️ Cách dùng:
• Ăn trực tiếp như món nhắm cùng bia
• Ăn kèm cơm trắng nóng
• Hâm nóng nhẹ trong chảo cho thơm trước khi ăn
• Bày đĩa cùng rau răm, chanh, ớt khi đãi khách
📦 Bảo quản: Hộp chưa mở để nơi khô ráo, thoáng mát, tránh ánh nắng. Sau khi mở, chuyển phần còn lại sang hộp kín, cất ngăn mát tủ lạnh và dùng sớm.
✅ Phù hợp cho: Quà biếu, tiệc nhậu, người xa biển nhớ món ghẹ Vũng Tàu.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Loại sản phẩm: Hải sản đóng hộp
• Xuất xứ: Vũng Tàu, Việt Nam', mo_ta_en='Vung Tau salt-roasted crab (ghẹ rang muối) is blue swimmer crab roasted with salt and conveniently canned, bringing the flavor of the seaside city of Vung Tau. The crab meat is flavorful, with the signature salty-sweet taste of salt-roasted seafood. Open the can and you have a seafood dish ready for beer or rice.
🌿 Highlights: Sea crab salt-roasted Vung Tau style, then canned. Sweet crab meat with a balanced salty-sweet seasoning and seafood aroma.
🍽️ How to Enjoy:
• Enjoy straight from the can as a beer snack
• Serve with hot steamed rice
• Warm briefly in a pan to bring out the aroma
• Plate with Vietnamese coriander, lime and chili for guests
📦 Storage: Keep unopened cans in a cool, dry place away from sunlight. After opening, transfer leftovers to a sealed container, refrigerate and eat soon.
✅ Great For: Gifts, get-togethers and anyone far from the coast who misses Vung Tau crab.
ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Type: Canned seafood
• Origin: Vung Tau, Vietnam' WHERE ma_san_pham=32;
UPDATE san_pham SET mo_ta='Tôm khô loại 2 Cần Giờ đến từ vùng biển Cần Giờ, huyện ven biển của TP. Hồ Chí Minh. Con tôm kích thước vừa phải, vẫn giữ vị ngọt và mùi thơm đặc trưng của tôm khô. Với mức giá hợp lý, đây là lựa chọn lý tưởng cho nấu ăn hằng ngày.
🌿 Đặc điểm nổi bật: Tôm biển Cần Giờ phơi khô, phân loại 2 với kích thước vừa. Vị ngọt, thơm, dùng nấu nướng rất tiện, tạo vị ngọt tự nhiên cho món ăn.
🍽️ Cách dùng:
• Ngâm nước ấm cho mềm rồi nấu canh bí, canh mồng tơi, canh rau
• Xào rau củ, xào bắp cải, su su
• Nấu cháo, miến, bánh canh
• Rang mặn ngọt ăn kèm cơm
• Mẹo: giữ lại nước ngâm tôm để nêm canh
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Bếp gia đình, nấu ăn hằng ngày, người muốn tôm khô vừa túi tiền.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 500g
• Loại sản phẩm: Tôm khô
• Xuất xứ: Cần Giờ (TP. Hồ Chí Minh), Việt Nam', mo_ta_en='Can Gio Grade 2 dried shrimp comes from Can Gio, the coastal district of Ho Chi Minh City. The shrimp are medium-sized and still carry the sweet, fragrant flavor dried shrimp is loved for. A great-value choice for everyday cooking.
🌿 Highlights: Can Gio sea shrimp, dried and sorted as Grade 2, medium size. Sweet and fragrant, convenient for cooking and adds natural savory sweetness to dishes.
🍽️ How to Enjoy:
• Soak in warm water until soft, then add to squash, Malabar spinach or vegetable soups
• Stir-fry with vegetables like cabbage or chayote
• Use in rice porridge, glass noodles or bánh canh
• Caramelize with fish sauce and sugar to serve with rice
• Tip: save the soaking water to season soups
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Home kitchens, everyday cooking and anyone wanting good-value dried shrimp.
ℹ️ Product Info:
• Net weight: 500g (17.6 oz)
• Type: Dried shrimp
• Origin: Can Gio (Ho Chi Minh City), Vietnam' WHERE ma_san_pham=33;
UPDATE san_pham SET mo_ta='Mực khô ăn liền Bình Thuận là mực đã được tẩm gia vị và xé sợi sẵn, mềm và đậm đà. Mở túi là ăn được ngay, không cần chế biến. Món snack tiện lợi để mang theo khi đi làm, đi chơi hay đi du lịch.
🌿 Đặc điểm nổi bật: Mực vùng biển Bình Thuận, tẩm gia vị và xé sợi. Sợi mực mềm, dai nhẹ, vị ngọt mặn cay hài hòa, thơm mùi mực.
🍽️ Cách dùng:
• Ăn liền như món ăn vặt
• Nhâm nhi cùng bia
• Chấm tương ớt hoặc mayonnaise
• Trộn gỏi xoài hoặc gỏi đu đủ cho thêm vị hải sản
• Mang theo khi đi du lịch, dã ngoại
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng. Sau khi mở, đậy kín và bảo quản trong ngăn mát tủ lạnh, dùng muỗng sạch, khô khi lấy.
✅ Phù hợp cho: Ăn vặt, đồ nhắm bia, người bận rộn, chuyến đi xa.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 150g
• Loại sản phẩm: Mực khô ăn liền
• Xuất xứ: Bình Thuận, Việt Nam', mo_ta_en='Binh Thuan ready-to-eat dried squid is seasoned and pre-shredded, soft and full of flavor. Just open the bag and eat, no cooking needed. A convenient snack for work, outings and road trips.
🌿 Highlights: Squid from the Binh Thuan coast, seasoned and shredded. Soft, lightly chewy strands with a balanced sweet, salty and spicy taste.
🍽️ How to Enjoy:
• Snack straight from the bag
• Enjoy with beer
• Dip in sriracha or mayo
• Toss into green mango or papaya salad for a seafood touch
• Take along on trips and picnics
📦 Storage: Keep in a cool, dry place away from sunlight. After opening, close tightly and refrigerate; use a clean, dry spoon each time.
✅ Great For: Snacking, beer nights, busy people and road trips.
ℹ️ Product Info:
• Net weight: 150g (5.3 oz)
• Type: Ready-to-eat dried squid
• Origin: Binh Thuan, Vietnam' WHERE ma_san_pham=34;
UPDATE san_pham SET mo_ta='Tôm hùm đất Phú Yên là đặc sản cao cấp, được chế biến và sấy khô từ tôm hùm đất. Thịt tôm chắc, ngọt đậm, thơm đặc trưng. Với hình thức đẹp và hương vị đặc biệt, đây là món quà biếu sang trọng cho người thân và đối tác.
🌿 Đặc điểm nổi bật: Tôm hùm đất vùng Phú Yên, chế biến và sấy khô. Thịt chắc, ngọt đậm, mùi thơm hấp dẫn của tôm sấy.
🍽️ Cách dùng:
• Hâm nóng nhẹ trên chảo hoặc nướng sơ cho dậy mùi rồi thưởng thức
• Ăn kèm cơm trắng hoặc cháo
• Làm món nhắm cao cấp cùng bia, rượu
• Bày đĩa đãi khách dịp lễ Tết
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Quà biếu cao cấp, dịp lễ Tết, tiếp khách quý.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Loại sản phẩm: Tôm khô
• Xuất xứ: Phú Yên, Việt Nam', mo_ta_en='Phu Yen dried crayfish (tôm hùm đất) is a premium specialty made from crayfish that are prepared and dried. The meat is firm, deeply sweet and aromatic. Handsome to look at and special in flavor, it makes an impressive gift for family and business partners.
🌿 Highlights: Phu Yen crayfish, prepared and dried. Firm, deeply sweet meat with an appetizing roasted-shrimp aroma.
🍽️ How to Enjoy:
• Warm briefly in a pan or under the grill to bring out the aroma, then enjoy
• Serve with steamed rice or rice porridge
• Enjoy as an upscale snack with beer or wine
• Set out on a platter for guests during holidays and Tet
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Premium gifts, holidays and Tet, and entertaining special guests.
ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Type: Dried crayfish
• Origin: Phu Yen, Vietnam' WHERE ma_san_pham=35;
UPDATE san_pham SET mo_ta='Ruốc tôm khô Huế được làm từ tôm đất tươi xay mịn rồi phơi khô theo cách của người Huế. Sản phẩm thơm mùi tôm, vị đậm đà, là nguyên liệu gắn liền với ẩm thực cố đô. Dùng nêm nấu bún bò Huế hoặc ăn kèm cơm trắng đều ngon.
🌿 Đặc điểm nổi bật: Tôm đất tươi xay mịn, phơi khô kiểu Huế. Vị mặn ngọt đậm đà, mùi thơm tôm đặc trưng, tạo chiều sâu cho món ăn.
🍽️ Cách dùng:
• Nêm nồi nước dùng bún bò Huế cho đúng vị
• Xào thơm với hành tỏi, ăn kèm cơm trắng nóng
• Dùng làm nước chấm cho rau luộc, thịt luộc
• Ăn kèm cháo trắng hoặc xôi
• Mẹo: chỉ cần dùng lượng nhỏ vì vị rất đậm
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Sau khi mở, cho vào túi zip hoặc hộp kín và cất ngăn mát hay ngăn đông tủ lạnh để giữ hương vị lâu hơn.
✅ Phù hợp cho: Bếp gia đình nấu món Huế, người con xứ Huế xa quê, bữa cơm dân dã.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 250g
• Loại sản phẩm: Tôm khô
• Xuất xứ: Huế, Việt Nam', mo_ta_en='Hue dried shrimp floss (ruốc tôm khô) is made from fresh freshwater shrimp (tôm đất), finely ground and dried the way it is done in Hue. It is fragrant with shrimp and rich in flavor, an ingredient closely tied to the cuisine of Vietnam''s old imperial capital. Use it to season bun bo Hue or enjoy it with steamed rice.
🌿 Highlights: Fresh freshwater shrimp, finely ground and dried Hue-style. Bold salty-sweet flavor and signature shrimp aroma that adds depth to dishes.
🍽️ How to Enjoy:
• Season the broth for bun bo Hue for authentic flavor
• Sauté with shallots and garlic and serve with hot steamed rice
• Use as a dip for boiled vegetables or pork
• Tip: use a little at a time since the flavor is intense
📦 Storage: Keep in a cool, dry place out of direct sunlight. Once opened, seal airtight and refrigerate or freeze for the best flavor.
✅ Great For: Home cooks making Hue dishes, Hue natives living abroad and simple home-style meals.
ℹ️ Product Info:
• Net weight: 250g (8.8 oz)
• Type: Dried shrimp product
• Origin: Hue, Vietnam' WHERE ma_san_pham=36;
UPDATE san_pham SET mo_ta='Khoai lang sấy Đà Lạt được làm từ khoai lang mật ngọt của vùng cao nguyên Đà Lạt, sấy khô đến khi giòn rụm. Sản phẩm không dùng dầu, không đường nhân tạo, giữ vị ngọt tự nhiên của khoai. Đây là món ăn vặt lành mạnh, phù hợp cho cả gia đình.
🌿 Đặc điểm nổi bật: Khoai lang mật vùng Đà Lạt, sấy khô giòn. Vị ngọt bùi tự nhiên, thơm mùi khoai nướng, giòn nhẹ; không dầu, không đường nhân tạo.
🍽️ Cách dùng:
• Ăn trực tiếp như snack
• Mang theo đi làm, đi học thay bánh kẹo
• Rắc lên sữa chua hoặc ngũ cốc
• Nhâm nhi cùng trà nóng
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng. Sau khi mở túi, đóng kín miệng túi hoặc cho vào hộp kín để giữ độ ngon; nên dùng hết trong thời gian ngắn.
✅ Phù hợp cho: Ăn vặt lành mạnh, người đang ăn kiêng, trẻ em, dân văn phòng.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 150g
• Loại sản phẩm: Trái cây sấy
• Xuất xứ: Đà Lạt (Lâm Đồng), Việt Nam', mo_ta_en='Da Lat dried sweet potato is made from honey-sweet potatoes (khoai lang mật) from the Da Lat highlands, dried until crispy. It is made with no oil and no artificial sugar, so you taste only the natural sweetness of the potato. A wholesome snack for the whole family.
🌿 Highlights: Honey sweet potatoes from Da Lat, dried until crisp. Naturally sweet and nutty with a roasted-sweet-potato aroma and a light crunch; no oil, no artificial sugar.
🍽️ How to Enjoy:
• Snack straight from the bag
• Pack for work or school instead of candy
• Sprinkle over yogurt or cereal
• Enjoy with a cup of hot tea
📦 Storage: Store in a cool, dry place away from sunlight. Once opened, reseal the bag or move it to an airtight container to keep it fresh, and enjoy it within a short time.
✅ Great For: Wholesome snacking, people watching what they eat, kids and office snacking.
ℹ️ Product Info:
• Net weight: 150g (5.3 oz)
• Type: Dried vegetable snack
• Origin: Da Lat (Lam Dong), Vietnam' WHERE ma_san_pham=37;
UPDATE san_pham SET mo_ta='Dứa sấy dẻo Tiền Giang được làm từ dứa (thơm) của vùng Tiền Giang, một trong những vùng trồng dứa nổi tiếng của miền Tây. Từng miếng dứa sấy dẻo mềm, vị chua ngọt tự nhiên và giữ nguyên hương thơm của dứa tươi. Món ăn vặt thanh mát, dễ ăn cho mọi lứa tuổi.
🌿 Đặc điểm nổi bật: Dứa Tiền Giang cắt lát, sấy dẻo. Màu vàng đẹp, vị chua ngọt hài hòa, mùi thơm dứa tươi, miếng dẻo mềm.
🍽️ Cách dùng:
• Ăn trực tiếp như snack
• Cắt nhỏ trộn sữa chua, granola hoặc salad
• Bày khay mứt, trái cây sấy ngày Tết
• Ngâm cùng trà hoặc nước ấm làm thức uống thơm vị dứa
📦 Bảo quản: Để nơi khô ráo, thoáng mát, tránh ánh nắng. Sau khi mở túi, đóng kín miệng túi hoặc cho vào hộp kín để giữ độ ngon; nên dùng hết trong thời gian ngắn.
✅ Phù hợp cho: Ăn vặt cả gia đình, khay mứt Tết, quà tặng nhỏ, người thích vị chua ngọt.
ℹ️ Thông tin sản phẩm:
• Khối lượng: 180g
• Loại sản phẩm: Trái cây sấy
• Xuất xứ: Tiền Giang, Việt Nam', mo_ta_en='Tien Giang soft dried pineapple is made from pineapples grown in Tien Giang, one of the Mekong Delta''s well-known pineapple regions. Each piece is soft and chewy, naturally sweet and tangy, and keeps the aroma of fresh pineapple. A refreshing, easy snack for all ages.
🌿 Highlights: Tien Giang pineapple, sliced and dried until soft. Golden color, balanced sweet-tart taste, fresh pineapple aroma and a tender, chewy bite.
🍽️ How to Enjoy:
• Snack straight from the bag
• Chop and mix into yogurt, granola or salads
• Add to a Tet tray of candied and dried fruits
• Steep with tea or warm water for a pineapple-scented drink
📦 Storage: Store in a cool, dry place away from sunlight. Once opened, reseal the bag or move it to an airtight container to keep it fresh, and enjoy it within a short time.
✅ Great For: Family snacking, Tet treat trays, small gifts and fans of sweet-and-tangy flavors.
ℹ️ Product Info:
• Net weight: 180g (6.3 oz)
• Type: Dried fruit
• Origin: Tien Giang, Vietnam' WHERE ma_san_pham=38;
UPDATE san_pham SET mo_ta='Vải thiều sấy khô Lục Ngạn (Bắc Giang) được làm từ những trái vải chín đỏ của vùng vải nổi tiếng nhất miền Bắc Việt Nam. Sau khi sấy, cơm vải chuyển màu nâu cánh gián, vị ngọt đậm và hương thơm quyến rũ đặc trưng.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Lục Ngạn, Bắc Giang – vùng vải thiều nổi tiếng cả nước
• Làm từ trái vải chín đỏ, sấy khô theo cách truyền thống
• Cơm vải dẻo, vị ngọt đậm, thơm nồng mùi vải chín

🍽️ Cách dùng:
• Ăn trực tiếp như món ăn vặt, nhâm nhi cùng trà nóng
• Nấu chè hạt sen long nhãn hoặc chè vải
• Pha nước vải sấy uống mát, hoặc thả vài trái vào trà
• Bày đĩa mứt, bánh kẹo đãi khách ngày Tết

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp
• Sau khi mở, buộc kín miệng túi hoặc cho vào hũ kín; để tủ lạnh nếu thời tiết nóng ẩm

✅ Phù hợp cho:
• Quà biếu Tết, quà tặng người thân, bạn bè
• Người con xa xứ nhớ hương vị quê nhà
• Món ăn vặt ngọt ngào cho cả gia đình

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Trái cây sấy
• Xuất xứ: Lục Ngạn, Bắc Giang, Việt Nam', mo_ta_en='Dried Luc Ngan lychee comes from Bac Giang, the most famous lychee-growing area in northern Vietnam. Ripe red lychees are dried until the flesh turns a deep amber, concentrating their rich sweetness and irresistible aroma.

🌿 Highlights:
• Origin: Luc Ngan, Bac Giang – Vietnam''s best-known lychee region
• Made from ripe red lychees, dried the traditional way
• Chewy flesh with deep, honey-like sweetness and a ripe lychee aroma

🍽️ How to Enjoy:
• Snack on them straight from the bag with a cup of hot tea
• Simmer into Vietnamese sweet soups (chè) with lotus seeds
• Steep a few in hot water for a light, naturally sweet drink
• Add to a Lunar New Year (Tết) candy tray for guests

📦 Storage:
• Keep in a cool, dry place away from direct sunlight
• After opening, reseal tightly or move to an airtight jar; refrigerate in hot, humid weather

✅ Great For:
• Tết and holiday gifts for family and friends
• Anyone missing the taste of home
• A sweet treat the whole family can share

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Dried Fruit
• Origin: Luc Ngan, Bac Giang, Vietnam' WHERE ma_san_pham=39;
UPDATE san_pham SET mo_ta='Nhãn lồng sấy khô Hưng Yên là đặc sản nổi tiếng của miền Bắc, gắn liền với câu chuyện nhãn tiến vua xưa. Cùi nhãn dày, hạt nhỏ, sau khi sấy giữ vị ngọt thanh và mùi thơm dịu rất riêng của nhãn lồng.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Hưng Yên – quê hương của nhãn lồng nổi tiếng
• Nhãn lồng chín được sấy khô, cùi dày, hạt nhỏ
• Vị ngọt thanh, dẻo nhẹ, thơm dịu mùi nhãn

🍽️ Cách dùng:
• Ăn trực tiếp như món ăn vặt lành, nhâm nhi với trà
• Nấu chè long nhãn hạt sen – món chè quen thuộc của người Việt
• Hãm nước nhãn nhục uống ấm hoặc thêm đá
• Thêm vào cháo, chè dưỡng hoặc các món hầm ngọt

📦 Bảo quản:
• Bảo quản nơi khô ráo, thoáng mát, tránh nắng
• Sau khi mở, đóng kín túi hoặc cho vào hũ; có thể để ngăn mát tủ lạnh để giữ lâu hơn

✅ Phù hợp cho:
• Quà biếu Tết, quà tặng cao cấp
• Nấu chè cho gia đình dịp lễ, đám giỗ
• Người Việt xa quê thèm vị nhãn lồng miền Bắc

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Trái cây sấy
• Xuất xứ: Hưng Yên, Việt Nam', mo_ta_en='Dried Hung Yen longan is one of northern Vietnam''s most celebrated specialties – the longan once famously presented to the royal court. The fruit has thick flesh and small seeds, and drying brings out a delicate sweetness and gentle floral aroma.

🌿 Highlights:
• Origin: Hung Yen, home of Vietnam''s famous ''nhãn lồng'' longan
• Ripe longan dried whole for thick, meaty flesh and small seeds
• Delicately sweet, lightly chewy, with a soft longan fragrance

🍽️ How to Enjoy:
• Enjoy as a snack on its own or with tea
• Make the classic sweet soup chè long nhãn hạt sen with lotus seeds
• Steep in hot water for a soothing longan drink, warm or iced
• Add to rice porridge or slow-simmered sweet desserts

📦 Storage:
• Store in a cool, dry place away from sunlight
• After opening, reseal tightly or use an airtight jar; refrigerate to keep it longer

✅ Great For:
• Premium Tết and holiday gifts
• Making chè for family gatherings and memorial days
• Vietnamese-Americans missing northern-style longan

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Dried Fruit
• Origin: Hung Yen, Vietnam' WHERE ma_san_pham=40;
UPDATE san_pham SET mo_ta='Mận hậu sấy Bắc Hà đến từ vùng cao nguyên Bắc Hà, Lào Cai – nơi nổi tiếng với những vườn mận trắng xóa mỗi mùa xuân. Mận sấy giữ trọn vị chua ngọt đặc trưng của vùng núi Tây Bắc và có độ giòn nhẹ khi mới mở gói.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Bắc Hà, Lào Cai – vùng núi Tây Bắc
• Làm từ mận hậu, sấy khô giữ hương vị tự nhiên
• Vị chua ngọt hài hòa, giòn nhẹ khi mới mở gói

🍽️ Cách dùng:
• Ăn trực tiếp như món ăn vặt chua ngọt
• Chấm kèm muối ớt hoặc muối tôm cho đậm vị
• Nhâm nhi cùng trà xanh, trà nóng
• Cắt nhỏ trộn sữa chua hoặc salad trái cây

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ánh nắng
• Sau khi mở, đóng kín miệng túi ngay để mận không bị mềm, ẩm; nên dùng sớm để giữ độ giòn

✅ Phù hợp cho:
• Ăn vặt cho người thích vị chua ngọt
• Món nhâm nhi văn phòng, đi du lịch
• Người nhớ hương vị mận Tây Bắc

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Trái cây sấy
• Xuất xứ: Bắc Hà, Lào Cai, Việt Nam', mo_ta_en='Bac Ha dried plums come from the Bac Ha highlands of Lao Cai province, where plum orchards blanket the hills in white blossoms every spring. They carry the signature sweet-and-sour taste of Vietnam''s northwest mountains, with a light crunch when the bag is freshly opened.

🌿 Highlights:
• Origin: Bac Ha, Lao Cai – Vietnam''s northwest highlands
• Made from local ''mận hậu'' plums, dried to keep their natural flavor
• Balanced sweet-tart taste with a light crunch when fresh

🍽️ How to Enjoy:
• Snack on them straight from the bag
• Dip in Vietnamese chili salt or shrimp salt for extra kick
• Pair with green tea or hot tea
• Chop into yogurt or a fruit salad

📦 Storage:
• Keep in a cool, dry place away from sunlight
• Reseal right after opening so they don''t absorb moisture; enjoy soon to keep the crunch

✅ Great For:
• Anyone who loves sweet-and-sour snacks
• Office snacking and road trips
• Those missing the flavors of northern Vietnam

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Dried Fruit
• Origin: Bac Ha, Lao Cai, Vietnam' WHERE ma_san_pham=41;
UPDATE san_pham SET mo_ta='Ổi sấy giòn Long An được làm từ ổi xá lị xanh giòn – giống ổi quen thuộc của miền Tây Nam Bộ. Ổi được cắt lát và sấy giòn, giữ vị ngọt nhẹ và mùi thơm dịu tự nhiên của trái ổi, là món ăn vặt nhẹ nhàng và thanh mát.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Long An, miền Tây Nam Bộ
• Làm từ ổi xá lị xanh giòn, cắt lát và sấy giòn
• Giòn rụm, vị ngọt nhẹ, thơm dịu mùi ổi

🍽️ Cách dùng:
• Ăn trực tiếp như snack giòn thay bánh kẹo
• Chấm muối ớt hoặc muối tôm theo kiểu ăn ổi quen thuộc
• Rắc lên sữa chua, ngũ cốc buổi sáng
• Mang theo đi làm, đi học, đi du lịch

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm
• Sau khi mở, đóng kín túi ngay để giữ độ giòn; nên dùng hết sớm

✅ Phù hợp cho:
• Người thích ăn vặt nhẹ, ít ngọt
• Snack cho cả gia đình, trẻ em và người lớn
• Người nhớ vị ổi miền Tây

ℹ️ Thông tin sản phẩm:
• Khối lượng: 150g
• Danh mục: Trái cây sấy
• Xuất xứ: Long An, Việt Nam', mo_ta_en='Long An crispy guava chips are made from crunchy green Xa Li guavas, a well-loved variety from Vietnam''s Mekong Delta region. The guava is sliced and dried until crisp, keeping its light natural sweetness and gentle fragrance. Traditionally, guava is considered good for digestion.

🌿 Highlights:
• Origin: Long An, southern Vietnam
• Made from crisp green Xa Li guavas, sliced and dried
• Crunchy texture, lightly sweet, with a soft guava aroma

🍽️ How to Enjoy:
• Eat as a crunchy snack instead of chips or candy
• Dip in chili salt or shrimp salt, the way guava is enjoyed in Vietnam
• Sprinkle over yogurt or breakfast cereal
• Pack for work, school or travel

📦 Storage:
• Store in a cool, dry place and keep away from moisture
• Reseal immediately after opening to keep them crisp; best enjoyed soon

✅ Great For:
• Anyone who prefers light, not-too-sweet snacks
• Family snacking for kids and adults
• Those missing Mekong Delta guava

ℹ️ Product Info:
• Net weight: 150g (5.3 oz)
• Category: Dried Fruit
• Origin: Long An, Vietnam' WHERE ma_san_pham=42;
UPDATE san_pham SET mo_ta='Sapoche (hồng xiêm) sấy dẻo Bình Thuận là đặc sản khó tìm, được làm từ những trái sapoche chín ngọt. Khi sấy dẻo, sapoche có vị ngọt đậm, thơm béo và kết cấu dẻo mịn như kẹo, rất khác so với các loại trái cây sấy thông thường.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Bình Thuận, miền Nam Trung Bộ
• Làm từ sapoche (hồng xiêm) chín, sấy dẻo
• Vị ngọt đậm như đường nâu, thơm béo, dẻo mịn

🍽️ Cách dùng:
• Ăn trực tiếp như kẹo trái cây tự nhiên
• Nhâm nhi cùng trà nóng hoặc cà phê đen
• Cắt nhỏ trộn sữa chua, yến mạch
• Bày đĩa mứt đãi khách ngày Tết

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Sau khi mở, đóng kín túi; để ngăn mát tủ lạnh nếu trời nóng để giữ độ dẻo và hương vị

✅ Phù hợp cho:
• Người thích vị ngọt tự nhiên, đậm đà
• Quà tặng lạ miệng, đặc sản khó tìm ở Mỹ
• Món ăn vặt nhớ quê cho người Việt xa xứ

ℹ️ Thông tin sản phẩm:
• Khối lượng: 180g
• Danh mục: Trái cây sấy
• Xuất xứ: Bình Thuận, Việt Nam', mo_ta_en='Binh Thuan soft dried sapodilla (hồng xiêm) is a hard-to-find specialty made from ripe, sweet sapodillas. Dried to a soft, chewy texture, it tastes richly sweet with a fragrant, almost buttery depth – quite different from typical dried fruit.

🌿 Highlights:
• Origin: Binh Thuan, south-central Vietnam
• Made from ripe sapodilla (hồng xiêm), dried soft and chewy
• Deep, brown-sugar-like sweetness with a smooth texture

🍽️ How to Enjoy:
• Eat on its own like a natural fruit candy
• Pair with hot tea or black coffee
• Chop into yogurt or oatmeal
• Add to a Tết treat tray for guests

📦 Storage:
• Store in a cool, dry place away from sunlight
• After opening, reseal tightly; refrigerate in warm weather to keep it soft and flavorful

✅ Great For:
• Fans of rich, natural sweetness
• A unique gift – this fruit is rarely found in the US
• Vietnamese-Americans craving a taste of home

ℹ️ Product Info:
• Net weight: 180g (6.3 oz)
• Category: Dried Fruit
• Origin: Binh Thuan, Vietnam' WHERE ma_san_pham=43;
UPDATE san_pham SET mo_ta='Thanh long sấy dẻo Bình Thuận được làm từ thanh long của Bình Thuận – thủ phủ thanh long của Việt Nam. Từng lát thanh long sấy có màu đỏ hồng đẹp mắt, vị ngọt thanh nhẹ, dẻo mềm, vừa là món ăn vặt vừa là món quà bắt mắt.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Bình Thuận – vùng trồng thanh long lớn nhất Việt Nam
• Thanh long ruột đỏ cắt lát, sấy dẻo
• Màu đỏ hồng tự nhiên, vị ngọt thanh nhẹ, dẻo mềm; trái cây vốn giàu vitamin

🍽️ Cách dùng:
• Ăn trực tiếp như món ăn vặt
• Rắc lên sữa chua, smoothie bowl, ngũ cốc
• Ngâm vào nước lọc hoặc trà để tạo màu và vị nhẹ
• Trang trí bánh, đĩa trái cây đãi khách

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng trực tiếp
• Sau khi mở, đóng kín túi để giữ độ dẻo; để tủ lạnh nếu thời tiết nóng ẩm

✅ Phù hợp cho:
• Quà tặng đẹp mắt, quà Tết
• Người thích ăn vặt ít ngọt
• Trẻ em và cả gia đình

ℹ️ Thông tin sản phẩm:
• Khối lượng: 180g
• Danh mục: Trái cây sấy
• Xuất xứ: Bình Thuận, Việt Nam', mo_ta_en='Binh Thuan soft dried dragon fruit comes from Binh Thuan, Vietnam''s dragon fruit capital. Each chewy slice shows off a beautiful natural pink-red color and a light, delicate sweetness – a snack that is as pretty as it is tasty.

🌿 Highlights:
• Origin: Binh Thuan – Vietnam''s largest dragon fruit growing region
• Red-flesh dragon fruit sliced and dried soft
• Natural pink-red color, mild sweetness, chewy bite; the fruit is known to be rich in vitamins

🍽️ How to Enjoy:
• Snack on it straight from the bag
• Top yogurt, smoothie bowls or cereal
• Drop a few pieces into water or tea for color and light flavor
• Use to garnish cakes or a fruit platter

📦 Storage:
• Keep in a cool, dry place away from direct sunlight
• Reseal after opening to keep it soft; refrigerate in hot, humid weather

✅ Great For:
• Eye-catching gifts and Tết presents
• Anyone who likes lightly sweet snacks
• Kids and the whole family

ℹ️ Product Info:
• Net weight: 180g (6.3 oz)
• Category: Dried Fruit
• Origin: Binh Thuan, Vietnam' WHERE ma_san_pham=44;
UPDATE san_pham SET mo_ta='Dừa sấy Bến Tre được làm từ cơm dừa tươi của Bến Tre – xứ dừa nổi tiếng nhất Việt Nam. Cơm dừa được cắt lát mỏng và sấy giòn, không dùng dầu mỡ, giữ vị béo thơm tự nhiên của dừa.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Bến Tre – xứ dừa của miền Tây
• Cơm dừa tươi cắt mỏng, sấy giòn, không dầu mỡ
• Giòn tan, béo nhẹ, thơm mùi dừa tự nhiên

🍽️ Cách dùng:
• Ăn trực tiếp như snack giòn
• Rắc lên sữa chua, yến mạch, granola
• Thêm vào chè, kem, xôi để tăng vị béo giòn
• Trộn cùng hạt và trái cây sấy làm hỗn hợp ăn vặt

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm
• Sau khi mở, đóng kín túi ngay để giữ độ giòn và tránh dầu dừa bị hôi; nên dùng sớm

✅ Phù hợp cho:
• Người thích snack giòn, ít dầu mỡ
• Ăn vặt văn phòng, mang đi du lịch
• Người nhớ hương vị dừa Bến Tre

ℹ️ Thông tin sản phẩm:
• Khối lượng: 150g
• Danh mục: Trái cây sấy
• Xuất xứ: Bến Tre, Việt Nam', mo_ta_en='Ben Tre coconut chips are made from fresh coconut meat from Ben Tre, Vietnam''s famous ''land of coconuts.'' The coconut is thinly sliced and dried until crispy with no oil added, keeping its naturally rich, fragrant coconut flavor.

🌿 Highlights:
• Origin: Ben Tre, the coconut capital of the Mekong Delta
• Fresh coconut meat, thinly sliced and dried crisp – no oil
• Light crunch, mild richness and natural coconut aroma

🍽️ How to Enjoy:
• Snack on them as a crunchy chip
• Sprinkle over yogurt, oatmeal or granola
• Add to chè, ice cream or sticky rice for crunch
• Mix with nuts and dried fruit for a trail mix

📦 Storage:
• Store in a cool, dry place away from moisture
• Reseal right after opening to keep them crisp and fresh; best enjoyed soon

✅ Great For:
• Anyone looking for a crunchy snack without frying oil
• Office snacks and travel
• Fans of Ben Tre coconut

ℹ️ Product Info:
• Net weight: 150g (5.3 oz)
• Category: Dried Fruit
• Origin: Ben Tre, Vietnam' WHERE ma_san_pham=45;
UPDATE san_pham SET mo_ta='Sầu riêng sấy khô Cái Mơn được làm từ cơm sầu riêng nguyên chất của vùng Cái Mơn, Bến Tre – nơi nổi tiếng với các vườn sầu riêng lâu đời. Sản phẩm không phụ gia, giữ trọn mùi thơm cực mạnh và vị béo ngậy đặc trưng của sầu riêng.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Cái Mơn, Chợ Lách, Bến Tre
• Cơm sầu riêng nguyên chất sấy khô, không phụ gia
• Béo ngậy, thơm nồng đặc trưng, ngọt đậm

🍽️ Cách dùng:
• Ăn trực tiếp từng miếng như món ăn vặt cao cấp
• Ăn kèm kem vani hoặc xôi
• Bẻ nhỏ rắc lên sữa chua, bánh, chè
• Thưởng thức cùng trà nóng để cân bằng vị béo

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Sau khi mở, đóng thật kín (hoặc cho vào hũ kín) để giữ độ giòn và tránh mùi lan sang thực phẩm khác

✅ Phù hợp cho:
• Tín đồ sầu riêng
• Quà biếu cao cấp, quà Tết
• Người Việt xa quê nhớ sầu riêng miền Tây

ℹ️ Thông tin sản phẩm:
• Khối lượng: 150g
• Danh mục: Trái cây sấy
• Xuất xứ: Cái Mơn, Bến Tre, Việt Nam', mo_ta_en='Cai Mon dried durian is made from pure durian flesh from Cai Mon in Ben Tre province, an area known for its long-established durian orchards. With no additives, it keeps durian''s intensely rich, creamy flavor and unmistakably powerful aroma.

🌿 Highlights:
• Origin: Cai Mon (Cho Lach), Ben Tre, Mekong Delta
• Pure durian flesh, dried with no additives
• Rich, creamy, deeply sweet, with a bold durian aroma

🍽️ How to Enjoy:
• Enjoy piece by piece as a premium snack
• Serve with vanilla ice cream or sticky rice
• Crumble over yogurt, cakes or chè
• Pair with hot tea to balance the richness

📦 Storage:
• Keep in a cool, dry place away from sunlight
• After opening, seal very tightly (or use an airtight jar) to keep it crisp and stop the aroma spreading to other foods

✅ Great For:
• Durian lovers
• Premium gifts and Tết presents
• Vietnamese-Americans missing Mekong Delta durian

ℹ️ Product Info:
• Net weight: 150g (5.3 oz)
• Category: Dried Fruit
• Origin: Cai Mon, Ben Tre, Vietnam' WHERE ma_san_pham=46;
UPDATE san_pham SET mo_ta='Hoa quả sấy mix tổng hợp gồm năm loại quen thuộc của Việt Nam: xoài, dứa, chuối, khoai lang và mít. Chỉ một gói là có đủ hương vị từ chua ngọt, thơm béo đến giòn dẻo, rất tiện để ăn vặt mọi lúc.

🌿 Đặc điểm nổi bật:
• Thành phần: xoài, dứa, chuối, khoai lang, mít sấy
• Nhiều kết cấu: có loại dẻo, có loại giòn
• Đa dạng hương vị: chua ngọt của dứa, xoài; thơm của mít, chuối; bùi của khoai lang

🍽️ Cách dùng:
• Ăn trực tiếp như snack hằng ngày
• Mang đi làm, đi học, đi dã ngoại
• Trộn cùng sữa chua, ngũ cốc hoặc yến mạch
• Bày khay mứt, đĩa ăn vặt đãi khách

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Sau khi mở, đóng kín túi để các loại giòn không bị ỉu; nên dùng sớm

✅ Phù hợp cho:
• Gia đình có trẻ nhỏ thích ăn vặt
• Quà tặng tiện lợi, nhiều hương vị
• Người muốn thử nhiều loại trái cây Việt trong một gói

ℹ️ Thông tin sản phẩm:
• Khối lượng: 250g
• Danh mục: Trái cây sấy
• Xuất xứ: Việt Nam', mo_ta_en='This mixed dried fruit pack brings together five Vietnamese favorites: mango, pineapple, banana, sweet potato and jackfruit. One bag delivers a range of flavors and textures – sweet-tart, fragrant, chewy and crunchy – for easy snacking any time.

🌿 Highlights:
• Contains: dried mango, pineapple, banana, sweet potato and jackfruit
• A mix of chewy and crunchy pieces
• Tangy mango and pineapple, fragrant jackfruit and banana, earthy-sweet sweet potato

🍽️ How to Enjoy:
• Snack on it straight from the bag
• Pack for work, school, hikes or picnics
• Mix into yogurt, cereal or oatmeal
• Serve on a snack tray for guests

📦 Storage:
• Store in a cool, dry place away from sunlight
• Reseal after opening so the crunchy pieces stay crisp; best enjoyed soon

✅ Great For:
• Families with kids who love snacks
• Easy gifts with something for everyone
• Trying several Vietnamese fruits in one bag

ℹ️ Product Info:
• Net weight: 250g (8.8 oz)
• Category: Dried Fruit
• Origin: Vietnam' WHERE ma_san_pham=47;
UPDATE san_pham SET mo_ta='Trà ổi đào Mộc Châu được làm từ lá ổi đào non của vùng cao nguyên Mộc Châu, Sơn La. Lá non được sấy khô cẩn thận, khi pha cho nước trà thơm mát, vị dịu nhẹ. Theo kinh nghiệm dân gian, trà lá ổi được dùng để hỗ trợ tiêu hóa và đường huyết.

🌿 Đặc điểm nổi bật:
• Xuất xứ: cao nguyên Mộc Châu, Sơn La
• Lá ổi đào non sấy khô
• Nước trà thơm mát, vị chát nhẹ, dễ uống

🍽️ Cách dùng:
• Pha nóng: tráng trà bằng nước sôi, hãm 5–7 phút rồi thưởng thức
• Pha lạnh: hãm đậm rồi thêm đá, có thể thêm chút mật ong
• Uống sau bữa ăn để cảm giác nhẹ bụng
• Thay nước lọc trong ngày cho người thích vị trà nhẹ

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng và mùi lạ
• Sau khi mở, đóng kín túi hoặc cho vào hũ kín để giữ hương trà

✅ Phù hợp cho:
• Người thích trà thảo mộc nhẹ nhàng
• Uống hằng ngày cùng gia đình
• Người quan tâm lối sống lành mạnh (không thay thế thuốc)

ℹ️ Thông tin sản phẩm:
• Khối lượng: 100g
• Danh mục: Trà & Bánh mứt
• Xuất xứ: Mộc Châu, Sơn La, Việt Nam', mo_ta_en='Moc Chau guava leaf tea is made from young guava leaves grown on the Moc Chau plateau in Son La province. The leaves are carefully dried and brew into a cool, fragrant, gentle tea. In Vietnamese folk tradition, guava leaf tea is used to support digestion and healthy blood sugar.

🌿 Highlights:
• Origin: Moc Chau plateau, Son La, northern Vietnam
• Young guava leaves, carefully dried
• Fresh, fragrant brew with a mild, slightly astringent taste

🍽️ How to Enjoy:
• Hot: rinse the leaves with boiling water, steep 5–7 minutes and enjoy
• Iced: brew strong, pour over ice, add a little honey if you like
• Sip after meals for a light, comfortable feeling
• Enjoy throughout the day as a mild herbal drink

📦 Storage:
• Keep in a cool, dry place away from sunlight and strong odors
• After opening, reseal or move to an airtight container to keep the aroma

✅ Great For:
• Herbal tea lovers
• Everyday family drinking
• Wellness-minded drinkers (not a substitute for medical care)

ℹ️ Product Info:
• Net weight: 100g (3.5 oz)
• Category: Tea & Sweets
• Origin: Moc Chau, Son La, Vietnam' WHERE ma_san_pham=48;
UPDATE san_pham SET mo_ta='Trà atiso Đà Lạt chính hiệu được làm từ atiso trồng ở Đà Lạt – vùng cao nguyên mát mẻ nổi tiếng với loại cây này. Trà có vị hơi đắng nhẹ, hậu ngọt, uống mát lành; theo quan niệm dân gian, atiso giúp mát gan và giải nhiệt.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Đà Lạt, Lâm Đồng
• Làm từ atiso – đặc sản nổi tiếng của Đà Lạt
• Vị hơi đắng nhẹ, hậu ngọt, thơm dịu

🍽️ Cách dùng:
• Pha nóng với nước sôi, hãm vài phút rồi thưởng thức
• Pha lạnh với đá, thêm chút mật ong hoặc đường phèn
• Đun loãng làm nước uống giải nhiệt cho cả nhà ngày nóng
• Dùng sau bữa ăn nhiều dầu mỡ cho cảm giác nhẹ nhàng

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm và ánh nắng
• Sau khi mở, đóng kín túi hoặc cho vào hũ kín

✅ Phù hợp cho:
• Quà biếu từ Đà Lạt, quà Tết
• Người thích trà thảo mộc giải nhiệt
• Gia đình uống hằng ngày thay nước ngọt

ℹ️ Thông tin sản phẩm:
• Khối lượng: 100g
• Danh mục: Trà & Bánh mứt
• Xuất xứ: Đà Lạt, Lâm Đồng, Việt Nam', mo_ta_en='Authentic Da Lat artichoke tea comes from Da Lat, the cool highland city famous for its artichokes. It has a slightly bitter taste with a sweet finish and is refreshing to drink; in Vietnamese tradition, artichoke tea is enjoyed as a cooling drink that is good for the liver.

🌿 Highlights:
• Origin: Da Lat, Lam Dong, Vietnam''s Central Highlands
• Made from artichoke, a signature Da Lat crop
• Slightly bitter, sweet finish, gentle herbal aroma

🍽️ How to Enjoy:
• Steep in boiling water for a few minutes and sip hot
• Serve iced with a touch of honey or rock sugar
• Brew a big pot as a cooling family drink on hot days
• Enjoy after rich, heavy meals

📦 Storage:
• Store in a cool, dry place away from moisture and sunlight
• After opening, reseal tightly or keep in an airtight jar

✅ Great For:
• Gifts from Da Lat and Tết presents
• Fans of cooling herbal teas
• A daily family drink instead of soda

ℹ️ Product Info:
• Net weight: 100g (3.5 oz)
• Category: Tea & Sweets
• Origin: Da Lat, Lam Dong, Vietnam' WHERE ma_san_pham=49;
UPDATE san_pham SET mo_ta='Trà hoa cúc La Mã (chamomile) là loại trà thảo mộc được yêu thích trên khắp thế giới nhờ vị nhẹ và hương thơm dịu. Trà thường được uống vào buổi tối để thư giãn và giúp dễ ngủ, có thể pha nóng hoặc lạnh đều ngon.

🌿 Đặc điểm nổi bật:
• Làm từ hoa cúc La Mã sấy khô
• Hương thơm dịu nhẹ như táo, vị thanh
• Không đắng, dễ uống với mọi lứa tuổi người lớn

🍽️ Cách dùng:
• Pha nóng: hãm hoa với nước nóng khoảng 5 phút
• Pha lạnh: hãm đậm rồi thêm đá, thêm lát chanh
• Thêm mật ong hoặc mứt tắc mật ong cho vị ngọt dịu
• Uống buổi tối trước khi ngủ để thư giãn

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng và mùi lạ
• Sau khi mở, đóng kín túi hoặc cho vào hũ kín để giữ hương hoa

✅ Phù hợp cho:
• Người cần thư giãn sau ngày dài
• Thói quen uống trà buổi tối
• Quà tặng nhẹ nhàng cho người thân

ℹ️ Thông tin sản phẩm:
• Khối lượng: 100g
• Danh mục: Trà & Bánh mứt
• Loại: trà thảo mộc hoa cúc La Mã', mo_ta_en='Chamomile tea is a beloved herbal tea around the world, prized for its light taste and soothing aroma. It is a popular evening drink to help you relax and sleep well, and it is wonderful both hot and iced.

🌿 Highlights:
• Made from dried chamomile flowers
• Soft, apple-like floral aroma with a clean taste
• No bitterness – easy to enjoy

🍽️ How to Enjoy:
• Hot: steep the flowers in hot water for about 5 minutes
• Iced: brew strong, pour over ice and add a slice of lemon
• Sweeten with honey or kumquat-honey preserve
• Sip in the evening as part of a bedtime routine

📦 Storage:
• Keep in a cool, dry place away from sunlight and strong odors
• After opening, reseal or store in an airtight jar to keep the floral aroma

✅ Great For:
• Unwinding after a long day
• An evening tea ritual
• A thoughtful, gentle gift

ℹ️ Product Info:
• Net weight: 100g (3.5 oz)
• Category: Tea & Sweets
• Type: chamomile herbal tea' WHERE ma_san_pham=50;
UPDATE san_pham SET mo_ta='Trà bí đao mật ong là thức uống giải khát quen thuộc của người Việt, kết hợp bí đao với mật ong nguyên chất. Trà có vị ngọt tự nhiên từ mật ong, thơm nhẹ mùi bí đao, uống thanh mát, giải nhiệt rất hợp những ngày nóng.

🌿 Đặc điểm nổi bật:
• Kết hợp bí đao và mật ong nguyên chất
• Ngọt tự nhiên từ mật ong, thơm nhẹ mùi bí đao
• Vị thanh mát, dễ uống cho cả gia đình

🍽️ Cách dùng:
• Pha với nước nóng, khuấy tan rồi thêm đá
• Uống lạnh giải khát ngày hè
• Thêm hạt é, thạch hoặc nha đam cho ly trà thêm hấp dẫn
• Pha sẵn bình lớn để trong tủ lạnh dùng dần

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Sau khi mở, đóng kín túi; trà đã pha nên để tủ lạnh và dùng trong ngày

✅ Phù hợp cho:
• Gia đình cần thức uống giải nhiệt
• Thay nước ngọt có gas
• Người nhớ ly trà bí đao vỉa hè Sài Gòn

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Trà & Bánh mứt
• Xuất xứ: Việt Nam', mo_ta_en='Winter melon honey tea is a classic Vietnamese thirst-quencher, blending winter melon with pure honey. Naturally sweetened by the honey with a mellow winter melon flavor, it is light, cooling and perfect for hot days.

🌿 Highlights:
• Winter melon blended with pure honey
• Natural honey sweetness with a mellow winter melon taste
• Light and refreshing – easy for the whole family to enjoy

🍽️ How to Enjoy:
• Dissolve in hot water, then pour over ice
• Serve chilled as a summer refresher
• Add basil seeds, jelly or aloe vera for a fun drink
• Make a big pitcher and keep it in the fridge

📦 Storage:
• Store in a cool, dry place away from sunlight
• Reseal after opening; keep brewed tea in the fridge and drink it the same day

✅ Great For:
• Families looking for a cooling drink
• A swap for soda
• Anyone missing street-side winter melon tea in Saigon

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Tea & Sweets
• Origin: Vietnam' WHERE ma_san_pham=51;
UPDATE san_pham SET mo_ta='Bánh pía Sóc Trăng nhân sầu riêng là đặc sản nổi tiếng của miền Tây, mang đậm dấu ấn ẩm thực của cộng đồng người Hoa ở Sóc Trăng. Bánh có lớp vỏ mỏng xếp nhiều lớp, nhân sầu riêng thơm béo, ngọt vừa, thường được dùng làm quà biếu.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Sóc Trăng, miền Tây Nam Bộ
• Vỏ bánh mỏng, nhiều lớp, mềm xốp
• Nhân sầu riêng thơm béo đặc trưng

🍽️ Cách dùng:
• Cắt miếng nhỏ, thưởng thức cùng trà nóng
• Hâm nóng nhẹ trong lò nướng vài phút cho vỏ thơm hơn
• Dùng làm bánh ăn sáng hoặc ăn xế
• Bày mâm cúng, đãi khách ngày Tết, Trung Thu

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Sau khi mở, gói kín bánh còn lại; nên để tủ lạnh và dùng sớm vì có nhân sầu riêng

✅ Phù hợp cho:
• Quà biếu Tết, Trung Thu
• Tín đồ sầu riêng
• Người miền Tây xa quê nhớ bánh pía

ℹ️ Thông tin sản phẩm:
• Khối lượng: 400g
• Danh mục: Trà & Bánh mứt
• Xuất xứ: Sóc Trăng, Việt Nam', mo_ta_en='Soc Trang pia cake with durian filling is a famous Mekong Delta specialty with roots in the Chinese-Vietnamese community of Soc Trang. It has a thin, flaky, layered crust wrapped around a rich, fragrant durian filling, and it is a favorite gift.

🌿 Highlights:
• Origin: Soc Trang, Mekong Delta
• Thin, flaky, multi-layered crust
• Rich, fragrant durian filling with balanced sweetness

🍽️ How to Enjoy:
• Cut into small wedges and enjoy with hot tea
• Warm briefly in the oven for a more fragrant crust
• Have it for breakfast or an afternoon snack
• Serve to guests or place on the altar for Tết and Mid-Autumn

📦 Storage:
• Keep in a cool, dry place away from sunlight
• After opening, wrap the remaining cakes tightly; refrigerate and enjoy soon because of the durian filling

✅ Great For:
• Tết and Mid-Autumn Festival gifts
• Durian lovers
• Anyone from the Mekong Delta missing bánh pía

ℹ️ Product Info:
• Net weight: 400g (14.1 oz)
• Category: Tea & Sweets
• Origin: Soc Trang, Vietnam' WHERE ma_san_pham=52;
UPDATE san_pham SET mo_ta='Mứt gừng sả Hội An là món mứt truyền thống của phố cổ, kết hợp gừng và sả. Mứt có vị cay nhẹ của gừng, thơm mùi sả và ngọt dịu; theo kinh nghiệm dân gian, gừng giúp ấm bụng, hỗ trợ tiêu hóa và giữ ấm cơ thể.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Hội An, Quảng Nam
• Gừng kết hợp sả, sên đường theo cách làm mứt truyền thống
• Cay nhẹ, thơm sả, ngọt dịu, dẻo

🍽️ Cách dùng:
• Nhâm nhi cùng trà nóng ngày se lạnh
• Bày khay mứt Tết đãi khách
• Thả vài lát vào nước nóng pha thành trà gừng
• Ăn vài miếng sau bữa ăn cho ấm bụng

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Sau khi mở, đóng kín túi hoặc cho vào hũ để mứt không bị chảy đường, hút ẩm

✅ Phù hợp cho:
• Khay mứt Tết truyền thống
• Người thích vị cay ấm của gừng
• Quà mang hương vị phố cổ Hội An

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Trà & Bánh mứt
• Xuất xứ: Hội An, Quảng Nam, Việt Nam', mo_ta_en='Hoi An candied ginger with lemongrass is a traditional sweet from the ancient town of Hoi An. It is gently spicy from the ginger, fragrant with lemongrass and lightly sweet. In Vietnamese tradition, ginger is enjoyed to warm the body and aid digestion.

🌿 Highlights:
• Origin: Hoi An, Quang Nam, central Vietnam
• Ginger and lemongrass candied in sugar the traditional way
• Gentle heat, lemongrass fragrance, mild sweetness, chewy

🍽️ How to Enjoy:
• Nibble with hot tea on a chilly day
• Add to a Tết candy tray for guests
• Drop a few pieces into hot water for an easy ginger tea
• Have a piece after meals for a warm, settled stomach

📦 Storage:
• Keep in a cool, dry place away from sunlight
• After opening, reseal or store in a jar so the candy doesn''t get sticky or absorb moisture

✅ Great For:
• A traditional Tết candy tray
• Fans of warm, spicy ginger
• A gift with the flavor of old-town Hoi An

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Tea & Sweets
• Origin: Hoi An, Quang Nam, Vietnam' WHERE ma_san_pham=53;
UPDATE san_pham SET mo_ta='Kẹo dừa lá dứa Bến Tre là phiên bản thơm mùi lá dứa của món kẹo dừa nổi tiếng xứ dừa. Kẹo dai dẻo, béo thơm nước cốt dừa, hòa quyện mùi lá dứa tự nhiên và vị ngọt vừa phải, không gắt.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Bến Tre – quê hương kẹo dừa
• Làm từ dừa, thêm lá dứa (pandan) tạo hương thơm tự nhiên
• Dai dẻo, béo thơm, ngọt vừa phải

🍽️ Cách dùng:
• Ăn trực tiếp như kẹo ăn vặt
• Nhâm nhi cùng trà xanh hoặc cà phê
• Bày khay bánh kẹo ngày Tết
• Mang theo làm quà nhỏ cho bạn bè, đồng nghiệp

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng và nơi nóng để kẹo không bị chảy mềm
• Sau khi mở, đóng kín túi; có thể để ngăn mát tủ lạnh khi trời nóng

✅ Phù hợp cho:
• Quà tặng, quà Tết
• Trẻ em và người lớn thích kẹo dừa
• Người nhớ kẹo dừa Bến Tre tuổi thơ

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Trà & Bánh mứt
• Xuất xứ: Bến Tre, Việt Nam', mo_ta_en='Ben Tre pandan coconut candy is a pandan-flavored take on the famous coconut candy from Vietnam''s coconut country. Soft and chewy, it is rich with coconut and carries a natural pandan leaf aroma, with just the right amount of sweetness.

🌿 Highlights:
• Origin: Ben Tre, the home of Vietnamese coconut candy
• Made with coconut plus pandan leaf for natural fragrance
• Soft, chewy, rich and not overly sweet

🍽️ How to Enjoy:
• Enjoy as an everyday candy
• Pair with green tea or Vietnamese coffee
• Add to a Tết candy tray
• Share as small gifts with friends and coworkers

📦 Storage:
• Keep in a cool, dry place away from sunlight and heat so the candy doesn''t soften
• Reseal after opening; refrigerate in hot weather

✅ Great For:
• Gifts and Tết presents
• Kids and adults who love coconut candy
• Anyone nostalgic for Ben Tre coconut candy

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Tea & Sweets
• Origin: Ben Tre, Vietnam' WHERE ma_san_pham=54;
UPDATE san_pham SET mo_ta='Bánh dẻo nhân đậu xanh là loại bánh Trung Thu truyền thống của người Việt, bên cạnh bánh nướng. Bánh có lớp vỏ trắng dẻo mịn, nhân đậu xanh ngọt thơm, thường được bày mâm cỗ và biếu tặng trong dịp Tết Trung Thu.

🌿 Đặc điểm nổi bật:
• Bánh Trung Thu truyền thống kiểu Việt
• Vỏ bánh dẻo, mịn, thơm nhẹ
• Nhân đậu xanh ngọt bùi, thơm

🍽️ Cách dùng:
• Cắt bánh thành miếng nhỏ, thưởng thức cùng trà nóng
• Bày mâm cỗ Trung Thu, ngắm trăng cùng gia đình
• Để ngăn mát tủ lạnh một chút trước khi ăn cho vỏ dẻo mát
• Dùng làm bánh tráng miệng sau bữa ăn

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Sau khi mở, gói kín bánh còn lại và để tủ lạnh; nên dùng sớm

✅ Phù hợp cho:
• Tết Trung Thu, quà biếu người thân
• Trẻ em và gia đình đón Trung Thu xa quê
• Người thích bánh truyền thống ít béo hơn bánh nướng

ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Danh mục: Trà & Bánh mứt
• Loại: bánh dẻo Trung Thu nhân đậu xanh', mo_ta_en='Mung bean snow skin mooncake (bánh dẻo) is the traditional Vietnamese mooncake that sits alongside the baked version during the Mid-Autumn Festival. It has a soft, smooth, chewy skin around a sweet, fragrant mung bean filling, and is a symbol of the festival.

🌿 Highlights:
• Traditional Vietnamese Mid-Autumn mooncake
• Soft, smooth, chewy snow skin
• Sweet, nutty mung bean filling

🍽️ How to Enjoy:
• Cut into small wedges and serve with hot tea
• Set out for a Mid-Autumn moon-viewing gathering
• Chill briefly before serving for a cool, chewy skin
• Enjoy as a dessert after dinner

📦 Storage:
• Keep in a cool, dry place away from sunlight
• After opening, wrap the rest tightly and refrigerate; enjoy soon

✅ Great For:
• The Mid-Autumn Festival and family gifts
• Kids and families celebrating far from Vietnam
• Anyone who loves traditional mooncakes

ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Category: Tea & Sweets
• Type: mung bean snow skin mooncake' WHERE ma_san_pham=55;
UPDATE san_pham SET mo_ta='Mứt tắc (quất) ngâm mật ong là món quen thuộc trong nhiều gia đình Việt, kết hợp trái tắc với mật ong. Mứt có vị chua ngọt thanh mát; theo kinh nghiệm dân gian, tắc mật ong giúp dịu cổ họng. Có thể pha trà hoặc ăn trực tiếp.

🌿 Đặc điểm nổi bật:
• Trái tắc (quất) ngâm trong mật ong
• Vị chua ngọt hài hòa, thơm mùi vỏ tắc
• Dùng được cả trái lẫn nước mật ong

🍽️ Cách dùng:
• Pha 1–2 thìa với nước ấm thành trà tắc mật ong
• Pha nước tắc mật ong với đá giải khát
• Thêm vào trà xanh, trà hoa cúc cho vị chua ngọt
• Ăn trực tiếp vài trái khi cổ họng khó chịu

📦 Bảo quản:
• Đậy kín nắp sau mỗi lần dùng
• Dùng thìa sạch, khô; sau khi mở nên để ngăn mát tủ lạnh

✅ Phù hợp cho:
• Gia đình dùng hằng ngày, nhất là khi trời lạnh
• Người thích đồ uống chua ngọt tự nhiên
• Người nhớ ly tắc mật ong mẹ pha

ℹ️ Thông tin sản phẩm:
• Khối lượng: 250g
• Danh mục: Trà & Bánh mứt
• Xuất xứ: Việt Nam', mo_ta_en='Kumquat preserved in honey is a household favorite in many Vietnamese families. It tastes refreshingly sweet and tangy, and in Vietnamese tradition it is used to soothe the throat. Stir it into tea or enjoy it straight from the jar.

🌿 Highlights:
• Kumquats (tắc / quất) preserved in honey
• Balanced sweet-tart flavor with fragrant kumquat peel
• Use both the fruit and the honey syrup

🍽️ How to Enjoy:
• Stir 1–2 spoonfuls into warm water for kumquat honey tea
• Mix with cold water and ice for a refreshing drink
• Add to green tea or chamomile for a sweet-tart twist
• Eat a few kumquats straight when your throat feels scratchy

📦 Storage:
• Close the lid tightly after each use
• Use a clean, dry spoon; refrigerate after opening

✅ Great For:
• Everyday family use, especially in cold weather
• Fans of naturally sweet-tart drinks
• Anyone who grew up with mom''s kumquat honey

ℹ️ Product Info:
• Net weight: 250g (8.8 oz)
• Category: Tea & Sweets
• Origin: Vietnam' WHERE ma_san_pham=56;
UPDATE san_pham SET mo_ta='Trà móc câu Thái Nguyên thượng hạng được làm từ búp trà non cong như hình móc câu của vùng chè Thái Nguyên – vùng trà nổi tiếng nhất Việt Nam. Nước trà xanh vàng, hương cốm đặc trưng, vị chát nhẹ và hậu ngọt sâu.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Thái Nguyên – thủ phủ chè xanh Việt Nam
• Búp trà non, sao khô, cánh cong móc câu
• Hương thơm đặc trưng, vị chát dịu, hậu ngọt

🍽️ Cách dùng:
• Tráng ấm và tráng trà bằng nước sôi trước khi pha
• Pha với nước khoảng 80–90°C, hãm 1–2 phút; có thể pha nhiều nước
• Thưởng thức cùng bánh đậu xanh, kẹo lạc, mứt Tết
• Pha lạnh qua đêm trong tủ lạnh cho vị dịu mát

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng và mùi lạ
• Sau khi mở, đóng kín túi hoặc cho vào hộp kín; có thể để ngăn mát để giữ hương

✅ Phù hợp cho:
• Quà biếu cao cấp, quà Tết
• Người sành trà, thích trà xanh Việt
• Tiếp khách, thưởng trà buổi sáng

ℹ️ Thông tin sản phẩm:
• Khối lượng: 100g
• Danh mục: Trà & Bánh mứt
• Xuất xứ: Thái Nguyên, Việt Nam', mo_ta_en='Premium Thai Nguyen Moc Cau green tea is made from young tea buds that curl like a fishhook (''móc câu'') from Thai Nguyen, Vietnam''s most famous tea region. It brews a greenish-gold cup with a signature fragrant aroma, gentle astringency and a lingering sweet finish.

🌿 Highlights:
• Origin: Thai Nguyen, the heart of Vietnamese green tea
• Young tea buds, pan-dried into tight curled leaves
• Distinctive aroma, mild astringency, sweet aftertaste

🍽️ How to Enjoy:
• Rinse the teapot and leaves with boiling water first
• Brew at about 175–195°F for 1–2 minutes; re-steep several times
• Pair with mung bean cakes, peanut candy or Tết sweets
• Cold-brew overnight in the fridge for a mellow cup

📦 Storage:
• Keep in a cool, dry place away from sunlight and strong odors
• After opening, reseal or use an airtight tin; refrigeration helps keep the aroma

✅ Great For:
• Premium gifts and Tết presents
• Tea lovers and fans of Vietnamese green tea
• Serving guests or a morning tea ritual

ℹ️ Product Info:
• Net weight: 100g (3.5 oz)
• Category: Tea & Sweets
• Origin: Thai Nguyen, Vietnam' WHERE ma_san_pham=57;
UPDATE san_pham SET mo_ta='Chè khô hạt sen Long An là hạt sen nguyên chất được sấy khô, dùng để nấu các món chè hoặc ăn trực tiếp. Hạt sen có vị ngọt thanh, bùi nhẹ và từ lâu được người Việt xem là món ăn bổ dưỡng trong bữa ăn gia đình.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Long An, miền Tây Nam Bộ
• Hạt sen nguyên chất, sấy khô
• Vị ngọt thanh, bùi, khi nấu chín mềm và thơm

🍽️ Cách dùng:
• Ngâm nước khoảng 1–2 giờ trước khi nấu cho hạt mềm đều
• Nấu chè hạt sen long nhãn hoặc chè hạt sen đường phèn
• Thêm vào chè đậu xanh, chè sâm bổ lượng
• Hầm cùng gà, sườn hoặc nấu cháo hạt sen

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm
• Sau khi mở, đóng kín túi hoặc cho vào hũ kín; có thể để ngăn mát tủ lạnh để giữ lâu hơn

✅ Phù hợp cho:
• Nấu chè cho gia đình, đám giỗ, ngày rằm
• Người thích món ăn truyền thống thanh đạm
• Người nhớ chè hạt sen quê nhà

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Trà & Bánh mứt
• Xuất xứ: Long An, Việt Nam', mo_ta_en='Long An dried lotus seeds are pure lotus seeds dried with care, ready for making Vietnamese sweet soups (chè) or enjoying as is. They are delicately sweet and nutty, and have long been valued in Vietnamese home cooking as a nourishing ingredient.

🌿 Highlights:
• Origin: Long An, Mekong Delta region
• Pure lotus seeds, dried
• Delicately sweet and nutty; soft and fragrant once cooked

🍽️ How to Enjoy:
• Soak in water for about 1–2 hours before cooking so they soften evenly
• Make chè hạt sen long nhãn (with longan) or lotus seed soup with rock sugar
• Add to mung bean chè or chè sâm bổ lượng
• Simmer with chicken or pork ribs, or cook into rice porridge

📦 Storage:
• Store in a cool, dry place away from moisture
• After opening, reseal or move to an airtight jar; refrigerate to keep them longer

✅ Great For:
• Making chè for family, memorial days and full-moon days
• Fans of light, traditional dishes
• Anyone missing homemade lotus seed chè

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Tea & Sweets
• Origin: Long An, Vietnam' WHERE ma_san_pham=58;
UPDATE san_pham SET mo_ta='Mắm ruốc Huế nguyên chất được làm từ tép biển tươi muối và ủ lâu ngày theo cách truyền thống của xứ Huế. Mắm có màu hồng tím đặc trưng, mùi thơm nồng, là linh hồn của tô bún bò Huế và nhiều món ăn miền Trung.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Huế, miền Trung Việt Nam
• Tép biển tươi muối và ủ lâu ngày
• Màu hồng tím đặc trưng, mùi nồng, vị mặn đậm

🍽️ Cách dùng:
• Khuấy tan với nước, để lắng rồi chắt lấy phần nước trong cho vào nồi bún bò Huế
• Làm mắm ruốc xào sả ớt ăn với cơm trắng
• Pha nước chấm ruốc cho xoài xanh, cóc, ổi
• Kho thịt ba chỉ với ruốc kiểu Huế

📦 Bảo quản:
• Đậy kín nắp sau khi dùng để giữ mùi không lan ra ngoài
• Dùng thìa sạch, khô; sau khi mở nên để tủ lạnh

✅ Phù hợp cho:
• Nấu bún bò Huế chuẩn vị tại nhà
• Người miền Trung xa quê
• Người thích món ăn đậm đà, cay nồng

ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Danh mục: Gia vị Việt
• Xuất xứ: Huế, Việt Nam', mo_ta_en='Pure Hue shrimp paste (mắm ruốc) is made from fresh tiny sea shrimp, salted and aged for a long time the traditional Hue way. With its signature pinkish-purple color and pungent aroma, it is the soul of bun bo Hue and many central Vietnamese dishes.

🌿 Highlights:
• Origin: Hue, central Vietnam
• Fresh tiny sea shrimp salted and aged for a long time
• Pinkish-purple color, pungent aroma, deep salty flavor

🍽️ How to Enjoy:
• Dissolve in water, let it settle, then add the clear liquid to your bun bo Hue broth
• Stir-fry with lemongrass and chili for a dip to eat with rice
• Mix into a dipping sauce for green mango, guava or other tart fruit
• Braise pork belly with shrimp paste, Hue style

📦 Storage:
• Close the lid tightly after each use so the aroma stays contained
• Use a clean, dry spoon; refrigerate after opening

✅ Great For:
• Cooking authentic bun bo Hue at home
• Central Vietnamese families far from home
• Lovers of bold, pungent flavors

ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Category: Vietnamese Seasonings
• Origin: Hue, Vietnam' WHERE ma_san_pham=59;
UPDATE san_pham SET mo_ta='Mắm cá linh Châu Đốc (An Giang) là một trong những đặc sản nổi tiếng nhất miền Tây. Mắm được làm từ cá linh mùa nước nổi, ủ hơn 6 tháng cho thịt cá mềm, thơm và đậm đà – món ăn gắn liền với ký ức của người miền Tây.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Châu Đốc, An Giang – thủ phủ mắm miền Tây
• Cá linh mùa nước nổi, ủ mắm hơn 6 tháng
• Thịt cá mềm, mùi mắm thơm nồng, vị mặn ngọt đậm đà

🍽️ Cách dùng:
• Nấu lẩu mắm hoặc bún mắm miền Tây với cá, tôm, mực và rau đồng
• Chưng mắm với thịt bằm, trứng, ăn kèm rau sống
• Làm mắm kho ăn với cơm trắng và rau luộc
• Trộn mắm với tỏi, ớt, đường, chanh làm món ăn kèm

📦 Bảo quản:
• Đậy kín nắp sau khi dùng
• Dùng đũa, thìa sạch; sau khi mở nên để tủ lạnh

✅ Phù hợp cho:
• Gia đình nấu lẩu mắm, bún mắm cuối tuần
• Người miền Tây xa quê
• Người thích món mắm đậm đà

ℹ️ Thông tin sản phẩm:
• Khối lượng: 500g
• Danh mục: Gia vị Việt
• Xuất xứ: Châu Đốc, An Giang, Việt Nam', mo_ta_en='Chau Doc fermented linh fish (mắm cá linh) from An Giang is one of the Mekong Delta''s most famous specialties. It is made from linh fish caught during the flood season and fermented for over 6 months until tender, fragrant and deeply savory.

🌿 Highlights:
• Origin: Chau Doc, An Giang – the fermented fish capital of the Mekong Delta
• Flood-season linh fish fermented for over 6 months
• Tender fish, bold aroma, rich salty-sweet flavor

🍽️ How to Enjoy:
• Make Mekong-style fermented fish hot pot (lẩu mắm) or bún mắm with fish, shrimp, squid and greens
• Steam with ground pork and egg, served with fresh herbs
• Braise into mắm kho to eat with rice and boiled vegetables
• Mix with garlic, chili, sugar and lime as a side dish

📦 Storage:
• Close the lid tightly after use
• Use clean utensils; refrigerate after opening

✅ Great For:
• Weekend hot pot and bún mắm with family
• Mekong Delta natives far from home
• Fans of bold fermented flavors

ℹ️ Product Info:
• Net weight: 500g (17.6 oz)
• Category: Vietnamese Seasonings
• Origin: Chau Doc, An Giang, Vietnam' WHERE ma_san_pham=60;
UPDATE san_pham SET mo_ta='Tương ớt Sriracha kiểu Việt có vị cay nồng hòa quyện với mùi tỏi đặc trưng – loại tương ớt quen thuộc trên bàn ăn của người Việt. Sản phẩm không chất bảo quản và rất đa dụng: dùng chấm, ướp hay nấu đều được.

🌿 Đặc điểm nổi bật:
• Tương ớt kiểu Việt từ ớt và tỏi
• Cay nồng, thơm tỏi, hơi ngọt chua
• Không chất bảo quản

🍽️ Cách dùng:
• Thêm vào tô phở, hủ tiếu, bún bò cùng tương đen
• Chấm chả giò, gà rán, khoai tây chiên
• Ướp thịt nướng, cánh gà, tôm
• Trộn với mayonnaise làm sốt cay cho bánh mì, burger

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Sau khi mở, đậy kín nắp và để tủ lạnh để giữ màu và hương vị

✅ Phù hợp cho:
• Người mê vị cay
• Bếp gia đình dùng hằng ngày
• Ăn phở, bánh mì chuẩn kiểu Việt

ℹ️ Thông tin sản phẩm:
• Dung tích: 300ml
• Danh mục: Gia vị Việt
• Loại: tương ớt kiểu Việt', mo_ta_en='Vietnamese-style Sriracha chili sauce delivers a bold heat with a signature garlic flavor – the chili sauce you''ll find on Vietnamese tables everywhere. It contains no preservatives and is incredibly versatile for dipping, marinating or cooking.

🌿 Highlights:
• Vietnamese-style chili sauce made with chili and garlic
• Spicy, garlicky, with a touch of sweet and tangy
• No preservatives

🍽️ How to Enjoy:
• Squeeze into pho, hu tieu or bun bo along with hoisin
• Dip egg rolls, fried chicken or fries
• Marinate grilled meats, chicken wings or shrimp
• Mix with mayo for a spicy sauce on bánh mì or burgers

📦 Storage:
• Store in a cool, dry place away from sunlight
• After opening, close tightly and refrigerate to keep its color and flavor

✅ Great For:
• Chili lovers
• Everyday home cooking
• Pho and bánh mì nights

ℹ️ Product Info:
• Volume: 300ml (10.1 fl oz)
• Category: Vietnamese Seasonings
• Type: Vietnamese-style chili sauce' WHERE ma_san_pham=61;
UPDATE san_pham SET mo_ta='Muối ớt tôm sả là hỗn hợp muối, ớt, tôm khô và sả phơi khô – loại muối chấm ăn vặt được người Việt rất yêu thích. Vị mặn, cay, thơm mùi tôm và sả hòa quyện, chấm trái cây hay rắc mì gói đều ngon.

🌿 Đặc điểm nổi bật:
• Thành phần: muối, ớt, tôm khô, sả phơi khô
• Vị mặn cay hài hòa, thơm mùi tôm khô và sả
• Dạng hạt khô, tiện dùng

🍽️ Cách dùng:
• Chấm xoài xanh, cóc, ổi, mận, dứa
• Rắc lên mì gói, cơm trắng hoặc trứng chiên
• Trộn bánh tráng trộn tại nhà
• Chấm gà luộc, trứng vịt lộn, bắp luộc

📦 Bảo quản:
• Đậy kín sau khi dùng, để nơi khô ráo, thoáng mát
• Tránh để nước lọt vào hũ/túi để muối không bị vón cục

✅ Phù hợp cho:
• Hội mê ăn vặt, trái cây chua
• Sinh viên, dân văn phòng
• Người nhớ muối tôm quà vặt tuổi thơ

ℹ️ Thông tin sản phẩm:
• Khối lượng: 100g
• Danh mục: Gia vị Việt
• Xuất xứ: Việt Nam', mo_ta_en='Lemongrass shrimp chili salt is a blend of salt, chili, dried shrimp and dried lemongrass – a beloved Vietnamese snacking salt. Salty, spicy and fragrant with shrimp and lemongrass, it is delicious for dipping fruit or sprinkling on instant noodles.

🌿 Highlights:
• Ingredients: salt, chili, dried shrimp and dried lemongrass
• Salty-spicy balance with savory shrimp and citrusy lemongrass
• Dry, granular and easy to use

🍽️ How to Enjoy:
• Dip green mango, guava, pineapple or other tart fruit
• Sprinkle on instant noodles, rice or fried eggs
• Toss into homemade rice paper salad (bánh tráng trộn)
• Dip boiled chicken, eggs or corn on the cob

📦 Storage:
• Close tightly after use and store in a cool, dry place
• Keep water out of the container so the salt doesn''t clump

✅ Great For:
• Snack lovers and sour-fruit fans
• Students and office snacking
• Anyone nostalgic for Vietnamese street snacks

ℹ️ Product Info:
• Net weight: 100g (3.5 oz)
• Category: Vietnamese Seasonings
• Origin: Vietnam' WHERE ma_san_pham=62;
UPDATE san_pham SET mo_ta='Nước mắm cốt Nha Trang 35 độ đạm là nước mắm truyền thống của vùng biển Nha Trang (Khánh Hòa). Nước mắm có màu vàng trong, vị ngọt hậu và mùi thơm nhẹ hơn nước mắm Phú Quốc, rất phù hợp cho nấu ăn hằng ngày.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Nha Trang, Khánh Hòa – vùng biển miền Trung
• Nước mắm cốt, độ đạm 35 độ
• Màu vàng trong, vị ngọt hậu, mùi thơm nhẹ, dễ dùng

🍽️ Cách dùng:
• Pha nước mắm chua ngọt chấm chả giò, bún thịt nướng, gỏi cuốn
• Ướp thịt, cá, tôm trước khi nướng hoặc kho
• Nêm canh, món xào, món kho thay muối
• Chấm trực tiếp với ớt tươi ăn cùng cơm, rau luộc

📦 Bảo quản:
• Đậy kín nắp, để nơi thoáng mát, tránh nắng trực tiếp
• Nước mắm truyền thống có thể xuất hiện tinh thể muối dưới đáy chai – đây là hiện tượng tự nhiên

✅ Phù hợp cho:
• Bếp gia đình Việt hằng ngày
• Người thích nước mắm thơm nhẹ, không quá nồng
• Nấu các món Việt chuẩn vị

ℹ️ Thông tin sản phẩm:
• Dung tích: 500ml
• Danh mục: Gia vị Việt
• Xuất xứ: Nha Trang, Khánh Hòa, Việt Nam', mo_ta_en='This first-press Nha Trang fish sauce at 35°N (35 degrees of protein) comes from the coastal city of Nha Trang in Khanh Hoa province. Clear and golden, it has a sweet finish and a lighter aroma than Phu Quoc fish sauce, making it ideal for everyday cooking.

🌿 Highlights:
• Origin: Nha Trang, Khanh Hoa, on Vietnam''s central coast
• First-press (nước mắm cốt) fish sauce, 35°N protein
• Clear golden color, sweet finish, gentle aroma

🍽️ How to Enjoy:
• Make nước chấm dipping sauce for egg rolls and bún thịt nướng
• Marinate meat, fish or shrimp before grilling or braising
• Season soups, stir-fries and braises in place of salt
• Serve straight with fresh chili alongside rice and boiled greens

📦 Storage:
• Close the cap tightly and keep in a cool place away from direct sunlight
• Salt crystals may form at the bottom – this is natural

✅ Great For:
• Everyday Vietnamese home cooking
• Anyone who prefers a milder fish sauce
• Cooking authentic Vietnamese dishes

ℹ️ Product Info:
• Volume: 500ml (16.9 fl oz)
• Category: Vietnamese Seasonings
• Origin: Nha Trang, Khanh Hoa, Vietnam' WHERE ma_san_pham=63;
UPDATE san_pham SET mo_ta='Bột nêm hải sản Phú Quốc được chiết xuất từ cá cơm và tôm tươi, mang lại vị umami đậm đà tự nhiên cho món ăn. Sản phẩm không bột ngọt, là lựa chọn tiện lợi để nêm nếm các món canh, xào, kho hằng ngày.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Phú Quốc, Kiên Giang
• Chiết xuất từ cá cơm và tôm tươi
• Vị ngọt umami tự nhiên của hải sản, không bột ngọt

🍽️ Cách dùng:
• Nêm canh chua, canh rau, súp, cháo hải sản
• Nêm nước dùng bún, phở, hủ tiếu
• Ướp tôm, cá, mực trước khi nướng hoặc chiên
• Rắc một chút khi xào rau, xào mì cho đậm vị

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm
• Sau khi mở, đóng kín túi hoặc cho vào hũ kín; dùng thìa khô để tránh vón cục

✅ Phù hợp cho:
• Bếp gia đình bận rộn
• Người muốn nêm nếm không dùng bột ngọt
• Nấu các món hải sản kiểu Việt

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Gia vị Việt
• Xuất xứ: Phú Quốc, Kiên Giang, Việt Nam', mo_ta_en='Phu Quoc seafood seasoning is made from fresh anchovies and shrimp extracts, adding rich, natural umami to your cooking. It contains no MSG and is a convenient way to season everyday soups, stir-fries and braises.

🌿 Highlights:
• Origin: Phu Quoc island, Kien Giang
• Made from fresh anchovy and shrimp extracts
• Natural seafood umami, no MSG

🍽️ How to Enjoy:
• Season sour soup (canh chua), vegetable soups and seafood porridge
• Boost broths for bún, pho or hu tieu
• Season shrimp, fish or squid before grilling or frying
• Add a pinch to stir-fried vegetables or noodles

📦 Storage:
• Store in a cool, dry place away from moisture
• After opening, reseal or move to an airtight jar; use a dry spoon to prevent clumping

✅ Great For:
• Busy home cooks
• Anyone seasoning without MSG
• Vietnamese-style seafood dishes

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Vietnamese Seasonings
• Origin: Phu Quoc, Kien Giang, Vietnam' WHERE ma_san_pham=64;
UPDATE san_pham SET mo_ta='Gói gia vị phở Bắc truyền thống Hà Nội gồm quế, hồi, thảo quả và đinh hương – những hương liệu làm nên mùi thơm đặc trưng của nồi nước dùng phở. Chỉ cần một gói là bạn có thể nấu một nồi phở chuẩn vị Hà Nội ngay tại nhà.

🌿 Đặc điểm nổi bật:
• Phong cách phở Bắc Hà Nội
• Thành phần: quế, hồi, thảo quả, đinh hương
• Hương thơm ấm, sâu, đúng chất nước dùng phở

🍽️ Cách dùng:
• Rang sơ gia vị trên chảo khô cho dậy mùi trước khi nấu
• Cho vào túi lọc, thả vào nồi nước hầm xương bò cùng hành, gừng nướng
• Nêm nước mắm, muối, đường phèn vừa ăn
• Cũng dùng được cho phở gà, bò kho hoặc món hầm

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng và ẩm
• Sau khi mở, đóng kín để giữ tinh dầu và mùi thơm

✅ Phù hợp cho:
• Gia đình nấu phở cuối tuần
• Người lần đầu tự nấu phở tại nhà
• Người Hà Nội xa quê nhớ vị phở Bắc

ℹ️ Thông tin sản phẩm:
• Khối lượng: 100g
• Danh mục: Gia vị Việt
• Phong cách: phở Bắc Hà Nội', mo_ta_en='This traditional Hanoi northern-style pho spice kit includes cinnamon, star anise, black cardamom and cloves – the aromatics behind pho''s unmistakable broth. One pack makes a full pot of authentic Hanoi-style pho at home.

🌿 Highlights:
• Hanoi northern-style pho blend
• Contains cinnamon, star anise, black cardamom and cloves
• Warm, deep aroma true to classic pho broth

🍽️ How to Enjoy:
• Toast the spices briefly in a dry pan to release their aroma
• Put them in a spice bag and simmer in beef bone broth with charred onion and ginger
• Season with fish sauce, salt and rock sugar to taste
• Also great for chicken pho, bò kho or other stews

📦 Storage:
• Store in a cool, dry place away from sunlight and moisture
• After opening, seal tightly to keep the essential oils and aroma

✅ Great For:
• Weekend family pho
• First-timers making pho from scratch
• Hanoians far from home missing northern pho

ℹ️ Product Info:
• Net weight: 100g (3.5 oz)
• Category: Vietnamese Seasonings
• Style: Hanoi northern pho' WHERE ma_san_pham=65;
UPDATE san_pham SET mo_ta='Gia vị bún bò Huế cay là hỗn hợp sả, ruốc và ớt hòa quyện – ba hương vị làm nên linh hồn của tô bún bò Huế. Sản phẩm giúp bạn nấu nồi bún bò cay nồng, thơm sả, đậm đà chuẩn vị xứ Huế mà không cần chuẩn bị quá nhiều nguyên liệu.

🌿 Đặc điểm nổi bật:
• Phong cách: bún bò Huế miền Trung
• Thành phần chính: sả, mắm ruốc, ớt
• Cay nồng, thơm sả, đậm mùi ruốc

🍽️ Cách dùng:
• Hầm xương bò, giò heo, rồi cho gia vị vào nồi nước dùng
• Thêm bắp bò, chả Huế, huyết theo sở thích
• Ăn với bún sợi to, rau sống, bắp chuối bào, chanh
• Điều chỉnh lượng gia vị theo độ cay mong muốn

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Sau khi mở, đóng kín và để tủ lạnh nếu chưa dùng hết

✅ Phù hợp cho:
• Gia đình nấu bún bò cuối tuần
• Người mê vị cay
• Người miền Trung xa quê

ℹ️ Thông tin sản phẩm:
• Khối lượng: 100g
• Danh mục: Gia vị Việt
• Phong cách: bún bò Huế', mo_ta_en='This spicy bun bo Hue seasoning blends lemongrass, shrimp paste and chili – the three flavors at the heart of Hue''s famous beef noodle soup. It lets you make a fiery, lemongrass-scented, deeply savory pot of bun bo Hue without hunting down a long list of ingredients.

🌿 Highlights:
• Style: bun bo Hue from central Vietnam
• Key ingredients: lemongrass, shrimp paste and chili
• Spicy, lemongrass-forward, with savory shrimp paste depth

🍽️ How to Enjoy:
• Simmer beef bones and pork hock, then add the seasoning to the broth
• Add beef shank, Vietnamese pork roll (chả) or other toppings you like
• Serve with thick round rice noodles, fresh herbs, shredded banana blossom and lime
• Adjust the amount to suit your spice level

📦 Storage:
• Store in a cool, dry place away from sunlight
• After opening, seal tightly and refrigerate any leftovers

✅ Great For:
• Weekend family cooking
• Spice lovers
• Central Vietnamese families far from home

ℹ️ Product Info:
• Net weight: 100g (3.5 oz)
• Category: Vietnamese Seasonings
• Style: bun bo Hue' WHERE ma_san_pham=66;
UPDATE san_pham SET mo_ta='Mắm tôm Hải Phòng nguyên chất có màu tím hồng và mùi nồng đặc trưng – gia vị không thể thiếu khi ăn bún đậu mắm tôm. Đây là loại mắm tôm quen thuộc của miền Bắc, được làm từ tôm muối lên men theo cách truyền thống.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Hải Phòng, miền Bắc Việt Nam
• Mắm tôm nguyên chất, lên men theo cách truyền thống
• Màu tím hồng, mùi nồng, vị mặn đậm

🍽️ Cách dùng:
• Pha với đường, chanh hoặc quất, ớt rồi đánh sủi bọt để chấm bún đậu
• Chấm thịt luộc, chả cốm, lòng lợn
• Nêm bún riêu, bún ốc, canh cua
• Làm món chả cá Lã Vọng chấm mắm tôm

📦 Bảo quản:
• Đậy kín nắp ngay sau khi dùng để giữ mùi
• Dùng thìa sạch, khô; sau khi mở nên để tủ lạnh

✅ Phù hợp cho:
• Bữa bún đậu mắm tôm cùng gia đình, bạn bè
• Người Bắc xa quê
• Người thích món ăn đậm vị

ℹ️ Thông tin sản phẩm:
• Khối lượng: 250g
• Danh mục: Gia vị Việt
• Xuất xứ: Hải Phòng, Việt Nam', mo_ta_en='Pure Hai Phong fermented shrimp paste (mắm tôm) is purplish-pink with a bold, signature aroma, and it is essential for the famous northern dish bun dau mam tom. It is made from salted shrimp fermented the traditional northern way.

🌿 Highlights:
• Origin: Hai Phong, northern Vietnam
• Pure shrimp paste, fermented the traditional way
• Purplish-pink, bold aroma, intensely salty and savory

🍽️ How to Enjoy:
• Mix with sugar, lime or kumquat juice and chili, then whisk until foamy for bun dau (fried tofu and noodles)
• Dip boiled pork or Vietnamese sausages
• Season bún riêu, snail noodle soup or crab soup
• Serve with turmeric fish (chả cá Lã Vọng)

📦 Storage:
• Close the lid right after use to keep the aroma contained
• Use a clean, dry spoon; refrigerate after opening

✅ Great For:
• Bun dau mam tom nights with friends and family
• Northern Vietnamese far from home
• Fans of bold, funky flavors

ℹ️ Product Info:
• Net weight: 250g (8.8 oz)
• Category: Vietnamese Seasonings
• Origin: Hai Phong, Vietnam' WHERE ma_san_pham=67;
UPDATE san_pham SET mo_ta='Hạt tiêu đen Phú Quốc nguyên hạt được trồng tự nhiên trên đảo Phú Quốc – vùng hồ tiêu nổi tiếng của Việt Nam. Hạt tiêu chắc, thơm cay đặc trưng, đạt chất lượng xuất khẩu, xay tươi khi dùng sẽ giữ trọn hương vị.

🌿 Đặc điểm nổi bật:
• Xuất xứ: đảo Phú Quốc, Kiên Giang
• Tiêu đen nguyên hạt, trồng tự nhiên, chất lượng xuất khẩu
• Mùi thơm nồng, vị cay ấm đặc trưng

🍽️ Cách dùng:
• Xay tươi rắc lên phở, cháo, trứng, bít tết
• Ướp thịt kho tiêu, cá kho tộ, gà kho gừng
• Làm muối tiêu chanh chấm hải sản, gà luộc
• Đập dập nấu canh, hầm xương cho thơm

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ánh nắng
• Đóng kín sau khi mở; chỉ xay lượng vừa đủ dùng để giữ hương

✅ Phù hợp cho:
• Bếp gia đình yêu gia vị chất lượng
• Quà biếu đặc sản Phú Quốc
• Đầu bếp, người thích nấu ăn

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Gia vị Việt
• Xuất xứ: Phú Quốc, Kiên Giang, Việt Nam', mo_ta_en='Whole Phu Quoc black peppercorns are naturally grown on Phu Quoc island, one of Vietnam''s renowned pepper regions. Firm, fragrant and pleasantly hot, these export-quality peppercorns keep their full flavor when freshly ground.

🌿 Highlights:
• Origin: Phu Quoc island, Kien Giang
• Whole black peppercorns, naturally grown, export quality
• Bold aroma with a warm, lingering heat

🍽️ How to Enjoy:
• Grind fresh over pho, porridge, eggs or steak
• Season peppery braised pork (thịt kho tiêu) or clay-pot fish
• Make salt-pepper-lime dip for seafood and boiled chicken
• Crack and add to soups and bone broths

📦 Storage:
• Store in a cool, dry place away from sunlight
• Keep sealed after opening; grind only what you need to keep the aroma

✅ Great For:
• Home cooks who love quality spices
• Phu Quoc specialty gifts
• Chefs and food lovers

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Vietnamese Seasonings
• Origin: Phu Quoc, Kien Giang, Vietnam' WHERE ma_san_pham=68;
UPDATE san_pham SET mo_ta='Sả khô nghiền mịn Tây Ninh được làm từ sả tươi phơi khô rồi xay thành bột, giữ nguyên tinh dầu tự nhiên. Đây là cách tiện lợi để có mùi sả thơm nồng cho món ăn mà không cần băm sả tươi.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Tây Ninh, miền Đông Nam Bộ
• Sả tươi phơi khô, xay mịn thành bột
• Giữ tinh dầu tự nhiên, thơm nồng mùi sả

🍽️ Cách dùng:
• Ướp thịt nướng, gà nướng sả, sườn nướng
• Làm gà xào sả ớt, mực xào sả
• Nêm lẩu Thái, bún bò, canh chua
• Trộn với muối ớt làm muối chấm

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng và ẩm
• Đóng kín sau khi mở để giữ mùi thơm; dùng thìa khô

✅ Phù hợp cho:
• Bếp gia đình bận rộn
• Người khó tìm sả tươi ở nơi mình sống
• Nấu các món Việt, món Thái

ℹ️ Thông tin sản phẩm:
• Khối lượng: 100g
• Danh mục: Gia vị Việt
• Xuất xứ: Tây Ninh, Việt Nam', mo_ta_en='Tay Ninh ground dried lemongrass is fresh lemongrass that has been sun-dried and finely milled into powder while keeping its natural essential oils. It is an easy way to add bold lemongrass flavor to your cooking without chopping fresh stalks.

🌿 Highlights:
• Origin: Tay Ninh, southern Vietnam
• Fresh lemongrass, dried and finely ground
• Keeps its natural oils for a strong, citrusy aroma

🍽️ How to Enjoy:
• Marinate grilled pork, lemongrass chicken or ribs
• Make chicken or squid stir-fried with lemongrass and chili
• Season Thai-style hot pot, bun bo or canh chua
• Mix with chili salt for a dipping salt

📦 Storage:
• Store in a cool, dry place away from sunlight and moisture
• Seal tightly after opening to keep the aroma; use a dry spoon

✅ Great For:
• Busy home cooks
• Anyone who can''t easily find fresh lemongrass
• Vietnamese and Thai cooking

ℹ️ Product Info:
• Net weight: 100g (3.5 oz)
• Category: Vietnamese Seasonings
• Origin: Tay Ninh, Vietnam' WHERE ma_san_pham=69;
UPDATE san_pham SET mo_ta='Mắm tép Hà Tĩnh được làm từ tép tươi muối và ủ theo phương pháp cổ truyền của người miền Trung. Mắm có vị mặn ngọt đậm đà, mùi thơm đặc biệt mà ít nơi nào có được – món ăn dân dã gắn liền với bữa cơm quê.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Hà Tĩnh, Bắc Trung Bộ
• Tép tươi muối, ủ theo phương pháp cổ truyền
• Vị mặn ngọt đậm, mùi thơm đặc trưng

🍽️ Cách dùng:
• Xào mắm tép với thịt ba chỉ, sả, ớt ăn với cơm nóng
• Chấm rau luộc, khoai luộc, thịt luộc
• Pha thêm tỏi, ớt, chanh, đường làm nước chấm
• Nêm canh, món kho cho đậm vị kiểu miền Trung

📦 Bảo quản:
• Đậy kín nắp sau khi dùng
• Dùng thìa sạch, khô; sau khi mở nên để tủ lạnh

✅ Phù hợp cho:
• Bữa cơm gia đình kiểu quê
• Người Hà Tĩnh, Nghệ An xa quê
• Người thích món mắm dân dã

ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Danh mục: Gia vị Việt
• Xuất xứ: Hà Tĩnh, Việt Nam', mo_ta_en='Ha Tinh fermented baby shrimp (mắm tép) is made from fresh tiny shrimp, salted and fermented using traditional methods of north-central Vietnam. It has a deep salty-sweet flavor and a one-of-a-kind aroma – a rustic staple of countryside home cooking.

🌿 Highlights:
• Origin: Ha Tinh, north-central Vietnam
• Fresh tiny shrimp salted and fermented the traditional way
• Rich salty-sweet flavor with a distinctive aroma

🍽️ How to Enjoy:
• Stir-fry with pork belly, lemongrass and chili to eat with hot rice
• Dip boiled vegetables, sweet potatoes or boiled pork
• Mix with garlic, chili, lime and sugar for a dipping sauce
• Add to soups and braises for central-Vietnam-style depth

📦 Storage:
• Close the lid tightly after use
• Use a clean, dry spoon; refrigerate after opening

✅ Great For:
• Homestyle family meals
• Folks from Ha Tinh and Nghe An far from home
• Fans of rustic fermented flavors

ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Category: Vietnamese Seasonings
• Origin: Ha Tinh, Vietnam' WHERE ma_san_pham=70;
UPDATE san_pham SET mo_ta='Hạt điều rang muối Bình Phước được làm từ hạt điều nguyên trắng của Bình Phước – thủ phủ điều của Việt Nam. Hạt được rang giòn với vị mặn nhẹ, béo bùi, là món snack cao cấp và giàu dinh dưỡng.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Bình Phước – vùng trồng điều lớn nhất Việt Nam
• Hạt điều nguyên trắng, rang giòn
• Béo bùi, giòn thơm, mặn nhẹ vừa phải

🍽️ Cách dùng:
• Ăn trực tiếp như món snack hằng ngày
• Bày khay bánh kẹo đãi khách ngày Tết
• Rắc lên salad, gà xào hạt điều, xôi
• Nhâm nhi cùng trà, cà phê hoặc bia

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Sau khi mở, đóng kín túi hoặc cho vào hũ kín để giữ độ giòn

✅ Phù hợp cho:
• Quà biếu Tết, quà tặng cao cấp
• Snack lành cho dân văn phòng
• Tiệc tụng, họp mặt gia đình

ℹ️ Thông tin sản phẩm:
• Khối lượng: 250g
• Danh mục: Đồ ăn vặt
• Xuất xứ: Bình Phước, Việt Nam', mo_ta_en='Binh Phuoc salted roasted cashews are whole white cashews from Binh Phuoc, Vietnam''s cashew capital. Roasted until crunchy with a light touch of salt, they are rich, buttery and nutritious – a premium snack.

🌿 Highlights:
• Origin: Binh Phuoc – Vietnam''s largest cashew-growing province
• Whole white cashews, roasted until crunchy
• Rich and buttery with a light salty taste

🍽️ How to Enjoy:
• Enjoy as an everyday snack
• Add to a Tết snack tray for guests
• Toss into salads, cashew chicken stir-fry or sticky rice
• Pair with tea, coffee or beer

📦 Storage:
• Store in a cool, dry place away from sunlight
• After opening, reseal or use an airtight jar to keep them crunchy

✅ Great For:
• Tết and premium gifts
• Wholesome office snacking
• Parties and family gatherings

ℹ️ Product Info:
• Net weight: 250g (8.8 oz)
• Category: Snacks
• Origin: Binh Phuoc, Vietnam' WHERE ma_san_pham=71;
UPDATE san_pham SET mo_ta='Đậu phộng da cá tẩm ớt tỏi là món ăn vặt quen thuộc của người Việt: hạt đậu phộng được bọc một lớp vỏ bột giòn rụm (gọi là “da cá”), tẩm ớt và tỏi thơm cay. Vị giòn, cay, mặn ngọt khiến bạn không thể dừng tay.

🌿 Đặc điểm nổi bật:
• Đậu phộng bọc lớp vỏ bột giòn (da cá)
• Tẩm ớt và tỏi, thơm cay
• Giòn rụm bên ngoài, bùi béo bên trong

🍽️ Cách dùng:
• Ăn trực tiếp như snack
• Nhâm nhi cùng bia, nước ngọt khi xem phim, xem bóng đá
• Rắc lên cháo, xôi cho thêm giòn
• Bày đĩa ăn vặt khi tiệc tùng

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm
• Sau khi mở, đóng kín túi để giữ độ giòn; nên dùng sớm

✅ Phù hợp cho:
• Người mê đồ cay giòn
• Tiệc, xem phim, cuối tuần
• Người nhớ món ăn vặt tuổi học trò

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Đồ ăn vặt
• Vị: ớt tỏi', mo_ta_en='Chili garlic coated peanuts are a classic Vietnamese snack: each peanut is wrapped in a crispy flour coating (called ''da cá'') and seasoned with chili and garlic. Crunchy, spicy and savory, they are impossible to stop eating.

🌿 Highlights:
• Peanuts in a crispy coated shell (''da cá'')
• Seasoned with chili and garlic
• Crunchy outside, rich and nutty inside

🍽️ How to Enjoy:
• Snack on them straight from the bag
• Pair with beer or soda for movie or game night
• Sprinkle over rice porridge or sticky rice for crunch
• Put out a bowl at parties

📦 Storage:
• Store in a cool, dry place away from moisture
• Reseal after opening to keep them crunchy; best enjoyed soon

✅ Great For:
• Fans of spicy, crunchy snacks
• Parties, movie nights and weekends
• Anyone nostalgic for Vietnamese school-day snacks

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Snacks
• Flavor: chili garlic' WHERE ma_san_pham=72;
UPDATE san_pham SET mo_ta='Bánh phồng tôm Sa Giang đến từ Đồng Tháp và là đặc sản nổi tiếng khắp cả nước. Bánh dạng miếng khô, khi chiên sẽ nở phồng giòn rụm, thơm mùi tôm – món quen thuộc trong mâm cỗ, ngày Tết và bữa cơm gia đình Việt.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Sa Giang, Đồng Tháp
• Bánh phồng tôm dạng khô, cần chiên trước khi ăn
• Chiên lên nở phồng, giòn rụm, thơm mùi tôm

🍽️ Cách dùng:
• Chiên ngập dầu nóng vài giây đến khi bánh nở phồng, vớt ra để ráo dầu
• Có thể làm bằng lò vi sóng với lượng nhỏ cho ít dầu
• Ăn kèm gỏi, nộm, gỏi ngó sen
• Dùng làm món khai vị, ăn vặt hoặc bày mâm Tết

📦 Bảo quản:
• Để bánh chưa chiên nơi khô ráo, thoáng mát, đóng kín
• Bánh đã chiên nên cho vào hộp kín và dùng trong ngày để giữ giòn

✅ Phù hợp cho:
• Mâm cỗ, tiệc gia đình, ngày Tết
• Trẻ em và người lớn
• Người nhớ bánh phồng tôm quê nhà

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Đồ ăn vặt
• Xuất xứ: Đồng Tháp, Việt Nam', mo_ta_en='Sa Giang shrimp chips from Dong Thap are a snack famous all across Vietnam. They come as dry, uncooked chips that puff up light and crispy when fried, with a fragrant shrimp flavor – a staple at Vietnamese parties, Tết and family meals.

🌿 Highlights:
• Origin: Sa Giang, Dong Thap, Mekong Delta
• Dry, uncooked shrimp chips – cook before eating
• Puff up crispy and airy with a savory shrimp flavor

🍽️ How to Enjoy:
• Deep-fry in hot oil for a few seconds until puffed, then drain
• For less oil, microwave a few at a time
• Serve with Vietnamese salads (gỏi) such as lotus stem salad
• Enjoy as an appetizer, snack or part of a Tết spread

📦 Storage:
• Keep uncooked chips sealed in a cool, dry place
• Store fried chips in an airtight container and enjoy the same day for best crunch

✅ Great For:
• Parties, family feasts and Tết
• Kids and adults alike
• Anyone missing homemade shrimp chips

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Snacks
• Origin: Dong Thap, Vietnam' WHERE ma_san_pham=73;
UPDATE san_pham SET mo_ta='Hạt sen khô Đồng Tháp là hạt sen nguyên chất được sấy khô, đến từ vùng đất sen nổi tiếng của miền Tây. Hạt sen có vị ngọt thanh, bùi nhẹ, từ lâu được xem là món ăn bổ dưỡng, dùng nấu chè hoặc ăn vặt đều ngon.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Đồng Tháp – xứ sen miền Tây
• Hạt sen nguyên chất, sấy khô
• Vị ngọt thanh, bùi, thơm nhẹ

🍽️ Cách dùng:
• Ngâm nước khoảng 1–2 giờ trước khi nấu cho hạt mềm đều
• Nấu chè hạt sen, chè sen long nhãn, chè sâm bổ lượng
• Hầm cùng gà, sườn hoặc nấu cháo hạt sen
• Ăn trực tiếp như món ăn vặt nhẹ

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm
• Sau khi mở, đóng kín túi hoặc cho vào hũ kín; để ngăn mát tủ lạnh để giữ lâu hơn

✅ Phù hợp cho:
• Nấu chè cho gia đình, ngày rằm, đám giỗ
• Người thích ăn vặt lành
• Quà biếu đặc sản Đồng Tháp

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Đồ ăn vặt
• Xuất xứ: Đồng Tháp, Việt Nam', mo_ta_en='Dong Thap dried lotus seeds are pure lotus seeds, dried with care, from the Mekong Delta''s famous lotus country. They are delicately sweet and nutty, long valued as a nourishing food, and great for sweet soups (chè) or snacking.

🌿 Highlights:
• Origin: Dong Thap – the lotus land of the Mekong Delta
• Pure lotus seeds, dried
• Delicately sweet, nutty, lightly fragrant

🍽️ How to Enjoy:
• Soak in water for about 1–2 hours before cooking so they soften evenly
• Make lotus seed chè, chè with longan, or chè sâm bổ lượng
• Simmer with chicken or pork ribs, or cook into rice porridge
• Snack on them as a light treat

📦 Storage:
• Store in a cool, dry place away from moisture
• After opening, reseal or move to an airtight jar; refrigerate to keep them longer

✅ Great For:
• Making chè for family, full-moon days and memorial days
• Wholesome snacking
• Dong Thap specialty gifts

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Snacks
• Origin: Dong Thap, Vietnam' WHERE ma_san_pham=74;
UPDATE san_pham SET mo_ta='Bánh tráng trộn Tây Ninh đóng gói mang món ăn vặt đường phố nổi tiếng của Sài Gòn và Tây Ninh đến tận nhà bạn. Gói kèm đầy đủ gia vị: muối tôm, sa tế, xoài và tôm khô – chỉ cần mở ra, trộn đều và thưởng thức ngay.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Tây Ninh – quê hương bánh tráng
• Bánh tráng cắt sợi kèm muối tôm, sa tế, xoài, tôm khô
• Vị chua cay mặn ngọt hòa quyện, dai giòn

🍽️ Cách dùng:
• Cho bánh tráng vào tô, thêm các gói gia vị và trộn đều
• Thêm trứng cút luộc, rau răm, đậu phộng rang nếu có
• Vắt thêm chút tắc/chanh cho vị chua tươi
• Ăn ngay sau khi trộn để bánh không bị mềm

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Sau khi trộn nên ăn hết trong lần; gói chưa dùng giữ kín

✅ Phù hợp cho:
• Hội mê ăn vặt, sinh viên
• Ăn vặt cùng bạn bè, cuối tuần
• Người nhớ bánh tráng trộn cổng trường Sài Gòn

ℹ️ Thông tin sản phẩm:
• Khối lượng: 150g
• Danh mục: Đồ ăn vặt
• Xuất xứ: Tây Ninh, Việt Nam', mo_ta_en='This packaged Tay Ninh rice paper salad (bánh tráng trộn) brings a famous Saigon and Tay Ninh street snack right to your kitchen. It comes with all the seasonings – shrimp salt, sate chili oil, mango and dried shrimp – so you just open, toss and enjoy.

🌿 Highlights:
• Origin: Tay Ninh, the home of Vietnamese rice paper
• Shredded rice paper with shrimp salt, sate chili oil, mango and dried shrimp
• Tangy, spicy, salty and sweet with a chewy bite

🍽️ How to Enjoy:
• Put the rice paper in a bowl, add the seasoning packets and toss well
• Add boiled quail eggs, Vietnamese coriander or roasted peanuts if you have them
• Squeeze in a little kumquat or lime for extra tang
• Eat right after mixing so the rice paper stays chewy

📦 Storage:
• Store in a cool, dry place away from sunlight
• Once mixed, enjoy in one sitting; keep unopened packets sealed

✅ Great For:
• Snack lovers and students
• Snacking with friends on weekends
• Anyone missing school-gate snacks in Saigon

ℹ️ Product Info:
• Net weight: 150g (5.3 oz)
• Category: Snacks
• Origin: Tay Ninh, Vietnam' WHERE ma_san_pham=75;
UPDATE san_pham SET mo_ta='Snack khoai tây vị phô mai giòn tan, thơm béo, được bổ sung phô mai tự nhiên cho vị đậm đà. Đây là món snack con cưng của mọi lứa tuổi, tiện lợi để ăn vặt ở nhà, đi học hay đi chơi.

🌿 Đặc điểm nổi bật:
• Lát khoai tây giòn tan
• Hương vị phô mai béo thơm, có bổ sung phô mai tự nhiên
• Vị mặn nhẹ, dễ ăn cho cả trẻ em và người lớn

🍽️ Cách dùng:
• Ăn trực tiếp như snack
• Nhâm nhi khi xem phim, chơi game
• Mang theo đi học, đi làm, dã ngoại
• Bày đĩa ăn vặt trong tiệc sinh nhật, họp mặt

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Sau khi mở, kẹp kín miệng túi để giữ độ giòn; nên ăn hết sớm

✅ Phù hợp cho:
• Trẻ em và cả gia đình
• Tiệc tùng, xem phim
• Người thích snack vị phô mai

ℹ️ Thông tin sản phẩm:
• Khối lượng: 100g
• Danh mục: Đồ ăn vặt
• Vị: phô mai', mo_ta_en='Cheese potato chips are crunchy, rich and savory, made with natural cheese for a full cheesy flavor. A favorite snack for all ages, they are easy to enjoy at home, at school or on the go.

🌿 Highlights:
• Crispy, crunchy potato slices
• Rich cheese flavor made with natural cheese
• Lightly salty and easy for kids and adults to enjoy

🍽️ How to Enjoy:
• Snack straight from the bag
• Munch during movies or game time
• Pack for school, work or picnics
• Serve at birthday parties and get-togethers

📦 Storage:
• Store in a cool, dry place away from sunlight
• After opening, clip the bag closed to keep chips crisp; best eaten soon

✅ Great For:
• Kids and the whole family
• Parties and movie nights
• Cheese snack fans

ℹ️ Product Info:
• Net weight: 100g (3.5 oz)
• Category: Snacks
• Flavor: cheese' WHERE ma_san_pham=76;
UPDATE san_pham SET mo_ta='Hạt mắc ca (macadamia) Tây Nguyên rang bơ, béo bùi và thơm phức, được mệnh danh là ''hoàng hậu các loại hạt''. Vùng đất đỏ bazan Tây Nguyên là nơi trồng mắc ca nổi tiếng của Việt Nam, cho hạt chắc, nhân trắng ngà.

🌿 Đặc điểm nổi bật:
• Xuất xứ: vùng Tây Nguyên, Việt Nam
• Hạt được rang cùng bơ cho lớp vị béo thơm hài hòa
• Nhân giòn bùi, béo ngậy, hậu vị ngọt nhẹ

🍽️ Cách dùng:
• Ăn trực tiếp như món ăn vặt
• Nhâm nhi cùng trà, cà phê
• Rắc lên salad, sữa chua, ngũ cốc hoặc làm bánh
• Bày đĩa mời khách dịp lễ Tết

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp
• Đóng kín túi sau khi mở để hạt luôn giòn
• Hạt nhiều dầu nên dùng sớm sau khi mở để giữ hương vị tốt nhất

✅ Phù hợp cho:
• Quà biếu sang trọng, giỏ quà Tết
• Bữa ăn vặt hằng ngày của cả gia đình
• Người thích các loại hạt

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Đồ ăn vặt
• Xuất xứ: Tây Nguyên, Việt Nam', mo_ta_en='Butter-roasted macadamia nuts from Vietnam''s Central Highlands, rich, nutty and fragrant, often called the ''queen of nuts''. The red basalt soil of the Central Highlands is Vietnam''s best-known macadamia growing region, producing plump, creamy-white kernels.

🌿 Highlights:
• Origin: Central Highlands (Tay Nguyen), Vietnam
• Roasted with butter for a rich, aromatic finish
• Crunchy, buttery kernels with a gentle sweet aftertaste

🍽️ How to Enjoy:
• Snack on them straight from the bag
• Pair with tea or coffee
• Toss onto salads, yogurt or cereal, or bake into cookies
• Serve in a candy tray for guests during the holidays

📦 Storage:
• Keep in a cool, dry place away from direct sunlight
• Reseal the bag after opening to keep them crunchy
• Macadamias are naturally oil-rich, so enjoy soon after opening for the best flavor

✅ Great For:
• Elegant gifts and Tet gift baskets
• Everyday family snacking
• Anyone who loves nuts

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Snacks
• Origin: Central Highlands, Vietnam' WHERE ma_san_pham=77;
UPDATE san_pham SET mo_ta='Bò khô sốt sa tế làm từ thịt bò nguyên thớ, tẩm sa tế cay nồng rồi sấy khô đến khi vừa dai vừa thơm. Đây là món nhâm nhi quen thuộc của người Việt, hợp với ly bia mát hay những buổi tụ tập bạn bè.

🌿 Đặc điểm nổi bật:
• Thịt bò nguyên thớ, giữ độ dai tự nhiên
• Tẩm sa tế (ớt, sả, tỏi phi trong dầu) cho vị cay nồng đậm đà
• Sấy khô vừa tới: dai, thơm, càng nhai càng ngon

🍽️ Cách dùng:
• Ăn trực tiếp như món ăn vặt
• Nhâm nhi cùng bia hoặc nước ngọt
• Trộn gỏi đu đủ bò khô kiểu Sài Gòn
• Ăn kèm xôi hoặc bánh mì cho bữa nhẹ

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Sau khi mở nên đóng kín, để ngăn mát tủ lạnh và dùng sớm

✅ Phù hợp cho:
• Người mê đồ cay
• Tiệc nhậu, xem bóng đá, tụ tập bạn bè
• Người xa quê nhớ món ăn vặt Việt Nam

ℹ️ Thông tin sản phẩm:
• Khối lượng: 150g
• Danh mục: Đồ ăn vặt
• Hương vị: cay (sa tế)
• Xuất xứ: Việt Nam', mo_ta_en='Beef jerky in sate chili sauce: whole-grain beef marinated in fiery Vietnamese sate and dried until chewy and fragrant. It''s a classic Vietnamese drinking snack, perfect with an ice-cold beer or a hangout with friends.

🌿 Highlights:
• Whole-grain beef for a natural chew
• Coated in sate, the Vietnamese chili-lemongrass-garlic oil, for bold heat
• Dried just right: chewy, aromatic, and more flavorful with every bite

🍽️ How to Enjoy:
• Eat it straight as a snack
• Pair with beer or soda
• Toss into Saigon-style green papaya salad with beef jerky (goi du du bo kho)
• Enjoy with sticky rice or a baguette for a light meal

📦 Storage:
• Store in a cool, dry place away from sunlight
• After opening, reseal, keep refrigerated and finish soon

✅ Great For:
• Spicy food lovers
• Game nights, parties and get-togethers
• Anyone missing Vietnamese street snacks

ℹ️ Product Info:
• Net weight: 150g (5.3 oz)
• Category: Snacks
• Flavor: spicy (sate chili)
• Origin: Vietnam' WHERE ma_san_pham=78;
UPDATE san_pham SET mo_ta='Khô gà cay sả tắc làm từ ức gà xé thớ, tẩm sả, tắc (quất) và ớt rồi sấy khô. Vị chua cay mới lạ, dai thơm mà không ngấy, là một trong những món ăn vặt được giới trẻ Việt Nam yêu thích.

🌿 Đặc điểm nổi bật:
• Nguyên liệu chính: ức gà xé sợi
• Gia vị: sả, tắc, ớt cho vị chua cay thơm mát
• Sấy khô cho sợi gà dai, thơm, không ngấy

🍽️ Cách dùng:
• Ăn trực tiếp như món ăn vặt
• Nhâm nhi cùng trà, bia hoặc nước ngọt
• Rắc lên xôi, cơm trắng hoặc trộn gỏi
• Mang theo đi làm, đi học, du lịch

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Đóng kín sau khi mở, có thể để ngăn mát tủ lạnh và dùng sớm

✅ Phù hợp cho:
• Người thích vị chua cay
• Ăn vặt văn phòng, xem phim
• Quà nhỏ cho bạn bè

ℹ️ Thông tin sản phẩm:
• Khối lượng: 150g
• Danh mục: Đồ ăn vặt
• Hương vị: cay, chua nhẹ
• Xuất xứ: Việt Nam', mo_ta_en='Spicy chicken jerky with lemongrass and kumquat: shredded chicken breast marinated in lemongrass, kumquat (tac) and chili, then dried. It has a tangy-spicy flavor, chewy and fragrant without feeling heavy, and is a hugely popular snack in Vietnam.

🌿 Highlights:
• Main ingredient: shredded chicken breast
• Seasoned with lemongrass, kumquat and chili for a bright, tangy heat
• Dried to a pleasantly chewy, aromatic texture

🍽️ How to Enjoy:
• Snack on it straight from the bag
• Pair with tea, beer or soda
• Sprinkle over sticky rice or steamed rice, or toss into salads
• Take it to work, school or on road trips

📦 Storage:
• Store in a cool, dry place away from sunlight
• Reseal after opening; refrigerate and enjoy soon

✅ Great For:
• Fans of tangy, spicy flavors
• Office snacking and movie nights
• Small gifts for friends

ℹ️ Product Info:
• Net weight: 150g (5.3 oz)
• Category: Snacks
• Flavor: spicy, lightly tangy
• Origin: Vietnam' WHERE ma_san_pham=79;
UPDATE san_pham SET mo_ta='Hạt dẻ tươi sấy Đà Lạt có vị bùi bùi, ngọt nhẹ và thơm khói, giữ nguyên hương vị tự nhiên của hạt dẻ vùng cao nguyên. Khí hậu mát mẻ của Đà Lạt cho hạt dẻ nhỏ, chắc và thơm đặc trưng.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Đà Lạt, Lâm Đồng
• Hạt dẻ tươi được sấy, giữ vị tự nhiên
• Nhân bùi, ngọt nhẹ, thoảng mùi khói hấp dẫn

🍽️ Cách dùng:
• Bóc vỏ ăn trực tiếp như món ăn vặt
• Ăn kèm trà nóng những ngày se lạnh
• Cho vào món hầm gà, hầm sườn để thêm vị bùi ngọt
• Nấu chè hoặc xôi hạt dẻ

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm
• Đóng kín sau khi mở; để tủ lạnh nếu chưa dùng hết sớm

✅ Phù hợp cho:
• Ăn vặt lành mạnh cho cả nhà
• Quà Đà Lạt cho người thân
• Người nhớ hương vị cao nguyên

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Đồ ăn vặt
• Xuất xứ: Đà Lạt, Việt Nam', mo_ta_en='Dried fresh chestnuts from Da Lat, nutty and lightly sweet with a gentle smoky aroma, keeping the natural flavor of highland chestnuts. Da Lat''s cool mountain climate produces small, firm chestnuts with a distinctive fragrance.

🌿 Highlights:
• Origin: Da Lat, Lam Dong province
• Fresh chestnuts dried to preserve their natural taste
• Tender, nutty kernels with mild sweetness and a hint of smoke

🍽️ How to Enjoy:
• Peel and enjoy as a snack
• Pair with hot tea on a chilly day
• Add to braised chicken or pork rib stews for nutty sweetness
• Cook into sweet soup (che) or chestnut sticky rice

📦 Storage:
• Store in a cool, dry place, away from moisture
• Reseal after opening; refrigerate if not finishing soon

✅ Great For:
• Wholesome family snacking
• Gifts from Da Lat for loved ones
• Anyone nostalgic for the Vietnamese highlands

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Snacks
• Origin: Da Lat, Vietnam' WHERE ma_san_pham=80;
UPDATE san_pham SET mo_ta='Khô heo (thịt lợn) mật ong Năm Cung làm từ thịt heo chân giò tẩm mật ong rồi sấy khô. Vị ngọt thanh, mềm dai vừa phải, thơm mùi mật ong, là món ăn vặt dễ ăn cho cả người lớn lẫn trẻ nhỏ.

🌿 Đặc điểm nổi bật:
• Nguyên liệu: thịt heo phần chân giò
• Tẩm mật ong cho vị ngọt thanh, màu đẹp
• Sấy khô vừa tới: mềm dai, không quá cứng

🍽️ Cách dùng:
• Ăn trực tiếp như món ăn vặt
• Xé nhỏ ăn kèm xôi, cơm trắng hoặc cháo
• Nhâm nhi cùng bia, trà
• Kẹp bánh mì cho bữa sáng nhanh

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Sau khi mở, đóng kín, bảo quản ngăn mát tủ lạnh và dùng sớm

✅ Phù hợp cho:
• Quà biếu, quà Tết
• Ăn vặt gia đình, trẻ em thích vị ngọt
• Người không ăn được cay

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Đồ ăn vặt
• Xuất xứ: Việt Nam', mo_ta_en='Nam Cung honey pork jerky, made from pork leg marinated in honey and then dried. It''s delicately sweet and pleasantly tender-chewy with a lovely honey aroma, an easy snack for both adults and kids.

🌿 Highlights:
• Made from pork leg meat
• Honey marinade gives a gentle sweetness and glossy color
• Dried to a soft-chewy texture, not tough

🍽️ How to Enjoy:
• Enjoy straight as a snack
• Shred over sticky rice, steamed rice or rice porridge
• Pair with beer or tea
• Tuck into a banh mi for a quick breakfast

📦 Storage:
• Store in a cool, dry place away from sunlight
• After opening, reseal, refrigerate and enjoy soon

✅ Great For:
• Gifts and Tet gift baskets
• Family snacking; kids love the sweet flavor
• Anyone who prefers non-spicy snacks

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Snacks
• Origin: Vietnam' WHERE ma_san_pham=81;
UPDATE san_pham SET mo_ta='Đậu hũ (đậu phụ) khô tẩm gia vị gồm những miếng đậu hũ vàng ươm được sấy khô, vị mặn ngọt hài hòa. Món ăn vặt làm từ đậu nành nên giàu protein thực vật, phù hợp cả người ăn chay lẫn người thích ăn nhẹ.

🌿 Đặc điểm nổi bật:
• Làm từ đậu hũ (đậu nành), tẩm gia vị rồi sấy khô
• Màu vàng ươm, vị mặn ngọt đậm đà
• Kết cấu dai nhẹ, thơm, dễ ăn
• Giàu protein thực vật

🍽️ Cách dùng:
• Ăn trực tiếp như món ăn vặt
• Ăn kèm cơm, cháo hoặc xôi
• Xé nhỏ trộn gỏi, salad
• Nhâm nhi cùng trà

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Đóng kín sau khi mở và dùng sớm, có thể để ngăn mát tủ lạnh

✅ Phù hợp cho:
• Người ăn chay hoặc ăn kiêng (nên kiểm tra thành phần trên bao bì)
• Ăn vặt văn phòng
• Bữa ăn nhẹ cho cả nhà

ℹ️ Thông tin sản phẩm:
• Khối lượng: 150g
• Danh mục: Đồ ăn vặt
• Xuất xứ: Việt Nam', mo_ta_en='Seasoned dried tofu: golden pieces of tofu that are seasoned and dried for a savory-sweet flavor. Made from soybeans, it''s rich in plant protein and a great snack for vegetarians and anyone who likes something light.

🌿 Highlights:
• Made from soybean tofu, seasoned and dried
• Golden color with a well-balanced savory-sweet taste
• Lightly chewy and aromatic
• Rich in plant protein

🍽️ How to Enjoy:
• Snack on it as is
• Serve with rice, rice porridge or sticky rice
• Shred into salads
• Enjoy with a cup of tea

📦 Storage:
• Store in a cool, dry place away from sunlight
• Reseal after opening and enjoy soon; may be refrigerated

✅ Great For:
• Vegetarians and diet-conscious snackers (check the package ingredients)
• Office snacks
• Light snacks for the whole family

ℹ️ Product Info:
• Net weight: 150g (5.3 oz)
• Category: Snacks
• Origin: Vietnam' WHERE ma_san_pham=82;
UPDATE san_pham SET mo_ta='Snack rong biển sấy giòn có vị mặn nhẹ của biển khơi, giòn tan trong miệng. Món ăn vặt thuần chay, ít calo và giàu khoáng chất, là lựa chọn nhẹ nhàng cho những ai thích ăn vặt mà vẫn muốn ăn uống cân bằng.

🌿 Đặc điểm nổi bật:
• Rong biển sấy giòn, lá mỏng
• Vị mặn nhẹ, thơm mùi biển
• Thuần chay, ít calo, giàu khoáng chất theo mô tả của sản phẩm

🍽️ Cách dùng:
• Ăn trực tiếp như món ăn vặt
• Cuộn cơm trắng thành cuốn nhỏ ăn liền
• Bóp vụn rắc lên cơm, cháo, mì hoặc canh
• Cho trẻ ăn kèm cơm

📦 Bảo quản:
• Để nơi khô ráo, tránh ẩm và nắng
• Rong biển rất dễ mềm khi gặp không khí, nên đóng kín ngay sau khi mở và dùng sớm

✅ Phù hợp cho:
• Người ăn chay, người ăn kiêng
• Ăn vặt cho trẻ em và học sinh
• Mang theo đi làm, đi chơi

ℹ️ Thông tin sản phẩm:
• Khối lượng: 50g
• Danh mục: Đồ ăn vặt
• Xuất xứ: Việt Nam', mo_ta_en='Crispy dried seaweed snack with a light sea-salt taste that melts on your tongue. It''s vegan, low in calories and rich in minerals, a light choice for anyone who loves snacking but wants to keep things balanced.

🌿 Highlights:
• Thin, crispy dried seaweed sheets
• Lightly salted with a fresh ocean aroma
• Vegan, low in calories and rich in minerals, as described for this product

🍽️ How to Enjoy:
• Eat it straight as a snack
• Wrap around a bite of rice for an instant mini roll
• Crumble over rice, porridge, noodles or soup
• Serve with rice for kids

📦 Storage:
• Keep in a dry place away from moisture and sunlight
• Seaweed softens quickly once exposed to air, so reseal right after opening and finish soon

✅ Great For:
• Vegans and diet-conscious eaters
• Kids'' and students'' snacks
• Grab-and-go snacks for work or outings

ℹ️ Product Info:
• Net weight: 50g (1.8 oz)
• Category: Snacks
• Origin: Vietnam' WHERE ma_san_pham=83;
UPDATE san_pham SET mo_ta='Hạt dưa rang muối truyền thống với nhân trắng, vỏ giòn màu đỏ đẹp mắt, là món không thể thiếu trên khay mứt ngày Tết của người Việt. Cả nhà quây quần cắn hạt dưa, uống trà, trò chuyện là hình ảnh Tết quen thuộc.

🌿 Đặc điểm nổi bật:
• Hạt dưa rang muối theo cách truyền thống
• Vỏ đỏ đẹp, giòn, dễ cắn
• Nhân trắng, bùi, vị mặn nhẹ
• Màu đỏ tượng trưng cho may mắn ngày Tết

🍽️ Cách dùng:
• Bày khay mứt Tết mời khách
• Nhâm nhi cùng trà nóng
• Ăn vặt khi xem phim, trò chuyện
• Dùng trong các dịp lễ, cúng giỗ, tiệc gia đình

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát
• Đóng kín sau khi mở để hạt luôn giòn, tránh bị ỉu

✅ Phù hợp cho:
• Ngày Tết Nguyên Đán và các dịp lễ
• Quà Tết cho gia đình, bạn bè
• Người xa quê nhớ không khí Tết Việt

ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Danh mục: Đồ ăn vặt
• Xuất xứ: Việt Nam', mo_ta_en='Traditional salted roasted watermelon seeds with white kernels inside crunchy, beautiful red shells, a must-have on every Vietnamese Tet candy tray. Cracking seeds over hot tea while chatting with family is a classic Lunar New Year scene.

🌿 Highlights:
• Roasted with salt the traditional way
• Bright red, crunchy shells that are easy to crack
• Tender white kernels with a light salty taste
• Red symbolizes good luck for the New Year

🍽️ How to Enjoy:
• Set out on the Tet candy tray (khay mut) for guests
• Enjoy with hot tea
• Snack on them during movies or long chats
• Serve at holidays, family gatherings and ancestral celebrations

📦 Storage:
• Store in a cool, dry place
• Reseal after opening to keep the seeds crunchy

✅ Great For:
• Lunar New Year (Tet) and holidays
• Tet gifts for family and friends
• Anyone missing the feel of Tet back home

ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Category: Snacks
• Origin: Vietnam' WHERE ma_san_pham=84;
UPDATE san_pham SET mo_ta='Gạo ST25 An Giang thuộc giống gạo ST25 từng được vinh danh là gạo ngon nhất thế giới năm 2019. Hạt gạo dài, nấu lên cơm dẻo mềm, thơm thoang thoảng hương lài, là niềm tự hào của lúa gạo đồng bằng sông Cửu Long.

🌿 Đặc điểm nổi bật:
• Xuất xứ: An Giang, đồng bằng sông Cửu Long
• Giống ST25, đạt danh hiệu gạo ngon nhất thế giới năm 2019
• Hạt dài, trong
• Cơm dẻo mềm, thơm nhẹ, vẫn ngon khi để nguội

🍽️ Cách dùng:
• Nấu cơm trắng ăn hằng ngày: vo nhẹ, dùng ít nước hơn gạo thường một chút
• Làm cơm chiên, cơm cuộn, cơm hộp
• Nấu cháo thơm mềm
• Dùng cho bữa cơm gia đình và mâm cỗ

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm và côn trùng
• Sau khi mở, cho vào hộp hoặc thùng kín

✅ Phù hợp cho:
• Bữa cơm gia đình hằng ngày
• Quà biếu ý nghĩa
• Người muốn thưởng thức cơm Việt ngon đúng vị

ℹ️ Thông tin sản phẩm:
• Khối lượng: 2kg
• Danh mục: Gạo & Nông sản
• Xuất xứ: An Giang, Việt Nam', mo_ta_en='An Giang ST25 rice comes from the ST25 variety that was named the world''s best rice in 2019. Its long grains cook up soft and tender with a delicate jasmine-like aroma, a point of pride for Vietnam''s Mekong Delta rice growers.

🌿 Highlights:
• Origin: An Giang, Mekong Delta
• ST25 variety, winner of the World''s Best Rice title in 2019
• Long, translucent grains
• Soft, tender cooked rice with a gentle fragrance that stays tasty even when cool

🍽️ How to Enjoy:
• Everyday steamed rice: rinse gently and use slightly less water than regular rice
• Fried rice, rice rolls and lunch boxes
• Silky rice porridge (chao)
• Family dinners and holiday feasts

📦 Storage:
• Store in a cool, dry place away from moisture and pests
• After opening, transfer to an airtight container

✅ Great For:
• Everyday family meals
• Thoughtful gifts
• Anyone who wants rice that tastes like home

ℹ️ Product Info:
• Net weight: 2kg (4.4 lb)
• Category: Rice & Farm Products
• Origin: An Giang, Vietnam' WHERE ma_san_pham=85;
UPDATE san_pham SET mo_ta='Gạo hương lài thơm Sóc Trăng có mùi thơm lài tự nhiên, nấu lên cơm dẻo ngon, rất phù hợp cho bữa ăn hằng ngày. Sóc Trăng thuộc đồng bằng sông Cửu Long, vùng trồng lúa gạo thơm nổi tiếng của Việt Nam.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Sóc Trăng, đồng bằng sông Cửu Long
• Hương thơm lài tự nhiên khi nấu
• Cơm dẻo, mềm, dễ ăn

🍽️ Cách dùng:
• Nấu cơm trắng ăn cùng các món kho, canh, xào
• Làm cơm chiên, cơm hộp
• Nấu cháo
• Dùng cho bữa ăn gia đình mỗi ngày

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm và côn trùng
• Sau khi mở, cho vào hộp hoặc thùng kín

✅ Phù hợp cho:
• Bữa cơm gia đình hằng ngày
• Gia đình yêu thích cơm dẻo thơm
• Nhà hàng, quán ăn gia đình

ℹ️ Thông tin sản phẩm:
• Khối lượng: 2kg
• Danh mục: Gạo & Nông sản
• Xuất xứ: Sóc Trăng, Việt Nam', mo_ta_en='Soc Trang fragrant jasmine rice has a natural jasmine scent and cooks up soft and delicious, perfect for everyday meals. Soc Trang lies in the Mekong Delta, Vietnam''s famous region for fragrant rice.

🌿 Highlights:
• Origin: Soc Trang, Mekong Delta
• Natural jasmine aroma as it cooks
• Soft, tender, easy-to-love texture

🍽️ How to Enjoy:
• Steamed rice alongside braised dishes, soups and stir-fries
• Fried rice and lunch boxes
• Rice porridge (chao)
• Everyday family dinners

📦 Storage:
• Store in a cool, dry place away from moisture and pests
• After opening, transfer to an airtight container

✅ Great For:
• Everyday family meals
• Households that love soft, fragrant rice
• Restaurants and home kitchens

ℹ️ Product Info:
• Net weight: 2kg (4.4 lb)
• Category: Rice & Farm Products
• Origin: Soc Trang, Vietnam' WHERE ma_san_pham=86;
UPDATE san_pham SET mo_ta='Nếp cái hoa vàng Hải Hậu, Nam Định là loại nếp quý bậc nhất Bắc Bộ, nổi tiếng dẻo thơm đặc biệt. Đây là loại nếp truyền thống để nấu xôi, gói bánh chưng ngày Tết hay làm rượu nếp.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Hải Hậu, Nam Định, miền Bắc Việt Nam
• Giống nếp cái hoa vàng truyền thống
• Hạt tròn, đục; khi chín rất dẻo và thơm
• Được xem là loại nếp quý nhất Bắc Bộ

🍽️ Cách dùng:
• Nấu xôi: ngâm gạo vài tiếng hoặc qua đêm rồi đồ (hấp)
• Xôi gấc, xôi đỗ xanh, xôi lạc dịp lễ Tết
• Gói bánh chưng, làm bánh giầy
• Làm rượu nếp, cơm rượu

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm và côn trùng
• Sau khi mở, cho vào hộp kín

✅ Phù hợp cho:
• Mâm cỗ Tết, cúng giỗ, lễ lạt
• Gia đình miền Bắc nhớ vị xôi quê
• Quà biếu truyền thống

ℹ️ Thông tin sản phẩm:
• Khối lượng: 1kg
• Danh mục: Gạo & Nông sản
• Xuất xứ: Hải Hậu, Nam Định, Việt Nam', mo_ta_en='Hai Hau golden flower glutinous rice (nep cai hoa vang) from Nam Dinh is among the most prized sticky rice varieties of northern Vietnam, prized for its stickiness and fragrance. It''s the classic choice for xoi, Tet banh chung and homemade rice wine.

🌿 Highlights:
• Origin: Hai Hau, Nam Dinh province, northern Vietnam
• Traditional golden flower glutinous variety
• Round, opaque grains that cook up very sticky and aromatic
• Considered the most prized sticky rice of the North

🍽️ How to Enjoy:
• Xoi: soak a few hours or overnight, then steam
• Festive xoi gac (red gac fruit), mung bean or peanut sticky rice
• Wrap banh chung or make banh giay rice cakes
• Make fermented sweet rice (com ruou) or rice wine

📦 Storage:
• Store in a cool, dry place away from moisture and pests
• After opening, transfer to an airtight container

✅ Great For:
• Tet feasts, ancestral offerings and celebrations
• Northern Vietnamese families missing home-style xoi
• Traditional gifts

ℹ️ Product Info:
• Net weight: 1kg (2.2 lb)
• Category: Rice & Farm Products
• Origin: Hai Hau, Nam Dinh, Vietnam' WHERE ma_san_pham=87;
UPDATE san_pham SET mo_ta='Bắp (ngô) rang bơ Tây Nguyên làm từ bắp nếp vàng rang cùng bơ tươi, hạt to tròn, béo thơm và ngọt. Món ăn vặt dân dã mang hương vị nương rẫy cao nguyên, ăn là ghiền.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Tây Nguyên, Việt Nam
• Nguyên liệu: bắp nếp vàng
• Rang cùng bơ tươi cho vị béo thơm
• Hạt to tròn, ngọt tự nhiên

🍽️ Cách dùng:
• Ăn trực tiếp như món ăn vặt
• Nhâm nhi khi xem phim cùng gia đình
• Ăn kèm trà hoặc cà phê
• Mang theo đi dã ngoại, du lịch

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh nắng
• Đóng kín sau khi mở để giữ độ giòn và dùng sớm

✅ Phù hợp cho:
• Ăn vặt cho cả gia đình và trẻ em
• Buổi xem phim, tụ tập
• Người thích món quê dân dã

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Gạo & Nông sản
• Xuất xứ: Tây Nguyên, Việt Nam', mo_ta_en='Central Highlands butter corn: golden waxy corn roasted with fresh butter, with big, round kernels that are rich, fragrant and sweet. It''s a simple countryside snack with the flavor of Vietnam''s highland farms, and it''s hard to stop eating.

🌿 Highlights:
• Origin: Central Highlands, Vietnam
• Made from golden waxy (glutinous) corn
• Roasted with fresh butter for a rich aroma
• Big, round kernels with natural sweetness

🍽️ How to Enjoy:
• Snack on it straight from the bag
• Share during family movie nights
• Pair with tea or coffee
• Pack it for picnics and road trips

📦 Storage:
• Store in a cool, dry place away from sunlight
• Reseal after opening to keep it crisp, and enjoy soon

✅ Great For:
• Family and kids'' snacks
• Movie nights and get-togethers
• Anyone who loves rustic country snacks

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Rice & Farm Products
• Origin: Central Highlands, Vietnam' WHERE ma_san_pham=88;
UPDATE san_pham SET mo_ta='Đậu phộng (lạc) nguyên hạt Tây Ninh có hạt mẩy, vỏ lụa đỏ đều, vị bùi ngậy. Tây Ninh là vùng trồng đậu phộng nổi tiếng miền Nam, cho hạt chắc, thơm, giàu protein và chất béo tốt.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Tây Ninh, miền Nam Việt Nam
• Hạt nguyên, mẩy, vỏ lụa đỏ đều
• Vị bùi, béo ngậy khi rang hoặc luộc
• Giàu protein và chất béo tốt

🍽️ Cách dùng:
• Rang muối hoặc rang tỏi ớt làm món nhâm nhi
• Rang giã nhỏ rắc lên gỏi, xôi, bún, chè
• Nấu xôi đậu phộng, chè, hầm chân giò
• Làm nước chấm đậu phộng cho gỏi cuốn
• Xay làm sữa đậu phộng

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm
• Đóng kín sau khi mở; nếu để lâu nên cất ngăn mát tủ lạnh

✅ Phù hợp cho:
• Bếp gia đình Việt hằng ngày
• Món nhậu, ăn vặt
• Người thích nấu món Việt tại nhà

ℹ️ Thông tin sản phẩm:
• Khối lượng: 500g
• Danh mục: Gạo & Nông sản
• Xuất xứ: Tây Ninh, Việt Nam', mo_ta_en='Whole Tay Ninh peanuts: plump kernels with evenly red skins and a rich, nutty flavor. Tay Ninh is a well-known peanut-growing province in southern Vietnam, producing firm, fragrant peanuts packed with protein and healthy fats.

🌿 Highlights:
• Origin: Tay Ninh, southern Vietnam
• Whole, plump kernels with evenly red skins
• Nutty and rich when roasted or boiled
• Packed with protein and healthy fats

🍽️ How to Enjoy:
• Roast with salt, or with garlic and chili, for a bar snack
• Roast and crush to sprinkle over salads, sticky rice, noodles or sweet soups
• Cook into peanut sticky rice, che or braised pork hock
• Make peanut dipping sauce for fresh spring rolls
• Blend into homemade peanut milk

📦 Storage:
• Store in a cool, dry place away from moisture
• Reseal after opening; refrigerate for longer storage

✅ Great For:
• Everyday Vietnamese home cooking
• Snacks to go with drinks
• Home cooks making Vietnamese dishes

ℹ️ Product Info:
• Net weight: 500g (17.6 oz)
• Category: Rice & Farm Products
• Origin: Tay Ninh, Vietnam' WHERE ma_san_pham=89;
UPDATE san_pham SET mo_ta='Mè (vừng) đen Thanh Hóa là loại hạt nhỏ nhưng thơm bùi, giàu canxi và omega-3. Mè đen gắn liền với nhiều món ăn truyền thống Việt như xôi, muối vừng, chè và bánh.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Thanh Hóa, Bắc Trung Bộ
• Hạt mè đen nhỏ, đều
• Rang lên dậy mùi thơm bùi đặc trưng
• Giàu canxi và omega-3 theo mô tả sản phẩm

🍽️ Cách dùng:
• Rang thơm rắc lên xôi, bánh, cơm
• Giã cùng muối làm muối vừng chấm xôi, chấm rau
• Nấu chè mè đen
• Xay làm sữa mè đen hoặc ép dầu mè

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm
• Đóng kín sau khi mở; hạt nhiều dầu nên để tủ lạnh nếu dùng lâu

✅ Phù hợp cho:
• Người ăn chay, ăn kiêng
• Bếp gia đình làm món truyền thống
• Người thích làm bánh, nấu chè

ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Danh mục: Gạo & Nông sản
• Xuất xứ: Thanh Hóa, Việt Nam', mo_ta_en='Thanh Hoa black sesame seeds are tiny but full of nutty flavor, rich in calcium and omega-3. Black sesame is part of many traditional Vietnamese foods, from sticky rice and sesame salt to sweet soups and cakes.

🌿 Highlights:
• Origin: Thanh Hoa, north-central Vietnam
• Small, even black sesame seeds
• Toasting releases a deep, nutty aroma
• Rich in calcium and omega-3, as described for this product

🍽️ How to Enjoy:
• Toast and sprinkle over sticky rice, cakes or rice
• Pound with salt into muoi vung, a dip for sticky rice and boiled vegetables
• Cook into black sesame sweet soup (che me den)
• Blend into black sesame milk or press into sesame oil

📦 Storage:
• Store in a cool, dry place away from moisture
• Reseal after opening; refrigerate for longer storage since the seeds are oil-rich

✅ Great For:
• Vegetarians and health-minded eaters
• Home cooks making traditional dishes
• Bakers and dessert makers

ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Category: Rice & Farm Products
• Origin: Thanh Hoa, Vietnam' WHERE ma_san_pham=90;
UPDATE san_pham SET mo_ta='Đậu đen xanh lòng Đà Lạt có vỏ đen, ruột xanh đặc trưng, là loại đậu đen được ưa chuộng trong ẩm thực Việt. Đậu dùng nấu chè hoặc rang lên uống thay trà, một thói quen quen thuộc của nhiều gia đình Việt.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Đà Lạt, Lâm Đồng
• Vỏ đen, ruột xanh khi bẻ đôi
• Nấu mềm, bùi, thơm
• Trong dân gian được xem là món ăn, thức uống tốt cho sức khỏe

🍽️ Cách dùng:
• Nấu chè đậu đen với đường và nước cốt dừa
• Rang thơm rồi nấu nước đậu đen uống thay trà
• Nấu xôi đậu đen
• Mẹo: ngâm đậu vài tiếng trước khi nấu để đậu nhanh mềm

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm và côn trùng
• Cho vào hộp kín sau khi mở

✅ Phù hợp cho:
• Mùa hè giải khát với chè, nước đậu đen
• Người ăn chay, ăn kiêng
• Bếp gia đình Việt

ℹ️ Thông tin sản phẩm:
• Khối lượng: 500g
• Danh mục: Gạo & Nông sản
• Xuất xứ: Đà Lạt, Việt Nam', mo_ta_en='Da Lat green-kernel black beans have black skins and a distinctive green interior, a favorite type of black bean in Vietnamese cooking. They''re used for sweet soups (che) or roasted and brewed into a tea, a long-time Vietnamese household habit.

🌿 Highlights:
• Origin: Da Lat, Lam Dong province
• Black on the outside, green inside when split
• Cooks up soft, nutty and fragrant
• Traditionally regarded in Vietnam as a wholesome food and drink

🍽️ How to Enjoy:
• Black bean sweet soup (che dau den) with sugar and coconut cream
• Dry-roast, then simmer into roasted black bean tea
• Black bean sticky rice (xoi dau den)
• Tip: soak the beans a few hours before cooking so they soften faster

📦 Storage:
• Store in a cool, dry place away from moisture and pests
• Transfer to an airtight container after opening

✅ Great For:
• Summer refreshments like che and black bean tea
• Vegetarians and diet-conscious eaters
• Vietnamese home kitchens

ℹ️ Product Info:
• Net weight: 500g (17.6 oz)
• Category: Rice & Farm Products
• Origin: Da Lat, Vietnam' WHERE ma_san_pham=91;
UPDATE san_pham SET mo_ta='Bột gạo lứt nguyên cám được xay từ gạo lứt nguyên hạt, giữ lại phần cám giàu vitamin nhóm B và chất xơ. Đây là lựa chọn quen thuộc cho người ăn kiêng và những ai muốn bổ sung ngũ cốc nguyên hạt vào bữa ăn.

🌿 Đặc điểm nổi bật:
• Xay từ gạo lứt nguyên hạt, giữ nguyên cám
• Giàu vitamin nhóm B và chất xơ theo mô tả sản phẩm
• Hương thơm gạo nhẹ, vị bùi

🍽️ Cách dùng:
• Pha với nước ấm hoặc sữa làm thức uống buổi sáng (xem hướng dẫn trên bao bì)
• Nấu cháo, súp hoặc bột ăn dặm (hỏi ý kiến chuyên gia khi dùng cho trẻ nhỏ)
• Làm bánh pancake, bánh hấp, bánh quy
• Thêm vào sinh tố, sữa chua

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm
• Đóng kín sau khi mở; bột nguyên cám nên dùng sớm hoặc để tủ lạnh

✅ Phù hợp cho:
• Người ăn kiêng, ăn uống lành mạnh
• Bữa sáng nhanh cho người bận rộn
• Người thích làm bánh với ngũ cốc nguyên hạt

ℹ️ Thông tin sản phẩm:
• Khối lượng: 500g
• Danh mục: Gạo & Nông sản
• Xuất xứ: Việt Nam', mo_ta_en='Whole grain brown rice flour, milled from whole brown rice with the bran kept in, giving it B vitamins and fiber. It''s a go-to for dieters and anyone wanting more whole grains in their meals.

🌿 Highlights:
• Milled from whole brown rice, bran included
• Rich in B vitamins and fiber, as described for this product
• Mild, nutty rice flavor

🍽️ How to Enjoy:
• Stir into warm water or milk for a quick breakfast drink (see package directions)
• Cook into porridge or soup (ask your pediatrician before using as baby food)
• Use in pancakes, steamed cakes or cookies
• Blend into smoothies or mix into yogurt

📦 Storage:
• Store in a cool, dry place away from moisture
• Reseal after opening; whole grain flour is best used soon or kept in the fridge

✅ Great For:
• Dieters and healthy eaters
• Quick breakfasts for busy mornings
• Whole-grain bakers

ℹ️ Product Info:
• Net weight: 500g (17.6 oz)
• Category: Rice & Farm Products
• Origin: Vietnam' WHERE ma_san_pham=92;
UPDATE san_pham SET mo_ta='Khoai mì (sắn) khô Tây Nguyên là sắn ngọt thái lát rồi phơi khô, một nguyên liệu dân dã gắn liền với bếp quê Việt. Sắn khô có thể dùng nấu canh, chè hoặc làm bánh.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Tây Nguyên, Việt Nam
• Nguyên liệu: sắn ngọt (khoai mì) thái lát
• Phơi khô, dễ bảo quản
• Vị bùi, ngọt nhẹ khi nấu chín

🍽️ Cách dùng:
• Ngâm nước cho mềm rồi nấu chín kỹ trước khi ăn
• Nấu canh hoặc hầm cùng xương
• Nấu chè sắn với nước cốt dừa
• Xay làm bánh hoặc hấp ăn kèm dừa nạo

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm mốc
• Cho vào túi hoặc hộp kín sau khi mở

✅ Phù hợp cho:
• Người thích món quê dân dã
• Bếp gia đình nấu món truyền thống
• Người nhớ hương vị Tây Nguyên

ℹ️ Thông tin sản phẩm:
• Khối lượng: 500g
• Danh mục: Gạo & Nông sản
• Xuất xứ: Tây Nguyên, Việt Nam', mo_ta_en='Central Highlands dried cassava: sweet cassava root (khoai mi) sliced and sun-dried, a humble staple of Vietnamese country kitchens. Use it in soups, sweet soups (che) or homemade cakes.

🌿 Highlights:
• Origin: Central Highlands, Vietnam
• Made from sliced sweet cassava
• Sun-dried for easy storage
• Mildly sweet and starchy once cooked

🍽️ How to Enjoy:
• Soak to soften, then always cook thoroughly before eating
• Add to soups or simmer with pork bones
• Cook into cassava che with coconut cream
• Grind for cakes, or steam and serve with grated coconut

📦 Storage:
• Store in a cool, dry place away from moisture
• Keep in a sealed bag or container after opening

✅ Great For:
• Fans of rustic countryside dishes
• Home cooks making traditional recipes
• Anyone missing the flavors of the Central Highlands

ℹ️ Product Info:
• Net weight: 500g (17.6 oz)
• Category: Rice & Farm Products
• Origin: Central Highlands, Vietnam' WHERE ma_san_pham=93;
UPDATE san_pham SET mo_ta='Muối biển hạt to Cần Giờ được thu từ những đồng muối tự nhiên ven biển Cần Giờ, TP. Hồ Chí Minh. Hạt muối to, sáng, là nguyên liệu quen thuộc để làm món muối nướng, ướp đồ ăn hay ngâm rửa rau củ.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Cần Giờ, TP. Hồ Chí Minh
• Thu hoạch từ đồng muối tự nhiên
• Hạt to, trắng sáng, vị mặn đậm

🍽️ Cách dùng:
• Làm món nướng muối: tôm, cá, gà, cua nướng muối
• Muối dưa, muối cà, làm kim chi
• Ngâm rửa rau củ quả
• Xay nhỏ để nêm nấu hằng ngày hoặc trộn muối ớt, muối tiêu chanh

📦 Bảo quản:
• Để nơi khô ráo, đậy kín để tránh muối hút ẩm và vón cục

✅ Phù hợp cho:
• Bếp gia đình Việt
• Người thích món nướng muối
• Làm dưa muối tại nhà

ℹ️ Thông tin sản phẩm:
• Khối lượng: 500g
• Danh mục: Gạo & Nông sản
• Xuất xứ: Cần Giờ, Việt Nam', mo_ta_en='Can Gio coarse sea salt is harvested from natural salt fields along the coast of Can Gio, Ho Chi Minh City. Its large, bright crystals are a Vietnamese kitchen staple for salt-grilling, curing and soaking fresh vegetables.

🌿 Highlights:
• Origin: Can Gio, Ho Chi Minh City
• Harvested from natural seaside salt fields
• Large, bright white crystals with a bold salty taste

🍽️ How to Enjoy:
• Salt-grilled shrimp, fish, chicken or crab
• Pickle mustard greens and eggplant, or make kimchi
• Soak and rinse fresh produce
• Grind finer for everyday seasoning or mix into chili salt and salt-pepper-lime dip

📦 Storage:
• Keep in a dry place in a closed container so it doesn''t absorb moisture and clump

✅ Great For:
• Vietnamese home kitchens
• Fans of salt-grilled dishes
• Home pickling

ℹ️ Product Info:
• Net weight: 500g (17.6 oz)
• Category: Rice & Farm Products
• Origin: Can Gio, Vietnam' WHERE ma_san_pham=94;
UPDATE san_pham SET mo_ta='Đường thốt nốt An Giang được nấu từ nước thốt nốt nguyên chất, màu vàng nâu và vị ngọt thanh có hậu. Cây thốt nốt là biểu tượng của vùng Bảy Núi, An Giang, và đường thốt nốt là đặc sản truyền thống của người dân nơi đây.

🌿 Đặc điểm nổi bật:
• Xuất xứ: An Giang, miền Tây Nam Bộ
• Nấu từ nước thốt nốt nguyên chất theo cách truyền thống
• Màu vàng nâu tự nhiên
• Vị ngọt thanh, thơm, có hậu

🍽️ Cách dùng:
• Nấu chè, làm bánh như bánh bò thốt nốt
• Kho cá, kho thịt cho màu đẹp và vị ngọt dịu
• Pha nước uống, cà phê hoặc trà
• Ăn trực tiếp từng miếng nhỏ như kẹo

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, đậy kín
• Đường dễ hút ẩm và chảy mềm, nên tránh nơi nóng ẩm

✅ Phù hợp cho:
• Bếp gia đình nấu món miền Tây
• Người thích vị ngọt tự nhiên
• Quà đặc sản An Giang

ℹ️ Thông tin sản phẩm:
• Khối lượng: 500g
• Danh mục: Gạo & Nông sản
• Xuất xứ: An Giang, Việt Nam', mo_ta_en='An Giang palm sugar is cooked down from pure palmyra palm sap (thot not), with a golden-brown color and a clean, lingering sweetness. The palmyra palm is the symbol of An Giang''s Seven Mountains (Bay Nui) area, and its sugar is a traditional local specialty.

🌿 Highlights:
• Origin: An Giang, Mekong Delta
• Made from pure palmyra palm sap the traditional way
• Natural golden-brown color
• Mellow, fragrant sweetness with a lingering finish

🍽️ How to Enjoy:
• Sweet soups (che) and cakes like banh bo thot not (palm sugar honeycomb cake)
• Caramel-braised fish or pork for color and gentle sweetness
• Sweeten drinks, coffee or tea
• Nibble small pieces like candy

📦 Storage:
• Store in a cool, dry place, tightly covered
• It absorbs moisture and softens easily, so avoid heat and humidity

✅ Great For:
• Home cooks making Mekong Delta dishes
• Anyone who prefers natural sweeteners
• Specialty gifts from An Giang

ℹ️ Product Info:
• Net weight: 500g (17.6 oz)
• Category: Rice & Farm Products
• Origin: An Giang, Vietnam' WHERE ma_san_pham=95;
UPDATE san_pham SET mo_ta='Bột năng (tinh bột sắn, tinh bột khoai mì) Tây Ninh trắng mịn, khi nấu cho độ dẻo dai và trong đặc trưng. Đây là nguyên liệu không thể thiếu cho nhiều món bánh và chè Việt Nam.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Tây Ninh, miền Nam Việt Nam
• Làm từ khoai mì (sắn)
• Bột trắng, mịn
• Khi chín trong, dẻo dai

🍽️ Cách dùng:
• Làm bánh bột lọc, bánh xu xê, bánh da lợn
• Làm trân châu, nấu chè
• Tạo sệt cho súp, canh, nước sốt
• Trộn cùng bột gạo làm bánh canh dai hơn hoặc bánh xèo giòn hơn

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm
• Đóng kín sau khi mở để bột không vón cục

✅ Phù hợp cho:
• Người thích tự làm bánh, chè Việt
• Bếp gia đình hằng ngày
• Quán ăn, tiệm chè

ℹ️ Thông tin sản phẩm:
• Khối lượng: 500g
• Danh mục: Gạo & Nông sản
• Xuất xứ: Tây Ninh, Việt Nam', mo_ta_en='Tay Ninh tapioca starch (bot nang), made from cassava, is fine and white and turns clear and chewy when cooked. It''s an essential ingredient for many Vietnamese cakes and sweet soups.

🌿 Highlights:
• Origin: Tay Ninh, southern Vietnam
• Made from cassava (tapioca)
• Fine, white powder
• Cooks up clear and chewy

🍽️ How to Enjoy:
• Make banh bot loc, banh xu xe (husband-and-wife cake) or banh da lon layer cake
• Make tapioca pearls or sweet soups (che)
• Thicken soups, broths and sauces
• Mix with rice flour for chewier banh canh noodles or crispier banh xeo

📦 Storage:
• Store in a cool, dry place away from moisture
• Reseal after opening to prevent clumping

✅ Great For:
• Home cooks making Vietnamese cakes and desserts
• Everyday home cooking
• Restaurants and dessert shops

ℹ️ Product Info:
• Net weight: 500g (17.6 oz)
• Category: Rice & Farm Products
• Origin: Tay Ninh, Vietnam' WHERE ma_san_pham=96;
UPDATE san_pham SET mo_ta='Cà phê Arabica Đà Lạt rang xay nguyên chất có vị chua nhẹ và hương thơm trái cây thanh thoát. Arabica được trồng trên vùng cao nguyên Lâm Đồng khí hậu mát mẻ, phù hợp pha pour-over hoặc pha máy drip.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Đà Lạt, Lâm Đồng
• Arabica rang xay nguyên chất
• Vị chua nhẹ, hậu vị thanh
• Hương thơm trái cây dễ chịu

🍽️ Cách dùng:
• Pha pour-over hoặc máy pha drip để giữ trọn hương
• Pha phin cho ly cà phê nhẹ nhàng, thơm
• Pha cà phê sữa đá hoặc cold brew
• Thưởng thức không đường để cảm nhận hương trái cây

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ánh nắng
• Sau khi mở, cuộn chặt miệng túi hoặc cho vào hộp kín, dùng sớm để giữ hương

✅ Phù hợp cho:
• Người yêu cà phê đặc sản
• Quà biếu bạn bè, đồng nghiệp
• Người quen uống cà phê nhẹ kiểu phương Tây

ℹ️ Thông tin sản phẩm:
• Khối lượng: 250g
• Danh mục: Đồ uống
• Loại: cà phê rang xay
• Xuất xứ: Đà Lạt, Việt Nam', mo_ta_en='Pure roasted and ground Da Lat Arabica coffee with gentle acidity and bright fruity notes. Grown in the cool highlands of Lam Dong province, it''s ideal for pour-over or drip brewing.

🌿 Highlights:
• Origin: Da Lat, Lam Dong province
• Pure Arabica, roasted and ground
• Gentle acidity with a clean finish
• Pleasant fruity aroma

🍽️ How to Enjoy:
• Brew as pour-over or in a drip machine to bring out the aroma
• Use a Vietnamese phin filter for a lighter, fragrant cup
• Make iced coffee with condensed milk (ca phe sua da) or cold brew
• Try it black to taste the fruit notes

📦 Storage:
• Store in a cool, dry place away from sunlight
• After opening, roll the bag tightly or move to an airtight container, and use soon for the best aroma

✅ Great For:
• Specialty coffee lovers
• Gifts for friends and coworkers
• Anyone who prefers a lighter, Western-style cup

ℹ️ Product Info:
• Net weight: 250g (8.8 oz)
• Category: Beverages
• Type: ground coffee
• Origin: Da Lat, Vietnam' WHERE ma_san_pham=97;
UPDATE san_pham SET mo_ta='Cà phê Robusta Buôn Ma Thuột rang đậm có vị đắng mạnh và hương thơm nồng nàn, đúng chất cà phê Việt Nam. Buôn Ma Thuột, Đắk Lắk được mệnh danh là thủ phủ cà phê Việt Nam, và cách thưởng thức ngon nhất là pha phin truyền thống.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Buôn Ma Thuột, Đắk Lắk
• Robusta rang đậm
• Vị đắng mạnh, đậm đà
• Hương thơm nồng, hậu vị kéo dài

🍽️ Cách dùng:
• Pha phin truyền thống: khoảng 20–25g cà phê, ủ chút nước sôi rồi châm đầy và chờ nhỏ giọt
• Cà phê sữa đá với sữa đặc
• Cà phê đen đá
• Làm bạc xỉu hoặc cà phê trứng

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ánh nắng
• Sau khi mở, cuộn chặt miệng túi hoặc cho vào hộp kín, dùng sớm để giữ hương

✅ Phù hợp cho:
• Người mê cà phê Việt đậm đà
• Người xa quê nhớ ly cà phê phin
• Quà biếu đặc sản

ℹ️ Thông tin sản phẩm:
• Khối lượng: 250g
• Danh mục: Đồ uống
• Loại: cà phê rang xay
• Xuất xứ: Buôn Ma Thuột, Việt Nam', mo_ta_en='Dark-roast Buon Ma Thuot Robusta coffee, strong and bold with an intense aroma, the true taste of Vietnamese coffee. Buon Ma Thuot in Dak Lak province is known as Vietnam''s coffee capital, and this coffee is best brewed in a traditional phin filter.

🌿 Highlights:
• Origin: Buon Ma Thuot, Dak Lak province
• Robusta, dark roasted
• Strong, bold bitterness
• Intense aroma and a long finish

🍽️ How to Enjoy:
• Traditional phin: about 20–25g of grounds, bloom with a little hot water, then fill and let it drip
• Ca phe sua da: iced coffee with sweetened condensed milk
• Ca phe den da: iced black coffee
• Make bac xiu (milky coffee) or Hanoi-style egg coffee

📦 Storage:
• Store in a cool, dry place away from sunlight
• After opening, roll the bag tightly or move to an airtight container, and use soon for the best aroma

✅ Great For:
• Lovers of bold Vietnamese coffee
• Anyone missing a cup of phin coffee from home
• Specialty gifts

ℹ️ Product Info:
• Net weight: 250g (8.8 oz)
• Category: Beverages
• Type: ground coffee
• Origin: Buon Ma Thuot, Vietnam' WHERE ma_san_pham=98;
UPDATE san_pham SET mo_ta='Nước sâm bí đao khô đóng gói giúp bạn có ngay ly nước sâm thanh mát chỉ bằng cách pha với nước sôi. Đây là thức uống giải khát truyền thống quen thuộc của người Việt, được ưa chuộng trong những ngày nóng.

🌿 Đặc điểm nổi bật:
• Thức uống truyền thống từ bí đao
• Dạng khô đóng gói, tiện lợi
• Vị ngọt dịu, thơm mùi bí đao
• Theo dân gian, đây là thức uống thanh nhiệt, giải khát

🍽️ Cách dùng:
• Pha với nước sôi theo hướng dẫn trên bao bì, khuấy tan
• Để nguội rồi thêm đá cho ly nước mát lạnh
• Có thể pha sẵn một bình lớn và để tủ lạnh dùng dần
• Thêm lá dứa hoặc la hán quả nếu thích

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm
• Đóng kín sau khi mở
• Nước đã pha nên để tủ lạnh và dùng trong thời gian ngắn

✅ Phù hợp cho:
• Giải khát ngày hè
• Gia đình, trẻ em và người lớn tuổi
• Người thích thức uống truyền thống Việt

ℹ️ Thông tin sản phẩm:
• Khối lượng: 100g
• Danh mục: Đồ uống
• Xuất xứ: Việt Nam', mo_ta_en='Packaged dried winter melon herbal drink mix: just add boiling water for a refreshing glass of nuoc sam bi dao. It''s a traditional Vietnamese thirst-quencher, especially loved on hot days.

🌿 Highlights:
• Traditional drink made from winter melon
• Dried and packaged for convenience
• Mildly sweet with a light winter melon aroma
• Traditionally enjoyed in Vietnam as a cooling, thirst-quenching drink

🍽️ How to Enjoy:
• Dissolve in boiling water as directed on the package
• Let cool and pour over ice for a chilled drink
• Make a big pitcher and keep it in the fridge
• Add pandan leaves or monk fruit if you like

📦 Storage:
• Store in a cool, dry place away from moisture
• Reseal after opening
• Refrigerate the prepared drink and finish it within a short time

✅ Great For:
• Cooling off in summer
• Families, kids and seniors
• Fans of traditional Vietnamese drinks

ℹ️ Product Info:
• Net weight: 100g (3.5 oz)
• Category: Beverages
• Origin: Vietnam' WHERE ma_san_pham=99;
UPDATE san_pham SET mo_ta='Bột cacao nguyên chất Đắk Lắk là 100% cacao tự nhiên, không đường, không phụ gia. Cacao được trồng tại vùng đất Tây Nguyên, cho bột màu nâu đậm, vị đắng nhẹ và hương thơm sô-cô-la đậm đà.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Đắk Lắk, Tây Nguyên
• 100% cacao tự nhiên
• Không đường, không phụ gia
• Màu nâu đậm, vị đắng nhẹ, thơm sô-cô-la

🍽️ Cách dùng:
• Pha cacao nóng hoặc cacao sữa đá: hòa bột với ít nước nóng trước, rồi thêm sữa và đường tùy khẩu vị
• Làm bánh, brownies, bánh quy
• Thêm vào sinh tố, sữa chua, yến mạch
• Rắc lên tiramisu, kem

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm và nắng
• Đóng kín sau khi mở để bột không vón cục và giữ hương

✅ Phù hợp cho:
• Người ăn kiêng, hạn chế đường (tự điều chỉnh độ ngọt)
• Người thích làm bánh
• Thức uống cho cả gia đình

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Đồ uống
• Xuất xứ: Đắk Lắk, Việt Nam', mo_ta_en='Pure Dak Lak cocoa powder: 100% natural cocoa with no sugar and no additives. Grown in Vietnam''s Central Highlands, it has a deep brown color, mild bitterness and a rich chocolate aroma.

🌿 Highlights:
• Origin: Dak Lak, Central Highlands
• 100% natural cocoa
• No sugar, no additives
• Deep brown color, gently bitter, rich chocolate aroma

🍽️ How to Enjoy:
• Hot cocoa or iced cocoa milk: mix with a little hot water first, then add milk and sweetener to taste
• Bake brownies, cakes and cookies
• Add to smoothies, yogurt or oatmeal
• Dust over tiramisu or ice cream

📦 Storage:
• Store in a cool, dry place away from moisture and sunlight
• Reseal after opening to prevent clumping and keep the aroma

✅ Great For:
• Anyone cutting back on sugar (you control the sweetness)
• Home bakers
• Family-friendly drinks

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Beverages
• Origin: Dak Lak, Vietnam' WHERE ma_san_pham=100;
UPDATE san_pham SET mo_ta='Mật ong rừng Tây Nguyên nguyên chất do ong tự nhiên hút mật từ hoa rừng. Mật có màu vàng sẫm, vị ngọt đậm, sánh mịn, mang hương vị đặc trưng của núi rừng cao nguyên.

🌿 Đặc điểm nổi bật:
• Xuất xứ: rừng Tây Nguyên, Việt Nam
• Ong tự nhiên hút mật từ hoa rừng
• Màu vàng sẫm, sánh mịn
• Vị ngọt đậm, thơm hương hoa rừng
• Mật ong tự nhiên có thể kết tinh khi trời lạnh, đây là hiện tượng bình thường

🍽️ Cách dùng:
• Pha nước ấm với mật ong và chanh
• Thêm vào trà gừng, trà nóng
• Ăn kèm bánh mì, pancake, sữa chua
• Ướp sườn nướng, thịt nướng mật ong

📦 Bảo quản:
• Đậy kín nắp, để nơi khô ráo, thoáng mát, tránh nắng
• Không cần để tủ lạnh
• Dùng muỗng khô sạch để lấy mật
• Nếu mật kết tinh, ngâm chai vào nước ấm để mật lỏng lại

✅ Phù hợp cho:
• Quà biếu, quà Tết
• Bữa sáng gia đình
• Người thích sản phẩm tự nhiên
• Lưu ý: không dùng mật ong cho trẻ dưới 1 tuổi

ℹ️ Thông tin sản phẩm:
• Dung tích: 500ml
• Danh mục: Đồ uống
• Xuất xứ: Tây Nguyên, Việt Nam', mo_ta_en='Pure wild forest honey from Vietnam''s Central Highlands, gathered by wild bees from forest flowers. It has a deep golden color, rich sweetness and a smooth, thick texture with the character of highland forests.

🌿 Highlights:
• Origin: Central Highlands forests, Vietnam
• Made by wild bees from forest wildflowers
• Deep golden color, thick and smooth
• Rich sweetness with a wildflower aroma
• Natural honey may crystallize in cool weather; this is normal

🍽️ How to Enjoy:
• Stir into warm water with lemon
• Sweeten ginger tea or hot tea
• Drizzle on toast, pancakes or yogurt
• Use in marinades for honey-glazed grilled pork or ribs

📦 Storage:
• Keep tightly closed in a cool, dry place away from sunlight
• No need to refrigerate
• Use a clean, dry spoon
• If it crystallizes, set the bottle in warm water to liquefy

✅ Great For:
• Gifts and Tet gifts
• Family breakfasts
• Fans of natural foods
• Note: do not give honey to infants under 1 year old

ℹ️ Product Info:
• Volume: 500ml (16.9 fl oz)
• Category: Beverages
• Origin: Central Highlands, Vietnam' WHERE ma_san_pham=101;
UPDATE san_pham SET mo_ta='Trà sữa Thái Lan hòa tan có màu cam vàng đẹp mắt và vị béo ngọt đặc trưng của trà Thái. Chỉ cần pha là có ngay ly trà sữa thơm ngon, uống nóng hay lạnh đều hợp.

🌿 Đặc điểm nổi bật:
• Phong cách trà sữa Thái
• Dạng bột hòa tan, tiện lợi
• Màu cam vàng đặc trưng
• Vị trà đậm, béo, ngọt

🍽️ Cách dùng:
• Pha với nước nóng theo hướng dẫn trên bao bì, khuấy đều
• Uống nóng vào buổi sáng hoặc ngày lạnh
• Thêm đá cho ly trà sữa mát lạnh
• Thêm trân châu hoặc thạch để làm trà sữa tại nhà

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm
• Đóng kín sau khi mở để bột không vón cục

✅ Phù hợp cho:
• Người mê trà sữa
• Thức uống nhanh tại văn phòng
• Tiệc nhỏ, tụ tập bạn bè

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Đồ uống
• Loại: trà sữa hòa tan phong cách Thái Lan', mo_ta_en='Instant Thai milk tea with a beautiful orange-gold color and the signature rich, sweet taste of Thai tea. Just mix and you have a delicious cup of milk tea, great hot or iced.

🌿 Highlights:
• Thai-style milk tea
• Convenient instant powder
• Signature orange-gold color
• Bold tea flavor, creamy and sweet

🍽️ How to Enjoy:
• Mix with hot water as directed on the package and stir well
• Enjoy hot in the morning or on a cold day
• Pour over ice for a chilled milk tea
• Add tapioca pearls or jelly for homemade boba

📦 Storage:
• Store in a cool, dry place away from moisture
• Reseal after opening to prevent clumping

✅ Great For:
• Milk tea lovers
• Quick office drinks
• Small parties and get-togethers

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Beverages
• Type: Thai-style instant milk tea' WHERE ma_san_pham=102;
UPDATE san_pham SET mo_ta='Nước dừa tươi đóng hộp Bến Tre là 100% nước dừa nguyên chất, không đường, không chất bảo quản, thanh mát tự nhiên. Bến Tre được biết đến là xứ dừa của Việt Nam, nổi tiếng với những trái dừa ngọt nước.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Bến Tre, xứ dừa miền Tây
• 100% nước dừa nguyên chất
• Không đường, không chất bảo quản
• Vị ngọt nhẹ tự nhiên, thanh mát

🍽️ Cách dùng:
• Uống trực tiếp, ngon nhất khi ướp lạnh
• Thêm đá và chút cơm dừa nếu thích
• Dùng kho thịt kho trứng, kho cá kiểu miền Nam cho vị ngọt tự nhiên
• Pha sinh tố, nấu chè

📦 Bảo quản:
• Lon chưa mở: để nơi khô ráo, thoáng mát, tránh nắng
• Sau khi mở: để tủ lạnh và uống trong ngày

✅ Phù hợp cho:
• Giải khát ngày nóng, sau khi tập thể dục
• Người hạn chế đường
• Người nhớ ly nước dừa quê nhà

ℹ️ Thông tin sản phẩm:
• Dung tích: 330ml
• Danh mục: Đồ uống
• Xuất xứ: Bến Tre, Việt Nam', mo_ta_en='Canned fresh coconut water from Ben Tre: 100% pure coconut water with no sugar and no preservatives, naturally refreshing. Ben Tre is known as Vietnam''s coconut country, famous for its sweet coconuts.

🌿 Highlights:
• Origin: Ben Tre, the coconut land of the Mekong Delta
• 100% pure coconut water
• No sugar, no preservatives
• Lightly, naturally sweet and refreshing

🍽️ How to Enjoy:
• Drink it straight, best well chilled
• Pour over ice, with a little coconut meat if you like
• Use in southern-style caramelized pork and eggs (thit kho trung) or braised fish for natural sweetness
• Blend into smoothies or use in sweet soups (che)

📦 Storage:
• Unopened: store in a cool, dry place away from sunlight
• Opened: refrigerate and finish the same day

✅ Great For:
• Hot days and post-workout refreshment
• Anyone avoiding sugar
• Anyone missing fresh coconut water from home

ℹ️ Product Info:
• Volume: 330ml (11.2 fl oz)
• Category: Beverages
• Origin: Ben Tre, Vietnam' WHERE ma_san_pham=103;
UPDATE san_pham SET mo_ta='Rượu cần Tây Nguyên là rượu gạo nếp ủ men theo cách truyền thống của người Ê Đê, theo phong tục được uống bằng cần trúc cắm vào ché rượu. Vị rượu nhẹ, thơm, gắn liền với lễ hội và văn hóa cộng đồng của các dân tộc Tây Nguyên.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Tây Nguyên, Việt Nam
• Rượu ủ từ gạo nếp theo cách truyền thống của người Ê Đê
• Vị nhẹ, thơm mùi men và gạo nếp
• Gắn liền với văn hóa uống rượu cần quây quần bên ché

🍽️ Cách dùng:
• Rót ra ly, uống mát hoặc thêm đá
• Uống cùng bạn bè trong các buổi tiệc, lễ hội
• Kết hợp với gà nướng, thịt nướng, cơm lam
• Thưởng thức chậm rãi để cảm nhận hương men

📦 Bảo quản:
• Đậy kín, để nơi thoáng mát, tránh ánh nắng trực tiếp
• Sau khi mở nên đậy kín và dùng sớm để giữ hương vị

✅ Phù hợp cho:
• Tiệc tùng, lễ Tết, họp mặt
• Quà biếu mang đậm bản sắc Tây Nguyên
• Chỉ dành cho người đủ tuổi uống rượu theo quy định (21+ tại Mỹ); uống có trách nhiệm

ℹ️ Thông tin sản phẩm:
• Dung tích: 1L
• Danh mục: Đồ uống (có cồn)
• Xuất xứ: Tây Nguyên, Việt Nam', mo_ta_en='Central Highlands ruou can is a glutinous rice wine fermented the traditional way of the Ede people and customarily sipped through bamboo straws from a shared jar. Light and fragrant, it''s tied to Central Highlands festivals and community life.

🌿 Highlights:
• Origin: Central Highlands, Vietnam
• Fermented from glutinous rice following traditional Ede methods
• Light, with aromas of rice and fermentation starter
• Traditionally shared around a communal jar

🍽️ How to Enjoy:
• Pour into a glass and serve chilled or over ice
• Share with friends at parties and celebrations
• Pair with grilled chicken, grilled pork or com lam bamboo rice
• Sip slowly to enjoy the aroma

📦 Storage:
• Keep sealed in a cool place away from direct sunlight
• After opening, close tightly and enjoy soon to keep the flavor

✅ Great For:
• Parties, Tet and gatherings
• Gifts with true Central Highlands character
• Adults of legal drinking age only (21+ in the US); please drink responsibly

ℹ️ Product Info:
• Volume: 1L (33.8 fl oz)
• Category: Beverages (alcoholic)
• Origin: Central Highlands, Vietnam' WHERE ma_san_pham=104;
UPDATE san_pham SET mo_ta='Bột sắn dây Bình Thuận được làm từ củ sắn dây, bột trắng mịn, là nguyên liệu cho thức uống thanh mát quen thuộc của người Việt. Chỉ cần pha với đường phèn và nước lạnh là có ngay ly sắn dây mát lành, dân gian còn hay dùng sau những cuộc nhậu.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Bình Thuận, Việt Nam
• Làm từ củ sắn dây
• Bột trắng mịn, thơm nhẹ
• Theo dân gian, là thức uống thanh nhiệt, hay dùng sau khi uống rượu bia

🍽️ Cách dùng:
• Pha sống: hòa bột với nước lạnh, đường phèn, thêm chút chanh hoặc tắc
• Pha chín: khuấy bột với nước sôi đến khi trong và sệt, thêm đường
• Thêm đá cho ngày nóng
• Dùng tạo sệt cho chè, súp

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm
• Đóng kín sau khi mở

✅ Phù hợp cho:
• Giải khát ngày hè
• Người thích thức uống truyền thống
• Sau những buổi tiệc, liên hoan

ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Danh mục: Đồ uống
• Xuất xứ: Bình Thuận, Việt Nam', mo_ta_en='Binh Thuan kudzu starch (bot san day) is a fine white starch from kudzu root and the base of a classic Vietnamese cooling drink. Just mix it with rock sugar and cold water; in Vietnam it''s also a popular folk remedy for the morning after a night of drinking.

🌿 Highlights:
• Origin: Binh Thuan, Vietnam
• Made from kudzu root
• Fine, white powder with a light aroma
• Traditionally enjoyed in Vietnam as a cooling drink and after drinking alcohol

🍽️ How to Enjoy:
• Cold style: stir into cold water with rock sugar and a squeeze of lime or kumquat
• Cooked style: stir into boiling water until clear and thick, then sweeten
• Add ice on hot days
• Use to thicken sweet soups (che) and soups

📦 Storage:
• Store in a cool, dry place away from moisture
• Reseal after opening

✅ Great For:
• Summer refreshment
• Fans of traditional Vietnamese drinks
• After parties and celebrations

ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Category: Beverages
• Origin: Binh Thuan, Vietnam' WHERE ma_san_pham=105;
UPDATE san_pham SET mo_ta='Cà phê chồn Weasel nguyên chất được giới thiệu là dòng cà phê cao cấp nhất Việt Nam, vị đắng nhẹ, hậu vị ngọt kéo dài và không chua. Hương vị êm, tròn và tinh tế khiến đây là món quà đặc biệt dành cho người sành cà phê.

🌿 Đặc điểm nổi bật:
• Dòng cà phê chồn cao cấp của Việt Nam
• Vị đắng nhẹ, êm, không chua
• Hậu vị ngọt kéo dài
• Hương thơm sâu, tinh tế

🍽️ Cách dùng:
• Pha phin truyền thống để cảm nhận trọn vị
• Uống đen nóng hoặc đen đá
• Pha cà phê sữa với sữa đặc
• Pha pour-over hoặc máy espresso

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ánh nắng
• Sau khi mở, đóng kín và dùng sớm để giữ hương

✅ Phù hợp cho:
• Quà biếu sang trọng cho đối tác, người thân
• Người sành cà phê
• Dịp lễ Tết, kỷ niệm

ℹ️ Thông tin sản phẩm:
• Khối lượng: 100g
• Danh mục: Đồ uống
• Xuất xứ: Việt Nam', mo_ta_en='Pure Weasel coffee (ca phe chon), presented as Vietnam''s most premium coffee, is gently bitter with a long, sweet finish and no sourness. Its smooth, rounded and refined flavor makes it a special gift for true coffee lovers.

🌿 Highlights:
• Premium Vietnamese weasel coffee
• Gently bitter and smooth, with no sourness
• Long, sweet finish
• Deep, refined aroma

🍽️ How to Enjoy:
• Brew in a traditional phin filter to taste it fully
• Enjoy black, hot or iced
• Make Vietnamese coffee with sweetened condensed milk
• Brew as pour-over or espresso

📦 Storage:
• Store in a cool, dry place away from sunlight
• After opening, seal tightly and use soon to keep the aroma

✅ Great For:
• Premium gifts for business partners and family
• Coffee connoisseurs
• Holidays, Tet and special occasions

ℹ️ Product Info:
• Net weight: 100g (3.5 oz)
• Category: Beverages
• Origin: Vietnam' WHERE ma_san_pham=106;
UPDATE san_pham SET mo_ta='Nem Ninh Hòa là đặc sản nổi tiếng của Khánh Hòa: nem chua làm từ thịt heo lên men, gói lá vông. Vị chua ngọt cay nồng, thơm đặc trưng, ai đã ăn một lần khó mà quên được.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Ninh Hòa, Khánh Hòa, Nam Trung Bộ
• Thịt heo lên men chua theo cách truyền thống
• Gói lá vông, thơm nhẹ
• Vị chua ngọt, cay nồng

🍽️ Cách dùng:
• Ăn trực tiếp kèm tỏi, ớt và rau sống
• Cuốn bánh tráng với rau sống, dưa leo, chấm nước chấm
• Nhâm nhi cùng bia
• Bày mâm cỗ, tiệc Tết

📦 Bảo quản:
• Bảo quản ngăn mát tủ lạnh
• Nem tiếp tục lên men theo thời gian nên dùng sớm khi vừa chua tới
• Có thể để ngăn đông để giữ lâu hơn, rã đông trong ngăn mát trước khi ăn

✅ Phù hợp cho:
• Món nhậu, tiệc tùng
• Mâm cỗ Tết, đãi khách
• Người miền Trung xa quê nhớ vị nem quê

ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Danh mục: Đặc sản vùng miền
• Xuất xứ: Ninh Hòa, Khánh Hòa, Việt Nam', mo_ta_en='Ninh Hoa nem is a famous specialty of Khanh Hoa province: fermented pork rolls (nem chua) wrapped in vong leaves. Sour, sweet and spicy with a signature aroma, it''s a treat you won''t forget after the first bite.

🌿 Highlights:
• Origin: Ninh Hoa, Khanh Hoa, south-central Vietnam
• Pork fermented the traditional way
• Wrapped in vong leaves for a subtle fragrance
• Tangy, sweet and spicy

🍽️ How to Enjoy:
• Eat as is with fresh garlic, chili and herbs
• Roll in rice paper (banh trang) with herbs and cucumber, then dip in sauce
• Pair with beer
• Serve on holiday and Tet platters

📦 Storage:
• Keep refrigerated
• Nem keeps fermenting over time, so enjoy it when it''s tangy to your liking
• Freeze for longer storage; thaw in the fridge before eating

✅ Great For:
• Bar snacks and parties
• Tet feasts and entertaining guests
• Central Vietnamese expats missing home

ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Category: Regional Specialties
• Origin: Ninh Hoa, Khanh Hoa, Vietnam' WHERE ma_san_pham=107;
UPDATE san_pham SET mo_ta='Chả lụa (giò lụa) Hà Nội truyền thống làm từ thịt heo xay mịn, gói lá chuối. Miếng chả thơm mùi lá chuối, mịn mềm, dai nhẹ, là món không thể thiếu trong bữa ăn và mâm cỗ Tết của người Việt.

🌿 Đặc điểm nổi bật:
• Phong cách chả lụa Hà Nội truyền thống
• Thịt heo xay thật mịn
• Gói lá chuối, thơm đặc trưng
• Mặt cắt mịn, mềm và dai nhẹ

🍽️ Cách dùng:
• Cắt lát ăn kèm xôi, bánh chưng, cơm trắng
• Kẹp bánh mì chả lụa
• Ăn cùng bánh cuốn, bún, bánh ướt
• Chiên vàng hoặc kho tiêu
• Bày mâm cỗ Tết, cúng giỗ

📦 Bảo quản:
• Bảo quản ngăn mát tủ lạnh và dùng sớm
• Để ngăn đông nếu chưa dùng ngay, rã đông trong ngăn mát trước khi ăn
• Sau khi cắt, bọc kín phần còn lại

✅ Phù hợp cho:
• Mâm cỗ Tết, đám giỗ, tiệc gia đình
• Bữa sáng nhanh với bánh mì, xôi
• Người xa quê nhớ món giò lụa

ℹ️ Thông tin sản phẩm:
• Khối lượng: 500g
• Danh mục: Đặc sản vùng miền
• Xuất xứ: Hà Nội, Việt Nam', mo_ta_en='Traditional Hanoi cha lua (gio lua), a Vietnamese pork roll made from finely ground pork wrapped in banana leaves. It''s fragrant with banana leaf, smooth and tender with a gentle bounce, and a staple of everyday meals and Tet feasts.

🌿 Highlights:
• Traditional Hanoi-style pork roll
• Made from very finely ground pork
• Wrapped in banana leaves for a signature aroma
• Smooth slices that are tender with a slight spring

🍽️ How to Enjoy:
• Slice and serve with sticky rice, banh chung or steamed rice
• Make a classic banh mi cha lua
• Serve with banh cuon rice rolls, rice vermicelli or banh uot
• Pan-fry until golden or braise with black pepper
• Add to Tet and ancestral offering platters

📦 Storage:
• Keep refrigerated and enjoy soon
• Freeze if not eating right away; thaw in the fridge before serving
• Wrap leftovers tightly after cutting

✅ Great For:
• Tet feasts, memorial days and family parties
• Quick breakfasts with bread or sticky rice
• Anyone missing gio lua from home

ℹ️ Product Info:
• Net weight: 500g (17.6 oz)
• Category: Regional Specialties
• Origin: Hanoi, Vietnam' WHERE ma_san_pham=108;
UPDATE san_pham SET mo_ta='Bánh cuốn Hà Nội khô là bánh cuốn được tráng mỏng rồi sấy khô, tiện mang đi xa. Chỉ cần hấp lại là có ngay đĩa bánh cuốn mềm mướt, ăn cùng chả và nước mắm chua ngọt đúng kiểu Hà Nội.

🌿 Đặc điểm nổi bật:
• Phong cách bánh cuốn Hà Nội
• Bánh tráng mỏng rồi sấy khô
• Hấp lại cho bánh mềm, mỏng, mướt
• Dạng khô tiện bảo quản và chế biến

🍽️ Cách dùng:
• Hấp lại cho mềm (xem hướng dẫn trên bao bì)
• Ăn kèm chả lụa, hành phi, rau thơm
• Chấm nước mắm pha chua ngọt
• Cuốn thêm nhân thịt băm mộc nhĩ xào nếu thích

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát, tránh ẩm
• Đóng kín sau khi mở
• Bánh đã hấp nên ăn ngay

✅ Phù hợp cho:
• Bữa sáng kiểu Hà Nội
• Người xa quê nhớ món bánh cuốn
• Gia đình bận rộn cần món nhanh

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Đặc sản vùng miền
• Xuất xứ: Hà Nội, Việt Nam', mo_ta_en='Dried Hanoi banh cuon: thin rolled rice sheets that are dried so they travel well. Just steam them for a plate of soft, silky rice rolls, served with Vietnamese pork roll and sweet-and-sour fish sauce, Hanoi style.

🌿 Highlights:
• Hanoi-style banh cuon
• Thin rolled sheets, dried
• Steaming brings back a soft, silky texture
• Dried format for easy storage and prep

🍽️ How to Enjoy:
• Steam until soft (see package directions)
• Serve with cha lua pork roll, fried shallots and fresh herbs
• Dip in sweet-and-sour fish sauce (nuoc cham)
• Fill with stir-fried ground pork and wood ear mushrooms if you like

📦 Storage:
• Store in a cool, dry place away from moisture
• Reseal after opening
• Eat steamed banh cuon right away

✅ Great For:
• Hanoi-style breakfasts
• Anyone missing banh cuon from home
• Busy families who need a quick meal

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Regional Specialties
• Origin: Hanoi, Vietnam' WHERE ma_san_pham=109;
UPDATE san_pham SET mo_ta='Thịt lợn sấy khô Sơn La được làm từ lợn cắp nách nuôi trên núi, sấy khô theo phong cách của người Thái vùng Tây Bắc. Thịt có vị đậm đà, thơm khói đặc trưng, là đặc sản quý của núi rừng Tây Bắc.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Sơn La, Tây Bắc Việt Nam
• Nguyên liệu: lợn cắp nách nuôi vùng núi
• Chế biến theo phong cách truyền thống của người Thái
• Vị đậm đà, thơm mùi khói, thớ thịt săn chắc

🍽️ Cách dùng:
• Hấp hoặc nướng lại cho nóng, xé nhỏ hoặc thái lát
• Chấm chẩm chéo (muối ớt mắc khén) kiểu Tây Bắc
• Nhâm nhi cùng rượu, bia
• Ăn kèm xôi nếp nương hoặc cơm lam

📦 Bảo quản:
• Để nơi khô ráo, thoáng mát
• Sau khi mở, bọc kín và bảo quản tủ lạnh
• Để ngăn đông nếu muốn giữ lâu hơn

✅ Phù hợp cho:
• Quà biếu đặc sản Tây Bắc
• Món nhậu, tiệc tùng, dịp Tết
• Người thích hương vị núi rừng

ℹ️ Thông tin sản phẩm:
• Khối lượng: 200g
• Danh mục: Đặc sản vùng miền
• Xuất xứ: Sơn La, Việt Nam', mo_ta_en='Son La dried pork is made from mountain-raised ''lon cap nach'' pigs and dried in the style of the Thai ethnic people of northwest Vietnam. It''s rich and savory with a signature smoky aroma, a prized specialty of the northwest highlands.

🌿 Highlights:
• Origin: Son La, northwest Vietnam
• Made from small mountain-raised ''lon cap nach'' pigs
• Prepared in the traditional style of the Thai ethnic group
• Rich, savory and smoky, with firm meat fibers

🍽️ How to Enjoy:
• Steam or briefly grill to warm, then tear or slice
• Dip in cham cheo, the northwest chili-salt dip with mac khen pepper
• Pair with rice wine or beer
• Serve with upland sticky rice or com lam bamboo rice

📦 Storage:
• Store in a cool, dry place
• After opening, wrap tightly and refrigerate
• Freeze for longer storage

✅ Great For:
• Specialty gifts from the northwest
• Drinking snacks, parties and Tet
• Anyone who loves rustic mountain flavors

ℹ️ Product Info:
• Net weight: 200g (7.1 oz)
• Category: Regional Specialties
• Origin: Son La, Vietnam' WHERE ma_san_pham=110;
UPDATE san_pham SET mo_ta='Cơm lam ống tre Tây Bắc là món ăn truyền thống của đồng bào vùng núi: gạo nếp nương được cho vào ống tre non rồi nướng trên than hồng. Cơm chín dẻo, béo, thơm ngát mùi tre, mang hương vị núi rừng Tây Bắc.

🌿 Đặc điểm nổi bật:
• Xuất xứ: vùng Tây Bắc Việt Nam
• Nguyên liệu: gạo nếp nương
• Nướng trong ống tre non trên than hồng theo cách truyền thống
• Dẻo, béo, thơm mùi tre

🍽️ Cách dùng:
• Hâm nóng bằng cách hấp hoặc nướng lại
• Chấm muối vừng hoặc muối lạc
• Ăn kèm thịt nướng, gà nướng, thịt lợn sấy
• Thưởng thức cùng rượu trong bữa tiệc

📦 Bảo quản:
• Bảo quản ngăn mát tủ lạnh và dùng sớm
• Để ngăn đông nếu chưa dùng ngay, hấp lại trước khi ăn

✅ Phù hợp cho:
• Món ăn đậm chất vùng cao cho gia đình
• Tiệc nướng, dã ngoại
• Người muốn trải nghiệm ẩm thực Tây Bắc

ℹ️ Thông tin sản phẩm:
• Khối lượng: 300g
• Danh mục: Đặc sản vùng miền
• Xuất xứ: Tây Bắc, Việt Nam', mo_ta_en='Northwest com lam is a traditional dish of Vietnam''s mountain peoples: upland sticky rice packed into young bamboo tubes and roasted over glowing coals. The rice comes out soft, rich and fragrant with bamboo, a true taste of the northwest highlands.

🌿 Highlights:
• Origin: northwest Vietnam
• Made from upland glutinous rice (nep nuong)
• Roasted in young bamboo tubes over hot coals the traditional way
• Soft, rich and bamboo-scented

🍽️ How to Enjoy:
• Reheat by steaming or grilling
• Dip in sesame salt or peanut salt
• Serve with grilled pork, grilled chicken or smoked dried pork
• Enjoy with rice wine at gatherings

📦 Storage:
• Keep refrigerated and enjoy soon
• Freeze if not eating right away; steam before serving

✅ Great For:
• Highland-style family meals
• Barbecues and picnics
• Anyone wanting to taste northwest Vietnamese cuisine

ℹ️ Product Info:
• Net weight: 300g (10.6 oz)
• Category: Regional Specialties
• Origin: Northwest Vietnam' WHERE ma_san_pham=111;
UPDATE san_pham SET mo_ta='Mắm bò hóc (Prahok) Khmer Trà Vinh là đặc sản của người Khmer Nam Bộ, làm từ cá lên men theo cách truyền thống. Mắm có mùi đậm đặc trưng, là linh hồn của nhiều món canh chua, món kho và bún nước lèo miền Tây.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Trà Vinh, miền Tây Nam Bộ
• Đặc sản truyền thống của người Khmer
• Cá lên men, mùi thơm nồng đặc trưng
• Vị mặn đậm, tạo độ sâu cho món ăn

🍽️ Cách dùng:
• Nấu canh chua, lẩu mắm
• Kho cùng thịt ba chỉ hoặc cá
• Nấu nước dùng bún nước lèo, bún mắm
• Chưng với thịt băm, trứng, ăn kèm rau sống
• Mẹo: lọc lấy nước mắm qua rây để nước dùng trong hơn

📦 Bảo quản:
• Đậy kín nắp, để nơi thoáng mát
• Sau khi mở nên bảo quản tủ lạnh
• Dùng muỗng khô sạch để lấy mắm

✅ Phù hợp cho:
• Người yêu ẩm thực miền Tây, Khmer
• Bếp gia đình nấu món truyền thống
• Người xa quê nhớ vị mắm quê nhà

ℹ️ Thông tin sản phẩm:
• Khối lượng: 400g
• Danh mục: Đặc sản vùng miền
• Xuất xứ: Trà Vinh, Việt Nam', mo_ta_en='Tra Vinh mam bo hoc (Prahok) is a specialty of the Khmer community of southern Vietnam, made from fish fermented the traditional way. It has a strong, signature aroma and is the soul of many Mekong Delta sour soups, braises and bun nuoc leo noodle soup.

🌿 Highlights:
• Origin: Tra Vinh, Mekong Delta
• Traditional specialty of the Khmer people
• Fermented fish with a pungent, distinctive aroma
• Deeply salty and savory, adds real depth to dishes

🍽️ How to Enjoy:
• Sour soups (canh chua) and fermented fish hot pot (lau mam)
• Braise with pork belly or fish
• Make broth for bun nuoc leo or bun mam noodle soups
• Steam with ground pork and egg, served with fresh greens
• Tip: strain the liquid through a sieve for a clearer broth

📦 Storage:
• Keep the lid tightly closed in a cool place
• Refrigerate after opening
• Always use a clean, dry spoon

✅ Great For:
• Fans of Mekong Delta and Khmer cooking
• Home cooks making traditional dishes
• Anyone missing the taste of mam from home

ℹ️ Product Info:
• Net weight: 400g (14.1 oz)
• Category: Regional Specialties
• Origin: Tra Vinh, Vietnam' WHERE ma_san_pham=112;
UPDATE san_pham SET mo_ta='Lạp xưởng tươi Cần Thơ làm từ thịt heo xay trộn gia vị, nhồi vào vỏ rồi phơi khô theo cách truyền thống miền Tây. Lạp xưởng có vị ngọt mặn hài hòa, thơm mùi gia vị, nướng hay chiên đều thơm ngon.

🌿 Đặc điểm nổi bật:
• Xuất xứ: Cần Thơ, miền Tây Nam Bộ
• Thịt heo xay trộn gia vị, nhồi vỏ và phơi khô
• Vị ngọt mặn hài hòa, thơm đặc trưng
• Khi chiên, nướng có màu đỏ bóng, thơm lừng

🍽️ Cách dùng:
• Chiên trên chảo lửa nhỏ, thêm chút nước để lạp xưởng chín đều không cháy
• Nướng than hoặc nồi chiên không dầu
• Ăn kèm xôi, cơm trắng
• Xào cùng rau củ hoặc làm cơm chiên lạp xưởng
• Bày mâm cỗ Tết

📦 Bảo quản:
• Bảo quản ngăn mát tủ lạnh
• Để ngăn đông nếu muốn giữ lâu hơn
• Luôn nấu chín trước khi ăn

✅ Phù hợp cho:
• Bữa cơm gia đình, bữa sáng nhanh
• Mâm cỗ Tết, quà biếu
• Người xa quê nhớ vị lạp xưởng miền Tây

ℹ️ Thông tin sản phẩm:
• Khối lượng: 400g
• Danh mục: Đặc sản vùng miền
• Xuất xứ: Cần Thơ, Việt Nam', mo_ta_en='Can Tho lap xuong is a Vietnamese-style sausage made from seasoned ground pork stuffed into casings and dried the traditional Mekong Delta way. It has a balanced sweet-savory flavor and a fragrant spiced aroma, delicious grilled or pan-fried.

🌿 Highlights:
• Origin: Can Tho, Mekong Delta
• Seasoned ground pork stuffed into casings and dried
• Balanced sweet-savory flavor with a signature aroma
• Turns glossy red and fragrant when cooked

🍽️ How to Enjoy:
• Pan-fry over low heat with a splash of water so it cooks evenly without burning
• Grill over charcoal or use an air fryer
• Serve with sticky rice or steamed rice
• Stir-fry with vegetables or make lap xuong fried rice
• Add to Tet holiday platters

📦 Storage:
• Keep refrigerated
• Freeze for longer storage
• Always cook before eating

✅ Great For:
• Family meals and quick breakfasts
• Tet feasts and gifts
• Anyone missing Mekong Delta lap xuong

ℹ️ Product Info:
• Net weight: 400g (14.1 oz)
• Category: Regional Specialties
• Origin: Can Tho, Vietnam' WHERE ma_san_pham=113;
COMMIT;
