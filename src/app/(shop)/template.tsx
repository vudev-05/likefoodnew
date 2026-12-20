/**
 * LIKEFOOD - Page transition for storefront routes.
 * A template re-mounts on every navigation, so its children get one short
 * fade-up (300–400 ms, CSS only; disabled by prefers-reduced-motion).
 */
export default function ShopTemplate({ children }: { children: React.ReactNode }) {
  return <div className="lf-enter">{children}</div>;
}
