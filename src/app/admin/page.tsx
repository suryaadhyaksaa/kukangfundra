import Link from "next/link";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  Mail,
  Receipt,
  ShieldCheck,
  Target,
  Wallet,
} from "lucide-react";
import { MonthlyCashflowChart } from "@/components/charts/transparency-charts";
import { StatusBadge } from "@/components/public/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { requireAdminAccess } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/permissions/matrix";
import { formatRupiah } from "@/lib/utils";
import { getAdminDashboardData } from "@/services/admin-data";

export default async function AdminDashboardPage() {
  const ctx = await requireAdminAccess();
  const canViewFinance = hasPermission(ctx.permissions, "finance:view");
  const canVerifyPayments = hasPermission(ctx.permissions, "payments:verify");
  const canViewAudit = hasPermission(ctx.permissions, "audit:view");

  const data = await getAdminDashboardData({
    canViewFinance,
    canVerifyPayments,
    canViewAudit,
  });

  const activePrograms = data.programs.filter((p) => p.status === "active");

  return (
    <div className="space-y-6">
      {/* Banner Identitas & Ringkasan Sesi */}
      <div className="flex flex-col justify-between gap-4 rounded-lg border border-metallic-gold/30 bg-card-bg/90 p-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-lg font-bold text-text-primary">
              Halo, {ctx.profile.full_name}
            </h2>
            {ctx.roles.map((r) => (
              <Badge
                key={r.code}
                className="border border-metallic-gold/40 bg-metallic-gold/10 text-[10px] text-light-gold"
              >
                {r.name}
              </Badge>
            ))}
          </div>
          <p className="mt-1 text-xs text-text-secondary">
            Data KPI di bawah membaca langsung dari database Supabase sesuai hak
            akses role Anda.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-metallic-gold">
          <ShieldCheck className="h-4 w-4" />
          <span>{ctx.permissions.length} permission aktif</span>
        </div>
      </div>

      {/* Grid KPI */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {canViewFinance ? (
          <>
            <Card className="border-border-subtle bg-card-bg">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-[11px] font-medium tracking-wider text-text-secondary uppercase">
                  Total Pemasukan
                </CardTitle>
                <ArrowUpRight className="h-4 w-4 text-light-gold" />
              </CardHeader>
              <CardContent>
                <p className="font-heading text-2xl font-bold text-light-gold">
                  {formatRupiah(data.kpi?.total_income ?? 0)}
                </p>
                <p className="mt-1 text-[11px] text-text-secondary">
                  Transaksi approved
                </p>
              </CardContent>
            </Card>
            <Card className="border-border-subtle bg-card-bg">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-[11px] font-medium tracking-wider text-text-secondary uppercase">
                  Total Pengeluaran
                </CardTitle>
                <ArrowDownRight className="h-4 w-4 text-primary-red" />
              </CardHeader>
              <CardContent>
                <p className="font-heading text-2xl font-bold text-text-primary">
                  {formatRupiah(data.kpi?.total_expense ?? 0)}
                </p>
                <p className="mt-1 text-[11px] text-text-secondary">
                  Pengeluaran disetujui
                </p>
              </CardContent>
            </Card>
            <Card className="border-metallic-gold/40 bg-card-bg">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-[11px] font-medium tracking-wider text-text-secondary uppercase">
                  Saldo Kas
                </CardTitle>
                <Wallet className="h-4 w-4 text-metallic-gold" />
              </CardHeader>
              <CardContent>
                <p className="font-heading text-2xl font-bold text-metallic-gold">
                  {formatRupiah(data.kpi?.current_balance ?? 0)}
                </p>
                <p className="mt-1 text-[11px] text-text-secondary">
                  {data.kpi?.approved_transaction_count ?? 0} transaksi tercatat
                </p>
              </CardContent>
            </Card>
          </>
        ) : null}

        <Card className="border-border-subtle bg-card-bg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[11px] font-medium tracking-wider text-text-secondary uppercase">
              Program Aktif
            </CardTitle>
            <Target className="h-4 w-4 text-metallic-gold" />
          </CardHeader>
          <CardContent>
            <p className="font-heading text-2xl font-bold text-text-primary">
              {activePrograms.length}
            </p>
            <p className="mt-1 text-[11px] text-text-secondary">
              Dari {data.programs.length} program terbaru
            </p>
          </CardContent>
        </Card>

        {canVerifyPayments ? (
          <Card className="border-border-subtle bg-card-bg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-[11px] font-medium tracking-wider text-text-secondary uppercase">
                Menunggu Verifikasi
              </CardTitle>
              <Clock className="h-4 w-4 text-light-gold" />
            </CardHeader>
            <CardContent>
              <p className="font-heading text-2xl font-bold text-light-gold">
                {data.pendingPayments.length}
              </p>
              <Link
                href="/admin/verifikasi"
                className="mt-1 inline-block text-[11px] text-metallic-gold hover:underline"
              >
                Buka antrean verifikasi →
              </Link>
            </CardContent>
          </Card>
        ) : null}

        <Card className="border-border-subtle bg-card-bg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[11px] font-medium tracking-wider text-text-secondary uppercase">
              Pesan Kontak Baru
            </CardTitle>
            <Mail className="h-4 w-4 text-metallic-gold" />
          </CardHeader>
          <CardContent>
            <p className="font-heading text-2xl font-bold text-text-primary">
              {data.unreadMessagesCount}
            </p>
            <Link
              href="/admin/pengaturan"
              className="mt-1 inline-block text-[11px] text-text-secondary hover:text-light-gold"
            >
              Lihat kotak masuk →
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Grafik Arus Kas & Antrean Verifikasi */}
      <div className="grid gap-6 lg:grid-cols-3">
        {canViewFinance ? (
          <Card className="border-border-subtle bg-card-bg lg:col-span-2">
            <CardHeader>
              <CardTitle className="font-heading text-base text-text-primary">
                Arus Kas Bulanan
              </CardTitle>
              <CardDescription className="text-xs text-text-secondary">
                Ringkasan pemasukan vs pengeluaran terverifikasi.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MonthlyCashflowChart data={data.monthly} />
            </CardContent>
          </Card>
        ) : null}

        {canVerifyPayments ? (
          <Card className="border-border-subtle bg-card-bg">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-heading text-base text-text-primary">
                  Antrean Pembayaran
                </CardTitle>
                <CardDescription className="text-xs text-text-secondary">
                  Terbaru berstatus pending
                </CardDescription>
              </div>
              <Receipt className="h-4 w-4 text-metallic-gold" />
            </CardHeader>
            <CardContent className="space-y-2.5">
              {data.pendingPayments.length === 0 ? (
                <p className="text-xs text-text-secondary">
                  Tidak ada pembayaran menunggu verifikasi.
                </p>
              ) : (
                data.pendingPayments.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-md border border-border-subtle bg-bg-secondary p-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono font-semibold text-light-gold">
                        {p.payment_code}
                      </p>
                      <p className="truncate text-[11px] text-text-secondary">
                        {p.payer_name ?? p.source_type}
                      </p>
                    </div>
                    <p className="shrink-0 font-semibold text-text-primary">
                      {formatRupiah(p.amount)}
                    </p>
                  </div>
                ))
              )}
              <Button
                asChild
                size="sm"
                variant="outline"
                className="w-full border-metallic-gold/40 bg-transparent text-xs text-light-gold"
              >
                <Link href="/admin/verifikasi">
                  Kelola Verifikasi (Tahap 6)
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </div>

      {/* Progres Program & Peringatan Stok Menipis */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border-subtle bg-card-bg">
          <CardHeader>
            <CardTitle className="font-heading text-base text-text-primary">
              Progres Program Fundraising
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.programs.length === 0 ? (
              <p className="text-xs text-text-secondary">
                Belum ada program. Buat melalui menu Program.
              </p>
            ) : (
              data.programs.slice(0, 5).map((p) => {
                const pct =
                  p.target_amount > 0
                    ? Math.min(
                        100,
                        Math.round(
                          (p.collected_amount / p.target_amount) * 100,
                        ),
                      )
                    : 0;
                return (
                  <div key={p.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-text-primary">
                        {p.name}
                      </span>
                      <StatusBadge status={p.status} />
                    </div>
                    <Progress value={pct} className="h-1.5 bg-bg-secondary" />
                    <div className="flex justify-between text-[11px] text-text-secondary">
                      <span>
                        {formatRupiah(p.collected_amount)} ({pct}%)
                      </span>
                      <span>Target {formatRupiah(p.target_amount)}</span>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card className="border-border-subtle bg-card-bg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading text-base text-text-primary">
              <AlertTriangle className="h-4 w-4 text-primary-red" />
              Peringatan Stok Menipis (≤ 5)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {data.lowStock.length === 0 ? (
              <p className="text-xs text-text-secondary">
                Seluruh stok varian dalam kondisi aman.
              </p>
            ) : (
              data.lowStock.map((v) => {
                const prod = Array.isArray(v.products)
                  ? v.products[0]
                  : v.products;
                return (
                  <div
                    key={v.id}
                    className="flex items-center justify-between rounded-md border border-border-subtle bg-bg-secondary px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-medium text-text-primary">
                        {(prod as { name?: string } | null)?.name ?? "Produk"} —{" "}
                        {v.variant_name}
                      </p>
                      <p className="font-mono text-[10px] text-text-secondary">
                        {v.sku}
                      </p>
                    </div>
                    <Badge className="border border-primary-red/50 bg-deep-red/30 text-[11px] text-text-primary">
                      Sisa {v.stock_quantity}
                    </Badge>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
