export default function ContactLoading() {
 return (
 <div className="min-h-screen bg-slate-50 pb-12">
 <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6 animate-pulse">
 <div className="h-3 bg-slate-200 rounded w-40 mb-3" />
 <div className="h-8 bg-slate-200 rounded-xl w-56 mb-2" />
 <div className="h-4 bg-slate-100 rounded w-80 max-w-full mb-6" />
 <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
 <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-4">
 {[1, 2, 3].map((i) => (
 <div key={i} className="flex items-center gap-3">
 <div className="w-10 h-10 bg-slate-200 rounded-xl" />
 <div className="flex-1 space-y-2">
 <div className="h-4 bg-slate-200 rounded w-32" />
 <div className="h-3 bg-slate-100 rounded w-48" />
 </div>
 </div>
 ))}
 </div>
 <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-4">
 {[1, 2, 3, 4].map((i) => (
 <div key={i} className="space-y-2">
 <div className="h-3 bg-slate-200 rounded w-24" />
 <div className="h-10 bg-slate-100 rounded-xl w-full" />
 </div>
 ))}
 <div className="h-10 bg-slate-200 rounded-xl w-40" />
 </div>
 </div>
 </div>
 </div>
 );
}
