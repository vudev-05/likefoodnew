"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle, Home } from "lucide-react";
import Link from "next/link";
import { logger } from "@/lib/logger";
import { useLanguage } from "@/lib/i18n/context";

export default function Error({
 error,
 reset,
}: {
 error: Error & { digest?: string };
 reset: () => void;
}) {
 const { t } = useLanguage();

 useEffect(() => {
 logger.error("Shop error", error, { 
 context: "shop-error-boundary",
 digest: error.digest 
 });
 }, [error]);

 return (
 <div className="min-h-[60vh] flex items-center justify-center bg-slate-50 px-4 py-10">
 <div className="text-center max-w-md w-full bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
 <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
 <AlertCircle className="w-6 h-6 text-rose-500" />
 </div>
 <h1 className="text-xl md:text-2xl font-extrabold tracking-tight mb-1 text-slate-900">
 {t("errorPage.title")}
 </h1>
 <p className="text-sm text-slate-500 mb-5">
 {error.message || t("errorPage.defaultMessage")}
 </p>
 <div className="flex flex-col sm:flex-row gap-2 justify-center">
 <Button
 onClick={reset}
 className="h-10 px-4 rounded-xl bg-primary text-white hover:bg-primary/90 text-sm font-semibold"
 >
 {t("errorPage.retry")}
 </Button>
 <Link href="/">
 <Button
 variant="outline"
 className="h-10 px-4 rounded-xl border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-sm font-semibold w-full sm:w-auto"
 >
 <Home className="w-4 h-4 mr-2" />
 {t("errorPage.goHome")}
 </Button>
 </Link>
 </div>
 </div>
 </div>
 );
}
