"use client";

/**
 * LIKEFOOD - Stripe Checkout Return Page
 * After paying on Stripe hosted page, user lands here to see payment result.
 * The order is created by the webhook, so we poll for the orderId.
 */

import { useEffect, useState, useCallback, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle, XCircle, Loader2, ShoppingBag, ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { useCart } from "@/contexts/CartContext";

interface SessionStatus {
 status: string;
 customer_email: string | null;
 payment_status: string;
 orderId: number | null;
}

export default function CheckoutReturnPage() {
 const searchParams = useSearchParams();
 const router = useRouter();
 const sessionId = searchParams.get("session_id");
 const { clearCart } = useCart();

 const [sessionStatus, setSessionStatus] = useState<SessionStatus | null>(null);
 const [loading, setLoading] = useState(true);
 const [pollCount, setPollCount] = useState(0);
 const pollRef = useRef<ReturnType<typeof setTimeout> | null>(null);
 const { t } = useLanguage();

 const fetchStatus = useCallback(async () => {
 if (!sessionId) {
 setLoading(false);
 return;
 }

 try {
 const res = await fetch(`/api/checkout/session-status?session_id=${sessionId}`);
 if (res.ok) {
 const data: SessionStatus = await res.json();
 setSessionStatus(data);

 // If session is complete but order not yet created by webhook,
 // poll a few more times (webhook may take a moment)
 if (data.status === "complete" && !data.orderId && pollCount < 10) {
 pollRef.current = setTimeout(() => {
 setPollCount(prev => prev + 1);
 }, 2000);
 return; // Keep loading state — don't setLoading(false)
 }
 }
 } catch {
 // silently fail
 }
 setLoading(false);
 }, [sessionId, pollCount]);

 useEffect(() => {
 fetchStatus();
 return () => {
 if (pollRef.current) clearTimeout(pollRef.current);
 };
 }, [fetchStatus]);

 // Redirect to order-success page when payment is complete and order is created
 useEffect(() => {
 if (sessionStatus?.status === "complete" && sessionStatus.orderId) {
 clearCart();
 router.push(`/order-success?orderId=${sessionStatus.orderId}`);
 }
 }, [sessionStatus, clearCart, router]);

 // Redirect back to checkout if session is still open
 useEffect(() => {
 if (sessionStatus?.status === "open") {
 window.location.href = "/checkout";
 }
 }, [sessionStatus]);

 if (loading || (sessionStatus?.status === "complete" && !sessionStatus.orderId && pollCount < 10)) {
 return (
 <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 px-4 py-10">
 <div className="text-center">
 <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mx-auto mb-4" />
 <p className="text-sm text-slate-500">{t("checkoutReturn.verifyingPayment")}</p>
 <p className="text-xs text-slate-400 mt-2">
 {pollCount > 0
 ? t("checkoutReturn.creatingOrder")
 : t("checkoutReturn.verifyingPayment")}
 </p>
 </div>
 </div>
 );
 }

 if (!sessionId || !sessionStatus) {
 return (
 <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 px-4 py-10">
 <div className="text-center max-w-md w-full bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
 <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center mx-auto mb-3"><XCircle className="w-6 h-6 text-rose-500" /></div>
 <h1 className="text-lg font-bold text-slate-900 mb-1">{t("checkoutReturn.sessionNotFound")}</h1>
 <p className="text-sm text-slate-500 mb-5">
 {t("checkoutReturn.sessionInvalid")}
 </p>
 <Link href="/products" className="inline-flex items-center gap-2 h-10 px-4 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 transition">
 <ShoppingBag className="w-4 h-4" />
 {t("checkoutReturn.continueShopping")}
 </Link>
 </div>
 </div>
 );
 }

 // Payment successful
 if (sessionStatus.status === "complete") {
 return (
 <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 px-4 py-10">
 <div className="text-center max-w-lg w-full bg-white rounded-2xl border border-slate-100 shadow-sm p-6 md:p-8">
 {/* Success animation circle */}
 <div className="relative mx-auto mb-5 w-16 h-16">
 <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center animate-[scale-in_0.3s_ease-out]">
 <CheckCircle className="w-8 h-8 text-emerald-600" />
 </div>
 <div className="absolute inset-0 w-16 h-16 bg-emerald-200/30 rounded-full" />
 </div>

 <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 mb-2">
 {t("checkoutReturn.paymentSuccess")}
 </h1>

 <p className="text-sm text-slate-500 mb-2 leading-relaxed">
 {t("checkoutReturn.thankYou")} <strong className="text-slate-700">LIKEFOOD</strong>.
 </p>

 {sessionStatus.customer_email && (
 <p className="text-sm text-slate-500 mb-5">
 {t("checkoutReturn.emailConfirmation")}{" "}
 <strong className="text-slate-700">{sessionStatus.customer_email}</strong>
 </p>
 )}

 {sessionStatus.orderId && (
 <div className="inline-block bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 mb-6">
 <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">{t("checkoutReturn.orderNumber")}</span>
 <p className="text-sm font-bold text-slate-800 mt-1 font-mono">
 #{sessionStatus.orderId}
 </p>
 </div>
 )}

 <div className="flex flex-col sm:flex-row gap-3 justify-center">
 {sessionStatus.orderId && (
 <Link
 href={`/profile/orders/${sessionStatus.orderId}`}
 className="inline-flex items-center justify-center gap-2 h-10 px-4 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 transition shadow-sm"
 >
 {t("checkoutReturn.viewOrder")}
 <ArrowRight className="w-4 h-4" />
 </Link>
 )}
 <Link
 href="/products"
 className="inline-flex items-center justify-center gap-2 h-10 px-4 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50 transition"
 >
 <ShoppingBag className="w-4 h-4" />
 {t("checkoutReturn.continueShopping")}
 </Link>
 </div>
 </div>
 </div>
 );
 }

 // Payment failed or other status
 return (
 <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 px-4 py-10">
 <div className="text-center max-w-md w-full bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
 <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center mx-auto mb-3"><XCircle className="w-6 h-6 text-rose-500" /></div>
 <h1 className="text-lg font-bold text-slate-900 mb-1">{t("checkoutReturn.paymentIncomplete")}</h1>
 <p className="text-sm text-slate-500 mb-5">
 {t("checkoutReturn.paymentError")}
 </p>
 <Link href="/checkout" className="inline-flex items-center gap-2 h-10 px-4 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 transition">
 {t("checkoutReturn.retry")}
 </Link>
 </div>
 </div>
 );
}
