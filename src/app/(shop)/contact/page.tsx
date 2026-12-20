"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Send, Loader2, CheckCircle2, Clock, Facebook, Instagram, ChevronRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { logger } from "@/lib/logger";
import { CaptchaField } from "@/components/auth/CaptchaField";
import { useLanguage } from "@/lib/i18n/context";
import { DEFAULT_CONTACT, telHref } from "@/lib/contact-defaults";

const baseContactInfo = [
 {
 icon: Phone,
 title: "Điện thoại",
 value: DEFAULT_CONTACT.phone,
 link: telHref(DEFAULT_CONTACT.phone),
 color: "bg-sky-50 text-sky-600",
 key: "SITE_SUPPORT_PHONE",
 },
 {
 icon: Mail,
 title: "Email",
 value: DEFAULT_CONTACT.email,
 link: `mailto:${DEFAULT_CONTACT.email}`,
 color: "bg-emerald-50 text-emerald-600",
 key: "SITE_SUPPORT_EMAIL",
 },
 {
 icon: MapPin,
 title: "Địa chỉ",
 value: DEFAULT_CONTACT.address,
 link: "#map",
 color: "bg-amber-50 text-amber-600",
 key: "SITE_ADDRESS",
 },
 {
 icon: Clock,
 title: "Giờ làm việc",
 value: "24/7 - Luôn sẵn sàng hỗ trợ",
 link: null,
 color: "bg-violet-50 text-violet-600",
 key: "STAT_SUPPORT_TEXT",
 },
];

const socialLinks = [
 { name: "Facebook", icon: Facebook, href: "https://www.facebook.com/profile.php?id=100076170558548", color: "bg-blue-600", key: "FACEBOOK_URL" },
 { name: "Instagram", icon: Instagram, href: "https://instagram.com/likefood", color: "bg-gradient-to-br from-fuchsia-600 to-pink-500", key: "INSTAGRAM_URL" },
];

export default function ContactPage() {
 const { t, isVietnamese } = useLanguage();
 const [isSubmitting, setIsSubmitting] = useState(false);
 const [isSuccess, setIsSuccess] = useState(false);
 const [contactData, setContactData] = useState(baseContactInfo);
 const [formData, setFormData] = useState({
 name: "",
 email: "",
 phone: "",
 subject: "",
 message: "",
 });
 const [isCaptchaValid, setIsCaptchaValid] = useState(false);
 const [turnstileToken, setTurnstileToken] = useState("");
 const [dynamicSocialLinks, setDynamicSocialLinks] = useState(socialLinks);
 const [dynamicAddress, setDynamicAddress] = useState<string>(DEFAULT_CONTACT.address);

 const localizedContactInfo = [
 {
 ...contactData[0],
 title: t("contact.phone"),
 },
 {
 ...contactData[1],
 title: t("contact.email"),
 },
 {
 ...contactData[2],
 title: t("contact.address"),
 },
 {
 ...contactData[3],
 title: t("contact.workingHours"),
 value: contactData[3]?.value === baseContactInfo[3].value ? t("contact.workingHoursValue") : contactData[3]?.value,
 },
 ];

 const localizedFaqs = [
 { question: t("contact.faq1Q"), answer: t("contact.faq1A") },
 { question: t("contact.faq2Q"), answer: t("contact.faq2A") },
 { question: t("contact.faq3Q"), answer: t("contact.faq3A") },
 ];

 useEffect(() => {
 const loadSettings = async () => {
 try {
 const res = await fetch("/api/public/settings");
 if (!res.ok) return;
 const data = await res.json();
 setContactData(
 baseContactInfo.map((info) => {
 const raw = (!isVietnamese && data[`${info.key}_EN`]) || data[info.key];
 if (!raw) return info;
 if (info.key === "SITE_SUPPORT_PHONE") {
 const tel = raw.replace(/[^0-9+]/g, "");
 return { ...info, value: raw, link: `tel:${tel}` };
 }
 if (info.key === "SITE_SUPPORT_EMAIL") {
 return { ...info, value: raw, link: `mailto:${raw}` };
 }
 return { ...info, value: raw };
 })
 );
 // Update social links dynamically
 setDynamicSocialLinks(
 socialLinks.map((link) => {
 const url = data[link.key];
 return url ? { ...link, href: url } : link;
 }).filter(link => link.href)
 );
 // Update address for map
 if (data.SITE_ADDRESS) {
 setDynamicAddress(data.SITE_ADDRESS);
 }
 } catch {
 // ignore
 }
 };
 loadSettings();
 }, [isVietnamese]);

 const handleSubmit = async (e: React.FormEvent) => {
 e.preventDefault();
 setIsSubmitting(true);
 setIsSuccess(false);

 try {
 const res = await fetch("/api/contact", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ ...formData, turnstileToken }),
 });

 const data = await res.json();

 if (res.ok) {
 setIsSuccess(true);
 setFormData({
 name: "",
 email: "",
 phone: "",
 subject: "",
 message: "",
 });
 setTimeout(() => setIsSuccess(false), 5000);
 } else {
 toast.error(data.error || (isVietnamese ? "Đã có lỗi xảy ra. Vui lòng thử lại." : "An error occurred. Please try again."));
 }
 } catch (error) {
 logger.error("Contact form error", error as Error, { context: 'contact-page' });
 toast.error(isVietnamese ? "Không thể gửi tin nhắn. Vui lòng thử lại sau." : "Unable to send message. Please try again later.");
 } finally {
 setIsSubmitting(false);
 }
 };

 return (
 <>

      <div className="min-h-screen bg-slate-50 pb-12">
 {/* Page header */}
 <section>
 <div className="w-full px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto pt-4 md:pt-6">
 <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
 <Link href="/" className="hover:text-emerald-700 transition-colors">{isVietnamese ? "Trang chủ" : "Home"}</Link>
 <ChevronRight className="w-3 h-3" />
 <span className="font-medium text-slate-700">{t("contact.title")}</span>
 </nav>
 <motion.div
 initial={{ opacity: 0, y: 12 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.4 }}
 className="max-w-3xl"
 >
 <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full mb-2">
 <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
 <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">{t("contact.title")}</span>
 </div>
 <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
 {t("contact.subtitle").split(" ").slice(0, -2).join(" ")} <span className="text-emerald-600">{t("contact.subtitle").split(" ").slice(-2).join(" ")}</span>
 </h1>
 <p className="text-sm md:text-base text-slate-500 mt-1">
 {t("contact.description")}
 </p>
 </motion.div>
 </div>
 </section>

 {/* Contact Cards */}
 <section className="mt-5 md:mt-6">
 <div className="w-full px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto">
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
 {localizedContactInfo.map((info, index) => (
 <motion.a
 key={info.key}
 href={info.link || undefined}
 initial={{ opacity: 0, y: 12 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ delay: Math.min(index * 0.04, 0.3) }}
 className={`block bg-white border border-slate-100 rounded-2xl p-4 md:p-5 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all group ${info.link ? 'cursor-pointer' : ''}`}
 >
 <div className={`w-10 h-10 rounded-xl ${info.color} flex items-center justify-center mb-3`}>
 <info.icon className="w-5 h-5" />
 </div>
 <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">{info.title}</div>
 <div className="text-sm font-bold text-slate-900 leading-snug break-words">{info.value}</div>
 </motion.a>
 ))}
 </div>
 </div>
 </section>

 {/* Main Content */}
 <section className="mt-6 md:mt-8">
 <div className="w-full px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto">
 <div className="grid lg:grid-cols-5 gap-4 lg:gap-6">
 {/* Contact Form */}
 <div className="lg:col-span-3">
 <motion.div
 initial={{ opacity: 0, x: -12 }}
 animate={{ opacity: 1, x: 0 }}
 className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5 md:p-6"
 >
 <h2 className="text-lg md:text-xl font-extrabold uppercase tracking-wide text-slate-800 mb-1">
 {t("contact.sendMessage")}
 </h2>
 <p className="text-sm text-slate-500 mb-5">
 {t("contact.sendMessageDesc")}
 </p>

 {isSuccess && (
 <motion.div
 initial={{ opacity: 0, y: -10 }}
 animate={{ opacity: 1, y: 0 }}
 className="mb-5 p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-3"
 >
 <div className="w-9 h-9 bg-emerald-600 rounded-full flex items-center justify-center flex-shrink-0">
 <CheckCircle2 className="w-5 h-5 text-white" />
 </div>
 <div>
 <p className="text-emerald-700 font-bold">{t("contact.successTitle")}</p>
 <p className="text-emerald-600 text-sm">{t("contact.successDesc")}</p>
 </div>
 </motion.div>
 )}

 <form onSubmit={handleSubmit} className="space-y-4">
 <div className="grid sm:grid-cols-2 gap-4">
 <div className="space-y-1.5">
 <label htmlFor="contact-name" className="text-xs font-semibold text-slate-600">
 {t("contact.fullName")} *
 </label>
 <input
 id="contact-name"
 type="text"
 required
 value={formData.name}
 onChange={(e) => setFormData({ ...formData, name: e.target.value })}
 className="w-full h-10 bg-white border border-slate-200 rounded-xl px-3.5 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all text-sm"
 placeholder={isVietnamese ? "Nguyễn Văn A" : "John Doe"}
 />
 </div>

 <div className="space-y-1.5">
 <label htmlFor="contact-email" className="text-xs font-semibold text-slate-600">
 {t("contact.email")} *
 </label>
 <input
 id="contact-email"
 type="email"
 required
 value={formData.email}
 onChange={(e) => setFormData({ ...formData, email: e.target.value })}
 className="w-full h-10 bg-white border border-slate-200 rounded-xl px-3.5 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all text-sm"
 placeholder="email@example.com"
 />
 </div>
 </div>

 <div className="grid sm:grid-cols-2 gap-4">
 <div className="space-y-1.5">
 <label htmlFor="contact-phone" className="text-xs font-semibold text-slate-600">
 {t("contact.phoneNumber")}
 </label>
 <input
 id="contact-phone"
 type="tel"
 value={formData.phone}
 onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
 className="w-full h-10 bg-white border border-slate-200 rounded-xl px-3.5 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all text-sm"
 placeholder="+1 (555) 123-4567"
 />
 </div>

 <div className="space-y-1.5">
 <label htmlFor="contact-subject" className="text-xs font-semibold text-slate-600">
 {t("contact.subject")} *
 </label>
 <input
 id="contact-subject"
 type="text"
 required
 value={formData.subject}
 onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
 className="w-full h-10 bg-white border border-slate-200 rounded-xl px-3.5 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all text-sm"
 placeholder={isVietnamese ? "Câu hỏi về sản phẩm" : "Question about product"}
 />
 </div>
 </div>

 <div className="space-y-1.5">
 <label htmlFor="contact-message" className="text-xs font-semibold text-slate-600">
 {t("contact.message")} *
 </label>
 <textarea
 id="contact-message"
 required
 rows={5}
 value={formData.message}
 onChange={(e) => setFormData({ ...formData, message: e.target.value })}
 className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all text-sm resize-none"
 placeholder={t("contact.messagePlaceholder")}
 />
 </div>

 <motion.button
 type="submit"
 disabled={isSubmitting || !isCaptchaValid}
 whileTap={{ scale: 0.99 }}
 className="w-full sm:w-auto h-11 px-6 rounded-xl bg-primary text-white text-base font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
 >
 {isSubmitting ? (
 <>
 <Loader2 className="w-4 h-4 animate-spin" />
 {t("contact.sending")}
 </>
 ) : (
 <>
 <Send className="w-4 h-4" />
 {t("contact.sendBtn")}
 </>
 )}
 </motion.button>
 <div className="pt-1">
 <CaptchaField onToken={setTurnstileToken} onValidChange={setIsCaptchaValid} />
 </div>
 </form>
 </motion.div>
 </div>

 {/* Sidebar */}
 <div className="lg:col-span-2 space-y-4">
 {/* Map */}
 <motion.div
 initial={{ opacity: 0, x: 12 }}
 animate={{ opacity: 1, x: 0 }}
 id="map"
 className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden"
 >
 <iframe
 src={`https://www.google.com/maps?q=${encodeURIComponent(dynamicAddress)}&output=embed`}
 title={isVietnamese ? "Bản đồ văn phòng LIKEFOOD" : "LIKEFOOD office map"}
 width="100%"
 height="260"
 style={{ border: 0 }}
 allowFullScreen
 loading="lazy"
 referrerPolicy="no-referrer-when-downgrade"
 className="w-full"
 />
 <div className="p-4">
 <p className="text-sm font-semibold text-slate-800 flex items-start gap-2">
 <MapPin className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
 {dynamicAddress}
 </p>
 </div>
 </motion.div>

 {/* Social Links */}
 <motion.div
 initial={{ opacity: 0, x: 12 }}
 animate={{ opacity: 1, x: 0 }}
 transition={{ delay: 0.1 }}
 className="bg-white border border-slate-100 rounded-2xl shadow-sm p-4 md:p-5"
 >
 <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">{t("contact.connectWithUs")}</h3>
 <div className="flex gap-3">
 {dynamicSocialLinks.map((social) => (
 <a
 key={social.name}
 href={social.href}
 target="_blank"
 rel="noopener noreferrer"
 aria-label={social.name}
 className={`w-10 h-10 ${social.color} rounded-xl flex items-center justify-center text-white hover:opacity-90 transition-opacity`}
 >
 <social.icon className="w-4 h-4" />
 </a>
 ))}
 </div>
 </motion.div>

 {/* FAQ */}
 <motion.div
 initial={{ opacity: 0, x: 12 }}
 animate={{ opacity: 1, x: 0 }}
 transition={{ delay: 0.2 }}
 className="bg-white border border-slate-100 rounded-2xl shadow-sm p-4 md:p-5"
 >
 <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">{t("contact.faqTitle")}</h3>
 <div className="space-y-2">
 {localizedFaqs.map((faq, index) => (
 <div key={index} className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
 <h4 className="text-sm font-bold text-slate-900 mb-1">{faq.question}</h4>
 <p className="text-xs text-slate-500">{faq.answer}</p>
 </div>
 ))}
 </div>
 <Link href="/policies/shipping" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
 {t("contact.seeMorePolicies")}
 <ChevronRight className="w-4 h-4" />
 </Link>
 </motion.div>
 </div>
 </div>
 </div>
 </section>
 </div>
 
      </>);
}
