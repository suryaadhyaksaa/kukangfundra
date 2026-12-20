import { AdminModuleHeader } from "@/components/admin/module-header";
import {
  CreateMemberForm,
  MemberRowControls,
} from "@/components/admin/modules/member-settings-forms";
import { PermissionGate } from "@/components/admin/permission-gate";
import { StatusBadge } from "@/components/public/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePagePermission } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/permissions/matrix";
import type { RoleCode } from "@/lib/permissions/roles";
import { getAdminMembers } from "@/services/admin-data";

export default async function AdminMembersPage() {
  const ctx = await requirePagePermission("members:view");
  const canToggleActive = hasPermission(
    ctx.permissions,
    "members:toggle_active",
  );
  const canAssignRole = hasPermission(ctx.permissions, "members:assign_role");
  const { members } = await getAdminMembers();

  return (
    <div className="space-y-6">
      <AdminModuleHeader
        title="Manajemen Anggota & RBAC"
        description="Kelola akun pengurus internal Divisi Fundraising. Pembuatan akun baru dan penetapan 8 role dibatasi khusus Super Admin."
        badge={`${members.length} Akun`}
      />

      <PermissionGate allowed={canAssignRole}>
        <Card className="border-metallic-gold/30 bg-card-bg">
          <CardHeader>
            <CardTitle className="font-heading text-base">
              Daftarkan Akun Pengurus Baru
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CreateMemberForm />
          </CardContent>
        </Card>
      </PermissionGate>

      <Card className="border-border-subtle bg-card-bg">
        <CardHeader>
          <CardTitle className="font-heading text-base">
            Daftar Pengurus Terdaftar
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {members.map((m) => {
            const rawRoles = Array.isArray(m.user_roles) ? m.user_roles : [];
            const assignedRoles = rawRoles
              .map((ur) => {
                const r = Array.isArray(ur.roles) ? ur.roles[0] : ur.roles;
                return r
                  ? {
                      id: String(r.id),
                      code: r.code as RoleCode,
                      name: String(r.name),
                    }
                  : null;
              })
              .filter((x): x is { id: string; code: RoleCode; name: string } =>
                Boolean(x),
              );

            return (
              <div
                key={m.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-border-subtle bg-bg-secondary p-4 text-xs md:flex-row md:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-heading text-sm font-bold text-text-primary">
                      {m.full_name}
                    </p>
                    <StatusBadge
                      status={m.is_active ? "active" : "cancelled"}
                    />
                  </div>
                  <p className="mt-0.5 text-text-secondary">
                    {m.email} {m.nim ? `· NIM ${m.nim}` : ""}{" "}
                    {m.position ? `· ${m.position}` : ""}
                  </p>
                </div>

                <MemberRowControls
                  userId={m.id}
                  isActive={Boolean(m.is_active)}
                  assignedRoles={assignedRoles}
                  canToggleActive={canToggleActive}
                  canAssignRole={canAssignRole}
                />
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
