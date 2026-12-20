import { AdminModuleHeader } from "@/components/admin/module-header";
import {
  CreateDealForm,
  CreatePackageForm,
  CreateSponsorForm,
  SponsorQuickControls,
} from "@/components/admin/modules/sponsorship-forms";
import { PermissionGate } from "@/components/admin/permission-gate";
import { StatusBadge } from "@/components/public/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { requirePagePermission } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/permissions/matrix";
import { formatRupiah } from "@/lib/utils";
import { getAdminSponsorshipData } from "@/services/admin-data";

export default async function AdminSponsorshipPage() {
  const ctx = await requirePagePermission("sponsors:view");
  const canManage = hasPermission(ctx.permissions, "sponsors:manage");
  const { sponsors, packages, deals, programs } =
    await getAdminSponsorshipData();

  return (
    <div className="space-y-6">
      <AdminModuleHeader
        title="Manajemen Sponsorship & Mitra"
        description="Kelola database prospek sponsor, paket kemitraan beserta proposal PDF, serta pipeline deal/MoU."
        badge={`${sponsors.length} Sponsor · ${deals.length} Deal`}
      />

      <Tabs defaultValue="sponsors" className="space-y-5">
        <TabsList className="border border-border-subtle bg-bg-secondary">
          <TabsTrigger value="sponsors" className="text-xs">
            Database Sponsor ({sponsors.length})
          </TabsTrigger>
          <TabsTrigger value="deals" className="text-xs">
            Pipeline Deal ({deals.length})
          </TabsTrigger>
          <TabsTrigger value="packages" className="text-xs">
            Paket Sponsorship ({packages.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sponsors" className="space-y-5">
          <PermissionGate allowed={canManage}>
            <Card className="border-metallic-gold/30 bg-card-bg">
              <CardHeader>
                <CardTitle className="font-heading text-base">
                  Tambah Prospek / Mitra Sponsor
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CreateSponsorForm />
              </CardContent>
            </Card>
          </PermissionGate>

          <Card className="border-border-subtle bg-card-bg">
            <CardContent className="space-y-3 p-5">
              {sponsors.length === 0 ? (
                <p className="text-xs text-text-secondary">
                  Belum ada data sponsor.
                </p>
              ) : (
                sponsors.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-col justify-between gap-3 rounded-lg border border-border-subtle bg-bg-secondary p-4 text-xs md:flex-row md:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-heading text-sm font-bold text-text-primary">
                          {s.company_name}
                        </p>
                        <StatusBadge status={s.status} />
                        {s.allow_public_display ? (
                          <span className="text-[10px] text-emerald-300 uppercase">
                            Publik
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-text-secondary">
                        PIC: {s.contact_person} · {s.contact_email} ·{" "}
                        {s.contact_phone}
                      </p>
                      {s.notes ? (
                        <p className="mt-1 text-[11px] text-text-secondary">
                          {s.notes}
                        </p>
                      ) : null}
                    </div>
                    <PermissionGate allowed={canManage}>
                      <SponsorQuickControls
                        id={s.id}
                        status={s.status}
                        allowPublic={Boolean(s.allow_public_display)}
                      />
                    </PermissionGate>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deals" className="space-y-5">
          <PermissionGate allowed={canManage}>
            <Card className="border-metallic-gold/30 bg-card-bg">
              <CardHeader>
                <CardTitle className="font-heading text-base">
                  Buat Deal / MoU Baru
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CreateDealForm
                  sponsors={sponsors.map((s) => ({
                    id: s.id,
                    company_name: s.company_name,
                  }))}
                  packages={packages.map((p) => ({ id: p.id, name: p.name }))}
                  programs={programs}
                />
              </CardContent>
            </Card>
          </PermissionGate>

          <Card className="border-border-subtle bg-card-bg">
            <CardContent className="space-y-3 p-5">
              {deals.length === 0 ? (
                <p className="text-xs text-text-secondary">
                  Belum ada deal tercatat.
                </p>
              ) : (
                deals.map((d) => {
                  const sp = Array.isArray(d.sponsors)
                    ? d.sponsors[0]
                    : d.sponsors;
                  return (
                    <div
                      key={d.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-bg-secondary p-4 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-light-gold">
                            {d.deal_code}
                          </span>
                          <StatusBadge status={d.deal_status} />
                        </div>
                        <p className="mt-1 font-semibold text-text-primary">
                          {d.title}
                        </p>
                        <p className="text-[11px] text-text-secondary">
                          Mitra:{" "}
                          {(sp as { company_name?: string } | null)
                            ?.company_name ?? "—"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-heading text-sm font-bold text-light-gold">
                          {formatRupiah(d.committed_amount)}
                        </p>
                        <p className="text-[11px] text-text-secondary">
                          Terbayar: {formatRupiah(d.paid_amount)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="packages" className="space-y-5">
          <PermissionGate allowed={canManage}>
            <Card className="border-metallic-gold/30 bg-card-bg">
              <CardHeader>
                <CardTitle className="font-heading text-base">
                  Tambah Paket Sponsorship
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CreatePackageForm />
              </CardContent>
            </Card>
          </PermissionGate>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <Card key={pkg.id} className="border-border-subtle bg-card-bg">
                <CardHeader className="pb-2">
                  <p className="font-mono text-[11px] text-metallic-gold">
                    {pkg.code}
                  </p>
                  <CardTitle className="font-heading text-base">
                    {pkg.name}
                  </CardTitle>
                  <p className="font-heading text-sm font-bold text-light-gold">
                    {formatRupiah(pkg.min_amount)}
                    {pkg.max_amount
                      ? ` – ${formatRupiah(pkg.max_amount)}`
                      : "+"}
                  </p>
                </CardHeader>
                <CardContent className="text-xs text-text-secondary">
                  {pkg.proposal_path ? (
                    <a
                      href={`/api/admin/files?bucket=sponsorship-documents&path=${encodeURIComponent(pkg.proposal_path)}`}
                      className="text-light-gold hover:underline"
                    >
                      Lihat File Proposal PDF →
                    </a>
                  ) : (
                    <span>Belum ada file proposal</span>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
