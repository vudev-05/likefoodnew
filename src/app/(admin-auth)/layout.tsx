/**
 * LIKEFOOD - Admin auth route group
 *
 * /admin/login lives outside src/app/admin/ so it is NOT wrapped by the admin
 * layout auth guard (which redirects unauthenticated users to /admin/login and
 * would otherwise loop forever). The URL stays /admin/login.
 */

import type { Metadata } from "next";

export const metadata: Metadata = {
    robots: {
        index: false,
        follow: false,
    },
};

export default function AdminAuthLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
