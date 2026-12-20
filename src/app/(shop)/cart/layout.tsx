import { Metadata } from "next";
import { cookies } from "next/headers";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://likefood.app";

export async function generateMetadata(): Promise<Metadata> {
 const cookieStore = await cookies();
 const isEn = cookieStore.get("language")?.value === "en";

 return {
 title: isEn ? "Cart" : "Giỏ hàng",
 description: isEn ? "Your shopping cart at LIKEFOOD" : "Giỏ hàng của bạn tại LIKEFOOD",
 alternates: {
 canonical: "/cart",
 },
 robots: {
 index: false,
 },
 openGraph: {
 title: isEn ? "Cart | LIKEFOOD" : "Giỏ hàng | LIKEFOOD",
 description: isEn ? "Your shopping cart at LIKEFOOD" : "Giỏ hàng của bạn tại LIKEFOOD",
 type: "website",
 locale: isEn ? "en_US" : "vi_VN",
 alternateLocale: isEn ? "vi_VN" : "en_US",
 url: `${BASE_URL}/cart`,
 images: [{ url: `${BASE_URL}/og-image.png`, width: 1200, height: 630, alt: "LIKEFOOD" }],
 },
 };
}

export default function CartLayout({ children }: { children: React.ReactNode }) {
 return <>{children}</>;
}
