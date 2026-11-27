import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Shop desk</p>
      <AdminNav />
      <div className="mt-8">{children}</div>
    </div>
  );
}
