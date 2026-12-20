import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isAdminRole } from "@/lib/roles";

export default async function AdminIndexPage() {
    const session = await getServerSession(authOptions);
    
    // If already logged in as admin, go to dashboard
    if (isAdminRole(session?.user?.role)) {
        redirect("/admin/dashboard");
    }
    
    // Otherwise, go to admin login
    redirect("/admin/login");
}