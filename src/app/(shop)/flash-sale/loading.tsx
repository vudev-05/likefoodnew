export default function FlashSaleLoading() {
    return (
        <div className="min-h-screen bg-slate-50 pb-12">
            <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6 animate-pulse">
                <div className="h-3 bg-slate-200 rounded w-32 mb-3" />
                <div className="rounded-2xl bg-white border border-slate-100 p-5 md:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="space-y-2">
                        <div className="h-5 bg-rose-100 rounded-full w-32" />
                        <div className="h-8 bg-slate-200 rounded-xl w-48" />
                        <div className="h-4 bg-slate-100 rounded w-64" />
                    </div>
                    <div className="h-16 bg-rose-50 rounded-xl w-64" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3 mt-6 md:mt-8">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
                        <div key={i} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                            <div className="w-full aspect-square bg-slate-200" />
                            <div className="p-3 space-y-2">
                                <div className="h-4 bg-slate-200 rounded w-full" />
                                <div className="h-4 bg-slate-200 rounded w-2/3" />
                                <div className="h-5 bg-rose-100 rounded w-1/2" />
                                <div className="h-9 bg-slate-100 rounded-xl w-full" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
