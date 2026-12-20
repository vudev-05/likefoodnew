/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Shipping Policy Page - Premium Design
 */

import { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Button } from "@/components/ui/button";
import { getContactInfo } from "@/lib/contact-info";

export const revalidate = 3600;

type Locale = "vi" | "en";

const SHIPPING_COPY: Record<Locale, {
 title: string;
 metaDesc: string;
 heroTitle: string;
 heroDesc: string;
 breadcrumbHome: string;
 breadcrumbPolicies: string;
 breadcrumbShipping: string;
 updated: string;
 intro: string;
 sections: {
 heading: string;
 icon: string;
 content: string[];
 highlight?: { label: string; value: string }[];
 }[];
 shippingMethodsTitle: string;
 shippingMethods: { name: string; time: string; desc: string; icon: string }[];
 commitmentTitle: string;
 commitments: { text: string; icon: string }[];
 contactTitle: string;
 hotline: string;
 backHome: string;
 gotoReturn: string;
 gotoTerms: string;
 freeShippingBanner: string;
}> = {
 vi: {
 title: "Chính Sách Vận Chuyển",
 metaDesc: "Chính sách giao hàng của LIKEFOOD - Phí chỉ từ $5.99, phạm vi toàn nước Mỹ.",
 heroTitle: "Chính Sách Vận Chuyển",
 heroDesc: "LIKEFOOD cam kết mang đến dịch vụ giao hàng nhanh chóng, an toàn và minh bạch trên toàn nước Mỹ.",
 breadcrumbHome: "Trang chủ",
 breadcrumbPolicies: "Chính sách",
 breadcrumbShipping: "Vận chuyển",
 updated: "Ngày cập nhật hiệu lực:",
 intro: "Chúng tôi hiểu rằng thời gian nhận hàng là yếu tố quan trọng với mọi khách hàng. Dưới đây là toàn bộ thông tin về dịch vụ vận chuyển của LIKEFOOD.",
 sections: [
 {
 heading: "1. Phạm vi giao hàng",
 icon: "🌍",
 content: [
 "LIKEFOOD hiện phục vụ khách hàng trên toàn nước Mỹ, bao gồm cả 50 tiểu bang.",
 "Một số khu vực xa hoặc đặc thù (Hawaii, Alaska, các đảo) có thể cần thêm 2-3 ngày làm việc so với tuyến tiêu chuẩn.",
 "Chúng tôi liên tục mở rộng mạng lưới để phục vụ bạn tốt hơn."
 ],
 },
 {
 heading: "2. Thời gian xử lý",
 icon: "⏱️",
 content: [
 "Đơn hàng được xác nhận sẽ được đóng gói và chuẩn bị trong vòng 24 giờ làm việc.",
 "Đơn đặt sau 15:00 (EST) hoặc vào cuối tuần sẽ được xử lý vào ngày làm việc tiếp theo.",
 "Thời gian giao thực tế phụ thuộc vào phương thức vận chuyển và địa chỉ nhận hàng của bạn."
 ],
 },
 {
 heading: "3. Chi phí vận chuyển",
 icon: "💰",
 content: [
 "Đơn hàng lớn có thể được áp dụng chương trình MIỄN PHÍ vận chuyển tùy thời điểm.",
 "Phí giao hàng sẽ được tính tự động và hiển thị rõ ràng trong bước checkout trước khi bạn xác nhận thanh toán.",
 "Phí vận chuyển phụ thuộc vào trọng lượng đơn, khoảng cách và phương thức giao hàng được chọn."
 ],
 highlight: [
 { label: "Nhận tại kho", value: "Miễn phí 100%" },
 { label: "Phí rõ ràng", value: "Hiển thị tại checkout" },
 ],
 },
 {
 heading: "4. Theo dõi đơn hàng",
 icon: "📦",
 content: [
 "Khi đơn đã được bàn giao cho đơn vị vận chuyển, hệ thống sẽ cập nhật mã vận đơn trong trang chi tiết đơn hàng.",
 "Bạn có thể theo dõi tiến trình giao nhận realtime tại trang Đơn hàng trong tài khoản cá nhân.",
 "Email thông báo cũng sẽ được gửi tự động khi trạng thái đơn thay đổi."
 ],
 },
 {
 heading: "5. Đóng gói đặc biệt",
 icon: "🎁",
 content: [
 "Sản phẩm thực phẩm đặc sản được đóng gói cẩn thận với bao bì chuyên dụng, đảm bảo an toàn vệ sinh thực phẩm.",
 "Các sản phẩm nhạy cảm với nhiệt độ sẽ được đóng gói kèm túi giữ nhiệt hoặc đá khô khi cần thiết.",
 "Mỗi đơn hàng đều kèm hóa đơn và hướng dẫn bảo quản sản phẩm."
 ],
 },
 ],
 shippingMethodsTitle: "Phương thức vận chuyển",
 shippingMethods: [
 { name: "Đến cửa hàng nhận", time: "Nhận ngay", desc: "Miễn phí 100%, tích lũy điểm thưởng nhân đôi", icon: "🏪" },
 { name: "Tiêu chuẩn", time: "3-5 ngày làm việc", desc: "Phí $5.99, phù hợp đơn hàng thông thường", icon: "📬" },
 { name: "Nhanh", time: "1-2 ngày làm việc", desc: "Phí $12.99, giao hàng ưu tiên", icon: "🚚" },
 { name: "Trong ngày", time: "Trước 12h cùng ngày", desc: "Phí $24.99, giao hàng siêu tốc", icon: "⚡" },
 ],
 commitmentTitle: "Cam kết của LIKEFOOD",
 commitments: [
 { text: "Thông tin giao hàng minh bạch, rõ ràng", icon: "✅" },
 { text: "Theo dõi đơn hàng realtime sau khi gửi đi", icon: "📍" },
 { text: "Đóng gói an toàn, bảo đảm chất lượng sản phẩm", icon: "🛡️" },
 { text: "Hỗ trợ khách hàng 24/7 về vấn đề giao hàng", icon: "💬" },
 ],
 contactTitle: "Hệ thống đặc sản LIKEFOOD",
 hotline: "Hotline hỗ trợ 24/7",
 backHome: "Quay lại trang chủ",
 gotoReturn: "Chính sách đổi trả",
 gotoTerms: "Điều khoản dịch vụ",
 freeShippingBanner: "🎉 Miễn phí 100% phí vận chuyển khi chọn 'Đến cửa hàng nhận'!",
 },
 en: {
 title: "Shipping Policy",
 metaDesc: "LIKEFOOD shipping policy - Shipping starts from $5.99, nationwide U.S. delivery.",
 heroTitle: "Shipping Policy",
 heroDesc: "LIKEFOOD is committed to providing fast, safe, and transparent delivery service across the United States.",
 breadcrumbHome: "Home",
 breadcrumbPolicies: "Policies",
 breadcrumbShipping: "Shipping",
 updated: "Effective date:",
 intro: "We understand that delivery time matters to every customer. Below is all the information about LIKEFOOD's shipping service.",
 sections: [
 {
 heading: "1. Delivery area",
 icon: "🌍",
 content: [
 "LIKEFOOD currently serves customers across the United States, including all 50 states.",
 "Some remote or specialty areas (Hawaii, Alaska, islands) may require an additional 2-3 business days compared to standard routes.",
 "We continuously expand our network to serve you better."
 ],
 },
 {
 heading: "2. Processing time",
 icon: "⏱️",
 content: [
 "Confirmed orders are packed and prepared within 24 business hours.",
 "Orders placed after 3:00 PM (EST) or on weekends will be processed the next business day.",
 "Actual delivery time depends on the shipping method and your delivery address."
 ],
 },
 {
 heading: "3. Shipping cost",
 icon: "💰",
 content: [
 "Large orders may qualify for FREE shipping during special promotions.",
 "Shipping fees are automatically calculated and clearly displayed at checkout before you confirm payment.",
 "Shipping costs depend on order weight, distance, and selected delivery method."
 ],
 highlight: [
 { label: "Store Pickup", value: "100% Free" },
 { label: "Clear pricing", value: "Shown at checkout" },
 ],
 },
 {
 heading: "4. Order tracking",
 icon: "📦",
 content: [
 "Once the order is handed to the courier, the system will update the tracking number in your order details page.",
 "You can track delivery progress in real-time on the Orders page in your personal account.",
 "Email notifications are also sent automatically when your order status changes."
 ],
 },
 {
 heading: "5. Special packaging",
 icon: "🎁",
 content: [
 "Specialty food products are carefully packed with specialized packaging to ensure food safety and hygiene.",
 "Temperature-sensitive products are packed with thermal bags or dry ice when necessary.",
 "Every order includes an invoice and product storage instructions."
 ],
 },
 ],
 shippingMethodsTitle: "Shipping methods",
 shippingMethods: [
 { name: "Store Pickup", time: "Immediate", desc: "100% Free, earn double reward points", icon: "🏪" },
 { name: "Standard", time: "3-5 business days", desc: "$5.99 fee, suitable for regular orders", icon: "📬" },
 { name: "Express", time: "1-2 business days", desc: "$12.99 fee, priority delivery", icon: "🚚" },
 { name: "Same Day", time: "Before 12 PM same day", desc: "$24.99 fee, ultra-fast delivery", icon: "⚡" },
 ],
 commitmentTitle: "LIKEFOOD's commitments",
 commitments: [
 { text: "Transparent and clear shipping information", icon: "✅" },
 { text: "Real-time order tracking after dispatch", icon: "📍" },
 { text: "Safe packaging, guaranteed product quality", icon: "🛡️" },
 { text: "24/7 customer support for shipping issues", icon: "💬" },
 ],
 contactTitle: "LIKEFOOD Specialty Marketplace",
 hotline: "24/7 support hotline",
 backHome: "Back to home",
 gotoReturn: "Return policy",
 gotoTerms: "Terms of service",
 freeShippingBanner: "🎉 100% FREE shipping when you choose 'Store Pickup'!",
 },
};

export async function generateMetadata(): Promise<Metadata> {
 const cookieStore = await cookies();
 const locale: Locale = cookieStore.get("language")?.value === "en" ? "en" : "vi";
 const copy = SHIPPING_COPY[locale];

 const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://likefood.app";
 return {
 title: copy.title,
 description: copy.metaDesc,
 alternates: {
 canonical: "/policies/shipping",
 },
 openGraph: {
 title: `${copy.title} | LIKEFOOD`,
 description: copy.metaDesc,
 type: "website",
 siteName: "LIKEFOOD",
 locale: locale === "en" ? "en_US" : "vi_VN",
 alternateLocale: locale === "en" ? "vi_VN" : "en_US",
 url: `${baseUrl}/policies/shipping`,
 images: [{ url: `${baseUrl}/og-image.png`, width: 1200, height: 630, alt: "LIKEFOOD" }],
 },
 };
}

export default async function ShippingPolicyPage() {
 const cookieStore = await cookies();
 const locale: Locale = cookieStore.get("language")?.value === "en" ? "en" : "vi";
 const copy = SHIPPING_COPY[locale];
 const contact = await getContactInfo();

 return (
 <div className="min-h-screen bg-slate-50 pb-12">
 <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 max-w-[1320px] pt-4 md:pt-6">
 <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
 <Link href="/" className="hover:text-emerald-700 transition-colors">{locale === "vi" ? "Trang chủ" : "Home"}</Link>
 <span aria-hidden="true">/</span>
 <span className="font-medium text-slate-700">{copy.heroTitle}</span>
 </nav>
 <div className="overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-sm">
 {/* Page header */}
 <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-5 md:px-8 md:py-6">
 <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100">
 <span className="text-xl">🚚</span>
 </div>
 <div>
 <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
 {copy.heroTitle}
 </h1>
 <p className="text-sm md:text-base text-slate-500 mt-1 max-w-2xl">
 {copy.heroDesc}
 </p>
 </div>
 </div>

 {/* Free Shipping Banner */}
 <div className="bg-amber-50 border-b border-amber-100 px-5 py-3 text-center">
 <p className="text-sm font-semibold text-amber-800">{copy.freeShippingBanner}</p>
 </div>

 {/* Content */}
 <div className="max-w-4xl mx-auto p-5 md:p-8">
 <p className="mb-6 text-sm md:text-base text-slate-500">
 {copy.updated} <strong>01/01/2026</strong>.
 <br />
 {copy.intro}
 </p>

 {/* Sections */}
 <div className="space-y-4">
 {copy.sections.map((section) => (
 <section key={section.heading} className="rounded-2xl border border-slate-100 bg-white p-4 md:p-5">
 <div className="flex items-center gap-2.5 mb-3">
 <span className="text-xl">{section.icon}</span>
 <h2 className="text-base md:text-lg font-extrabold tracking-tight text-slate-900">{section.heading}</h2>
 </div>
 <div className="space-y-2 text-sm text-slate-600 leading-relaxed">
 {section.content.map((p, i) => (
 <p key={i}>{p}</p>
 ))}
 </div>
 {section.highlight && (
 <div className="flex flex-wrap gap-3 mt-4">
 {section.highlight.map((h, i) => (
 <div key={i} className="flex-1 min-w-[140px] rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-center">
 <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-1">{h.label}</p>
 <p className="text-base font-extrabold text-slate-800">{h.value}</p>
 </div>
 ))}
 </div>
 )}
 </section>
 ))}
 </div>

 {/* Shipping Methods */}
 <div className="mt-6">
 <h2 className="text-lg md:text-xl font-extrabold uppercase tracking-wide text-slate-800 mb-4">
 {copy.shippingMethodsTitle}
 </h2>
 <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
 {copy.shippingMethods.map((method, i) => (
 <div key={i} className="rounded-2xl border border-slate-100 bg-white p-4 text-center shadow-sm hover:shadow-md transition-shadow">
 <span className="text-2xl block mb-2">{method.icon}</span>
 <h3 className="text-base font-bold text-slate-900 mb-1">{method.name}</h3>
 <p className="text-emerald-700 font-semibold text-sm mb-2">{method.time}</p>
 <p className="text-slate-500 text-sm">{method.desc}</p>
 </div>
 ))}
 </div>
 </div>

 {/* Commitments */}
 <div className="mt-6 rounded-2xl bg-emerald-50/60 border border-emerald-100 p-4 md:p-5">
 <h2 className="text-base md:text-lg font-extrabold tracking-tight text-slate-900 mb-3">
 {copy.commitmentTitle}
 </h2>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
 {copy.commitments.map((c, i) => (
 <div key={i} className="flex items-center gap-3 bg-white rounded-xl p-3 border border-slate-100">
 <span className="text-lg">{c.icon}</span>
 <span className="text-sm font-semibold text-slate-700">{c.text}</span>
 </div>
 ))}
 </div>
 </div>

 {/* Contact Info */}
 <div className="not-prose mt-8 space-y-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 md:p-5">
 <h3 className="text-base font-extrabold uppercase tracking-wide text-slate-800">{copy.contactTitle}</h3>
 <div className="flex items-start gap-3 text-sm text-slate-600">
 <span className="text-emerald-600">📍</span>
 <p>{contact.address}</p>
 </div>
 <div className="flex items-center gap-3 text-sm text-slate-600">
 <span className="text-emerald-600">📞</span>
 <p>{contact.phone} ({copy.hotline})</p>
 </div>
 <div className="flex items-center gap-3 text-sm text-slate-600">
 <span className="text-emerald-600">✉️</span>
 <a href={`mailto:${contact.email}`} className="transition-colors hover:text-emerald-700">{contact.email}</a>
 </div>
 </div>
 </div>
 </div>

 {/* Cross Navigation */}
 <div className="mt-6 flex items-center justify-center gap-2 text-center flex-wrap">
 <Link href="/">
 <Button variant="ghost" className="h-10 rounded-xl px-4 font-semibold text-slate-600 hover:bg-slate-100">
 {copy.backHome}
 </Button>
 </Link>
 <Link href="/policies/return">
 <Button variant="outline" className="h-10 rounded-xl border-slate-200 bg-white px-4 font-semibold text-slate-700 hover:border-emerald-200 hover:text-emerald-700">
 {copy.gotoReturn}
 </Button>
 </Link>
 <Link href="/policies/terms">
 <Button variant="outline" className="h-10 rounded-xl border-slate-200 bg-white px-4 font-semibold text-slate-700 hover:border-emerald-200 hover:text-emerald-700">
 {copy.gotoTerms}
 </Button>
 </Link>
 </div>
 </div>
 </div>
 );
}

