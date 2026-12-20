export default function ProfileLoading() {
 return (
 <div className="min-h-screen bg-slate-50 pb-12">
 <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6 animate-pulse">
 <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 md:p-6 mb-6">
 <div className="flex items-center gap-4">
 <div className="w-16 h-16 bg-slate-200 rounded-full" />
 <div className="flex-1 space-y-2">
 <div className="h-6 bg-slate-200 rounded w-48" />
 <div className="h-4 bg-slate-200 rounded w-64" />
 <div className="h-4 bg-slate-200 rounded w-32" />
 </div>
 </div>
 </div>
 <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
 <div className="hidden lg:block bg-white rounded-2xl border border-slate-100 shadow-sm h-80" />
 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 {[1, 2, 3, 4].map((i) => (
 <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3">
 <div className="h-5 bg-slate-200 rounded w-32" />
 <div className="h-4 bg-slate-200 rounded w-full" />
 <div className="h-4 bg-slate-200 rounded w-3/4" />
 </div>
 ))}
 </div>
 </div>
 </div>
 </div>
 );
}
