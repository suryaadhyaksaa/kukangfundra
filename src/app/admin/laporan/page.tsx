import { FileSpreadsheet, FileText, Filter } from "lucide-react";
import { AdminModuleHeader } from "@/components/admin/module-header";
import { PermissionGate } from "@/components/admin/permission-gate";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requirePagePermission } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/permissions/matrix";
import { formatRupiah } from "@/lib/utils";
import { getFinancialReportData } from "@/services/admin-finance";

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{
    from?: string;
    to?: string;
    programId?: string;
    type?: string;
  }>;
}) {
  const ctx = await requirePagePermission("reports:view");
  const canExport = hasPermission(ctx.permissions, "reports:export");
  const params = await searchParams;
  const report = await getFinancialReportData(params);

  const exportQuery = new URLSearchParams();
  if (params.from) exportQuery.set("from", params.from);
  if (params.to) exportQuery.set("to", params.to);
  if (params.programId && params.programId !== "all") {
    exportQuery.set("programId", params.programId);
  }
  if (params.type && params.type !== "all") {
    exportQuery.set("type", params.type);
  }

  const xlsxUrl = `/api/admin/reports/export?format=xlsx&${exportQuery.toString()}`;
  const pdfUrl = `/api/admin/reports/export?format=pdf&${exportQuery.toString()}`;

  return (
    <div className="space-y-6">
      <AdminModuleHeader
        title="Laporan & Ekspor Keuangan"
        description="Analisis pemasukan dan pengeluaran terverifikasi per periode, kategori, maupun program serta unduh laporan siap rapat (Excel & PDF)."
        badge={`${report.totals.transactionCount} Transaksi Approved`}
      />

      {/* Filter & Tombol Ekspor */}
      <Card className="border-metallic-gold/30 bg-card-bg">
        <CardContent className="space-y-4 p-5">
          <form method="GET" className="grid gap-3 sm:grid-cols-5">
            <div className="space-y-1">
              <Label className="text-[11px] text-text-secondary">
                Dari Tanggal
              </Label>
              <Input
                type="date"
                name="from"
                defaultValue={params.from ?? ""}
                className="h-9 border-border-subtle bg-bg-secondary text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-text-secondary">
                Sampai Tanggal
              </Label>
              <Input
                type="date"
                name="to"
                defaultValue={params.to ?? ""}
                className="h-9 border-border-subtle bg-bg-secondary text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-text-secondary">Program</Label>
              <select
                name="programId"
                defaultValue={params.programId ?? "all"}
                className="flex h-9 w-full rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
              >
                <option value="all">Semua Program</option>
                {report.programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-text-secondary">
                Jenis Arus
              </Label>
              <select
                name="type"
                defaultValue={params.type ?? "all"}
                className="flex h-9 w-full rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
              >
                <option value="all">Pemasukan & Pengeluaran</option>
                <option value="income">Pemasukan Saja</option>
                <option value="expense">Pengeluaran Saja</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button
                type="submit"
                size="sm"
                className="h-9 w-full bg-primary-red text-xs font-semibold hover:bg-deep-red"
              >
                <Filter className="mr-1.5 h-3.5 w-3.5" />
                Terapkan Filter
              </Button>
            </div>
          </form>

          <PermissionGate allowed={canExport}>
            <div className="flex flex-wrap items-center gap-3 border-t border-border-subtle pt-4">
              <Button
                asChild
                size="sm"
                variant="outline"
                className="border-emerald-500/50 bg-emerald-500/10 text-xs text-emerald-300 hover:bg-emerald-500/20"
              >
                <a href={xlsxUrl}>
                  <FileSpreadsheet className="mr-1.5 h-4 w-4" />
                  Ekspor Excel (.xlsx)
                </a>
              </Button>
              <Button
                asChild
                size="sm"
                variant="outline"
                className="border-metallic-gold/50 bg-metallic-gold/10 text-xs text-light-gold hover:bg-metallic-gold/20"
              >
                <a href={pdfUrl}>
                  <FileText className="mr-1.5 h-4 w-4" />
                  Ekspor PDF (.pdf)
                </a>
              </Button>
            </div>
          </PermissionGate>
        </CardContent>
      </Card>

      {/* Ringkasan KPI Periode */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border-subtle bg-card-bg">
          <CardHeader className="pb-1">
            <CardTitle className="text-[11px] text-text-secondary uppercase">
              Pemasukan Periode
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-2xl font-bold text-emerald-400">
              {formatRupiah(report.totals.totalIncome)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-border-subtle bg-card-bg">
          <CardHeader className="pb-1">
            <CardTitle className="text-[11px] text-text-secondary uppercase">
              Pengeluaran Periode
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-2xl font-bold text-primary-red">
              {formatRupiah(report.totals.totalExpense)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-metallic-gold/40 bg-card-bg">
          <CardHeader className="pb-1">
            <CardTitle className="text-[11px] text-text-secondary uppercase">
              Surplus / Defisit Bersih
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-2xl font-bold text-light-gold">
              {formatRupiah(report.totals.netBalance)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Rekap Kategori & Rekap Program */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border-subtle bg-card-bg">
          <CardHeader>
            <CardTitle className="font-heading text-base">
              Rekap per Kategori
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {report.byCategory.length === 0 ? (
              <p className="text-text-secondary">
                Tidak ada data pada periode ini.
              </p>
            ) : (
              report.byCategory.map((c) => (
                <div
                  key={`${c.type}-${c.category}`}
                  className="flex items-center justify-between rounded border border-border-subtle bg-bg-secondary px-3 py-2"
                >
                  <div>
                    <p className="font-medium text-text-primary">
                      {c.category}
                    </p>
                    <p className="text-[10px] text-text-secondary uppercase">
                      {c.type === "income" ? "Pemasukan" : "Pengeluaran"} ·{" "}
                      {c.count} transaksi
                    </p>
                  </div>
                  <span
                    className={`font-semibold ${
                      c.type === "income"
                        ? "text-emerald-400"
                        : "text-primary-red"
                    }`}
                  >
                    {formatRupiah(c.total)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-border-subtle bg-card-bg">
          <CardHeader>
            <CardTitle className="font-heading text-base">
              Rekap per Program
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {report.byProgram.length === 0 ? (
              <p className="text-text-secondary">
                Tidak ada data pada periode ini.
              </p>
            ) : (
              report.byProgram.map((p) => (
                <div
                  key={p.program_name}
                  className="rounded border border-border-subtle bg-bg-secondary p-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-text-primary">
                      {p.program_name}
                    </p>
                    <span className="font-bold text-light-gold">
                      {formatRupiah(p.net)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-text-secondary">
                    Masuk {formatRupiah(p.income)} · Keluar{" "}
                    {formatRupiah(p.expense)}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
