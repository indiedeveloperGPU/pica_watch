import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { getAdminSession } from "@/lib/auth";
import { getStorageMode, readCatalog } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const isAuthenticated = await getAdminSession();

  if (!isAuthenticated) {
    return <AdminLogin />;
  }

  const catalog = await readCatalog();
  const storageMode = getStorageMode();

  return (
    <AdminDashboard initialCatalog={catalog} storageMode={storageMode} />
  );
}
