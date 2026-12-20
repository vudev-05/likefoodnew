/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */


export default function AuthLoading() {
    return (
        <div className="flex min-h-screen items-center justify-center px-4 py-10 sm:py-14">
            <div className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-5 md:p-6 shadow-sm">
                <div className="w-full space-y-6">
                    {/* Header Skeleton */}
                    <div className="text-center space-y-3 mb-6">
                        <div className="w-2/3 h-10 bg-slate-100 rounded-xl animate-pulse mx-auto" />
                        <div className="w-1/2 h-5 bg-slate-50 rounded animate-pulse mx-auto" />
                    </div>

                    {/* Form Skeleton */}
                    <div className="space-y-5">
                        <div className="w-full h-11 bg-slate-50 rounded-xl animate-pulse" />
                        <div className="w-full h-11 bg-slate-50 rounded-xl animate-pulse" />
                        <div className="flex justify-between items-center mt-2">
                            <div className="w-24 h-4 bg-slate-100 rounded animate-pulse" />
                            <div className="w-24 h-4 bg-slate-100 rounded animate-pulse" />
                        </div>

                        <div className="w-full h-11 bg-slate-200 rounded-xl animate-pulse mt-6" />

                        <div className="py-6 flex justify-center">
                            <div className="w-16 h-3 bg-slate-100 rounded animate-pulse" />
                        </div>

                        <div className="w-full h-11 bg-slate-50 rounded-xl border border-slate-100 animate-pulse" />
                        <div className="w-full h-11 bg-slate-50 rounded-xl border border-slate-100 animate-pulse" />
                    </div>
                </div>
            </div>
        </div>
    );
}
