export default function PostsLoading() {
 return (
 <div className="min-h-screen bg-slate-50 pb-12">
 <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6 animate-pulse">
 <div className="h-3 bg-slate-200 rounded w-40 mb-3" />
 <div className="h-8 bg-slate-200 rounded-xl w-56 mb-2" />
 <div className="h-4 bg-slate-100 rounded w-80 max-w-full mb-6" />
 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
 {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
 <div key={i} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
 <div className="w-full aspect-[16/10] bg-slate-200" />
 <div className="p-4 space-y-2.5">
 <div className="h-3 bg-slate-200 rounded w-24" />
 <div className="h-4 bg-slate-200 rounded w-full" />
 <div className="h-3 bg-slate-100 rounded w-3/4" />
 </div>
 </div>
 ))}
 </div>
 </div>
 </div>
 );
}
