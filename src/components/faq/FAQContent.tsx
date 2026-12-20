"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useMemo, useState, useEffect } from "react";
import { DEFAULT_CONTACT, PAYMENT_METHODS_TEXT } from "@/lib/contact-defaults";
import { AnimatePresence, motion } from "framer-motion";
import {
    Bot,
    ChevronDown,
    ChevronRight,
    HelpCircle,
    Mail,
    MessageCircle,
    Search,
} from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/context";

interface FAQItem {
    category: string;
    question: string;
    answer: string;
}

const FAQ_DATA: Record<"vi" | "en", FAQItem[]> = {
    vi: [
        {
            category: "Đặt hàng",
            question: "Tôi có thể mua hàng mà không cần tài khoản không?",
            answer:
                "Có. Bạn có thể checkout với tư cách khách vãng lai. Tuy nhiên, tài khoản sẽ giúp theo dõi đơn hàng, lưu địa chỉ, nhận voucher và dùng điểm LIKEFOOD Xu thuận tiện hơn.",
        },
        {
            category: "Đặt hàng",
            question: "Làm sao để theo dõi đơn hàng sau khi mua?",
            answer:
                "Sau khi đặt hàng thành công, bạn có thể vào Tài khoản > Đơn hàng để xem trạng thái xử lý, tiến trình giao hàng và mã vận đơn khi hệ thống đã cập nhật.",
        },
        {
            category: "Vận chuyển",
            question: "LIKEFOOD giao hàng tới khu vực nào?",
            answer:
                "LIKEFOOD phục vụ toàn nước Mỹ. Thời gian nhận hàng phụ thuộc khu vực và phương thức vận chuyển mà bạn chọn trong lúc thanh toán.",
        },
        {
            category: "Vận chuyển",
            question: "Khi nào tôi được miễn phí vận chuyển?",
            answer:
                "Đơn hàng từ $500 sẽ được miễn phí vận chuyển. Với đơn thấp hơn mốc này, phí giao hàng sẽ được tính rõ ở bước checkout theo phương thức bạn chọn.",
        },
        {
            category: "Thanh toán",
            question: "LIKEFOOD hỗ trợ những phương thức thanh toán nào?",
            answer:
                PAYMENT_METHODS_TEXT.vi,
        },
        {
            category: "Thanh toán",
            question: "Thông tin thanh toán có an toàn không?",
            answer:
                "Có. Thanh toán được xử lý qua các cổng phù hợp, đồng thời website áp dụng các lớp bảo vệ phiên, request và dữ liệu để giảm rủi ro trong quá trình giao dịch.",
        },
        {
            category: "Đổi trả",
            question: "Khi nào tôi có thể yêu cầu đổi trả hoặc hoàn tiền?",
            answer:
                "Bạn có thể gửi yêu cầu khi sản phẩm bị lỗi, giao sai hoặc không đúng mô tả. Với các đơn đủ điều kiện, yêu cầu hoàn tiền cũng có thể được gửi trực tiếp từ chi tiết đơn hàng.",
        },
        {
            category: "Sản phẩm",
            question: "Làm sao biết sản phẩm còn hàng?",
            answer:
                "Trang sản phẩm sẽ hiển thị tình trạng còn hàng hoặc biến thể khả dụng. Nếu một phiên bản hết hàng, bạn vẫn có thể xem lựa chọn khác hoặc quay lại sau khi hệ thống cập nhật tồn kho.",
        },
        {
            category: "Tài khoản",
            question: "LIKEFOOD Xu dùng để làm gì?",
            answer:
                "LIKEFOOD Xu là điểm thưởng tích lũy khi bạn tương tác và mua sắm. Bạn có thể dùng điểm ở bước thanh toán để giảm giá đơn hàng khi tài khoản đủ điều kiện.",
        },
    ],
    en: [
        {
            category: "Ordering",
            question: "Can I check out without creating an account?",
            answer:
                "Yes. Guest checkout is available. Creating an account simply makes it easier to track orders, save addresses, collect vouchers, and use reward points later.",
        },
        {
            category: "Ordering",
            question: "How do I track an order after purchase?",
            answer:
                "After placing an order, open Account > Orders to review the current status, processing timeline, and tracking code once shipping information is available.",
        },
        {
            category: "Shipping",
            question: "Where does LIKEFOOD ship?",
            answer:
                "LIKEFOOD serves customers across the United States. Delivery time depends on your destination and the shipping method selected during checkout.",
        },
        {
            category: "Shipping",
            question: "When do I qualify for free shipping?",
            answer:
                "Orders of $500 or more qualify for free shipping. For smaller orders, the checkout page will show the exact shipping cost based on the selected delivery option.",
        },
        {
            category: "Payments",
            question: "What payment methods are available?",
            answer:
                PAYMENT_METHODS_TEXT.en,
        },
        {
            category: "Payments",
            question: "Is payment information secure?",
            answer:
                "Yes. The site uses layered protections for sessions, requests, and payment handling to keep checkout safer and more reliable.",
        },
        {
            category: "Returns",
            question: "When can I request a return or refund?",
            answer:
                "You can submit a request if a product is damaged, incorrect, or not as described. Eligible paid orders may also show a refund action inside the order detail page.",
        },
        {
            category: "Products",
            question: "How can I tell if a product is in stock?",
            answer:
                "Each product page shows the available inventory state or active variants. If one option is unavailable, you can still review other variants or check back later.",
        },
        {
            category: "Account",
            question: "What are LIKEFOOD points used for?",
            answer:
                "LIKEFOOD points are reward points earned through activity and purchases. Eligible accounts can redeem points during checkout for order discounts.",
        },
    ],
};

export function FAQContent() {
    const { language } = useLanguage();
    const locale = language === "vi" ? "vi" : "en";
    const faqs = FAQ_DATA[locale];
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState<string>(faqs[0]?.category || "");
    const [expandedQuestion, setExpandedQuestion] = useState<number | null>(0);
    const [supportEmail, setSupportEmail] = useState<string>(DEFAULT_CONTACT.email);

    useEffect(() => {
        const load = async () => {
            try {
                const { getPublicSettings } = await import("@/lib/public-settings");
                const data = await getPublicSettings();
                if (data.SITE_SUPPORT_EMAIL) setSupportEmail(data.SITE_SUPPORT_EMAIL);
            } catch { /* keep default */ }
        };
        load();
    }, []);

    const filteredFaqs = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) {
            return faqs;
        }

        return faqs.filter((faq) => {
            return faq.question.toLowerCase().includes(query) || faq.answer.toLowerCase().includes(query);
        });
    }, [faqs, searchQuery]);

    const categories = useMemo(() => [...new Set(filteredFaqs.map((faq) => faq.category))], [filteredFaqs]);

    const currentCategory = categories.includes(activeCategory) ? activeCategory : categories[0] || "";
    const visibleFaqs = filteredFaqs.filter((faq) => !currentCategory || faq.category === currentCategory);

    return (
        <div className="min-h-screen bg-slate-50 pt-4 md:pt-6 pb-12">
            <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6 md:space-y-8">
                <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 -mb-3 md:-mb-5">
                    <Link href="/" className="hover:text-emerald-700 transition-colors">{locale === "vi" ? "Trang chủ" : "Home"}</Link>
                    <ChevronRight className="h-3 w-3" />
                    <span className="font-medium text-slate-700">FAQ</span>
                </nav>
                <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                    <div className="grid gap-5 p-5 md:p-6 lg:grid-cols-[1.4fr_0.9fr]">
                        <div className="space-y-3">
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                                <HelpCircle className="h-3.5 w-3.5" />
                                {locale === "vi" ? "Trung tâm hỗ trợ" : "Support hub"}
                            </div>
                            <div className="space-y-1">
                                <h1 className="max-w-3xl text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
                                    {locale === "vi" ? "Câu hỏi thường gặp được sắp lại rõ ràng hơn" : "Frequently asked questions, organized to be easier to scan"}
                                </h1>
                                <p className="max-w-2xl text-sm md:text-base leading-relaxed text-slate-500">
                                    {locale === "vi"
                                        ? "Từ vận chuyển, thanh toán đến theo dõi đơn hàng, mọi câu trả lời quan trọng đều được gom lại theo chủ đề để bạn tìm nhanh hơn."
                                        : "From shipping and payment to order tracking, the most important answers are grouped by topic so you can find them faster."}
                                </p>
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                            {[
                                {
                                    title: locale === "vi" ? "Tra cứu nhanh" : "Fast lookup",
                                    text: locale === "vi" ? "Tìm câu trả lời theo từ khóa hoặc theo nhóm vấn đề." : "Search by keyword or browse by topic.",
                                },
                                {
                                    title: locale === "vi" ? "Có hỗ trợ trực tiếp" : "Live support",
                                    text: locale === "vi" ? "Nếu chưa thấy câu trả lời, nhấn nút chat ở góc phải để được hỗ trợ nhanh." : "If you still need help, click the chat button in the corner for quick support.",
                                },
                                {
                                    title: locale === "vi" ? "Ưu tiên rõ ràng" : "Clear next step",
                                    text: locale === "vi" ? "Mỗi câu trả lời đều hướng bạn đến thao tác hoặc trang phù hợp." : "Each answer points you toward the right next action.",
                                },
                            ].map((item) => (
                                <div key={item.title} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">{item.title}</p>
                                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="grid gap-4 lg:gap-6 lg:grid-cols-[240px_1fr]">
                    <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
                        <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                {locale === "vi" ? "Tìm nhanh" : "Quick search"}
                            </label>
                            <div className="relative mt-2">
                                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(event) => setSearchQuery(event.target.value)}
                                    placeholder={locale === "vi" ? "Ví dụ: freeship, hoàn tiền, COD" : "Example: shipping, refund, COD"}
                                    className="w-full h-10 rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                {locale === "vi" ? "Danh mục" : "Categories"}
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:gap-1.5">
                                {categories.map((category) => (
                                    <button
                                        key={category}
                                        onClick={() => {
                                            setActiveCategory(category);
                                            setExpandedQuestion(0);
                                        }}
                                        className={[
                                            "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition lg:justify-start lg:rounded-xl lg:px-3 lg:py-2 lg:text-left",
                                            currentCategory === category
                                                ? "border-emerald-600 bg-emerald-600 text-white"
                                                : "border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:text-emerald-700",
                                        ].join(" ")}
                                    >
                                        {category}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </aside>

                    <div className="space-y-3">
                        {visibleFaqs.length === 0 ? (
                            <div className="rounded-2xl border border-slate-100 bg-white px-6 py-10 text-center shadow-sm">
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100">
                                    <HelpCircle className="h-6 w-6 text-slate-400" />
                                </div>
                                <h2 className="mt-3 text-base font-bold text-slate-900">
                                    {locale === "vi" ? "Chưa tìm thấy câu trả lời phù hợp" : "No matching answer found"}
                                </h2>
                                <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500">
                                    {locale === "vi"
                                        ? "Bạn thử đổi từ khóa khác hoặc liên hệ trực tiếp để được hỗ trợ cụ thể hơn."
                                        : "Try another keyword or contact us directly for more specific help."}
                                </p>
                            </div>
                        ) : (
                            visibleFaqs.map((faq, index) => (
                                <FAQItemCard
                                    key={`${faq.category}-${faq.question}`}
                                    faq={faq}
                                    isOpen={expandedQuestion === index}
                                    onToggle={() => setExpandedQuestion(expandedQuestion === index ? null : index)}
                                />
                            ))
                        )}

                        <div className="grid gap-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 p-5 md:p-6 text-white shadow-sm lg:grid-cols-[1fr_auto] lg:items-center">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
                                    {locale === "vi" ? "Cần hỗ trợ thêm" : "Need more help"}
                                </p>
                                <h2 className="mt-1 text-lg md:text-xl font-extrabold tracking-tight">
                                    {locale === "vi" ? "Vẫn chưa tìm được câu trả lời?" : "Still haven't found your answer?"}
                                </h2>
                                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-emerald-50">
                                    {locale === "vi"
                                        ? "FAQ phù hợp khi bạn cần câu trả lời chuẩn hóa. Nếu nhu cầu của bạn cụ thể hơn, hãy nhấn nút chat ở góc màn hình hoặc vào trang liên hệ."
                                        : "FAQ works best for standard questions. For more specific help, click the chat button in the corner or go to the contact page."}
                                </p>
                            </div>
                            <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                                <Link
                                    href="/contact"
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
                                >
                                    <MessageCircle className="h-4 w-4" />
                                    {locale === "vi" ? "Liên hệ hỗ trợ" : "Contact support"}
                                </Link>
                                <a
                                    href={`mailto:${supportEmail}`}
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/30 px-4 text-sm font-semibold text-white transition hover:bg-white/10"
                                >
                                    <Mail className="h-4 w-4" />
                                    Email
                                </a>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

function FAQItemCard({
    faq,
    isOpen,
    onToggle,
}: {
    faq: FAQItem;
    isOpen: boolean;
    onToggle: () => void;
}) {
    return (
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <button
                onClick={onToggle}
                aria-expanded={isOpen}
                className="flex w-full items-start justify-between gap-4 px-4 py-4 text-left transition hover:bg-slate-50 md:px-5"
            >
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">{faq.category}</p>
                    <h3 className="mt-1 text-sm md:text-base font-bold text-slate-900">{faq.question}</h3>
                </div>
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-500">
                    {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </span>
            </button>
            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                    >
                        <div className="border-t border-slate-100 px-4 py-4 text-sm leading-relaxed text-slate-600 md:px-5">
                            <div className="flex gap-3 rounded-xl bg-slate-50 p-3.5">
                                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-emerald-600 shadow-sm">
                                    <Bot className="h-4 w-4" />
                                </div>
                                <p>{faq.answer}</p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
