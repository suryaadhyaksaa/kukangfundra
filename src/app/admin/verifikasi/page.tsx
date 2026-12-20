import Link from "next/link";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { AdminModuleHeader } from "@/components/admin/module-header";
import { PaymentVerificationControls } from "@/components/admin/modules/finance-forms";
import { PermissionGate } from "@/components/admin/permission-gate";
import { StatusBadge } from "@/components/public/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePagePermission } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/permissions/matrix";
import { formatRupiah } from "@/lib/utils";
import { getAdminVerificationData } from "@/services/admin-finance";

export default async function AdminVerificationPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const ctx = await requirePagePermission("payments:verify");
  const canVerify = hasPermission(ctx.permissions, "payments:verify");
  const params = await searchParams;
  const activeStatus = params.status ?? "pending";

  const { payments, accounts, pendingCount } =
    await getAdminVerificationData(activeStatus);

  const tabs = [
    { key: "pending", label: `Menunggu (${pendingCount})` },
    { key: "verified", label: "Terverifikasi" },
    { key: "rejected", label: "Ditolak" },
    { key: "all", label: "Semua" },
  ];

  return (
    <div className="space-y-6">
      <AdminModuleHeader
        title="Verifikasi Pembayaran Atomik"
        description="Setiap pengesahan mengeksekusi transaksi RPC database secara atomik: memperbarui status entitas sumber, mencatat pemasukan buku kas, dan memperbarui realisasi program."
        badge={`${pendingCount} Pending`}
      />

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Button
            key={t.key}
            asChild
            size="sm"
            variant={activeStatus === t.key ? "default" : "outline"}
            className={
              activeStatus === t.key
                ? "bg-primary-red text-xs hover:bg-deep-red"
                : "border-border-subtle bg-card-bg text-xs text-text-secondary"
            }
          >
            <Link href={`/admin/verifikasi?status=${t.key}`}>{t.label}</Link>
          </Button>
        ))}
      </div>

      <Card className="border-border-subtle bg-card-bg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-heading text-base">
            <ShieldCheck className="h-4 w-4 text-metallic-gold" />
            Daftar Pembayaran ({payments.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {payments.length === 0 ? (
            <p className="text-xs text-text-secondary">
              Tidak ada data pembayaran pada status ini.
            </p>
          ) : (
            payments.map((p) => (
              <div
                key={p.id}
                className="space-y-3 rounded-lg border border-border-subtle bg-bg-secondary p-4 text-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-light-gold">
                        {p.payment_code}
                      </span>
                      <StatusBadge status={p.status} />
                      <span className="rounded border border-border-subtle bg-card-bg px-2 py-0.5 text-[10px] text-text-secondary uppercase">
                        {p.source_type}
                      </span>
                    </div>
                    <p className="font-medium text-text-primary">
                      Pembayar: {p.payer_name ?? "—"} · Metode:{" "}
                      {p.payment_method}
                    </p>
                    <p className="text-[11px] text-text-secondary">
                      Masuk:{" "}
                      {format(new Date(p.created_at), "d MMM yyyy, HH:mm", {
                        locale: idLocale,
                      })}{" "}
                      WIB
                    </p>
                    {p.verification_notes ? (
                      <p className="text-[11px] text-light-gold">
                        Catatan: {p.verification_notes}
                      </p>
                    ) : null}
                  </div>

                  <div className="text-right">
                    <p className="font-heading text-lg font-bold text-light-gold">
                      {formatRupiah(p.amount)}
                    </p>
                    {p.proof_file_path ? (
                      <a
                        href={`/api/admin/files?bucket=transaction-proofs&path=${encodeURIComponent(p.proof_file_path)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-[11px] text-metallic-gold hover:underline"
                      >
                        Buka Bukti Transfer <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-[11px] text-text-secondary">
                        Tanpa lampiran bukti
                      </span>
                    )}
                  </div>
                </div>

                {p.status === "pending" ? (
                  <PermissionGate allowed={canVerify}>
                    <PaymentVerificationControls
                      paymentId={p.id}
                      accounts={accounts}
                    />
                  </PermissionGate>
                ) : null}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
