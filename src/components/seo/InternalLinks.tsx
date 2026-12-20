/**
 * LIKEFOOD - SEO Internal Links Component (Server Component)
 * Renders keyword-rich internal links at the bottom of product pages
 * Helps Google understand site structure and pass PageRank between pages
 */

import Link from "next/link";
import { cookies } from "next/headers";

const SEO_LINKS = [
  // Blog posts — internal linking to content
  { href: "/posts", vi: "📚 Blog Đặc Sản Việt Nam", en: "📚 Vietnamese Specialty Blog" },
  { href: "/products", vi: "🛒 Tất Cả Sản Phẩm", en: "🛒 All Products" },
  { href: "/flash-sale", vi: "⚡ Flash Sale Hôm Nay", en: "⚡ Today's Flash Sale" },
  { href: "/vouchers", vi: "🎟️ Mã Giảm Giá", en: "🎟️ Discount Codes" },
  { href: "/about", vi: "📖 Về LIKEFOOD (Like Food)", en: "📖 About LIKEFOOD (Like Food)" },
  { href: "/faq", vi: "❓ Câu Hỏi Thường Gặp", en: "❓ FAQ" },
  { href: "/contact", vi: "📞 Liên Hệ", en: "📞 Contact Us" },
  { href: "/policies/shipping", vi: "🚚 Chính Sách Giao Hàng", en: "🚚 Shipping Policy" },
  { href: "/policies/return", vi: "🔄 Chính Sách Đổi Trả", en: "🔄 Return Policy" },
  { href: "/likefood-la-gi", vi: "🤔 LIKEFOOD Là Gì?", en: "🤔 What Is LIKEFOOD?" },
];

export default async function InternalLinks() {
  const isEn = (await cookies()).get("language")?.value === "en";
  return (
    <nav className="internal-links" aria-label={isEn ? "LIKEFOOD internal links" : "Liên kết nội bộ LIKEFOOD"}>
      <h3 className="internal-links__title">{isEn ? "🔗 Explore More at LIKEFOOD" : "🔗 Khám Phá Thêm Tại LIKEFOOD"}</h3>
      <div className="internal-links__grid">
        {SEO_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="internal-links__item"
            title={isEn ? link.en : link.vi}
          >
            {isEn ? link.en : link.vi}
          </Link>
        ))}
      </div>
      <style>{`
        .internal-links {
          margin-top: 3rem;
          padding: 2rem;
          background: linear-gradient(135deg, #fff7ed 0%, #fef3c7 100%);
          border-radius: 16px;
          border: 1px solid #fed7aa;
        }
        .internal-links__title {
          font-size: 1.2rem;
          font-weight: 700;
          margin: 0 0 1rem;
          color: #92400e;
        }
        .internal-links__grid {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
        }
        .internal-links__item {
          display: inline-block;
          padding: 0.5rem 1rem;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          color: #374151;
          font-size: 0.9rem;
          font-weight: 500;
          text-decoration: none;
          transition: all 0.2s;
        }
        .internal-links__item:hover {
          background: #ed712e;
          color: white;
          border-color: #ed712e;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(237,113,46,0.3);
        }
        @media (max-width: 640px) {
          .internal-links {
            padding: 1.5rem 1rem;
          }
          .internal-links__grid {
            gap: 0.5rem;
          }
          .internal-links__item {
            font-size: 0.8rem;
            padding: 0.4rem 0.75rem;
          }
        }
      `}</style>
    </nav>
  );
}
