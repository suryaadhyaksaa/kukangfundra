import { AdminHeader } from "@/components/admin/admin-header";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { BrandWatermark } from "@/components/shared/brand-watermark";
import { requireAdminAccess } from "@/lib/auth/guards";
import { ADMIN_NAV_ITEMS } from "@/lib/config/site";
import { canAccessAdminPath } from "@/lib/permissions/routes";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireAdminAccess();

  const allowedHrefs = ADMIN_NAV_ITEMS.filter((item) =>
    canAccessAdminPath(ctx.permissions, item.href),
  ).map((item) => item.href);

  const roleLabel = ctx.primaryRole?.name ?? "Pengurus";

  return (
    <div className="flex min-h-screen bg-bg-primary text-text-primary">
      <AdminSidebar allowedHrefs={allowedHrefs} roleLabel={roleLabel} />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          userEmail={ctx.profile.email}
          userName={ctx.profile.full_name}
          roleLabel={roleLabel}
          allowedHrefs={allowedHrefs}
        />

        <main className="relative flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
          <BrandWatermark
            opacity={0.05}
            position="bottom-right"
            className="fixed right-6 bottom-6"
            imageClassName="h-[300px] w-[300px] sm:h-[440px] sm:w-[440px]"
          />
          <div className="relative z-10 mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
