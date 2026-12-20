"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Truck, Tag } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

export default function PromoBanners() {
  const { isVietnamese } = useLanguage();
  return (
    <div className="flex flex-col gap-4 h-full w-full">
      {/* Promo 1 */}
      <Link
        href="/flash-sale"
        className="relative flex-1 rounded-xl overflow-hidden shadow-sm group block h-full"
      >
        <div className="absolute inset-0">
          <Image
            src="/traicaysay.jpeg"
            alt={isVietnamese ? "Khuyến mãi miễn phí vận chuyển" : "Free shipping promotion"}
            fill
            sizes="(max-width: 1023px) 1px, 22vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/80 to-emerald-800/40" />
        </div>
        <div className="relative h-full flex flex-col justify-center p-5 sm:p-6 text-white z-10">
          <div className="flex items-center gap-2 mb-2 opacity-90">
            <Truck className="w-5 h-5 text-emerald-300" />
            <span className="text-sm font-medium uppercase tracking-wider text-emerald-300">{isVietnamese ? "Giao Hàng Siêu Tốc" : "Express Delivery"}</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold leading-tight mb-2">{isVietnamese ? "Miễn Phí Vận Chuyển" : "Free Shipping"}</h3>
          <p className="text-sm opacity-90 mb-4 max-w-[200px]">{isVietnamese ? "Cho mọi đơn hàng từ $500 trên toàn nước Mỹ." : "On all orders $500+ anywhere in the USA."}</p>
          <div className="mt-auto inline-flex items-center gap-2 text-sm font-semibold hover:text-emerald-300 transition-colors">
            {isVietnamese ? "Mua sắm ngay" : "Shop now"} <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </Link>

      {/* Promo 2 */}
      <Link
        href="/vouchers"
        className="relative flex-1 rounded-xl overflow-hidden shadow-sm group block h-full"
      >
        <div className="absolute inset-0">
          <Image
            src="/cakho.jpeg"
            alt={isVietnamese ? "Voucher giảm giá" : "Discount voucher"}
            fill
            sizes="(max-width: 1023px) 1px, 22vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-orange-900/80 to-amber-800/40" />
        </div>
        <div className="relative h-full flex flex-col justify-center p-5 sm:p-6 text-white z-10">
          <div className="flex items-center gap-2 mb-2 opacity-90">
            <Tag className="w-5 h-5 text-amber-300" />
            <span className="text-sm font-medium uppercase tracking-wider text-amber-300">{isVietnamese ? "Ưu Đãi Đặc Biệt" : "Special Offer"}</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold leading-tight mb-2">{isVietnamese ? "Giảm Đến 20%" : "Up to 20% Off"}</h3>
          <p className="text-sm opacity-90 mb-4 max-w-[200px]">{isVietnamese ? "Áp dụng cho hải sản khô và các loại mắm." : "On dried seafood and fermented fish sauces."}</p>
          <div className="mt-auto inline-flex items-center gap-2 text-sm font-semibold hover:text-amber-300 transition-colors">
            {isVietnamese ? "Lấy mã ngay" : "Get the code"} <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </Link>
    </div>
  );
}
