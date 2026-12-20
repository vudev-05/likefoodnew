/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Trang "LIKEFOOD Là Gì?" - SEO Landing Page
 * Target keywords: "likefood là gì", "like food là gì", "like food"
 */

import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import FAQSchema from "@/components/seo/FAQSchema";
import { cookies } from "next/headers";
import { getContactInfo } from "@/lib/contact-info";
import { telHref } from "@/lib/contact-defaults";

export async function generateMetadata(): Promise<Metadata> {
 const isEn = (await cookies()).get("language")?.value === "en";
 return {
 title: isEn
 ? "What Is LIKEFOOD? — #1 Vietnamese Specialty Food Store in the USA"
 : "LIKEFOOD Là Gì? — Cửa Hàng Đặc Sản Việt Nam #1 Tại Mỹ",
 description: isEn
 ? "LIKEFOOD (Like Food) is the #1 trusted Vietnamese specialty food store in the USA, offering 100+ authentic products: Mekong Delta dried fish, Cà Mau dried shrimp, dried squid, and dried fruit. Fast 2-3 day delivery nationwide. Learn more!"
 : "LIKEFOOD (Like Food) là cửa hàng đặc sản Việt Nam uy tín #1 tại Mỹ. Chuyên cung cấp 100+ sản phẩm chính gốc: cá khô miền Tây, tôm khô Cà Mau, mực khô, trái cây sấy. Giao hàng nhanh 2-3 ngày toàn nước Mỹ. Tìm hiểu ngay!",
 keywords: [
 "likefood là gì", "like food là gì", "likefood", "like food",
 "LIKEFOOD", "like food store", "like food vietnam",
 "cửa hàng đặc sản Việt Nam tại Mỹ", "đặc sản Việt Nam online",
 "what is likefood", "Vietnamese specialty food store USA", "Vietnamese food online",
 ],
 alternates: { canonical: "/likefood-la-gi" },
 openGraph: {
 title: isEn ? "What Is LIKEFOOD? — Like Food Vietnamese Specialty Store USA" : "LIKEFOOD Là Gì? — Like Food Vietnamese Specialty Store USA",
 description: isEn
 ? "LIKEFOOD (Like Food) - The #1 trusted Vietnamese specialty food store in the USA. 100+ authentic products from Vietnam. Fast 2-3 day delivery."
 : "LIKEFOOD (Like Food) - Cửa hàng đặc sản Việt Nam uy tín #1 tại Mỹ. 100+ sản phẩm chính gốc từ Việt Nam. Giao hàng nhanh 2-3 ngày.",
 url: "https://likefood.app/likefood-la-gi",
 type: "article",
 locale: isEn ? "en_US" : "vi_VN",
 images: [{ url: "/og-image.png", width: 1200, height: 630 }],
 },
 };
}

const PRODUCTS = {
 vi: [
 { emoji: "🐟", title: "Cá Khô Miền Tây", desc: "Khô cá lóc, cá sặc, cá tra, cá kèo, cá dứa" },
 { emoji: "🦐", title: "Tôm Khô Cà Mau", desc: "Tôm khô nguyên con, tôm khô loại 1" },
 { emoji: "🦑", title: "Mực Khô", desc: "Mực khô nguyên con, mực khô Việt Nam" },
 { emoji: "🥩", title: "Khô Bò & Khô Heo", desc: "Khô bò miếng, khô bò sợi, khô gà" },
 { emoji: "🥭", title: "Trái Cây Sấy", desc: "Xoài sấy, mít sấy, chuối sấy, khoai sấy" },
 { emoji: "🫙", title: "Mắm & Gia Vị", desc: "Nước mắm Phú Quốc, mắm tôm, gia vị phở" },
 { emoji: "🍵", title: "Trà & Đồ Uống", desc: "Trà ổi, trà atiso, trà sen, cà phê Việt" },
 { emoji: "🍘", title: "Bánh & Snack", desc: "Bánh tráng, bánh phồng tôm, kẹo dừa" },
 ],
 en: [
 { emoji: "🐟", title: "Mekong Delta Dried Fish", desc: "Dried snakehead, gourami, pangasius, goby, and anchovy fish" },
 { emoji: "🦐", title: "Cà Mau Dried Shrimp", desc: "Whole dried shrimp, premium-grade dried shrimp" },
 { emoji: "🦑", title: "Dried Squid", desc: "Whole dried squid, Vietnamese dried squid" },
 { emoji: "🥩", title: "Beef & Pork Jerky", desc: "Beef jerky slices, shredded beef jerky, chicken jerky" },
 { emoji: "🥭", title: "Dried Fruit", desc: "Dried mango, jackfruit, banana, and sweet potato" },
 { emoji: "🫙", title: "Sauces & Spices", desc: "Phú Quốc fish sauce, shrimp paste, phở spices" },
 { emoji: "🍵", title: "Tea & Drinks", desc: "Guava tea, artichoke tea, lotus tea, Vietnamese coffee" },
 { emoji: "🍘", title: "Crackers & Snacks", desc: "Rice paper, shrimp chips, coconut candy" },
 ],
};

const REASONS = {
 vi: [
 "✅ 100+ sản phẩm đặc sản Việt Nam chính gốc",
 "✅ Giao hàng nhanh 2-3 ngày toàn nước Mỹ",
 "✅ Miễn phí ship đơn hàng từ $500",
 "✅ Chất lượng đạt chuẩn FDA",
 "✅ Đóng gói hút chân không — giữ nguyên hương vị",
 "✅ Thanh toán linh hoạt: thẻ quốc tế qua Stripe, chuyển khoản MB Bank (QR) hoặc COD",
 "✅ Hỗ trợ khách hàng 24/7 (Tiếng Việt & English)",
 "✅ AI trợ lý tư vấn sản phẩm thông minh",
 ],
 en: [
 "✅ 100+ authentic Vietnamese specialty products",
 "✅ Fast 2-3 day delivery across the USA",
 "✅ Free shipping on orders of $500 or more",
 "✅ Meets FDA quality standards",
 "✅ Vacuum-sealed packaging that locks in flavor",
 "✅ Flexible payment: cards via Stripe, MB Bank transfer (QR) or cash on delivery",
 "✅ 24/7 customer support (Vietnamese & English)",
 "✅ Smart AI shopping assistant for product advice",
 ],
};

export default async function LikefoodLaGiPage() {
 const isEn = (await cookies()).get("language")?.value === "en";
 const locale = isEn ? "en" : "vi";
 const contact = await getContactInfo();
 return (
 <>
 <FAQSchema locale={locale} />
 <div className="min-h-screen bg-slate-50 pb-12">
 <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6">
 <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
 <Link href="/" className="hover:text-emerald-700 transition-colors">{isEn ? "Home" : "Trang chủ"}</Link>
 <span aria-hidden="true">/</span>
 <span className="font-medium text-slate-700">{isEn ? "What is LIKEFOOD" : "LIKEFOOD là gì"}</span>
 </nav>
 <article className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5 md:p-8">
 <div className="max-w-4xl mx-auto">
 {/* Header */}
 <header className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5 mb-6 md:mb-8 text-center sm:text-left">
 <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-2xl bg-emerald-50 border border-emerald-100 p-2">
 <Image
 src="/icon-512.png"
 alt="LIKEFOOD Logo - Like Food Vietnamese Specialty Store"
 fill
 sizes="96px"
 className="object-contain p-2"
 priority
 />
 </div>
 <div>
 <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-full text-xs font-semibold mb-2">
 {isEn ? "🌿 A trusted brand since 2024" : "🌿 Thương hiệu uy tín từ 2024"}
 </div>
 <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 mb-1 leading-tight">
 {isEn ? "What Is LIKEFOOD (Like Food)?" : "LIKEFOOD (Like Food) Là Gì?"}
 </h1>
 {isEn ? (
 <p className="text-sm md:text-base text-slate-500 max-w-2xl leading-relaxed">
 <strong>LIKEFOOD</strong> (also known as{" "}
 <strong>Like Food</strong>) is the{" "}
 <em>#1 trusted Vietnamese specialty food store in the USA</em>, offering{" "}
 <strong>100+ authentic products</strong> straight from Vietnam.
 </p>
 ) : (
 <p className="text-sm md:text-base text-slate-500 max-w-2xl leading-relaxed">
 <strong>LIKEFOOD</strong> (còn gọi là{" "}
 <strong>Like Food</strong>) là cửa hàng đặc sản Việt Nam uy tín{" "}
 <em>#1 tại Mỹ</em>, chuyên cung cấp hơn{" "}
 <strong>100+ sản phẩm chính gốc</strong> từ Việt Nam.
 </p>
 )}
 </div>
 </header>

 {/* Content sections */}
 <div className="prose prose-slate md:prose-base max-w-none">
 <section className="mb-8">
 <h2 className="text-lg md:text-xl font-extrabold text-slate-800 flex items-center gap-2 mb-3 mt-0">
 {isEn ? "🏪 About LIKEFOOD" : "🏪 Giới thiệu về LIKEFOOD"}
 </h2>
 {isEn ? (
 <p>
 <strong>LIKEFOOD</strong> (short for <strong>Like Food</strong>) was founded with a mission to bring the flavors of home to Vietnamese people living in the USA.
 We carefully select every specialty product from regions across Vietnam — especially{" "}
 <strong>Mekong Delta specialties</strong> such as dried fish, dried shrimp, and dried squid — and ship them directly to customers
 nationwide.
 </p>
 ) : (
 <p>
 <strong>LIKEFOOD</strong> (viết tắt: <strong>Like Food</strong>) được thành lập với sứ mệnh mang hương vị quê hương Việt Nam đến tận tay người Việt xa xứ tại Mỹ. 
 Chúng tôi tuyển chọn kỹ lưỡng từng sản phẩm đặc sản từ các vùng miền Việt Nam — đặc biệt 
 là <strong>đặc sản miền Tây</strong> như cá khô, tôm khô, mực khô — và vận chuyển trực tiếp đến khách hàng 
 toàn nước Mỹ.
 </p>
 )}
 <p>
 {isEn ? "Official website: " : "Website chính thức: "}<Link href="/" className="text-emerald-600 font-semibold hover:underline">likefood.app</Link>
 </p>
 </section>

 <section className="mb-8">
 <h2 className="text-lg md:text-xl font-extrabold text-slate-800 flex items-center gap-2 mb-3 mt-0">
 {isEn ? "🛒 Products at LIKEFOOD" : "🛒 Sản phẩm tại LIKEFOOD"}
 </h2>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 not-prose">
 {PRODUCTS[locale].map((item) => (
 <div
 key={item.title}
 className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100"
 >
 <span className="text-2xl">{item.emoji}</span>
 <div>
 <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
 <p className="text-sm text-slate-500">{item.desc}</p>
 </div>
 </div>
 ))}
 </div>
 </section>

 <section className="mb-8">
 <h2 className="text-lg md:text-xl font-extrabold text-slate-800 flex items-center gap-2 mb-3 mt-0">
 {isEn ? "🚚 Why Choose LIKEFOOD?" : "🚚 Tại sao chọn LIKEFOOD?"}
 </h2>
 <ul className="grid sm:grid-cols-2 gap-2 not-prose">
 {REASONS[locale].map((item) => (
 <li
 key={item}
 className="flex items-center gap-2 text-slate-700 text-sm bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5"
 >
 {item}
 </li>
 ))}
 </ul>
 </section>

 <section className="mb-8">
 <h2 className="text-lg md:text-xl font-extrabold text-slate-800 flex items-center gap-2 mb-3 mt-0">
 {isEn ? "📍 LIKEFOOD Contact Information" : "📍 Thông tin liên hệ LIKEFOOD"}
 </h2>
 <div className="not-prose bg-emerald-50/60 rounded-2xl p-4 md:p-5 border border-emerald-100">
 <ul className="space-y-2.5 text-sm text-slate-700">
 <li className="flex items-center gap-3">
 <span className="text-base">🌐</span>
 <span>Website: <Link href="/" className="text-emerald-600 font-semibold hover:underline">likefood.app</Link></span>
 </li>
 <li className="flex items-center gap-3">
 <span className="text-base">📞</span>
 <span>{isEn ? "Phone: " : "Điện thoại: "}<a href={telHref(contact.phone)} className="text-emerald-600 font-semibold hover:underline">{contact.phone}</a></span>
 </li>
 <li className="flex items-center gap-3">
 <span className="text-base">📧</span>
 <span>Email: <a href={`mailto:${contact.email}`} className="text-emerald-600 font-semibold hover:underline">{contact.email}</a></span>
 </li>
 <li className="flex items-center gap-3">
 <span className="text-base">📍</span>
 <span>{isEn ? "Address: " : "Địa chỉ: "}{contact.address}</span>
 </li>
 </ul>
 </div>
 </section>
 </div>

 {/* CTA */}
 <div className="text-center mt-6 pt-6 border-t border-slate-100 space-y-2">
 <Link
 href="/products"
 className="inline-flex items-center gap-2 h-11 px-5 bg-primary text-white font-semibold text-base rounded-xl hover:bg-primary/90 transition-colors"
 >
 {isEn ? "🛒 Shop All Products" : "🛒 Xem Tất Cả Sản Phẩm"}
 </Link>
 <p className="text-sm text-slate-500">
 {isEn
 ? "Nationwide U.S. delivery • Free shipping on orders $500+ • FDA-quality products"
 : "Giao hàng toàn nước Mỹ • Miễn phí ship từ $500 • Chất lượng FDA"}
 </p>
 </div>
 </div>
 </article>
 </div>
 </div>
 </>
 );
}
