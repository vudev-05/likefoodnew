export default function OrdersLoading() {
 return (
 <div className="min-h-screen bg-slate-50 pb-12">
 <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6 animate-pulse">
 <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 md:p-6 mb-6">
 <div className="h-8 bg-slate-200 rounded-xl w-48" />
 <div className="h-4 bg-slate-100 rounded w-64 mt-2" />
 </div>
 <div className="space-y-3">
 {[1, 2, 3].map((i) => (
 <div key={i} className="bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-slate-100">
 <div className="flex justify-between mb-4">
 <div className="h-5 bg-slate-200 rounded w-32" />
 <div className="h-5 bg-slate-200 rounded-full w-24" />
 </div>
 <div className="flex gap-2">
 <div className="w-14 h-14 bg-slate-200 rounded-xl" />
 <div className="w-14 h-14 bg-slate-200 rounded-xl" />
 <div className="flex-1" />
 <div className="w-28 h-10 bg-slate-200 rounded-xl" />
 </div>
 </div>
 ))}
 </div>
 </div>
 </div>
 );
}
