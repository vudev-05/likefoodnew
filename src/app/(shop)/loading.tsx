/**
 * LIKEFOOD - Storefront route loading state.
 * Shown inside the shop layout while a page loads: the navbar stays visible and
 * a light skeleton (same container/grid as real pages) fades in — no full-screen
 * overlay, no spinner flash.
 */

export default function Loading() {
 return (
 <div className="min-h-screen bg-slate-50 pb-12" aria-busy="true" aria-live="polite">
 <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6 lf-fade">
 <div className="lf-skeleton h-3 w-40 mb-4" />
 <div className="lf-skeleton h-8 w-72 max-w-full mb-2" />
 <div className="lf-skeleton h-4 w-96 max-w-full mb-6" />
 <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3">
 {Array.from({ length: 12 }).map((_, i) => (
 <div key={i} className="rounded-2xl border border-slate-100 bg-white p-2.5">
 <div className="lf-skeleton aspect-square w-full rounded-xl" />
 <div className="lf-skeleton h-3 w-2/3 mt-3" />
 <div className="lf-skeleton h-4 w-full mt-2" />
 <div className="lf-skeleton h-5 w-1/2 mt-3" />
 </div>
 ))}
 </div>
 <span className="sr-only">Loading…</span>
 </div>
 </div>
 );
}
