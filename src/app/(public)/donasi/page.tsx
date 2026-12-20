import { DonationForm } from "@/components/forms/public/donation-form";
import { OrderStatusLookup } from "@/components/public/order-status-lookup";
import { PublicPageHeader } from "@/components/public/page-header";
import { PaymentInstructionsCard } from "@/components/public/payment-instructions-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getPublicPaymentInstructions,
  getPublicPrograms,
} from "@/services/public-data";

export const revalidate = 60;

export default async function DonationPage({
  searchParams,
}: {
  searchParams: Promise<{ program?: string }>;
}) {
  const params = await searchParams;
  const [programs, accounts] = await Promise.all([
    getPublicPrograms(),
    getPublicPaymentInstructions(),
  ]);

  const activePrograms = programs.filter((p) => p.status === "active");

  return (
    <>
      <PublicPageHeader
        eyebrow="Donasi Publik"
        title="Support Our Journey"
        description="Salurkan donasi untuk mendukung program fundraising Kukang EV ITERA. Tersedia opsi anonim, kode transaksi unik, serta verifikasi Bendahara sebelum dana masuk ke laporan publik."
        breadcrumb={[{ label: "Donasi" }]}
      />

      <section className="mx-auto max-w-7xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <Card className="border-metallic-gold/30 bg-card-bg lg:col-span-2">
            <CardHeader>
              <CardTitle className="font-heading text-lg text-text-primary">
                Formulir Konfirmasi Donasi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <DonationForm
                programs={activePrograms.map((p) => ({
                  id: p.id,
                  name: p.name,
                }))}
                defaultProgramId={params.program}
              />
            </CardContent>
          </Card>

          <div className="space-y-5">
            <PaymentInstructionsCard
              accounts={accounts}
              title="Kanal Transfer Donasi"
            />
            <Card className="border-border-subtle bg-card-bg">
              <CardHeader className="pb-2">
                <CardTitle className="font-heading text-sm text-text-primary">
                  Aturan Transparansi Donasi
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs leading-relaxed text-text-secondary">
                <p>
                  1. Setiap donasi mendapat kode unik{" "}
                  <span className="font-mono text-text-primary">
                    DON-YYYYMM-XXXXX
                  </span>
                  .
                </p>
                <p>
                  2. Status awal adalah pending dan belum dihitung sebagai
                  pemasukan laporan.
                </p>
                <p>3. Identitas donatur anonim tidak pernah dipublikasikan.</p>
              </CardContent>
            </Card>
          </div>
        </div>

        <OrderStatusLookup />
      </section>
    </>
  );
}
