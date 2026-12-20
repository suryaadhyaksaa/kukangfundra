import { getServerNow } from "@/lib/time";
import Image from "next/image";
import { Clock, Package } from "lucide-react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { OrderForm } from "@/components/forms/public/order-form";
import { OrderStatusLookup } from "@/components/public/order-status-lookup";
import { PublicPageHeader } from "@/components/public/page-header";
import { PaymentInstructionsCard } from "@/components/public/payment-instructions-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPublicStorageUrl } from "@/lib/supabase/storage";
import { formatRupiah } from "@/lib/utils";
import {
  getPublicPaymentInstructions,
  getPublicProducts,
} from "@/services/public-data";

export const revalidate = 60;

export default async function PreOrderPage() {
  const [products, accounts] = await Promise.all([
    getPublicProducts({ preOrderOnly: true }),
    getPublicPaymentInstructions(),
  ]);

  const now = getServerNow();

  return (
    <>
      <PublicPageHeader
        eyebrow="Pre-Order Batch"
        title="Sesi Pre-Order Resmi"
        description="Pesan merchandise produksi khusus pada periode pre-order terbuka. Harga dikunci sebagai snapshot saat pemesanan dibuat."
        breadcrumb={[{ label: "Pre-Order" }]}
      />

      <section className="mx-auto max-w-7xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
        {products.length === 0 ? (
          <Card className="border-dashed border-border-subtle bg-card-bg/60">
            <CardContent className="flex flex-col items-center gap-3 p-12 text-center">
              <Package className="h-8 w-8 text-metallic-gold/70" />
              <p className="font-heading text-base font-semibold text-text-primary">
                Belum ada batch pre-order yang dibuka
              </p>
              <p className="max-w-md text-xs text-text-secondary">
                Nantikan jadwal pre-order berikutnya atau cek produk ready stock
                di halaman Merchandise.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {products.map((product) => {
              const imgUrl = getPublicStorageUrl(
                "merchandise-images",
                product.thumbnail_path,
              );
              const poOpen = Boolean(
                product.po_start_at &&
                product.po_end_at &&
                now >= new Date(product.po_start_at).getTime() &&
                now <= new Date(product.po_end_at).getTime(),
              );

              return (
                <Card
                  key={product.id}
                  className="overflow-hidden border-border-subtle bg-card-bg"
                >
                  <div className="grid lg:grid-cols-2">
                    <div className="flex flex-col justify-between p-6">
                      <div className="space-y-4">
                        <div className="relative h-60 w-full overflow-hidden rounded-lg bg-bg-secondary">
                          {imgUrl ? (
                            <Image
                              src={imgUrl}
                              alt={product.name}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <Package className="h-12 w-12 text-border-subtle" />
                            </div>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            className={`border text-[10px] ${
                              poOpen
                                ? "border-metallic-gold/50 bg-metallic-gold/15 text-light-gold"
                                : "border-primary-red/50 bg-deep-red/30 text-text-primary"
                            }`}
                          >
                            {poOpen ? "PO Dibuka" : "PO Ditutup"}
                          </Badge>
                          {product.po_estimated_days ? (
                            <span className="inline-flex items-center gap-1 text-xs text-text-secondary">
                              <Clock className="h-3.5 w-3.5 text-metallic-gold" />
                              Estimasi produksi {product.po_estimated_days} hari
                              kerja
                            </span>
                          ) : null}
                        </div>
                        <h2 className="font-heading text-2xl font-bold text-text-primary">
                          {product.name}
                        </h2>
                        <p className="font-heading text-xl font-bold text-light-gold">
                          {formatRupiah(product.base_price)}
                        </p>
                        <p className="text-sm leading-relaxed text-text-secondary">
                          {product.description}
                        </p>
                        {product.po_start_at && product.po_end_at ? (
                          <p className="rounded-md border border-border-subtle bg-bg-secondary px-3 py-2 text-xs text-text-secondary">
                            Periode PO:{" "}
                            <span className="text-text-primary">
                              {format(
                                new Date(product.po_start_at),
                                "d MMM yyyy HH:mm",
                                { locale: idLocale },
                              )}
                              {" – "}
                              {format(
                                new Date(product.po_end_at),
                                "d MMM yyyy HH:mm",
                                { locale: idLocale },
                              )}
                            </span>
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="border-t border-border-subtle bg-bg-secondary/40 p-6 lg:border-t-0 lg:border-l">
                      <CardHeader className="px-0 pt-0 pb-4">
                        <CardTitle className="font-heading text-base text-text-primary">
                          Formulir Pre-Order
                        </CardTitle>
                      </CardHeader>
                      <OrderForm
                        productId={product.id}
                        productName={product.name}
                        basePrice={product.base_price}
                        orderType="pre_order"
                        variants={product.product_variants}
                        poOpen={poOpen}
                      />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <PaymentInstructionsCard accounts={accounts} />
          <OrderStatusLookup />
        </div>
      </section>
    </>
  );
}
