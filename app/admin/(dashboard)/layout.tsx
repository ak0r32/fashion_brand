import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { AdminNav } from "@/components/admin/admin-nav";
import { LogoutButton } from "@/components/admin/logout-button";
import { ToastProvider } from "@/components/admin/toast";
import { siteConfig } from "@/lib/site-config";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <ToastProvider>
    <div className="min-h-[calc(100vh-114px)] bg-[#f8f5ef]">
      <div className="border-b border-black/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-lg font-semibold tracking-[0.3em] text-black">
                {siteConfig.name}
              </p>
              <p className="text-xs uppercase tracking-[0.28em] text-black/50">
                Admin Dashboard
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden text-sm text-black/60 sm:inline">
                {admin.email}
              </span>
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium text-black/70 transition-colors hover:text-black"
              >
                View Site
              </Link>
              <LogoutButton />
            </div>
          </div>
          <AdminNav />
        </div>
      </div>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
    </ToastProvider>
  );
}
