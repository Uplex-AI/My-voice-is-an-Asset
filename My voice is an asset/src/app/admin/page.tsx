import { getAdminIdentity } from "@/lib/auth";
import { AdminLogin } from "@/components/admin-login";
import { AdminDashboard } from "@/components/admin-dashboard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin Dashboard", robots: { index: false, follow: false } };

export default async function AdminPage() {
  try {
    const identity = await getAdminIdentity();
    if (!identity) return <AdminLogin />;
    return <AdminDashboard identity={identity} />;
  } catch (error) {
    console.error("Admin page failed to load.", error);
    return <AdminLogin />;
  }
}
