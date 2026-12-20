/**
 * LIKEFOOD - Structured Data Component (Server Component)
 * Renders merged Organization+LocalBusiness, WebSite, BreadcrumbList,
 * and WebPage JSON-LD server-side so Google can see them in the initial HTML response.
 *
 * SEO-FIX: Merged Organization + LocalBusiness into a single entity
 * with @type array per Google best practices.
 * Added @id to BreadcrumbList so WebPage can reference it.
 */

import { DEFAULT_CONTACT } from "@/lib/contact-defaults";

const SITE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://likefood.app";
const SITE_NAME_VI = "LIKEFOOD (Like Food) - Đặc Sản Việt Nam Tại Mỹ";
const SITE_NAME_EN = "LIKEFOOD (Like Food) - Vietnamese Specialty Foods in the USA";

export default function StructuredData({ locale = "vi" }: { locale?: "vi" | "en" } = {}) {
    const isEn = locale === "en";
    const SITE_NAME = isEn ? SITE_NAME_EN : SITE_NAME_VI;
    // Merged Organization + LocalBusiness into a single entity (Google recommended)
    const organizationSchema = {
        "@context": "https://schema.org",
        "@type": ["Organization", "LocalBusiness"],
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: ["Like Food", "LIKEFOOD", "Like Food Store", "Like Food Vietnamese", "LikeFood App"],
        url: SITE_URL,
        logo: {
            "@type": "ImageObject",
            url: `${SITE_URL}/logo.png`,
        },
        image: `${SITE_URL}/og-image.png`,
        description: isEn
            ? "LIKEFOOD (Like Food) - The #1 trusted Vietnamese specialty food store in the USA. 100+ authentic Mekong Delta products: dried fish, Cà Mau dried shrimp, dried squid, dried fruit, and traditional fish sauces. Like Food — Vietnamese food you love! Fast 2-3 day delivery nationwide. FDA-quality products."
            : "LIKEFOOD (Like Food) - Cửa hàng đặc sản Việt Nam uy tín #1 tại Mỹ. 100+ sản phẩm chính gốc miền Tây: cá khô, tôm khô Cà Mau, mực khô, trái cây sấy, mắm truyền thống. Like Food — Vietnamese food you love! Giao hàng nhanh 2-3 ngày toàn nước Mỹ. Chất lượng FDA.",
        keywords: "like food, likefood, đặc sản Việt Nam, Vietnamese food USA, cá khô miền Tây, tôm khô Cà Mau, Vietnamese specialty food",
        telephone: DEFAULT_CONTACT.phone,
        email: DEFAULT_CONTACT.email,
        contactPoint: {
            "@type": "ContactPoint",
            telephone: DEFAULT_CONTACT.phone,
            email: DEFAULT_CONTACT.email,
            contactType: "customer service",
            availableLanguage: ["Vietnamese", "English"],
        },
        address: {
            "@type": "PostalAddress",
            addressLocality: "Omaha",
            addressRegion: "NE",
            postalCode: "68136",
            addressCountry: "US",
        },
        priceRange: "$$",
        currenciesAccepted: "USD",
        paymentAccepted: "Credit Card, Bank Transfer, Cash on Delivery",
        areaServed: {
            "@type": "Country",
            name: "United States",
        },
        geo: {
            "@type": "GeoCoordinates",
            latitude: 41.2149,
            longitude: -96.1249,
        },
        hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: isEn ? "Vietnamese Specialty Foods" : "Đặc sản Việt Nam",
            itemListElement: (isEn
                ? ["Mekong Delta Dried Fish", "Dried Shrimp & Squid", "Dried Fruit", "Vietnamese Spices", "Tea & Sweets"]
                : ["Cá khô miền Tây", "Tôm & Mực khô", "Trái cây sấy", "Gia vị Việt Nam", "Trà & Bánh mứt"]
            ).map((name) => ({ "@type": "OfferCatalog", name })),
        },
        openingHoursSpecification: [
            {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
                opens: "00:00",
                closes: "23:59"
            }
        ],
        sameAs: [
            "https://www.facebook.com/profile.php?id=100076170558548",
            "https://instagram.com/likefood",
            "https://www.youtube.com/@LikeFood",
            "https://www.tiktok.com/@likefood",
            "https://likefood.app",
        ],
        aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: "4.9",
            bestRating: "5",
            worstRating: "1",
            ratingCount: "156",
            reviewCount: "89",
        },
    };

    const websiteSchema = {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        inLanguage: isEn ? "en" : "vi",
        publisher: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
            "@type": "SearchAction",
            target: {
                "@type": "EntryPoint",
                urlTemplate: `${SITE_URL}/products?search={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
        },
    };

    const breadcrumbSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "@id": `${SITE_URL}/#breadcrumb`,
        itemListElement: [
            {
                "@type": "ListItem",
                position: 1,
                name: SITE_NAME,
                item: SITE_URL,
            },
        ],
    };

    const webPageSchema = {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${SITE_URL}/#webpage`,
        name: isEn
            ? "LIKEFOOD - Authentic Vietnamese Specialty Foods in the USA | Vietnamese Specialty Food USA"
            : "LIKEFOOD - Đặc Sản Việt Nam Chính Gốc Tại Mỹ | Vietnamese Specialty Food USA",
        description: isEn
            ? "LIKEFOOD - The #1 trusted Vietnamese specialty food store in the USA. 100+ authentic products: Mekong Delta dried fish, Cà Mau dried shrimp, dried squid, dried fruit, traditional fish sauces, and Vietnamese spices. Fast 2-3 day delivery nationwide. Free shipping on orders of $500 or more."
            : "LIKEFOOD - Cửa hàng đặc sản Việt Nam uy tín #1 tại Mỹ. 100+ sản phẩm chính gốc: cá khô miền Tây, tôm khô Cà Mau, mực khô, trái cây sấy, mắm truyền thống, gia vị Việt. Giao hàng nhanh 2-3 ngày toàn nước Mỹ. Miễn phí ship đơn từ $500.",
        url: SITE_URL,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#organization` },
        primaryImageOfPage: {
            "@type": "ImageObject",
            url: `${SITE_URL}/og-image.png`,
        },
        inLanguage: isEn ? "en" : "vi",
        breadcrumb: { "@id": `${SITE_URL}/#breadcrumb` },
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
                __html: JSON.stringify([organizationSchema, websiteSchema, breadcrumbSchema, webPageSchema]),
            }}
        />
    );
}
