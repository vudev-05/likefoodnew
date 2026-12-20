export default function AboutLoading() {
 return (
 <div className="min-h-screen bg-slate-50 pb-12">
 <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6 animate-pulse">
 <div className="h-3 bg-slate-200 rounded w-40 mb-3" />
 <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5 md:p-6">
 <div className="h-7 bg-slate-200 rounded-xl w-72 max-w-full mx-auto mb-3" />
 <div className="h-4 bg-slate-100 rounded w-96 max-w-full mx-auto" />
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5 max-w-3xl mx-auto">
 {[1, 2, 3, 4].map((i) => (
 <div key={i} className="h-20 bg-slate-100 rounded-xl" />
 ))}
 </div>
 </div>
 <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 md:mt-8">
 {[1, 2, 3, 4].map((i) => (
 <div key={i} className="bg-white border border-slate-100 rounded-2xl shadow-sm p-4 md:p-5 space-y-3">
 <div className="w-10 h-10 bg-slate-200 rounded-xl" />
 <div className="h-4 bg-slate-200 rounded w-32" />
 <div className="h-3 bg-slate-100 rounded w-full" />
 </div>
 ))}
 </div>
 </div>
 </div>
 );
}
