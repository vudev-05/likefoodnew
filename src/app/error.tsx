"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import { useEffect } from 'react'
import Link from 'next/link'
import { logger } from '@/lib/logger'
import { useLanguage } from '@/lib/i18n/context'

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    const { isVietnamese } = useLanguage()
    useEffect(() => {
        logger.error('Root error boundary', error, { context: 'root-error', digest: error.digest })
    }, [error])

    return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-10 text-center bg-slate-50">
            <div className="w-full max-w-md bg-white border border-slate-100 rounded-2xl shadow-sm p-5 md:p-6 flex flex-col items-center">
            <div className="w-12 h-12 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>
            </div>
            <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 mb-1">{isVietnamese ? "Đã có lỗi xảy ra!" : "Something went wrong!"}</h2>
            <p className="text-sm text-slate-500 mb-5">
                {isVietnamese ? "Rất tiếc, hệ thống gặp sự cố ngoài ý muốn. Vui lòng thử lại hoặc liên hệ với chúng tôi nếu tình trạng này tiếp diễn." : "Sorry, an unexpected error occurred. Please try again or contact us if the problem persists."}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
                <button
                    onClick={() => reset()}
                    className="h-10 px-4 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 transition-colors"
                >
                    {isVietnamese ? "Thử lại ngay" : "Try again"}
                </button>
                <Link
                    href="/"
                    className="h-10 px-4 inline-flex items-center bg-white border border-slate-200 text-slate-700 text-sm font-semibold rounded-xl hover:bg-slate-50 transition-colors"
                >
                    {isVietnamese ? "Về trang chủ" : "Go to homepage"}
                </Link>
            </div>
            </div>
        </div>
    )
}
