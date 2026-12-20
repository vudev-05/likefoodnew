-- LIKEFOOD - English translation backfill, 2026-12-16
-- Fills the *_en columns (added by 2026-12-16_bilingual_columns.sql) with English
-- translations of existing products, categories, tags, blog posts, banners and
-- flash sale campaigns.
-- Every UPDATE only writes an English column that is currently NULL or empty, so
-- English text that already exists is never overwritten and the file is safe to
-- run more than once.
-- Also fixes the Vietnamese title of banner #6 ($200 -> $500 free-shipping
-- threshold); that UPDATE only matches the old text, so it is safe to re-run too.
--
-- Run with:
--   C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 weblikefood < prisma/sql/2026-12-16_bilingual_backfill.sql

SET NAMES utf8mb4;
START TRANSACTION;

-- ===== Products (san_pham) =====
-- #1 Cá Lóc Khô Đồng Tháp
UPDATE san_pham SET ten_san_pham_en='Dong Thap Dried Snakehead Fish' WHERE ma_san_pham=1 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Made from fresh, live snakehead fish from Dong Thap and naturally sun- and wind-dried. The meat is sweet, fragrant and pleasantly chewy, keeping the signature flavor of the Mekong Delta.' WHERE ma_san_pham=1 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #2 Khô Cá Sặc Bổi Cà Mau
UPDATE san_pham SET ten_san_pham_en='Ca Mau Dried Snakeskin Gourami' WHERE ma_san_pham=2 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='A Ca Mau specialty made from fresh snakeskin gourami, salted and naturally sun-dried. Mildly salty and delicious, perfect fried crispy and served with steamed white rice.' WHERE ma_san_pham=2 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #3 Khô Cá Tra Phồng
UPDATE san_pham SET ten_san_pham_en='Puffed Dried Pangasius' WHERE ma_san_pham=3 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Crispy, airy dried pangasius made from fresh fish, seasoned and fried until puffed. Delicious straight from the bag or braised with black pepper.' WHERE ma_san_pham=3 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #4 Tôm Khô Cà Mau Loại 1
UPDATE san_pham SET ten_san_pham_en='Ca Mau Premium Dried Shrimp (Grade 1)' WHERE ma_san_pham=4 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Grade 1 Ca Mau dried shrimp, made from fresh, live sea shrimp and naturally sun-dried. Sweet, fragrant and firm, with no chemical preservatives.' WHERE ma_san_pham=4 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #5 Mực Khô Câu Phú Quốc
UPDATE san_pham SET ten_san_pham_en='Phu Quoc Line-Caught Dried Squid' WHERE ma_san_pham=5 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Phu Quoc dried squid made from fresh squid line-caught straight from the sea. Thick, sweet and fragrant, delicious grilled or stir-fried.' WHERE ma_san_pham=5 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #6 Tôm Rim Me Sài Gòn
UPDATE san_pham SET ten_san_pham_en='Saigon Tamarind-Glazed Shrimp' WHERE ma_san_pham=6 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='A Saigon specialty of shrimp simmered in tamarind sauce, with a rich sweet-and-sour flavor. Amazing with steamed white rice.' WHERE ma_san_pham=6 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #7 Xoài Sấy Dẻo Cam Ranh
UPDATE san_pham SET ten_san_pham_en='Cam Ranh Soft Dried Mango' WHERE ma_san_pham=7 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Soft dried mango from Cam Ranh, made from ripe, juicy Hoa Loc mangoes. No added sugar and no additives, keeping all the natural flavor.' WHERE ma_san_pham=7 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #8 Chuối Sấy Giòn Tiền Giang
UPDATE san_pham SET ten_san_pham_en='Tien Giang Crispy Banana Chips' WHERE ma_san_pham=8 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Crispy banana chips from Tien Giang, made from ripe, fragrant bananas. Light and crunchy with natural sweetness, the perfect snack.' WHERE ma_san_pham=8 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #9 Mít Sấy Giòn Đồng Nai
UPDATE san_pham SET ten_san_pham_en='Dong Nai Crispy Jackfruit Chips' WHERE ma_san_pham=9 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Crispy jackfruit chips from Dong Nai, made from ripe jackfruit and vacuum-dried. Crunchy, fragrant and delicious, with no greasy oil.' WHERE ma_san_pham=9 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #10 Mứt Dừa Non Bến Tre
UPDATE san_pham SET ten_san_pham_en='Ben Tre Young Coconut Candy' WHERE ma_san_pham=10 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Ben Tre young coconut candy, made from fresh young coconut slow-cooked with rock sugar. Soft, sweet and rich, a must-have treat for Tet.' WHERE ma_san_pham=10 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #11 Trà Sen Tây Hồ
UPDATE san_pham SET ten_san_pham_en='Tay Ho Lotus Tea' WHERE ma_san_pham=11 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Tay Ho lotus tea, scented with fresh lotus flowers and premium Moc Cau green tea. Delicate aroma, gentle sweetness and a relaxing cup.' WHERE ma_san_pham=11 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #12 Bánh Tráng Mè Tây Ninh
UPDATE san_pham SET ten_san_pham_en='Tay Ninh Sesame Rice Crackers' WHERE ma_san_pham=12 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Tay Ninh sesame rice crackers, crispy and fragrant with toasted sesame. Enjoy them as a snack or use them to wrap meat.' WHERE ma_san_pham=12 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #13 Nước Mắm Phú Quốc 40 Độ Đạm
UPDATE san_pham SET ten_san_pham_en='Phu Quoc Fish Sauce 40N' WHERE ma_san_pham=13 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Special first-press Phu Quoc fish sauce at 40 degrees of protein (40N), fermented from fresh anchovies. Deep amber color, sweet finish and a rich, distinctive aroma.' WHERE ma_san_pham=13 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #14 Muối Tôm Tây Ninh
UPDATE san_pham SET ten_san_pham_en='Tay Ninh Shrimp Salt' WHERE ma_san_pham=14 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Authentic Tay Ninh shrimp salt, made from finely ground dried shrimp and bird''s eye chili. Spicy and fragrant, wonderful for dipping fruit or sprinkling over rice.' WHERE ma_san_pham=14 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #15 Sa Tế Chay Đà Nẵng
UPDATE san_pham SET ten_san_pham_en='Da Nang Vegetarian Chili Sate' WHERE ma_san_pham=15 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Da Nang vegetarian chili sate, made from chili, garlic, lemongrass and natural spices. Spicy and aromatic, with no palm oil, suitable for vegetarians.' WHERE ma_san_pham=15 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #16 Khô Cá Dứa Kiên Giang
UPDATE san_pham SET ten_san_pham_en='Kien Giang Dried Pineapple Fish' WHERE ma_san_pham=16 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Kien Giang dried ca dua ("pineapple fish"), a prized and rare freshwater fish with sweet, rich meat, naturally sun-dried. One of the most popular specialties of the Mekong Delta.' WHERE ma_san_pham=16 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #17 Khô Cá Kèo Cà Mau
UPDATE san_pham SET ten_san_pham_en='Ca Mau Dried Goby Fish' WHERE ma_san_pham=17 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Ca Mau dried goby (ca keo), a signature fish of the Mekong Delta with a rich flavor and crunchy, edible bones. Made from fresh fish and naturally sun-dried.' WHERE ma_san_pham=17 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #18 Khô Cá Chạch Đồng
UPDATE san_pham SET ten_san_pham_en='Dried Field Loach' WHERE ma_san_pham=18 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Dried field loach, a Mekong Delta specialty with delicately sweet meat and few bones. Perfect grilled over charcoal or fried crispy.' WHERE ma_san_pham=18 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #19 Khô Cá Nục Bình Định
UPDATE san_pham SET ten_san_pham_en='Binh Dinh Dried Scad Fish' WHERE ma_san_pham=19 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Binh Dinh dried scad, with a balanced salty-sweet flavor and firm meat, dried the traditional way. Delicious braised with black pepper or fried.' WHERE ma_san_pham=19 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #20 Khô Cá Cơm Phan Thiết
UPDATE san_pham SET ten_san_pham_en='Phan Thiet Dried Anchovies' WHERE ma_san_pham=20 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Phan Thiet dried anchovies, the same fish behind the region''s famous fish sauce. Great with plain rice porridge or pan-roasted with salt.' WHERE ma_san_pham=20 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #21 Khô Cá Thu Đà Nẵng
UPDATE san_pham SET ten_san_pham_en='Da Nang Dried Mackerel' WHERE ma_san_pham=21 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Da Nang dried mackerel, a firm-fleshed sea fish with a naturally sweet taste. Whether lightly dried or fully dried, it keeps its fresh, delicious flavor.' WHERE ma_san_pham=21 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #22 Khô Cá Ngát Sông Tiền
UPDATE san_pham SET ten_san_pham_en='Tien River Dried Catfish' WHERE ma_san_pham=22 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Dried ca ngat catfish, a specialty of the Tien River with thick, delicately sweet meat. Perfect for salads or grilling.' WHERE ma_san_pham=22 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #23 Khô Cá Thiểu Trà Vinh
UPDATE san_pham SET ten_san_pham_en='Tra Vinh Dried Ca Thieu Fish' WHERE ma_san_pham=23 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Tra Vinh dried ca thieu, a specialty found in few places. Thin fillets with a rich, savory flavor, delicious fried crispy.' WHERE ma_san_pham=23 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #24 Khô Cá Lóc Một Nắng
UPDATE san_pham SET ten_san_pham_en='Lightly Sun-Dried Snakehead Fish' WHERE ma_san_pham=24 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Snakehead fish dried for just one day of sun to keep its natural moisture. The meat stays softer, ideal for grilling or steaming.' WHERE ma_san_pham=24 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #25 Cá Cơm Rang Muối Ớt
UPDATE san_pham SET ten_san_pham_en='Chili Salt Roasted Anchovies' WHERE ma_san_pham=25 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Anchovies roasted with salt and chili, a bold, crispy snack that is salty, spicy and fragrant. A great munchie or beer snack.' WHERE ma_san_pham=25 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #26 Khô Cá Basa Châu Đốc
UPDATE san_pham SET ten_san_pham_en='Chau Doc Dried Basa Fish' WHERE ma_san_pham=26 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Chau Doc dried basa, from the famous floating fish farms of An Giang. White meat, few bones, dried to fragrant perfection.' WHERE ma_san_pham=26 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #27 Khô Cá Hố Phan Rang
UPDATE san_pham SET ten_san_pham_en='Phan Rang Dried Ribbonfish' WHERE ma_san_pham=27 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Phan Rang dried ribbonfish (hairtail), a long-bodied sea fish with sweet white meat, dried to a golden finish. Perfect fried crispy or grilled.' WHERE ma_san_pham=27 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #28 Tôm Đất Khô Bạc Liêu
UPDATE san_pham SET ten_san_pham_en='Bac Lieu Dried Freshwater Shrimp' WHERE ma_san_pham=28 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Bac Lieu dried tom dat shrimp, small but firm with a rich flavor. Great for sour soup (canh chua), fermented shrimp paste or roasting with salt.' WHERE ma_san_pham=28 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #29 Tép Khô Đồng Tháp
UPDATE san_pham SET ten_san_pham_en='Dong Thap Dried Baby Shrimp' WHERE ma_san_pham=29 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Dong Thap dried baby shrimp, a river specialty with sweet meat, naturally sun-dried. Wonderful roasted with salt or cooked in winter melon soup.' WHERE ma_san_pham=29 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #30 Mực Rim Cay Nha Trang
UPDATE san_pham SET ten_san_pham_en='Nha Trang Spicy Glazed Squid' WHERE ma_san_pham=30 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Nha Trang spicy glazed squid, with a bold heat balanced by sweet and salty notes. A seafood snack loved by young people.' WHERE ma_san_pham=30 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #31 Mực Khô Một Nắng Kiên Giang
UPDATE san_pham SET ten_san_pham_en='Kien Giang Lightly Sun-Dried Squid' WHERE ma_san_pham=31 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Kien Giang squid dried for just one day of sun so the meat stays tender. Grilled, it is wonderfully fragrant; dipped in salt, pepper and lime, it is simply the best.' WHERE ma_san_pham=31 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #32 Ghẹ Rang Muối Vũng Tàu
UPDATE san_pham SET ten_san_pham_en='Vung Tau Salt-Roasted Crab' WHERE ma_san_pham=32 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Canned salt-roasted crab from Vung Tau, with a signature salty-sweet flavor and delicious crab meat. Enjoy with beer or steamed white rice.' WHERE ma_san_pham=32 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #33 Tôm Khô Loại 2 Cần Giờ
UPDATE san_pham SET ten_san_pham_en='Can Gio Dried Shrimp (Grade 2)' WHERE ma_san_pham=33 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Grade 2 Can Gio dried shrimp, medium-sized and great value, perfect for everyday cooking.' WHERE ma_san_pham=33 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #34 Mực Khô Ăn Liền Bình Thuận
UPDATE san_pham SET ten_san_pham_en='Binh Thuan Ready-to-Eat Dried Squid' WHERE ma_san_pham=34 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Seasoned ready-to-eat dried squid from Binh Thuan, shredded soft with a rich flavor. A convenient snack on the go.' WHERE ma_san_pham=34 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #35 Tôm Hùm Đất Nướng Phú Yên
UPDATE san_pham SET ten_san_pham_en='Phu Yen Dried Crayfish' WHERE ma_san_pham=35 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Phu Yen dried crayfish, a premium specialty with firm, sweet meat, perfect as a gift.' WHERE ma_san_pham=35 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #36 Ruốc Tôm Khô Huế
UPDATE san_pham SET ten_san_pham_en='Hue Dried Shrimp Floss' WHERE ma_san_pham=36 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Hue dried shrimp floss, made from fresh freshwater shrimp, finely ground and dried. Use it in bun bo Hue or enjoy it with steamed white rice.' WHERE ma_san_pham=36 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #37 Khoai Lang Sấy Đà Lạt
UPDATE san_pham SET ten_san_pham_en='Da Lat Dried Sweet Potato' WHERE ma_san_pham=37 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Da Lat dried sweet potato, made from honey-sweet potatoes dried until crispy. No oil, no artificial sugar, a wholesome snack.' WHERE ma_san_pham=37 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #38 Dứa Sấy Dẻo Tiền Giang
UPDATE san_pham SET ten_san_pham_en='Tien Giang Soft Dried Pineapple' WHERE ma_san_pham=38 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Tien Giang soft dried pineapple, naturally sweet and tangy, keeping the aroma of fresh pineapple.' WHERE ma_san_pham=38 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #39 Vải Sấy Khô Lục Ngạn
UPDATE san_pham SET ten_san_pham_en='Luc Ngan Dried Lychee' WHERE ma_san_pham=39 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Dried Luc Ngan lychee from Bac Giang, made from ripe red lychees. Rich sweetness and an irresistible aroma.' WHERE ma_san_pham=39 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #40 Nhãn Sấy Hưng Yên
UPDATE san_pham SET ten_san_pham_en='Hung Yen Dried Longan' WHERE ma_san_pham=40 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Dried Hung Yen longan, a famous specialty of northern Vietnam. Delicately sweet, with thick flesh and small seeds.' WHERE ma_san_pham=40 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #41 Mận Sấy Bắc Hà
UPDATE san_pham SET ten_san_pham_en='Bac Ha Dried Plums' WHERE ma_san_pham=41 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Dried Bac Ha plums from Lao Cai, with the signature sweet-and-sour taste of the northwest highlands and a light crunch when freshly opened.' WHERE ma_san_pham=41 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #42 Ổi Sấy Giòn Long An
UPDATE san_pham SET ten_san_pham_en='Long An Crispy Guava Chips' WHERE ma_san_pham=42 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Long An crispy guava chips, made from crunchy green Xa Li guavas. Lightly sweet and gently fragrant, good for digestion.' WHERE ma_san_pham=42 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #43 Sapoche Sấy Dẻo Bình Thuận
UPDATE san_pham SET ten_san_pham_en='Binh Thuan Soft Dried Sapodilla' WHERE ma_san_pham=43 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Binh Thuan soft dried sapodilla (hong xiem), richly sweet, fragrant and smooth. A hard-to-find specialty.' WHERE ma_san_pham=43 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #44 Thanh Long Sấy Dẻo Bình Thuận
UPDATE san_pham SET ten_san_pham_en='Binh Thuan Soft Dried Dragon Fruit' WHERE ma_san_pham=44 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Binh Thuan soft dried dragon fruit, with a beautiful pink-red color and a light, delicate sweetness. Rich in vitamins.' WHERE ma_san_pham=44 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #45 Dừa Sấy Bến Tre
UPDATE san_pham SET ten_san_pham_en='Ben Tre Coconut Chips' WHERE ma_san_pham=45 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Ben Tre coconut chips, made from thinly sliced fresh coconut meat dried until crispy. Naturally rich and fragrant, with no oil.' WHERE ma_san_pham=45 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #46 Sầu Riêng Sấy Khô Cái Mơn
UPDATE san_pham SET ten_san_pham_en='Cai Mon Dried Durian' WHERE ma_san_pham=46 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Dried durian from Cai Mon, Ben Tre, made from pure durian flesh. Intensely rich and fragrant, with no additives.' WHERE ma_san_pham=46 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #47 Hoa Quả Sấy Mix Tổng Hợp
UPDATE san_pham SET ten_san_pham_en='Mixed Dried Fruit' WHERE ma_san_pham=47 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='A mix of dried mango, pineapple, banana, sweet potato and jackfruit. A variety of flavors in one convenient snack.' WHERE ma_san_pham=47 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #48 Trà Ổi Đào Mộc Châu
UPDATE san_pham SET ten_san_pham_en='Moc Chau Guava Leaf Tea' WHERE ma_san_pham=48 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Moc Chau guava leaf tea, made from young guava leaves dried with care. Cool and fragrant, good for digestion and blood sugar.' WHERE ma_san_pham=48 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #49 Trà Atiso Đà Lạt
UPDATE san_pham SET ten_san_pham_en='Da Lat Artichoke Tea' WHERE ma_san_pham=49 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Authentic Da Lat artichoke tea, cooling and refreshing, good for the liver, with a slightly bitter taste and a sweet finish.' WHERE ma_san_pham=49 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #50 Trà Hoa Cúc La Mã
UPDATE san_pham SET ten_san_pham_en='Chamomile Tea' WHERE ma_san_pham=50 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Chamomile tea that helps you relax and sleep well, with a light, gentle aroma. Wonderful hot or iced.' WHERE ma_san_pham=50 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #51 Trà Bí Đao Mật Ong
UPDATE san_pham SET ten_san_pham_en='Winter Melon Honey Tea' WHERE ma_san_pham=51 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Winter melon tea blended with honey, cooling and refreshing, naturally sweetened with pure honey.' WHERE ma_san_pham=51 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #52 Bánh Pía Sóc Trăng Sầu Riêng
UPDATE san_pham SET ten_san_pham_en='Soc Trang Durian Pia Cake' WHERE ma_san_pham=52 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Soc Trang pia cake with durian filling, with a thin flaky crust and a rich, fragrant filling. A famous specialty of the Mekong Delta.' WHERE ma_san_pham=52 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #53 Mứt Gừng Sả Hội An
UPDATE san_pham SET ten_san_pham_en='Hoi An Candied Ginger with Lemongrass' WHERE ma_san_pham=53 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Hoi An candied ginger with lemongrass, gently spicy, fragrant with lemongrass and lightly sweet. Good for digestion and keeps you warm.' WHERE ma_san_pham=53 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #54 Kẹo Dừa Bến Tre Pandan
UPDATE san_pham SET ten_san_pham_en='Ben Tre Pandan Coconut Candy' WHERE ma_san_pham=54 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Ben Tre coconut candy with pandan leaf, rich with natural pandan aroma, soft and chewy, with just the right sweetness.' WHERE ma_san_pham=54 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #55 Bánh Dẻo Nhân Đậu Xanh
UPDATE san_pham SET ten_san_pham_en='Mung Bean Mooncake (Banh Deo)' WHERE ma_san_pham=55 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Traditional snow skin mooncake (banh deo) with mung bean filling. Soft, smooth skin and a sweet, fragrant filling, a symbol of the Mid-Autumn Festival.' WHERE ma_san_pham=55 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #56 Mứt Tắc (Quất) Mật Ong
UPDATE san_pham SET ten_san_pham_en='Kumquat Preserve in Honey' WHERE ma_san_pham=56 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Kumquat preserved in honey, refreshingly sweet and tangy and soothing for the throat. Mix into tea or enjoy as is.' WHERE ma_san_pham=56 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #57 Trà Móc Câu Thái Nguyên
UPDATE san_pham SET ten_san_pham_en='Thai Nguyen Moc Cau Green Tea' WHERE ma_san_pham=57 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Premium Thai Nguyen Moc Cau green tea, made from young curled tea buds with the signature aroma of Vietnam''s most famous tea region.' WHERE ma_san_pham=57 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #58 Chè Khô Sen Long An
UPDATE san_pham SET ten_san_pham_en='Long An Dried Lotus Seed Sweets' WHERE ma_san_pham=58 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Long An dried lotus seeds for sweet desserts, pure lotus seeds dried with care. Delicately sweet and nourishing, for making che or eating as is.' WHERE ma_san_pham=58 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #59 Mắm Ruốc Huế Nguyên Chất
UPDATE san_pham SET ten_san_pham_en='Pure Hue Shrimp Paste' WHERE ma_san_pham=59 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Pure Hue shrimp paste, made from fresh sea shrimp salted and aged for a long time. Signature pinkish-purple color and a pungent aroma, essential for bun bo Hue.' WHERE ma_san_pham=59 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #60 Mắm Cá Linh Châu Đốc
UPDATE san_pham SET ten_san_pham_en='Chau Doc Fermented Linh Fish' WHERE ma_san_pham=60 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Chau Doc fermented linh fish from An Giang, the most famous specialty of the Mekong Delta, made from flood-season linh fish fermented for over 6 months.' WHERE ma_san_pham=60 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #61 Tương Ớt Sriracha Việt Nam
UPDATE san_pham SET ten_san_pham_en='Vietnamese Sriracha Chili Sauce' WHERE ma_san_pham=61 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Vietnamese-style Sriracha chili sauce, spicy with a signature garlic flavor and no preservatives. Use it for dipping, marinating or cooking.' WHERE ma_san_pham=61 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #62 Muối Ớt Tôm Sả
UPDATE san_pham SET ten_san_pham_en='Lemongrass Shrimp Chili Salt' WHERE ma_san_pham=62 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Lemongrass shrimp chili salt, a blend of salt, chili, dried shrimp and dried lemongrass. Delicious for dipping fruit or sprinkling on instant noodles.' WHERE ma_san_pham=62 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #63 Nước Mắm Nha Trang 35 Độ
UPDATE san_pham SET ten_san_pham_en='Nha Trang Fish Sauce 35N' WHERE ma_san_pham=63 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='First-press Nha Trang fish sauce at 35 degrees of protein (35N), with a sweet finish, clear golden color and a lighter aroma than Phu Quoc, ideal for everyday cooking.' WHERE ma_san_pham=63 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #64 Bột Nêm Hải Sản Phú Quốc
UPDATE san_pham SET ten_san_pham_en='Phu Quoc Seafood Seasoning' WHERE ma_san_pham=64 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Phu Quoc seafood seasoning, extracted from fresh anchovies and shrimp, with rich natural umami and no MSG.' WHERE ma_san_pham=64 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #65 Gia Vị Phở Bắc Hà Nội
UPDATE san_pham SET ten_san_pham_en='Hanoi Northern Pho Spice Kit' WHERE ma_san_pham=65 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Traditional Hanoi northern-style pho spice kit with cinnamon, star anise, black cardamom and cloves. One pack makes a full pot of authentic pho.' WHERE ma_san_pham=65 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #66 Gia Vị Bún Bò Huế Cay
UPDATE san_pham SET ten_san_pham_en='Spicy Bun Bo Hue Seasoning' WHERE ma_san_pham=66 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Spicy bun bo Hue seasoning, a blend of lemongrass, shrimp paste and chili for an authentic bowl of bun bo Hue.' WHERE ma_san_pham=66 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #67 Mắm Tôm Hải Phòng
UPDATE san_pham SET ten_san_pham_en='Hai Phong Fermented Shrimp Paste' WHERE ma_san_pham=67 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Pure Hai Phong fermented shrimp paste (mam tom), purplish-pink with a bold signature aroma, essential for bun dau mam tom.' WHERE ma_san_pham=67 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #68 Tiêu Phú Quốc Nguyên Hạt
UPDATE san_pham SET ten_san_pham_en='Phu Quoc Whole Black Peppercorns' WHERE ma_san_pham=68 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Whole Phu Quoc black peppercorns, naturally grown on Phu Quoc, with a signature fragrant heat and export quality.' WHERE ma_san_pham=68 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #69 Sả Khô Nghiền Tây Ninh
UPDATE san_pham SET ten_san_pham_en='Tay Ninh Ground Dried Lemongrass' WHERE ma_san_pham=69 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Finely ground dried lemongrass from Tay Ninh, fresh lemongrass dried and milled into powder, keeping its natural essential oils.' WHERE ma_san_pham=69 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #70 Mắm Tép Hà Tĩnh
UPDATE san_pham SET ten_san_pham_en='Ha Tinh Fermented Baby Shrimp' WHERE ma_san_pham=70 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Ha Tinh fermented baby shrimp (mam tep), fresh shrimp salted and fermented the traditional way, with a one-of-a-kind flavor.' WHERE ma_san_pham=70 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #71 Hạt Điều Rang Muối Bình Phước
UPDATE san_pham SET ten_san_pham_en='Binh Phuoc Salted Roasted Cashews' WHERE ma_san_pham=71 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Binh Phuoc salted roasted cashews, whole white cashews roasted until crunchy with a light salty taste. A premium, nutritious snack.' WHERE ma_san_pham=71 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #72 Đậu Phộng Da Cá Ớt Tỏi
UPDATE san_pham SET ten_san_pham_en='Chili Garlic Coated Peanuts' WHERE ma_san_pham=72 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Coated peanuts with chili and garlic, a crispy shell around each peanut, spicy and fragrant. Impossible to stop eating.' WHERE ma_san_pham=72 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #73 Bánh Phồng Tôm Sa Giang
UPDATE san_pham SET ten_san_pham_en='Sa Giang Shrimp Chips' WHERE ma_san_pham=73 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Sa Giang shrimp chips from Dong Thap, fry them up puffy and crispy with a fragrant shrimp flavor. A specialty famous across Vietnam.' WHERE ma_san_pham=73 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #74 Hạt Sen Sấy Khô Đồng Tháp
UPDATE san_pham SET ten_san_pham_en='Dong Thap Dried Lotus Seeds' WHERE ma_san_pham=74 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Dong Thap dried lotus seeds, pure lotus seeds dried with care. Delicately sweet and nourishing, for sweet soups (che) or snacking.' WHERE ma_san_pham=74 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #75 Bánh Tráng Trộn Tây Ninh
UPDATE san_pham SET ten_san_pham_en='Tay Ninh Rice Paper Salad Kit' WHERE ma_san_pham=75 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Packaged Tay Ninh rice paper salad (banh trang tron) with all the seasonings: shrimp salt, sate, mango and dried shrimp. Just open, toss and enjoy.' WHERE ma_san_pham=75 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #76 Snack Khoai Tây Vị Phô Mai
UPDATE san_pham SET ten_san_pham_en='Cheese Potato Chips' WHERE ma_san_pham=76 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Cheese-flavored potato chips, crunchy and rich with natural cheese. A favorite snack for all ages.' WHERE ma_san_pham=76 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #77 Hạt Mắc Ca Tây Nguyên
UPDATE san_pham SET ten_san_pham_en='Central Highlands Macadamia Nuts' WHERE ma_san_pham=77 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Butter-roasted macadamia nuts from the Central Highlands, rich, nutty and fragrant, known as the ''queen of nuts''.' WHERE ma_san_pham=77 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #78 Bò Khô Sốt Sa Tế
UPDATE san_pham SET ten_san_pham_en='Sate Chili Beef Jerky' WHERE ma_san_pham=78 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Beef jerky in sate chili sauce, whole-grain beef marinated in fiery sate and dried until chewy and fragrant. Great with beer or as a snack.' WHERE ma_san_pham=78 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #79 Khô Gà Cay Sả Tắc
UPDATE san_pham SET ten_san_pham_en='Spicy Lemongrass Kumquat Chicken Jerky' WHERE ma_san_pham=79 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Spicy chicken jerky with lemongrass and kumquat, shredded chicken breast marinated in lemongrass, kumquat and chili, then dried. A new tangy-spicy flavor, chewy and fragrant without being heavy.' WHERE ma_san_pham=79 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #80 Hạt Dẻ Sấy Đà Lạt
UPDATE san_pham SET ten_san_pham_en='Da Lat Dried Chestnuts' WHERE ma_san_pham=80 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Dried fresh chestnuts from Da Lat, nutty and lightly sweet with a smoky aroma, keeping the natural flavor of highland chestnuts.' WHERE ma_san_pham=80 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #81 Khô Heo Mật Ong Năm Cung
UPDATE san_pham SET ten_san_pham_en='Nam Cung Honey Pork Jerky' WHERE ma_san_pham=81 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Honey pork jerky, pork leg marinated in honey and dried, delicately sweet and pleasantly tender-chewy.' WHERE ma_san_pham=81 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #82 Đậu Hũ Khô Tẩm Gia Vị
UPDATE san_pham SET ten_san_pham_en='Seasoned Dried Tofu' WHERE ma_san_pham=82 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Seasoned dried tofu, golden tofu pieces dried with a savory-sweet flavor. Rich in plant protein.' WHERE ma_san_pham=82 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #83 Snack Rong Biển Giòn
UPDATE san_pham SET ten_san_pham_en='Crispy Seaweed Snack' WHERE ma_san_pham=83 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Crispy dried seaweed snack, rich in minerals with a light sea-salt taste. Vegan and low in calories.' WHERE ma_san_pham=83 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #84 Hạt Dưa Rang Muối Tết
UPDATE san_pham SET ten_san_pham_en='Tet Salted Roasted Watermelon Seeds' WHERE ma_san_pham=84 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Traditional salted roasted watermelon seeds, white kernels in crunchy, beautiful red shells. A must-have Tet treat.' WHERE ma_san_pham=84 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #85 Gạo ST25 An Giang Thơm Ngon
UPDATE san_pham SET ten_san_pham_en='An Giang ST25 Fragrant Rice' WHERE ma_san_pham=85 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='An Giang ST25 rice, the variety named world''s best rice in 2019. Long grains that cook up soft and tender with a delicate jasmine-like aroma.' WHERE ma_san_pham=85 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #86 Gạo Hương Lài Thơm Sóc Trăng
UPDATE san_pham SET ten_san_pham_en='Soc Trang Fragrant Jasmine Rice' WHERE ma_san_pham=86 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Soc Trang fragrant jasmine rice, with a natural jasmine scent. Cooks up soft and delicious, perfect for everyday meals.' WHERE ma_san_pham=86 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #87 Nếp Cái Hoa Vàng Hải Hậu
UPDATE san_pham SET ten_san_pham_en='Hai Hau Golden Flower Sticky Rice' WHERE ma_san_pham=87 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Hai Hau golden flower glutinous rice (nep cai hoa vang) from Nam Dinh, the most prized sticky rice of northern Vietnam. Exceptionally sticky and fragrant, for xoi or homemade rice wine.' WHERE ma_san_pham=87 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #88 Bắp Rang Bơ Tây Nguyên
UPDATE san_pham SET ten_san_pham_en='Central Highlands Butter Corn' WHERE ma_san_pham=88 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Central Highlands butter-roasted corn, golden waxy corn roasted with fresh butter. Big, round kernels that are rich, fragrant and sweet.' WHERE ma_san_pham=88 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #89 Đậu Phộng Nguyên Hạt Tây Ninh
UPDATE san_pham SET ten_san_pham_en='Tay Ninh Whole Peanuts' WHERE ma_san_pham=89 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Whole Tay Ninh peanuts, plump with evenly red skins, nutty and rich, packed with protein and healthy fats.' WHERE ma_san_pham=89 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #90 Mè (Vừng) Đen Thanh Hóa
UPDATE san_pham SET ten_san_pham_en='Thanh Hoa Black Sesame Seeds' WHERE ma_san_pham=90 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Thanh Hoa black sesame seeds, rich in calcium and omega-3. Toast and sprinkle over sticky rice and cakes, or press into fragrant sesame oil.' WHERE ma_san_pham=90 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #91 Đậu Đen Xanh Lòng Đà Lạt
UPDATE san_pham SET ten_san_pham_en='Da Lat Green-Kernel Black Beans' WHERE ma_san_pham=91 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Da Lat green-kernel black beans, black on the outside and green inside. Great for sweet soups (che) or roasted and brewed as a healthy tea.' WHERE ma_san_pham=91 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #92 Bột Gạo Lứt Nguyên Cám
UPDATE san_pham SET ten_san_pham_en='Whole Grain Brown Rice Flour' WHERE ma_san_pham=92 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Whole grain brown rice flour, milled from whole brown rice. Rich in B vitamins and fiber, good for dieters.' WHERE ma_san_pham=92 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #93 Khoai Mì (Sắn) Khô Tây Nguyên
UPDATE san_pham SET ten_san_pham_en='Central Highlands Dried Cassava' WHERE ma_san_pham=93 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Central Highlands dried cassava, sweet cassava sliced and sun-dried, for soups or making cakes.' WHERE ma_san_pham=93 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #94 Muối Biển Hạt To Cần Giờ
UPDATE san_pham SET ten_san_pham_en='Can Gio Coarse Sea Salt' WHERE ma_san_pham=94 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Can Gio coarse sea salt, harvested from natural salt fields. Large, bright crystals for salt-grilling or soaking vegetables.' WHERE ma_san_pham=94 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #95 Đường Thốt Nốt An Giang
UPDATE san_pham SET ten_san_pham_en='An Giang Palm Sugar' WHERE ma_san_pham=95 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='An Giang palm sugar, cooked from pure palmyra palm sap. Golden-brown with a clean, lingering sweetness.' WHERE ma_san_pham=95 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #96 Bột Năng Khoai Mì Tây Ninh
UPDATE san_pham SET ten_san_pham_en='Tay Ninh Tapioca Starch' WHERE ma_san_pham=96 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Tay Ninh tapioca starch, fine, white and chewy, for making banh xu xe, banh bot loc or sweet soups (che).' WHERE ma_san_pham=96 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #97 Cà Phê Arabica Đà Lạt
UPDATE san_pham SET ten_san_pham_en='Da Lat Arabica Coffee' WHERE ma_san_pham=97 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Pure roasted and ground Da Lat Arabica coffee, lightly acidic with fruity notes, ideal for pour-over or drip.' WHERE ma_san_pham=97 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #98 Cà Phê Robusta Buôn Ma Thuột
UPDATE san_pham SET ten_san_pham_en='Buon Ma Thuot Robusta Coffee' WHERE ma_san_pham=98 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Dark-roast Buon Ma Thuot Robusta coffee, strong and bold with an intense aroma. Best brewed in a traditional Vietnamese phin filter.' WHERE ma_san_pham=98 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #99 Nước Sâm Bí Đao Đóng Gói
UPDATE san_pham SET ten_san_pham_en='Winter Melon Herbal Drink Mix' WHERE ma_san_pham=99 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Packaged dried winter melon herbal drink mix. Just add boiling water for a traditional cooling, thirst-quenching drink.' WHERE ma_san_pham=99 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #100 Bột Cacao Nguyên Chất Đắk Lắk
UPDATE san_pham SET ten_san_pham_en='Dak Lak Pure Cocoa Powder' WHERE ma_san_pham=100 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Pure Dak Lak cocoa powder, 100% natural cocoa with no sugar and no additives. Make cocoa drinks or bake with it.' WHERE ma_san_pham=100 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #101 Mật Ong Rừng Tây Nguyên
UPDATE san_pham SET ten_san_pham_en='Central Highlands Wild Forest Honey' WHERE ma_san_pham=101 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Pure wild forest honey from the Central Highlands, made by wild bees from forest flowers. Deep golden color, rich sweetness and a smooth, thick texture.' WHERE ma_san_pham=101 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #102 Trà Sữa Hòa Tan Thái Lan
UPDATE san_pham SET ten_san_pham_en='Instant Thai Milk Tea' WHERE ma_san_pham=102 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Instant Thai milk tea with a beautiful orange-gold color and a signature rich, sweet taste. Delicious hot or iced.' WHERE ma_san_pham=102 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #103 Nước Dừa Tươi Đóng Hộp Bến Tre
UPDATE san_pham SET ten_san_pham_en='Ben Tre Canned Fresh Coconut Water' WHERE ma_san_pham=103 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Canned fresh coconut water from Ben Tre, 100% pure coconut water with no sugar and no preservatives. Naturally refreshing.' WHERE ma_san_pham=103 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #104 Rượu Cần Tây Nguyên
UPDATE san_pham SET ten_san_pham_en='Central Highlands Ruou Can Rice Wine' WHERE ma_san_pham=104 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Central Highlands ruou can, traditional glutinous rice wine fermented by the Ede people and sipped through bamboo straws. Light and fragrant.' WHERE ma_san_pham=104 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #105 Bột Sắn Dây Bình Thuận
UPDATE san_pham SET ten_san_pham_en='Binh Thuan Kudzu Starch' WHERE ma_san_pham=105 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Binh Thuan kudzu starch (bot san day). Mix with rock sugar and cold water for a cooling drink that also helps after a night of drinking.' WHERE ma_san_pham=105 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #106 Cà Phê Chồn Weasel Nguyên Chất
UPDATE san_pham SET ten_san_pham_en='Pure Weasel Coffee' WHERE ma_san_pham=106 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Pure Weasel coffee, Vietnam''s most premium coffee, gently bitter with a long, sweet finish and no acidity.' WHERE ma_san_pham=106 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #107 Nem Ninh Hòa Khánh Hòa
UPDATE san_pham SET ten_san_pham_en='Ninh Hoa Fermented Pork Rolls' WHERE ma_san_pham=107 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Ninh Hoa nem, a Khanh Hoa specialty of fermented pork rolls wrapped in vong leaves. Sour, sweet and spicy, an unforgettable treat.' WHERE ma_san_pham=107 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #108 Chả Lụa Hà Nội Bách Hóa
UPDATE san_pham SET ten_san_pham_en='Hanoi Vietnamese Pork Roll (Cha Lua)' WHERE ma_san_pham=108 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Traditional Hanoi cha lua (gio lua), made from finely ground pork wrapped in banana leaves. Fragrant, smooth and tender.' WHERE ma_san_pham=108 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #109 Bánh Cuốn Hà Nội Khô
UPDATE san_pham SET ten_san_pham_en='Hanoi Dried Rice Rolls (Banh Cuon)' WHERE ma_san_pham=109 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Dried Hanoi banh cuon, thin rolled rice sheets that are dried. Just steam and serve with pork roll and sweet-and-sour fish sauce.' WHERE ma_san_pham=109 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #110 Thịt Lợn Sấy Khô Sơn La
UPDATE san_pham SET ten_san_pham_en='Son La Smoked Dried Pork' WHERE ma_san_pham=110 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Son La dried pork, made from mountain-raised ''lon cap nach'' pigs and dried in the style of the Thai people of the northwest. Rich and smoky.' WHERE ma_san_pham=110 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #111 Cơm Lam Ống Tre Tây Bắc
UPDATE san_pham SET ten_san_pham_en='Northwest Bamboo Tube Sticky Rice' WHERE ma_san_pham=111 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Northwest com lam, upland sticky rice packed into young bamboo tubes and roasted over glowing coals. Fragrant with bamboo, wonderfully soft and rich.' WHERE ma_san_pham=111 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #112 Mắm Bò Hóc Khmer Trà Vinh
UPDATE san_pham SET ten_san_pham_en='Tra Vinh Khmer Fermented Fish Paste (Prahok)' WHERE ma_san_pham=112 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Tra Vinh mam bo hoc (Prahok), a specialty of the Khmer people of southern Vietnam, used in sour soups or braised meat.' WHERE ma_san_pham=112 AND (mo_ta_en IS NULL OR mo_ta_en='');
-- #113 Lạp Xưởng Tươi Cần Thơ
UPDATE san_pham SET ten_san_pham_en='Can Tho Fresh Chinese Sausage' WHERE ma_san_pham=113 AND (ten_san_pham_en IS NULL OR ten_san_pham_en='');
UPDATE san_pham SET mo_ta_en='Can Tho lap xuong, seasoned ground pork stuffed into casings and dried. Delicious grilled or pan-fried.' WHERE ma_san_pham=113 AND (mo_ta_en IS NULL OR mo_ta_en='');

-- ===== Categories (danh_muc_san_pham) =====
-- #1 Cá khô
UPDATE danh_muc_san_pham SET ten_danh_muc_en='Dried Fish' WHERE ma_danh_muc=1 AND (ten_danh_muc_en IS NULL OR ten_danh_muc_en='');
-- #2 Tôm & Mực khô
UPDATE danh_muc_san_pham SET ten_danh_muc_en='Dried Shrimp & Squid' WHERE ma_danh_muc=2 AND (ten_danh_muc_en IS NULL OR ten_danh_muc_en='');
-- #3 Trái cây sấy
UPDATE danh_muc_san_pham SET ten_danh_muc_en='Dried Fruits' WHERE ma_danh_muc=3 AND (ten_danh_muc_en IS NULL OR ten_danh_muc_en='');
-- #4 Trà & Bánh mứt
UPDATE danh_muc_san_pham SET ten_danh_muc_en='Teas & Sweets' WHERE ma_danh_muc=4 AND (ten_danh_muc_en IS NULL OR ten_danh_muc_en='');
-- #5 Gia vị Việt
UPDATE danh_muc_san_pham SET ten_danh_muc_en='Vietnamese Spices' WHERE ma_danh_muc=5 AND (ten_danh_muc_en IS NULL OR ten_danh_muc_en='');
-- #6 Gạo & Nông sản
UPDATE danh_muc_san_pham SET ten_danh_muc_en='Rice & Farm Produce' WHERE ma_danh_muc=6 AND (ten_danh_muc_en IS NULL OR ten_danh_muc_en='');
-- #7 Đồ uống
UPDATE danh_muc_san_pham SET ten_danh_muc_en='Beverages' WHERE ma_danh_muc=7 AND (ten_danh_muc_en IS NULL OR ten_danh_muc_en='');
-- #8 Đặc sản vùng miền
UPDATE danh_muc_san_pham SET ten_danh_muc_en='Regional Specialties' WHERE ma_danh_muc=8 AND (ten_danh_muc_en IS NULL OR ten_danh_muc_en='');
-- #9 Đồ ăn vặt
-- (already has English name 'Snacks' - skipped)

-- ===== Tags (nhan_san_pham) =====
-- #1 traditional
UPDATE nhan_san_pham SET ten_nhan_en='Traditional' WHERE ma_nhan=1 AND (ten_nhan_en IS NULL OR ten_nhan_en='');

-- ===== Blog posts (bai_viet) =====
-- #104 Bí quyết chọn khô cá sặc ngon chuẩn vị miền Tây
UPDATE bai_viet SET tieu_de_en='Tips for Choosing the Best Mekong Delta Dried Gourami' WHERE ma_bai_viet=104 AND (tieu_de_en IS NULL OR tieu_de_en='');
UPDATE bai_viet SET tom_tat_en='A detailed guide to telling wild snakeskin gourami from farmed fish, and how to choose good dried fish that isn''t overly salty or bitter to give as a gift.' WHERE ma_bai_viet=104 AND (tom_tat_en IS NULL OR tom_tat_en='');
UPDATE bai_viet SET noi_dung_en='Dried snakeskin gourami is a humble dish, but full of the rich flavors of home. To choose a good one, pay attention to the fish''s color, chewiness and aroma...' WHERE ma_bai_viet=104 AND (noi_dung_en IS NULL OR noi_dung_en='');
-- #105 Cách làm gỏi xoài tôm khô chua ngọt cực đưa cơm
UPDATE bai_viet SET tieu_de_en='How to Make Sweet and Sour Green Mango Salad with Dried Shrimp' WHERE ma_bai_viet=105 AND (tieu_de_en IS NULL OR tieu_de_en='');
UPDATE bai_viet SET tom_tat_en='A recipe for green mango salad tossed with crunchy dried shrimp, tangy and sweet in true Southern Vietnamese style, for family meals.' WHERE ma_bai_viet=105 AND (tom_tat_en IS NULL OR tom_tat_en='');
UPDATE bai_viet SET noi_dung_en='Green mango salad with dried shrimp is the perfect combination of the clean tartness of green mango, the rich sweetness of grade 1 dried shrimp and a sweet, sour and spicy fish sauce dressing...' WHERE ma_bai_viet=105 AND (noi_dung_en IS NULL OR noi_dung_en='');
-- #106 Xu hướng mang đặc sản Việt sang Mỹ làm quà biếu Tết
UPDATE bai_viet SET tieu_de_en='The Trend of Bringing Vietnamese Specialties to the US as Tet Gifts' WHERE ma_bai_viet=106 AND (tieu_de_en IS NULL OR tieu_de_en='');
UPDATE bai_viet SET tom_tat_en='Why LIKEFOOD''s FDA-packaged dried fish, dried squid and dried fruit are increasingly popular with overseas Vietnamese as holiday and Tet gifts.' WHERE ma_bai_viet=106 AND (tom_tat_en IS NULL OR tom_tat_en='');
UPDATE bai_viet SET noi_dung_en='Every time Tet comes around, those living far from home miss their homeland even more deeply. Simple gifts from home, like dried snakehead fish or a bag of young coconut candy...' WHERE ma_bai_viet=106 AND (noi_dung_en IS NULL OR noi_dung_en='');

-- ===== Banners (banner_quang_cao) =====
-- #5 ĐẶC SẢN VIỆT CHÍNH GỐC
UPDATE banner_quang_cao SET tieu_de_en='Authentic Vietnamese Specialties' WHERE ma_banner=5 AND (tieu_de_en IS NULL OR tieu_de_en='');
UPDATE banner_quang_cao SET phu_de_en='100% Clean Ingredients, Meets US FDA Standards' WHERE ma_banner=5 AND (phu_de_en IS NULL OR phu_de_en='');
UPDATE banner_quang_cao SET van_ban_nut_en='Shop Now' WHERE ma_banner=5 AND (van_ban_nut_en IS NULL OR van_ban_nut_en='');
-- #6 ĐƠN HÀNG MỸ TỪ $200 FREE SHIP
UPDATE banner_quang_cao SET tieu_de_en='Free Shipping on US Orders from $500' WHERE ma_banner=6 AND (tieu_de_en IS NULL OR tieu_de_en='');
UPDATE banner_quang_cao SET phu_de_en='100% Clean Ingredients, Meets US FDA Standards' WHERE ma_banner=6 AND (phu_de_en IS NULL OR phu_de_en='');
UPDATE banner_quang_cao SET van_ban_nut_en='Shop Now' WHERE ma_banner=6 AND (van_ban_nut_en IS NULL OR van_ban_nut_en='');
-- Fix the Vietnamese title: the free-shipping threshold is $500, not $200
UPDATE banner_quang_cao SET tieu_de='ĐƠN HÀNG MỸ TỪ $500 FREE SHIP' WHERE ma_banner=6 AND tieu_de='ĐƠN HÀNG MỸ TỪ $200 FREE SHIP';
-- #7 CÁ KHÔ MIỀN TÂY HÚT CHÂN KHÔNG
UPDATE banner_quang_cao SET tieu_de_en='Vacuum-Sealed Mekong Delta Dried Fish' WHERE ma_banner=7 AND (tieu_de_en IS NULL OR tieu_de_en='');
UPDATE banner_quang_cao SET phu_de_en='100% Clean Ingredients, Meets US FDA Standards' WHERE ma_banner=7 AND (phu_de_en IS NULL OR phu_de_en='');
UPDATE banner_quang_cao SET van_ban_nut_en='Shop Now' WHERE ma_banner=7 AND (van_ban_nut_en IS NULL OR van_ban_nut_en='');

-- ===== Flash sale campaigns (chien_dich_flash_sale) =====
-- #1 SALE ĐẦU THÁNG
UPDATE chien_dich_flash_sale SET ten_chien_dich_en='Early-Month Sale' WHERE ma_chien_dich=1 AND (ten_chien_dich_en IS NULL OR ten_chien_dich_en='');

COMMIT;
