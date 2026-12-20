import { CreditCard } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PublicPaymentInstruction } from "@/services/public-data";

export function PaymentInstructionsCard({
  accounts,
  title = "Rekening / Kanal Pembayaran Resmi",
}: {
  accounts: PublicPaymentInstruction[];
  title?: string;
}) {
  return (
    <Card className="border-border-subtle bg-card-bg">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 font-heading text-sm font-semibold text-text-primary">
          <CreditCard className="h-4 w-4 text-metallic-gold" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-xs">
        {accounts.length === 0 ? (
          <p className="text-text-secondary">
            Daftar rekening publik belum diaktifkan oleh Bendahara. Hubungi PIC
            Divisi Fundraising melalui halaman Kontak sebelum melakukan
            transfer.
          </p>
        ) : (
          accounts.map((acc) => (
            <div
              key={acc.id}
              className="rounded-md border border-border-subtle bg-bg-secondary p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-text-primary">{acc.name}</p>
                <span className="text-[10px] tracking-wider text-metallic-gold uppercase">
                  {acc.bank_name ?? acc.account_type}
                </span>
              </div>
              {acc.account_number_masked ? (
                <p className="mt-1 font-mono text-sm text-light-gold">
                  {acc.account_number_masked}
                </p>
              ) : null}
              {acc.account_holder_name ? (
                <p className="mt-0.5 text-[11px] text-text-secondary">
                  a.n. {acc.account_holder_name}
                </p>
              ) : null}
            </div>
          ))
        )}
        <p className="text-[11px] leading-relaxed text-text-secondary">
          Demi keamanan publik, hanya nomor rekening termasking yang ditampilkan
          di halaman umum. Konfirmasikan nomor lengkap melalui PIC resmi jika
          diperlukan.
        </p>
      </CardContent>
    </Card>
  );
}
