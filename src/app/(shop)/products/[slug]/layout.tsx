/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 *
 * Product metadata (title, description, canonical, Open Graph, price) is generated once in
 * page.tsx from the same cached lookup the page renders, so there is no second query here.
 */

export default function ProductLayout({
 children,
}: {
 children: React.ReactNode;
}) {
 return <>{children}</>;
}
