import SidebarCategories from "@/components/navbar/SidebarCategories";
import BannerCarousel from "@/components/home/BannerCarousel";
import PromoBanners from "@/components/home/PromoBanners";
import FlashSaleSection from "@/components/home/FlashSaleSection";
import RecommendedProductsSection from "@/components/home/RecommendedProductsSection";
import FeaturedProductsSection from "@/components/home/FeaturedProductsSection";
import CustomerReviews from "@/components/shared/CustomerReviews";
import HomeNewsSection from "@/components/home/HomeNewsSection";
import ScrollReveal from "@/components/shared/ScrollReveal";

import { OrganizationJsonLd, WebSiteJsonLd } from "@/components/seo/JsonLd";
import type { Metadata } from "next";
import { getServerLanguage, tr } from "@/lib/i18n/server";

export const metadata: Metadata = {
   alternates: { canonical: "/" },
};

export default async function Home() {
   const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://likefood.app";
   const lang = await getServerLanguage();

   return (
      <div className="min-h-screen bg-slate-50 pb-12 overflow-x-hidden">
         <h1 className="sr-only">
            {tr(lang, "LIKEFOOD - Đặc sản Việt Nam chính gốc tại Mỹ", "LIKEFOOD - Authentic Vietnamese specialty foods in the USA")}
         </h1>
         {/* SEO-001: Structured Data for Google Rich Snippets */}
         <OrganizationJsonLd url={baseUrl} />
         <WebSiteJsonLd url={baseUrl} />
         
         {/* HEADER ALIGNMENT GRID: This grid aligns with the Navbar's max-w container */}
         <section className="w-full px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto pb-4">
            <div className="flex gap-4 items-stretch">
               {/* Left Sidebar (fixed width matching navbar category btn) */}
               <div className="hidden md:flex w-[240px] xl:w-[260px] flex-shrink-0 self-stretch">
                  <div className="w-full h-full">
                     <SidebarCategories />
                  </div>
               </div>

               {/* Right Banner Area - Carousel & Promos */}
               <div className="flex-1 min-w-0 grid grid-cols-1 lg:grid-cols-[2.8fr_1fr] gap-4">
                  {/* Main Carousel Banner */}
                  <div className="w-full h-full">
                     <BannerCarousel />
                  </div>
                  {/* Smaller Side Banners */}
                  <div className="hidden lg:block w-full h-full">
                     <PromoBanners />
                  </div>
               </div>
            </div>
         </section>

         <FlashSaleSection />

         <RecommendedProductsSection />

         <FeaturedProductsSection />

         <ScrollReveal>
            <CustomerReviews />
         </ScrollReveal>

         <ScrollReveal>
            <HomeNewsSection />
         </ScrollReveal>
      </div>
   );
}
