import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  if (!user) redirect("/account?next=/admin");
  return (
    <div className="min-h-screen px-4 pb-24 pt-24 md:px-8 md:pt-28">
      <div className="mx-auto max-w-[1400px]">
        <AdminNav name={user.name.split(" ")[0]} />
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
