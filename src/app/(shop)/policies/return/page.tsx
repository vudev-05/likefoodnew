/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Return Policy Page - Premium Design
 */

import { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Button } from "@/components/ui/button";
import { getContactInfo } from "@/lib/contact-info";

export const revalidate = 86400;

type Locale = "vi" | "en";

const RETURN_COPY: Record<Locale, {
 title: string;
 metaDesc: string;
 heroTitle: string;
 heroDesc: string;
 breadcrumbHome: string;
 breadcrumbPolicies: string;
 breadcrumbReturn: string;
 updated: string;
 intro: string;
 qualityTitle: string;
 qualityContent: string;
 eligibleTitle: string;
 eligibleCases: { text: string; icon: string }[];
 notEligibleTitle: string;
 notEligibleCases: string[];
 processTitle: string;
 processSteps: { step: string; title: string; desc: string; icon: string }[];
 warningTitle: string;
 warningContent: string;
 refundTitle: string;
 refundContent: string[];
 commitmentTitle: string;
 commitments: { text: string; icon: string }[];
 contactTitle: string;
 hotline: string;
 backHome: string;
 gotoShipping: string;
 gotoPrivacy: string;
}> = {
 vi: {
 title: "Chính Sách Đổi Trả",
 metaDesc: "Chính sách đổi trả sản phẩm LIKEFOOD - Cam kết chất lượng, hỗ trợ khách hàng 24/7.",
 heroTitle: "Chính Sách Đổi Trả",
 heroDesc: "Quyền lợi của khách hàng luôn được đặt lên hàng đầu. LIKEFOOD cam kết hỗ trợ nhanh chóng và minh bạch trong mọi trường hợp đổi trả.",
 breadcrumbHome: "Trang chủ",
 breadcrumbPolicies: "Chính sách",
 breadcrumbReturn: "Đổi trả",
 updated: "Ngày cập nhật hiệu lực:",
 intro: "Vì đặc thù sản phẩm là thực phẩm, LIKEFOOD luôn đặt tiêu chí an toàn và chất lượng lên hàng đầu. Chúng tôi cam kết sản phẩm đến tay bạn đạt chuẩn và đúng mô tả.",
 qualityTitle: "1. Cam kết chất lượng",
 qualityContent: "Mọi sản phẩm tại LIKEFOOD đều được kiểm tra chất lượng nghiêm ngặt trước khi đóng gói và giao đến tay khách hàng. Chúng tôi đảm bảo sản phẩm đạt chuẩn vệ sinh an toàn thực phẩm và đúng với mô tả trên website.",
 eligibleTitle: "2. Trường hợp được đổi trả",
 eligibleCases: [
 { text: "Sản phẩm bị lỗi do nhà sản xuất (hư hỏng bao bì, hết hạn sử dụng)", icon: "📦" },
 { text: "Sản phẩm bị biến chất, hư hỏng trong quá trình vận chuyển", icon: "🚚" },
 { text: "Giao sai loại sản phẩm hoặc thiếu số lượng so với đơn hàng", icon: "❌" },
 { text: "Sản phẩm không khớp mô tả trên website (hình ảnh, thành phần, trọng lượng)", icon: "📋" },
 ],
 notEligibleTitle: "3. Trường hợp không áp dụng đổi trả",
 notEligibleCases: [
 "Không hợp khẩu vị cá nhân - vì đây là yếu tố chủ quan",
 "Sản phẩm đã mở bao bì và sử dụng quá 10%",
 "Yêu cầu đổi trả sau 48 giờ kể từ khi nhận hàng",
 "Sản phẩm bị hư hỏng do lỗi bảo quản của khách hàng",
 ],
 processTitle: "4. Quy trình đổi trả",
 processSteps: [
 { step: "B1", title: "Liên hệ", desc: "Liên hệ LIKEFOOD trong vòng 48 giờ kể từ khi nhận hàng kèm hình ảnh/video mở hộp", icon: "📱" },
 { step: "B2", title: "Xác nhận", desc: "Đội ngũ LIKEFOOD kiểm tra và xác nhận yêu cầu đổi trả trong vòng 24 giờ", icon: "✅" },
 { step: "B3", title: "Xử lý", desc: "Hoàn tiền về phương thức thanh toán gốc hoặc gửi bù sản phẩm thay thế", icon: "💳" },
 ],
 warningTitle: "Lưu ý quan trọng",
 warningContent: "Vui lòng giữ nguyên sản phẩm và bao bì cho đến khi yêu cầu đổi trả được xác nhận. Video mở hộp là bằng chứng quan trọng để chúng tôi xử lý nhanh nhất.",
 refundTitle: "5. Phương thức hoàn tiền",
 refundContent: [
 "Hoàn tiền qua phương thức thanh toán gốc (thẻ tín dụng, Stripe) trong vòng 5-7 ngày làm việc.",
 "Đối với các trường hợp giao sai hoặc thiếu, LIKEFOOD sẽ gửi bù sản phẩm miễn phí phí vận chuyển.",
 "Khách hàng cũng có thể chọn nhận LIKEFOOD Xu tương ứng để sử dụng cho lần mua sau.",
 ],
 commitmentTitle: "Cam kết của LIKEFOOD",
 commitments: [
 { text: "Quyền lợi khách hàng luôn được ưu tiên hàng đầu", icon: "🛡️" },
 { text: "Xử lý yêu cầu đổi trả trong vòng 24 giờ", icon: "⏱️" },
 { text: "Minh bạch và công bằng trong mọi trường hợp", icon: "⚖️" },
 { text: "Hỗ trợ khách hàng 24/7 qua mọi kênh liên lạc", icon: "💬" },
 ],
 contactTitle: "Hệ thống đặc sản LIKEFOOD",
 hotline: "Hotline hỗ trợ 24/7",
 backHome: "Quay lại trang chủ",
 gotoShipping: "Chính sách vận chuyển",
 gotoPrivacy: "Chính sách bảo mật",
 },
 en: {
 title: "Return Policy",
 metaDesc: "LIKEFOOD return policy - Quality commitment, 24/7 customer support.",
 heroTitle: "Return Policy",
 heroDesc: "Customer rights always come first. LIKEFOOD is committed to fast and transparent support for all return cases.",
 breadcrumbHome: "Home",
 breadcrumbPolicies: "Policies",
 breadcrumbReturn: "Returns",
 updated: "Effective date:",
 intro: "Because our products are food items, LIKEFOOD prioritizes safety and quality above all. We commit that delivered products meet standards and match product descriptions.",
 qualityTitle: "1. Quality commitment",
 qualityContent: "All LIKEFOOD products undergo strict quality inspection before packaging and delivery. We ensure products meet food safety standards and match the descriptions on our website.",
 eligibleTitle: "2. Eligible return cases",
 eligibleCases: [
 { text: "Product defects from manufacturing (damaged packaging, expired items)", icon: "📦" },
 { text: "Product quality damaged during shipping", icon: "🚚" },
 { text: "Incorrect item delivered or missing quantity versus order", icon: "❌" },
 { text: "Product doesn't match website description (images, ingredients, weight)", icon: "📋" },
 ],
 notEligibleTitle: "3. Non-eligible return cases",
 notEligibleCases: [
 "Personal taste preference - as this is a subjective factor",
 "Products already opened and used beyond 10%",
 "Return requests made after 48 hours from delivery",
 "Products damaged due to customer's improper storage",
 ],
 processTitle: "4. Return process",
 processSteps: [
 { step: "S1", title: "Contact", desc: "Contact LIKEFOOD within 48 hours of delivery with unboxing photos/videos", icon: "📱" },
 { step: "S2", title: "Confirm", desc: "LIKEFOOD team reviews and confirms return request within 24 hours", icon: "✅" },
 { step: "S3", title: "Process", desc: "Refund to original payment method or send replacement product", icon: "💳" },
 ],
 warningTitle: "Important notice",
 warningContent: "Please keep the product and packaging intact until the return request is confirmed. Unboxing video is important evidence for us to process quickly.",
 refundTitle: "5. Refund methods",
 refundContent: [
 "Refund via original payment method (credit card, Stripe) within 5-7 business days.",
 "For cases of wrong or missing items, LIKEFOOD will send replacement products with free shipping.",
 "Customers can also choose to receive equivalent LIKEFOOD Xu points for future purchases.",
 ],
 commitmentTitle: "LIKEFOOD's commitments",
 commitments: [
 { text: "Customer rights are always our top priority", icon: "🛡️" },
 { text: "Process return requests within 24 hours", icon: "⏱️" },
 { text: "Transparent and fair in all cases", icon: "⚖️" },
 { text: "24/7 customer support via all contact channels", icon: "💬" },
 ],
 contactTitle: "LIKEFOOD Specialty Marketplace",
 hotline: "24/7 support hotline",
 backHome: "Back to home",
 gotoShipping: "Shipping policy",
 gotoPrivacy: "Privacy policy",
 },
};

export async function generateMetadata(): Promise<Metadata> {
 const cookieStore = await cookies();
 const locale: Locale = cookieStore.get("language")?.value === "en" ? "en" : "vi";
 const copy = RETURN_COPY[locale];

 const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://likefood.app";
 return {
 title: copy.title,
 description: copy.metaDesc,
 alternates: {
 canonical: "/policies/return",
 },
 openGraph: {
 title: `${copy.title} | LIKEFOOD`,
 description: copy.metaDesc,
 type: "website",
 siteName: "LIKEFOOD",
 locale: locale === "en" ? "en_US" : "vi_VN",
 alternateLocale: locale === "en" ? "vi_VN" : "en_US",
 url: `${baseUrl}/policies/return`,
 images: [{ url: `${baseUrl}/og-image.png`, width: 1200, height: 630, alt: "LIKEFOOD" }],
 },
 };
}

export default async function ReturnPolicyPage() {
 const cookieStore = await cookies();
 const locale: Locale = cookieStore.get("language")?.value === "en" ? "en" : "vi";
 const copy = RETURN_COPY[locale];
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
 <span className="text-xl">🔄</span>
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

 {/* Content */}
 <div className="max-w-4xl mx-auto p-5 md:p-8">
 <p className="mb-6 text-sm md:text-base text-slate-500">
 {copy.updated} <strong>01/01/2026</strong>.
 <br />
 {copy.intro}
 </p>

 {/* Quality Commitment */}
 <section className="mb-4 rounded-2xl border border-slate-100 bg-white p-4 md:p-5">
 <div className="flex items-center gap-2.5 mb-3">
 <span className="text-xl">🏆</span>
 <h2 className="text-base md:text-lg font-extrabold tracking-tight text-slate-900">{copy.qualityTitle}</h2>
 </div>
 <p className="text-sm text-slate-600 leading-relaxed">{copy.qualityContent}</p>
 </section>

 {/* Eligible Cases */}
 <section className="mb-4 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 md:p-5">
 <div className="flex items-center gap-2.5 mb-3">
 <span className="text-xl">✅</span>
 <h2 className="text-base md:text-lg font-extrabold tracking-tight text-slate-900">{copy.eligibleTitle}</h2>
 </div>
 <div className="space-y-2">
 {copy.eligibleCases.map((c, i) => (
 <div key={i} className="flex items-start gap-3 bg-white rounded-xl p-3 border border-emerald-100">
 <span className="text-lg shrink-0">{c.icon}</span>
 <span className="text-sm text-slate-700">{c.text}</span>
 </div>
 ))}
 </div>
 </section>

 {/* Not Eligible Cases */}
 <section className="mb-4 rounded-2xl border border-red-100 bg-red-50/40 p-4 md:p-5">
 <div className="flex items-center gap-2.5 mb-3">
 <span className="text-xl">🚫</span>
 <h2 className="text-base md:text-lg font-extrabold tracking-tight text-slate-900">{copy.notEligibleTitle}</h2>
 </div>
 <div className="space-y-3">
 {copy.notEligibleCases.map((c, i) => (
 <div key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
 <span className="text-red-400 shrink-0">✗</span>
 <span>{c}</span>
 </div>
 ))}
 </div>
 </section>

 {/* Return Process Timeline */}
 <section className="mb-4">
 <div className="flex items-center gap-2.5 mb-3">
 <span className="text-xl">📋</span>
 <h2 className="text-base md:text-lg font-extrabold tracking-tight text-slate-900">{copy.processTitle}</h2>
 </div>
 <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
 {copy.processSteps.map((step, i) => (
 <div key={i} className="relative">
 <div className="rounded-2xl border border-slate-100 bg-white p-4 text-center shadow-sm hover:shadow-md transition-shadow">
 <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-2">
 <span className="text-xl">{step.icon}</span>
 </div>
 <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-1">{step.step}</div>
 <h3 className="text-base font-bold text-slate-900 mb-1">{step.title}</h3>
 <p className="text-sm text-slate-500">{step.desc}</p>
 </div>
 {i < copy.processSteps.length - 1 && (
 <div className="hidden md:block absolute top-1/2 -right-3 transform -translate-y-1/2 text-slate-200 text-xl">→</div>
 )}
 </div>
 ))}
 </div>
 </section>

 {/* Warning */}
 <div className="mb-4 p-4 bg-amber-50 rounded-2xl border border-amber-100 flex gap-3 items-start">
 <span className="text-xl shrink-0">⚠️</span>
 <div>
 <h3 className="text-sm font-extrabold text-amber-800 mb-1">{copy.warningTitle}</h3>
 <p className="text-sm text-amber-700">{copy.warningContent}</p>
 </div>
 </div>

 {/* Refund Methods */}
 <section className="mb-4 rounded-2xl border border-slate-100 bg-white p-4 md:p-5">
 <div className="flex items-center gap-2.5 mb-3">
 <span className="text-xl">💳</span>
 <h2 className="text-base md:text-lg font-extrabold tracking-tight text-slate-900">{copy.refundTitle}</h2>
 </div>
 <div className="space-y-2 text-sm text-slate-600 leading-relaxed">
 {copy.refundContent.map((p, i) => (
 <p key={i}>• {p}</p>
 ))}
 </div>
 </section>

 {/* Commitments */}
 <div className="rounded-2xl bg-emerald-50/60 border border-emerald-100 p-4 md:p-5">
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
 <Link href="/policies/shipping">
 <Button variant="outline" className="h-10 rounded-xl border-slate-200 bg-white px-4 font-semibold text-slate-700 hover:border-emerald-200 hover:text-emerald-700">
 {copy.gotoShipping}
 </Button>
 </Link>
 <Link href="/policies/privacy">
 <Button variant="outline" className="h-10 rounded-xl border-slate-200 bg-white px-4 font-semibold text-slate-700 hover:border-emerald-200 hover:text-emerald-700">
 {copy.gotoPrivacy}
 </Button>
 </Link>
 </div>
 </div>
 </div>
 );
}

