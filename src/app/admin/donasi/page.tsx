import Link from "next/link";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { AdminModuleHeader } from "@/components/admin/module-header";
import { OfflineDonationForm } from "@/components/admin/modules/event-service-donation-forms";
import { PermissionGate } from "@/components/admin/permission-gate";
import { StatusBadge } from "@/components/public/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePagePermission } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/permissions/matrix";
import { formatRupiah } from "@/lib/utils";
import { getAdminDonations } from "@/services/admin-data";

export default async function AdminDonationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const ctx = await requirePagePermission("donations:view");
  const canManage = hasPermission(ctx.permissions, "donations:manage");
  const canVerify = hasPermission(ctx.permissions, "payments:verify");
  const params = await searchParams;
  const { donations, programs } = await getAdminDonations(params.status);

  return (
    <div className="space-y-6">
      <AdminModuleHeader
        title="Manajemen Donasi"
        description="Pantau donasi publik & catat donasi tunai/offline. Pengesahan dana masuk ke buku kas tetap melewati modul Verifikasi Pembayaran."
        badge={`${donations.length} Donasi`}
      />

      <PermissionGate allowed={canManage}>
        <Card className="border-metallic-gold/30 bg-card-bg">
          <CardHeader>
            <CardTitle className="font-heading text-base text-text-primary">
              Catat Donasi Offline / Langsung
            </CardTitle>
          </CardHeader>
          <CardContent>
            <OfflineDonationForm programs={programs} />
          </CardContent>
        </Card>
      </PermissionGate>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {["all", "pending", "verified", "rejected"].map((st) => (
            <Button
              key={st}
              asChild
              size="sm"
              variant={(params.status ?? "all") === st ? "default" : "outline"}
              className={
                (params.status ?? "all") === st
                  ? "bg-primary-red text-xs hover:bg-deep-red"
                  : "border-border-subtle bg-card-bg text-xs text-text-secondary"
              }
            >
              <Link
                href={
                  st === "all" ? "/admin/donasi" : `/admin/donasi?status=${st}`
                }
              >
                {st === "all" ? "Semua" : st}
              </Link>
            </Button>
          ))}
        </div>

        <PermissionGate allowed={canVerify}>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="border-metallic-gold/40 bg-transparent text-xs text-light-gold"
          >
            <Link href="/admin/verifikasi">
              <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
              Buka Verifikasi Pembayaran
            </Link>
          </Button>
        </PermissionGate>
      </div>

      <Card className="border-border-subtle bg-card-bg">
        <CardContent className="overflow-x-auto p-5">
          {donations.length === 0 ? (
            <p className="text-xs text-text-secondary">
              Belum ada data donasi.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-subtle text-[11px] text-text-secondary uppercase">
                <tr>
                  <th className="py-2 pr-3">Kode</th>
                  <th className="py-2 pr-3">Donatur</th>
                  <th className="py-2 pr-3">Program</th>
                  <th className="py-2 pr-3 text-right">Nominal</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Bukti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/60">
                {donations.map((d) => {
                  const prog = Array.isArray(d.programs)
                    ? d.programs[0]
                    : d.programs;
                  return (
                    <tr key={d.id}>
                      <td className="py-3 pr-3 font-mono text-light-gold">
                        {d.donation_code}
                      </td>
                      <td className="py-3 pr-3">
                        <p className="font-medium text-text-primary">
                          {d.donor_name}{" "}
                          {d.is_anonymous ? "(Anonim Publik)" : ""}
                        </p>
                        <p className="text-[11px] text-text-secondary">
                          {d.donor_email ?? d.donor_phone ?? "—"}
                        </p>
                      </td>
                      <td className="py-3 pr-3 text-text-secondary">
                        {(prog as { name?: string } | null)?.name ??
                          "Dana Umum"}
                      </td>
                      <td className="py-3 pr-3 text-right font-semibold text-text-primary">
                        {formatRupiah(d.amount)}
                      </td>
                      <td className="py-3 pr-3">
                        <StatusBadge status={d.status} />
                      </td>
                      <td className="py-3">
                        {d.proof_file_path ? (
                          <a
                            href={`/api/admin/files?bucket=transaction-proofs&path=${encodeURIComponent(d.proof_file_path)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-light-gold hover:underline"
                          >
                            Lihat <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="text-text-secondary">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
