import Link from "next/link";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ExternalLink,
  Filter,
  Landmark,
  PlusCircle,
  Wallet,
} from "lucide-react";
import { AdminModuleHeader } from "@/components/admin/module-header";
import {
  CreateManualTransactionForm,
  TransactionReviewButtons,
} from "@/components/admin/modules/finance-forms";
import { PermissionGate } from "@/components/admin/permission-gate";
import { StatusBadge } from "@/components/public/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { requirePagePermission } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/permissions/matrix";
import { formatRupiah } from "@/lib/utils";
import { getAdminFinanceData } from "@/services/admin-finance";

function safeFormatDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return format(date, "d MMM yyyy", { locale: idLocale });
}

export default async function AdminFinancePage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    status?: string;
    programId?: string;
  }>;
}) {
  const ctx = await requirePagePermission("finance:view");
  const canManage = hasPermission(ctx.permissions, "finance:manage");
  const canApprove = hasPermission(ctx.permissions, "finance:approve");
  const canAutoApprove = hasPermission(ctx.permissions, "finance:approve_own");

  const params = await searchParams;
  const activeType = params.type ?? "all";
  const activeStatus = params.status ?? "all";
  const activeProgramId = params.programId ?? "all";

  const { transactions, accounts, programs, summary } =
    await getAdminFinanceData({
      type: activeType,
      status: activeStatus,
      programId: activeProgramId,
    });

  return (
    <div className="space-y-6">
      <AdminModuleHeader
        title="Buku Kas & Transaksi Keuangan"
        description="Pantau saldo kas per rekening, catat pemasukan maupun pengeluaran operasional, serta tinjau persetujuan transaksi tim secara transparan."
        badge={`${transactions.length} Transaksi`}
      />

      {/* Ringkasan KPI Keuangan */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-metallic-gold/40 bg-card-bg">
          <CardHeader className="pb-1">
            <CardTitle className="text-[11px] text-text-secondary uppercase">
              Saldo Kas Saat Ini
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-2xl font-bold text-light-gold">
              {formatRupiah(summary.currentBalance)}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border-subtle bg-card-bg">
          <CardHeader className="pb-1">
            <CardTitle className="text-[11px] text-text-secondary uppercase">
              Total Pemasukan (Approved)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-2xl font-bold text-emerald-400">
              {formatRupiah(summary.totalIncome)}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border-subtle bg-card-bg">
          <CardHeader className="pb-1">
            <CardTitle className="text-[11px] text-text-secondary uppercase">
              Total Pengeluaran (Approved)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-2xl font-bold text-primary-red">
              {formatRupiah(summary.totalExpense)}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border-subtle bg-card-bg">
          <CardHeader className="pb-1">
            <CardTitle className="text-[11px] text-text-secondary uppercase">
              Arus Kas Bersih
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p
              className={`font-heading text-2xl font-bold ${
                summary.netCashflow >= 0
                  ? "text-emerald-400"
                  : "text-primary-red"
              }`}
            >
              {formatRupiah(summary.netCashflow)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Saldo per Akun Kas */}
      <Card className="border-border-subtle bg-card-bg">
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 font-heading text-base">
            <Landmark className="h-4 w-4 text-metallic-gold" />
            Akun Kas & Rekening ({accounts.length})
          </CardTitle>
          <div className="flex flex-wrap gap-2">
            <Button
              asChild
              size="sm"
              variant="outline"
              className="h-8 border-border-subtle bg-bg-secondary text-xs text-text-secondary hover:text-light-gold"
            >
              <Link href="/admin/verifikasi">Verifikasi Pembayaran</Link>
            </Button>
            <Button
              asChild
              size="sm"
              variant="outline"
              className="h-8 border-metallic-gold/40 bg-bg-secondary text-xs text-light-gold hover:bg-metallic-gold/10"
            >
              <Link href="/admin/laporan">Laporan & Ekspor</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {accounts.length === 0 ? (
            <p className="text-xs text-text-secondary">
              Belum ada akun kas terdaftar di tabel{" "}
              <span className="font-mono text-text-primary">
                financial_accounts
              </span>
              .
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="rounded-lg border border-border-subtle bg-bg-secondary p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-sm text-text-primary">
                        {acc.name}
                      </p>
                      <p className="text-[11px] text-text-secondary">
                        {acc.bank_name ? `${acc.bank_name} · ` : ""}
                        {acc.account_type}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        acc.is_active
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-white/10 text-text-secondary"
                      }`}
                    >
                      {acc.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                  <p className="mt-3 font-heading text-lg font-bold text-light-gold">
                    {formatRupiah(acc.computed_balance)}
                  </p>
                  <p className="text-[11px] text-text-secondary">
                    {acc.account_number_masked ? `No. Rek: ${acc.account_number_masked}` : `Kode: ${acc.code}`}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Form Catat Transaksi Manual */}
      <PermissionGate allowed={canManage}>
        <Card className="border-metallic-gold/30 bg-card-bg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading text-base">
              <PlusCircle className="h-4 w-4 text-primary-red" />
              Catat Transaksi Keuangan Manual
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CreateManualTransactionForm
              accounts={accounts.filter((a) => a.is_active)}
              programs={programs}
              canAutoApprove={canAutoApprove}
            />
          </CardContent>
        </Card>
      </PermissionGate>

      {/* Filter & Riwayat Buku Kas */}
      <Card className="border-border-subtle bg-card-bg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-heading text-base">
            <Wallet className="h-4 w-4 text-metallic-gold" />
            Riwayat Transaksi Buku Kas ({transactions.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form method="GET" className="grid gap-3 sm:grid-cols-4">
            <div className="space-y-1">
              <Label className="text-[11px] text-text-secondary">
                Jenis Transaksi
              </Label>
              <select
                name="type"
                defaultValue={activeType}
                className="flex h-9 w-full rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
              >
                <option value="all">Semua Jenis</option>
                <option value="income">Pemasukan</option>
                <option value="expense">Pengeluaran</option>
              </select>
            </div>

            <div className="space-y-1">
              <Label className="text-[11px] text-text-secondary">Status</Label>
              <select
                name="status"
                defaultValue={activeStatus}
                className="flex h-9 w-full rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
              >
                <option value="all">Semua Status</option>
                <option value="approved">Disetujui (Approved)</option>
                <option value="pending_approval">Menunggu Persetujuan</option>
                <option value="draft">Draft</option>
                <option value="rejected">Ditolak</option>
                <option value="voided">Dibatalkan (Voided)</option>
              </select>
            </div>

            <div className="space-y-1">
              <Label className="text-[11px] text-text-secondary">Program</Label>
              <select
                name="programId"
                defaultValue={activeProgramId}
                className="flex h-9 w-full rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
              >
                <option value="all">Semua Program</option>
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end gap-2">
              <Button
                type="submit"
                size="sm"
                className="h-9 flex-1 bg-primary-red text-xs font-semibold hover:bg-deep-red"
              >
                <Filter className="mr-1.5 h-3.5 w-3.5" />
                Filter
              </Button>
              {activeType !== "all" ||
              activeStatus !== "all" ||
              activeProgramId !== "all" ? (
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="h-9 border-border-subtle bg-bg-secondary text-xs text-text-secondary"
                >
                  <Link href="/admin/keuangan">Reset</Link>
                </Button>
              ) : null}
            </div>
          </form>

          {transactions.length === 0 ? (
            <p className="rounded-lg border border-border-subtle bg-bg-secondary p-4 text-xs text-text-secondary">
              Belum ada transaksi keuangan pada filter ini.
            </p>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => {
                const acc = Array.isArray(tx.financial_accounts)
                  ? tx.financial_accounts[0]
                  : tx.financial_accounts;
                const prog = Array.isArray(tx.programs)
                  ? tx.programs[0]
                  : tx.programs;
                const isIncome = tx.transaction_type === "income";
                const needsReview =
                  tx.status === "pending_approval" || tx.status === "submitted" ||
                  tx.status === "draft" ||
                  tx.status === "pending";

                return (
                  <div
                    key={tx.id}
                    className="space-y-3 rounded-lg border border-border-subtle bg-bg-secondary p-4 text-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              isIncome
                                ? "bg-emerald-500/15 text-emerald-400"
                                : "bg-primary-red/15 text-primary-red"
                            }`}
                          >
                            {isIncome ? (
                              <ArrowDownLeft className="h-3 w-3" />
                            ) : (
                              <ArrowUpRight className="h-3 w-3" />
                            )}
                            {isIncome ? "Pemasukan" : "Pengeluaran"}
                          </span>
                          <span className="font-mono font-bold text-light-gold">
                            {tx.transaction_code ??
                              tx.id.slice(0, 8).toUpperCase()}
                          </span>
                          <StatusBadge status={tx.status} />
                          <span className="rounded border border-border-subtle bg-card-bg px-2 py-0.5 text-[10px] text-text-secondary">
                            {tx.category}
                          </span>
                        </div>

                        <p className="break-words font-medium text-text-primary">
                          {tx.description ?? "Tanpa keterangan"}
                        </p>

                        <p className="text-[11px] text-text-secondary">
                          Tanggal: {safeFormatDate(tx.transaction_date)} · Akun:{" "}
                          {(acc as { name?: string } | null)?.name ?? "—"} ·
                          Program:{" "}
                          {(prog as { name?: string } | null)?.name ??
                            "Dana Umum"}
                        </p>
                      </div>

                      <div className="text-right">
                        <p
                          className={`font-heading text-base font-bold sm:text-lg ${
                            isIncome ? "text-emerald-400" : "text-primary-red"
                          }`}
                        >
                          {isIncome ? "+" : "-"} {formatRupiah(tx.amount)}
                        </p>

                        {tx.proof_file_path ? (
                          <a
                            href={`/api/admin/files?bucket=transaction-proofs&path=${encodeURIComponent(tx.proof_file_path)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-[11px] text-metallic-gold hover:underline"
                          >
                            Lihat Nota <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="text-[11px] text-text-secondary">
                            Tanpa lampiran
                          </span>
                        )}
                      </div>
                    </div>

                    {needsReview ? (
                      <PermissionGate allowed={canApprove}>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle/70 pt-3">
                          <span className="text-[11px] text-text-secondary">
                            Menunggu persetujuan untuk masuk perhitungan saldo:
                          </span>
                          <TransactionReviewButtons transactionId={tx.id} />
                        </div>
                      </PermissionGate>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}