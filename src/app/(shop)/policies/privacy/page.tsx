/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { ShieldCheck, Mail, MapPin, Phone, Scale } from "lucide-react";
import Link from "next/link";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { getContactInfo } from "@/lib/contact-info";

export const revalidate = 86400; // 24 hours for static content

const PRIVACY_COPY = {
 vi: {
 title: "Chính Sách Bảo Mật",
 description: "Chính sách bảo mật thông tin và quyền riêng tư của khách hàng tại LIKEFOOD.",
 heroTitle: "Chính Sách Bảo Mật",
 heroDesc: "Quyền riêng tư và an toàn dữ liệu của bạn là ưu tiên hàng đầu tại LIKEFOOD. Dưới đây là cách chúng tôi thu thập, sử dụng và bảo vệ thông tin cá nhân của bạn.",
 updated: "Ngày cập nhật hiệu lực:",
 intro: "Chào mừng bạn đến với LIKEFOOD. Việc bạn truy cập và sử dụng website đồng nghĩa với việc bạn đồng ý với các điều khoản bảo mật dưới đây.",
 sections: [
 {
 heading: "1. Mục đích và phạm vi thu thập thông tin",
 paragraphs: [
 "LIKEFOOD không bán, chia sẻ hay trao đổi thông tin cá nhân của khách hàng cho bên thứ ba không liên quan.",
 "Thông tin thu thập được sử dụng nội bộ để xử lý đơn hàng, chăm sóc khách hàng và cải thiện trải nghiệm mua sắm.",
 ],
 bullets: [
 "Họ và tên",
 "Địa chỉ email",
 "Số điện thoại",
 "Địa chỉ giao hàng",
 ],
 },
 {
 heading: "2. Phạm vi sử dụng thông tin",
 paragraphs: [
 "Dữ liệu chỉ được dùng cho các mục đích vận hành đơn hàng, hỗ trợ sau bán và thông báo liên quan đến giao dịch.",
 "Trong trường hợp cần giao hàng, thông tin liên hệ và địa chỉ có thể được chia sẻ với đơn vị vận chuyển.",
 ],
 },
 {
 heading: "3. Thời gian lưu trữ thông tin",
 paragraphs: [
 "Dữ liệu cá nhân được lưu trữ cho đến khi khách hàng yêu cầu xóa hoặc tự thực hiện xóa tài khoản.",
 "Tài khoản đóng sẽ được xử lý xóa dữ liệu vĩnh viễn theo quy trình nội bộ và quy định pháp lý hiện hành.",
 ],
 },
 {
 heading: "4. Quyền của người dùng",
 paragraphs: [
 "Khách hàng có quyền truy cập, cập nhật, điều chỉnh hoặc yêu cầu xóa thông tin cá nhân.",
 "Các thao tác nhạy cảm như đổi email hoặc xóa tài khoản có thể yêu cầu xác thực bổ sung để đảm bảo an toàn.",
 ],
 },
 {
 heading: "5. Bảo mật hệ thống",
 paragraphs: [
 "Chúng tôi áp dụng các lớp bảo vệ cho phiên đăng nhập, request và xử lý thanh toán để giảm rủi ro.",
 "Hệ thống được giám sát để phát hiện và ngăn chặn hành vi bất thường, truy cập trái phép hoặc tấn công.",
 ],
 },
 {
 heading: "6. Cập nhật chính sách",
 paragraphs: [
 "LIKEFOOD có thể cập nhật chính sách theo thay đổi pháp lý hoặc công nghệ.",
 "Mọi cập nhật sẽ được công bố trên website và có hiệu lực từ thời điểm được nêu rõ.",
 ],
 },
 ],
 contactTitle: "Hệ thống đặc sản LIKEFOOD",
 hotline: "Hotline hỗ trợ 24/7",
 backHome: "Quay lại trang chủ",
 gotoTerms: "Đến Điều Khoản Dịch Vụ",
 },
 en: {
 title: "Privacy Policy",
 description: "How LIKEFOOD collects, uses, and protects customer personal data.",
 heroTitle: "Privacy Policy",
 heroDesc: "Your privacy and data safety are top priorities at LIKEFOOD. This page explains how we protect and use your personal information.",
 updated: "Effective date:",
 intro: "Welcome to LIKEFOOD. By accessing and using our website, you agree to the privacy terms below.",
 sections: [
 {
 heading: "1. Data collection purpose and scope",
 paragraphs: [
 "LIKEFOOD does not sell, trade, or share customer personal data with unrelated third parties.",
 "Collected data is used internally to process orders, support customers, and improve shopping experience.",
 ],
 bullets: [
 "Full name",
 "Email address",
 "Phone number",
 "Shipping address",
 ],
 },
 {
 heading: "2. Data usage scope",
 paragraphs: [
 "Data is used only for order operations, after-sales support, and transaction-related notifications.",
 "When required for delivery, contact details and shipping address may be shared with delivery partners.",
 ],
 },
 {
 heading: "3. Data retention",
 paragraphs: [
 "Personal data is retained until the customer requests deletion or deletes their account.",
 "Closed accounts are processed for permanent deletion according to internal procedures and applicable regulations.",
 ],
 },
 {
 heading: "4. User rights",
 paragraphs: [
 "Customers may access, update, correct, or request deletion of their personal data.",
 "Sensitive actions such as changing email or deleting account may require additional verification for security.",
 ],
 },
 {
 heading: "5. Platform security",
 paragraphs: [
 "We apply layered protection for sessions, requests, and payment flows to reduce risk.",
 "The platform is monitored to detect and block abnormal behavior, unauthorized access, and attacks.",
 ],
 },
 {
 heading: "6. Policy updates",
 paragraphs: [
 "LIKEFOOD may update this policy to reflect legal or technology changes.",
 "All updates will be published on our website and become effective as stated.",
 ],
 },
 ],
 contactTitle: "LIKEFOOD Specialty Marketplace",
 hotline: "24/7 support hotline",
 backHome: "Back to home",
 gotoTerms: "Go to Terms of Service",
 },
} as const;

export async function generateMetadata(): Promise<Metadata> {
 const cookieStore = await cookies();
 const locale = cookieStore.get("language")?.value === "en" ? "en" : "vi";
 const copy = PRIVACY_COPY[locale];

 const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://likefood.app";
 return {
 title: copy.title,
 description: copy.description,
 alternates: {
 canonical: "/policies/privacy",
 },
 openGraph: {
 title: `${copy.title} | LIKEFOOD`,
 description: copy.description,
 type: "website",
 siteName: "LIKEFOOD",
 locale: locale === "en" ? "en_US" : "vi_VN",
 alternateLocale: locale === "en" ? "vi_VN" : "en_US",
 url: `${baseUrl}/policies/privacy`,
 images: [{ url: `${baseUrl}/og-image.png`, width: 1200, height: 630, alt: "LIKEFOOD" }],
 },
 };
}

export default async function PrivacyPage() {
 const cookieStore = await cookies();
 const locale = cookieStore.get("language")?.value === "en" ? "en" : "vi";
 const copy = PRIVACY_COPY[locale];
 const contact = await getContactInfo();

 return (
 <div className="min-h-screen bg-slate-50 pb-12">
 {/* Page header */}
 <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 max-w-[1320px] pt-4 md:pt-6">
 <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
 <Link href="/" className="hover:text-emerald-700 transition-colors">{locale === "vi" ? "Trang chủ" : "Home"}</Link>
 <span aria-hidden="true">/</span>
 <span className="font-medium text-slate-700">{copy.heroTitle}</span>
 </nav>
 <div className="flex items-start gap-3">
 <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100">
 <ShieldCheck className="h-5 w-5 text-emerald-600" />
 </div>
 <div>
 <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">{copy.heroTitle}</h1>
 <p className="text-sm md:text-base text-slate-500 mt-1 max-w-2xl">{copy.heroDesc}</p>
 </div>
 </div>
 </div>

 <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 max-w-[1320px] mt-5">
 <div className="overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-sm">

 <div className="prose prose-slate prose-sm md:prose-base max-w-4xl mx-auto p-5 md:p-8 prose-headings:tracking-tight prose-headings:font-extrabold prose-h2:text-lg md:prose-h2:text-xl prose-a:text-emerald-600">
 <p className="mb-6 text-sm md:text-base text-slate-500">
 {copy.updated} <strong>01/01/2026</strong>.
 <br />
 {copy.intro}
 </p>

 {copy.sections.map((section) => (
 <section key={section.heading}>
 <h2>{section.heading}</h2>
 {section.paragraphs.map((paragraph) => (
 <p key={paragraph}>{paragraph}</p>
 ))}
 {section.bullets && (
 <ul>
 {section.bullets.map((bullet) => (
 <li key={bullet}>{bullet}</li>
 ))}
 </ul>
 )}
 </section>
 ))}

 <div className="not-prose mt-8 space-y-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 md:p-5">
 <h3 className="text-base font-extrabold uppercase tracking-wide text-slate-800">{copy.contactTitle}</h3>
 <div className="flex items-start gap-3 text-sm text-slate-600">
 <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
 <p>{contact.address}</p>
 </div>
 <div className="flex items-center gap-3 text-sm text-slate-600">
 <Phone className="h-4 w-4 shrink-0 text-emerald-600" />
 <p>{contact.phone} ({copy.hotline})</p>
 </div>
 <div className="flex items-center gap-3 text-sm text-slate-600">
 <Mail className="h-4 w-4 shrink-0 text-emerald-600" />
 <a href={`mailto:${contact.email}`} className="transition-colors hover:text-emerald-700">{contact.email}</a>
 </div>
 </div>
 </div>
 </div>

 {/* Cross-Navigation */}
 <div className="mt-6 md:mt-8">
 <h3 className="text-lg md:text-xl font-extrabold uppercase tracking-wide text-slate-800 mb-4">{locale === "vi" ? "Chính sách liên quan" : "Related policies"}</h3>
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
 <Link href="/policies/terms" className="flex items-center gap-3 bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md hover:border-emerald-200 transition-all group">
 <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center shrink-0">
 <Scale className="w-5 h-5 text-emerald-600" />
 </div>
 <div>
 <p className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 transition-colors">{locale === "vi" ? "Điều khoản dịch vụ" : "Terms of Service"}</p>
 </div>
 </Link>
 <Link href="/policies/shipping" className="flex items-center gap-3 bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md hover:border-emerald-200 transition-all group">
 <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center shrink-0">
 <Mail className="w-5 h-5 text-emerald-600" />
 </div>
 <div>
 <p className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 transition-colors">{locale === "vi" ? "Chính sách vận chuyển" : "Shipping Policy"}</p>
 </div>
 </Link>
 <Link href="/policies/return" className="flex items-center gap-3 bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md hover:border-emerald-200 transition-all group">
 <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center shrink-0">
 <Phone className="w-5 h-5 text-emerald-600" />
 </div>
 <div>
 <p className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 transition-colors">{locale === "vi" ? "Chính sách đổi trả" : "Return Policy"}</p>
 </div>
 </Link>
 </div>
 </div>
 </div>
 </div>
 );
}

