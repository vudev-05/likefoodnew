import Image from "next/image";

/**
 * LIKEFOOD - Boot / top-level loading screen: brand mark + thin progress bar.
 * Pure CSS (no timers), fades in so quick loads do not flash.
 */
export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-50 lf-fade" aria-busy="true">
      <div className="flex flex-col items-center gap-5">
        <Image src="/icon-512.png" alt="LIKEFOOD" width={64} height={64} priority className="rounded-2xl shadow-sm" />
        <div className="lf-progress-track w-40" />
        <span className="sr-only">Loading…</span>
      </div>
    </div>
  );
}
