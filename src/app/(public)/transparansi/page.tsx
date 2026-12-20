import {
  BarChart3,
  Download,
  FileText,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import {
  CategoryPieChart,
  MonthlyCashflowChart,
  ProgramComparisonChart,
} from "@/components/charts/transparency-charts";
import { PublicPageHeader } from "@/components/public/page-header";
import { StatusBadge } from "@/components/public/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatRupiah } from "@/lib/utils";
import { getPublicTransparencyData } from "@/services/public-data";

export const revalidate = 60;

export default async function TransparencyPage() {
  const { summary, monthly, categories, programs, recentDonations, reports } =
    await getPublicTransparencyData();

  return (
    <>
      <PublicPageHeader
        eyebrow="Akuntabilitas Publik"
        title="Transparansi Keuangan Divisi Fundraising"
        description="Rekap pemasukan, pengeluaran, dan saldo terverifikasi. Sistem tidak mempublikasikan data pribadi donatur, nomor rekening lengkap, maupun dokumen internal."
        breadcrumb={[{ label: "Transparansi" }]}
      />

      <section className="mx-auto max-w-7xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
        {/* Ringkasan KPI Publik */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-border-subtle bg-card-bg">
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-text-secondary">
                <span className="text-[11px] font-medium tracking-[0.14em] uppercase">
                  Pemasukan
                </span>
                <TrendingUp className="h-4 w-4 text-metallic-gold" />
              </div>
              <p className="mt-2 font-heading text-2xl font-bold text-text-primary">
                {formatRupiah(summary?.total_income ?? 0)}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border-subtle bg-card-bg">
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-text-secondary">
                <span className="text-[11px] font-medium tracking-[0.14em] uppercase">
                  Pengeluaran
                </span>
                <TrendingDown className="h-4 w-4 text-primary-red" />
              </div>
              <p className="mt-2 font-heading text-2xl font-bold text-text-primary">
                {formatRupiah(summary?.total_expense ?? 0)}
              </p>
            </CardContent>
          </Card>

          <Card className="border-metallic-gold/40 bg-card-bg">
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-text-secondary">
                <span className="text-[11px] font-medium tracking-[0.14em] uppercase">
                  Saldo Dana
                </span>
                <Wallet className="h-4 w-4 text-light-gold" />
              </div>
              <p className="mt-2 font-heading text-2xl font-bold text-light-gold">
                {formatRupiah(summary?.current_balance ?? 0)}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border-subtle bg-card-bg">
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-text-secondary">
                <span className="text-[11px] font-medium tracking-[0.14em] uppercase">
                  Transaksi Publik
                </span>
                <ShieldCheck className="h-4 w-4 text-metallic-gold" />
              </div>
              <p className="mt-2 font-heading text-2xl font-bold text-text-primary">
                {summary?.published_transaction_count ?? 0}
              </p>
              <p className="mt-1 text-[11px] text-text-secondary">
                {summary?.last_transaction_date
                  ? `Update: ${format(new Date(summary.last_transaction_date), "d MMM yyyy", { locale: idLocale })}`
                  : "Belum ada transaksi disahkan"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Grafik Arus Kas Bulanan */}
        <Card className="border-border-subtle bg-card-bg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading text-base text-text-primary">
              <BarChart3 className="h-4 w-4 text-metallic-gold" />
              Arus Kas Bulanan (Pemasukan vs Pengeluaran)
            </CardTitle>
            <CardDescription className="text-xs text-text-secondary">
              Hanya mencakup transaksi berstatus approved dengan izin publikasi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <MonthlyCashflowChart data={monthly} />
          </CardContent>
        </Card>

        {/* Grafik Kategori */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="border-border-subtle bg-card-bg">
            <CardHeader>
              <CardTitle className="font-heading text-base text-text-primary">
                Komposisi Pemasukan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CategoryPieChart data={categories} type="income" />
            </CardContent>
          </Card>

          <Card className="border-border-subtle bg-card-bg">
            <CardHeader>
              <CardTitle className="font-heading text-base text-text-primary">
                Alokasi Pengeluaran
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CategoryPieChart data={categories} type="expense" />
            </CardContent>
          </Card>
        </div>

        {/* Rekap per Program */}
        <Card className="border-border-subtle bg-card-bg">
          <CardHeader>
            <CardTitle className="font-heading text-base text-text-primary">
              Target, Realisasi & Pengeluaran per Program
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <ProgramComparisonChart data={programs} />

            {programs.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border-subtle text-[11px] text-text-secondary uppercase">
                    <tr>
                      <th className="py-2.5 pr-4">Program</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 pr-4 text-right">Target</th>
                      <th className="py-2.5 pr-4 text-right">Realisasi</th>
                      <th className="py-2.5 text-right">Pengeluaran</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle/60">
                    {programs.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 pr-4 font-medium text-text-primary">
                          {p.name}
                        </td>
                        <td className="py-3 pr-4">
                          <StatusBadge status={p.status} />
                        </td>
                        <td className="py-3 pr-4 text-right text-text-secondary">
                          {formatRupiah(p.target_amount)}
                        </td>
                        <td className="py-3 pr-4 text-right font-semibold text-light-gold">
                          {formatRupiah(p.collected_amount)} (
                          {p.achievement_percent}%)
                        </td>
                        <td className="py-3 text-right text-text-secondary">
                          {formatRupiah(p.total_expense)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* Donasi Terverifikasi Terbaru & Laporan Publik */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="border-border-subtle bg-card-bg">
            <CardHeader>
              <CardTitle className="font-heading text-base text-text-primary">
                Donasi Terverifikasi Terbaru
              </CardTitle>
              <CardDescription className="text-xs text-text-secondary">
                Donatur anonim otomatis disembunyikan; email dan nomor telepon
                tidak pernah ditampilkan.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {recentDonations.length === 0 ? (
                <p className="text-xs text-text-secondary">
                  Belum ada donasi terverifikasi.
                </p>
              ) : (
                recentDonations.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-start justify-between gap-3 rounded-md border border-border-subtle bg-bg-secondary p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-text-primary">
                        {d.display_name}
                      </p>
                      <p className="text-[11px] text-text-secondary">
                        {d.program_name ?? "Dana Umum"}
                      </p>
                      {d.message ? (
                        <p className="mt-1 text-[11px] italic text-text-secondary">
                          &ldquo;{d.message}&rdquo;
                        </p>
                      ) : null}
                    </div>
                    <p className="shrink-0 font-heading font-bold text-light-gold">
                      {formatRupiah(d.amount)}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card className="border-border-subtle bg-card-bg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-heading text-base text-text-primary">
                <FileText className="h-4 w-4 text-metallic-gold" />
                Unduh Laporan Publik
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {reports.length === 0 ? (
                <p className="text-xs text-text-secondary">
                  Belum ada dokumen laporan publik yang diunggah melalui Arsip
                  Digital Admin.
                </p>
              ) : (
                reports.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-3 rounded-md border border-border-subtle bg-bg-secondary p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-text-primary">
                        {doc.title}
                      </p>
                      <p className="text-[11px] text-text-secondary">
                        {doc.period_label ?? doc.document_type}
                      </p>
                    </div>
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="shrink-0 border-metallic-gold/40 bg-transparent text-[11px] text-light-gold"
                    >
                      <a href={`/api/public/files?docId=${doc.id}`}>
                        <Download className="mr-1 h-3 w-3" />
                        Unduh
                      </a>
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
