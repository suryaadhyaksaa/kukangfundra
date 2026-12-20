import { Star } from "lucide-react";
import { AdminModuleHeader } from "@/components/admin/module-header";
import {
  CreateProgramForm,
  ProgramStatusToggle,
  ProgramUpdateForm,
} from "@/components/admin/modules/program-forms";
import { PermissionGate } from "@/components/admin/permission-gate";
import { StatusBadge } from "@/components/public/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { requirePagePermission } from "@/lib/auth/guards";
import { hasAnyPermission, hasPermission } from "@/lib/permissions/matrix";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah } from "@/lib/utils";
import { getAdminPrograms } from "@/services/admin-data";

export default async function AdminProgramsPage() {
  const ctx = await requirePagePermission("programs:view");
  const canManage = hasPermission(ctx.permissions, "programs:manage");
  const canUpdate = hasAnyPermission(ctx.permissions, [
    "programs:manage",
    "programs:update_assigned",
  ]);

  const supabase = await createClient();
  const [{ programs, updates }, { data: featuredRows }] = await Promise.all([
    getAdminPrograms(),
    supabase.from("programs").select("id").eq("is_featured", true),
  ]);
  const featuredIds = new Set((featuredRows ?? []).map((row) => row.id));

  return (
    <div className="space-y-6">
      <AdminModuleHeader
        title="Manajemen Program Fundraising"
        description="Kelola daftar program, target dana, publikasi ke website umum, dan berita perkembangan program."
        badge={`${programs.length} Program`}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <PermissionGate allowed={canManage}>
          <Card className="border-metallic-gold/30 bg-card-bg lg:col-span-2">
            <CardHeader>
              <CardTitle className="font-heading text-base text-text-primary">
                Buat Program Baru
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CreateProgramForm />
            </CardContent>
          </Card>
        </PermissionGate>

        <PermissionGate allowed={canUpdate}>
          <Card className="border-border-subtle bg-card-bg">
            <CardHeader>
              <CardTitle className="font-heading text-base text-text-primary">
                Publikasikan Update Program
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ProgramUpdateForm
                programs={programs.map((p) => ({ id: p.id, name: p.name }))}
              />
            </CardContent>
          </Card>
        </PermissionGate>
      </div>

      <Card className="border-border-subtle bg-card-bg">
        <CardHeader>
          <CardTitle className="font-heading text-base text-text-primary">
            Daftar Program
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {programs.length === 0 ? (
            <p className="text-xs text-text-secondary">
              Belum ada program terdaftar.
            </p>
          ) : (
            programs.map((p) => {
              const isFeatured = featuredIds.has(p.id);
              const pct =
                p.target_amount > 0
                  ? Math.min(
                      100,
                      Math.round((p.collected_amount / p.target_amount) * 100),
                    )
                  : 0;
              return (
                <div
                  key={p.id}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-border-subtle bg-bg-secondary p-4 md:flex-row md:items-center"
                >
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading text-sm font-bold text-text-primary">
                        {p.name}
                      </h3>
                      <StatusBadge status={p.status} />
                      {isFeatured ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-metallic-gold/40 bg-metallic-gold/15 px-2 py-0.5 text-[10px] font-semibold text-light-gold">
                          <Star className="h-2.5 w-2.5 fill-light-gold text-light-gold" />
                          Unggulan
                        </span>
                      ) : null}
                      <span className="text-[10px] text-text-secondary uppercase">
                        {p.is_published ? "Publik" : "Privat"}
                      </span>
                    </div>
                    <Progress
                      value={pct}
                      className="h-1.5 max-w-md bg-card-bg"
                    />
                    <p className="text-xs text-text-secondary">
                      Realisasi:{" "}
                      <span className="font-semibold text-light-gold">
                        {formatRupiah(p.collected_amount)}
                      </span>{" "}
                      / {formatRupiah(p.target_amount)} ({pct}%)
                    </p>
                  </div>
                  <PermissionGate allowed={canUpdate}>
                    <ProgramStatusToggle
                      id={p.id}
                      name={p.name}
                      status={p.status}
                      isPublished={p.is_published}
                      isFeatured={isFeatured}
                      canDelete={canManage}
                    />
                  </PermissionGate>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {updates.length > 0 ? (
        <Card className="border-border-subtle bg-card-bg">
          <CardHeader>
            <CardTitle className="font-heading text-base text-text-primary">
              Update Program Terbaru
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {updates.map((u) => (
              <div
                key={u.id}
                className="rounded-md border border-border-subtle bg-bg-secondary p-3"
              >
                <p className="font-semibold text-text-primary">{u.title}</p>
                <p className="mt-1 text-text-secondary">{u.content}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}