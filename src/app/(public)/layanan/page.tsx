import { Briefcase, Clock } from "lucide-react";
import { ServiceRequestForm } from "@/components/forms/public/service-request-form";
import { OrderStatusLookup } from "@/components/public/order-status-lookup";
import { PublicPageHeader } from "@/components/public/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRupiah } from "@/lib/utils";
import { getPublicServices } from "@/services/public-data";

export const revalidate = 60;

export default async function ServicesPage() {
  const services = await getPublicServices();

  return (
    <>
      <PublicPageHeader
        eyebrow="Usaha & Jasa"
        title="Katalog Layanan Divisi Fundraising"
        description="Gunakan layanan resmi unit usaha kami. Kirim permintaan beserta brief proyek dan pantau status penawaran serta pengerjaan dengan kode transaksi."
        breadcrumb={[{ label: "Usaha & Jasa" }]}
      />

      <section className="mx-auto max-w-7xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {services.length === 0 ? (
              <Card className="border-dashed border-border-subtle bg-card-bg/60">
                <CardContent className="flex flex-col items-center gap-3 p-12 text-center">
                  <Briefcase className="h-8 w-8 text-metallic-gold/70" />
                  <p className="font-heading text-base font-semibold text-text-primary">
                    Belum ada layanan usaha & jasa yang dipublikasikan
                  </p>
                  <p className="max-w-md text-xs text-text-secondary">
                    Tambahkan layanan melalui Dashboard Admin (/admin/layanan)
                    agar tampil di katalog ini.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                {services.map((s) => (
                  <Card key={s.id} className="border-border-subtle bg-card-bg">
                    <CardHeader className="pb-3">
                      <Badge className="mb-1.5 w-fit border border-border-subtle bg-bg-secondary text-[10px] text-text-secondary uppercase">
                        {s.category}
                      </Badge>
                      <CardTitle className="font-heading text-lg text-text-primary">
                        {s.name}
                      </CardTitle>
                      <p className="font-heading text-base font-bold text-light-gold">
                        {s.pricing_type === "custom_quote"
                          ? "Penawaran Khusus"
                          : s.pricing_type === "starting_from"
                            ? `Mulai ${formatRupiah(s.base_price)}`
                            : formatRupiah(s.base_price)}
                      </p>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-xs leading-relaxed text-text-secondary">
                        {s.description}
                      </p>
                      {s.estimated_duration ? (
                        <p className="inline-flex items-center gap-1.5 text-[11px] text-text-secondary">
                          <Clock className="h-3.5 w-3.5 text-metallic-gold" />
                          Estimasi: {s.estimated_duration}
                        </p>
                      ) : null}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <Card className="h-fit border-metallic-gold/30 bg-card-bg">
            <CardHeader>
              <CardTitle className="font-heading text-base text-text-primary">
                Formulir Permintaan Layanan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ServiceRequestForm
                services={services.map((s) => ({
                  id: s.id,
                  name: s.name,
                  pricing_type: s.pricing_type,
                  base_price: s.base_price,
                }))}
              />
            </CardContent>
          </Card>
        </div>

        <OrderStatusLookup />
      </section>
    </>
  );
}
