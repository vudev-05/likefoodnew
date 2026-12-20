/**
 * LIKEFOOD - FAQ Schema SEO Component (Server Component)
 * Renders FAQPage JSON-LD for Google Rich Results
 * Targets: "like food", "likefood", "đặc sản Việt Nam tại Mỹ"
 */

import { DEFAULT_CONTACT, PAYMENT_METHODS_TEXT } from "@/lib/contact-defaults";

const SITE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://likefood.app";

const FAQ_ITEMS_VI = [
  {
    question: "LIKEFOOD (Like Food) là gì?",
    answer: "LIKEFOOD (Like Food) là cửa hàng đặc sản Việt Nam uy tín #1 tại Mỹ. Chuyên cung cấp 100+ sản phẩm chính gốc từ Việt Nam: cá khô miền Tây, tôm khô Cà Mau, mực khô, trái cây sấy, mắm truyền thống, gia vị Việt. Giao hàng nhanh 2-3 ngày toàn nước Mỹ. Website: likefood.app",
  },
  {
    question: "Mua đặc sản Việt Nam ở đâu tại Mỹ?",
    answer: "Bạn có thể mua đặc sản Việt Nam chính gốc tại LIKEFOOD (likefood.app). LIKEFOOD ship toàn nước Mỹ trong 2-3 ngày, miễn phí ship đơn từ $500. Sản phẩm đảm bảo chất lượng FDA, đóng gói cẩn thận. Đặt hàng online 24/7 tại likefood.app.",
  },
  {
    question: "LIKEFOOD có ship toàn nước Mỹ không?",
    answer: "Có! LIKEFOOD giao hàng toàn bộ 50 tiểu bang nước Mỹ. Thời gian giao hàng 2-3 ngày làm việc. Miễn phí vận chuyển cho đơn hàng từ $500. Bạn có thể theo dõi đơn hàng real-time trên likefood.app.",
  },
  {
    question: "Các sản phẩm đặc sản Việt Nam bán chạy nhất tại LIKEFOOD là gì?",
    answer: "Top sản phẩm bán chạy tại LIKEFOOD gồm: cá khô miền Tây (khô cá lóc, khô cá sặc, khô cá tra), tôm khô Cà Mau nguyên con, mực khô, khô bò miếng, nước mắm Phú Quốc, trái cây sấy (xoài sấy, mít sấy), và các combo quà biếu đặc sản. Tất cả sản phẩm đều chính gốc từ Việt Nam.",
  },
  {
    question: "LIKEFOOD có chấp nhận thanh toán gì?",
    answer: `LIKEFOOD chấp nhận: ${PAYMENT_METHODS_TEXT.vi}`,
  },
  {
    question: "Làm sao để liên hệ LIKEFOOD?",
    answer: `Bạn có thể liên hệ LIKEFOOD qua: Điện thoại ${DEFAULT_CONTACT.phone}, Email ${DEFAULT_CONTACT.email}, hoặc chat trực tiếp với AI trợ lý trên website likefood.app. LIKEFOOD hỗ trợ cả Tiếng Việt và Tiếng Anh, hoạt động 24/7.`,
  },
  {
    question: "Chất lượng sản phẩm LIKEFOOD có đảm bảo không?",
    answer: "Tất cả sản phẩm LIKEFOOD đều đạt tiêu chuẩn FDA (Food and Drug Administration) của Mỹ. Sản phẩm được kiểm tra chất lượng nghiêm ngặt, đóng gói hút chân không, và vận chuyển trong điều kiện bảo quản tối ưu. LIKEFOOD cam kết hoàn tiền 100% nếu sản phẩm không đạt chất lượng.",
  },
  {
    question: "LIKEFOOD có chương trình giảm giá không?",
    answer: "Có! LIKEFOOD thường xuyên có Flash Sale giảm giá đến 50%, mã Voucher giảm giá, và combo ưu đãi. Bạn có thể truy cập likefood.app/flash-sale để xem các deal hot nhất. Đăng ký tài khoản để nhận thông báo khuyến mãi đầu tiên.",
  },
];

const FAQ_ITEMS_EN = [
  {
    question: "What is LIKEFOOD (Like Food)?",
    answer: "LIKEFOOD (Like Food) is the #1 trusted Vietnamese specialty food store in the USA. We offer 100+ authentic products from Vietnam: Mekong Delta dried fish, Cà Mau dried shrimp, dried squid, dried fruit, traditional fish sauces, and Vietnamese spices. Fast 2-3 day delivery across the USA. Website: likefood.app",
  },
  {
    question: "Where can I buy Vietnamese specialty foods in the USA?",
    answer: "You can buy authentic Vietnamese specialty foods at LIKEFOOD (likefood.app). LIKEFOOD ships nationwide in 2-3 days, with free shipping on orders of $500 or more. Products meet FDA quality standards and are carefully packed. Order online 24/7 at likefood.app.",
  },
  {
    question: "Does LIKEFOOD ship across the USA?",
    answer: "Yes! LIKEFOOD delivers to all 50 U.S. states. Delivery takes 2-3 business days. Shipping is free on orders of $500 or more. You can track your order in real time on likefood.app.",
  },
  {
    question: "What are LIKEFOOD's best-selling Vietnamese specialty products?",
    answer: "LIKEFOOD's best sellers include Mekong Delta dried fish (dried snakehead, dried gourami, dried pangasius), whole Cà Mau dried shrimp, dried squid, beef jerky, Phú Quốc fish sauce, dried fruit (dried mango, dried jackfruit), and specialty gift bundles. All products are authentically sourced from Vietnam.",
  },
  {
    question: "What payment methods does LIKEFOOD accept?",
    answer: `LIKEFOOD accepts: ${PAYMENT_METHODS_TEXT.en}`,
  },
  {
    question: "How can I contact LIKEFOOD?",
    answer: `You can reach LIKEFOOD by phone at ${DEFAULT_CONTACT.phone}, by email at ${DEFAULT_CONTACT.email}, or by chatting with the AI assistant on likefood.app. LIKEFOOD supports both Vietnamese and English and is available 24/7.`,
  },
  {
    question: "Is LIKEFOOD product quality guaranteed?",
    answer: "All LIKEFOOD products meet U.S. FDA (Food and Drug Administration) standards. Products go through strict quality checks, are vacuum-sealed, and are shipped under optimal storage conditions. LIKEFOOD offers a 100% refund if a product does not meet quality standards.",
  },
  {
    question: "Does LIKEFOOD offer discounts?",
    answer: "Yes! LIKEFOOD regularly runs Flash Sales with up to 50% off, discount vouchers, and bundle deals. Visit likefood.app/flash-sale for the hottest deals. Create an account to be the first to hear about promotions.",
  },
];

interface FAQSchemaProps {
  /** "en" renders the English FAQ; anything else renders Vietnamese. */
  locale?: "vi" | "en";
}

export default function FAQSchema({ locale = "vi" }: FAQSchemaProps) {
  const items = locale === "en" ? FAQ_ITEMS_EN : FAQ_ITEMS_VI;
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    inLanguage: locale === "en" ? "en-US" : "vi-VN",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
    />
  );
}
