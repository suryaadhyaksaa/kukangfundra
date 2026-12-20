import { getServerNow } from "@/lib/time";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { OrderForm } from "@/components/forms/public/order-form";
import { PublicPageHeader } from "@/components/public/page-header";
import { PaymentInstructionsCard } from "@/components/public/payment-instructions-card";
import { StatusBadge } from "@/components/public/status-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPublicStorageUrl } from "@/lib/supabase/storage";
import { formatRupiah } from "@/lib/utils";
import {
  getPublicPaymentInstructions,
  getPublicProductBySlug,
} from "@/services/public-data";

export const revalidate = 60;

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, accounts] = await Promise.all([
    getPublicProductBySlug(slug),
    getPublicPaymentInstructions(),
  ]);

  if (!product) notFound();

  const imgUrl = getPublicStorageUrl(
    "merchandise-images",
    product.thumbnail_path,
  );
  const now = getServerNow();
  const poOpen =
    !product.is_pre_order ||
    Boolean(
      product.po_start_at &&
      product.po_end_at &&
      now >= new Date(product.po_start_at).getTime() &&
      now <= new Date(product.po_end_at).getTime(),
    );

  return (
    <>
      <PublicPageHeader
        eyebrow={product.is_pre_order ? "Pre-Order Merchandise" : "Ready Stock"}
        title={product.name}
        description={product.category}
        breadcrumb={[
          { label: "Merchandise", href: "/produk" },
          { label: product.name },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href={product.is_pre_order ? "/pre-order" : "/produk"}
          className="mb-6 inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-light-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Katalog
        </Link>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="relative h-80 w-full overflow-hidden rounded-xl border border-border-subtle bg-bg-secondary sm:h-[420px]">
              {imgUrl ? (
                <Image
                  src={imgUrl}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <ShoppingBag className="h-14 w-14 text-border-subtle" />
                </div>
              )}
            </div>

            <Card className="border-border-subtle bg-card-bg">
              <CardHeader>
                <CardTitle className="font-heading text-base text-text-primary">
                  Deskripsi & Daftar Varian
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="whitespace-pre-line text-sm leading-relaxed text-text-secondary">
                  {product.description}
                </p>

                <div className="space-y-2">
                  {product.product_variants.map((v) => (
                    <div
                      key={v.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border-subtle bg-bg-secondary px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-medium text-text-primary">
                          {v.variant_name}
                          {v.size ? ` · ${v.size}` : ""}
                          {v.color ? ` · ${v.color}` : ""}
                        </p>
                        <p className="font-mono text-[10px] text-text-secondary">
                          SKU: {v.sku}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-light-gold">
                          {formatRupiah(v.price_override ?? product.base_price)}
                        </p>
                        {!product.is_pre_order ? (
                          <p className="text-[10px] text-text-secondary">
                            Stok: {v.stock_quantity}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <PaymentInstructionsCard accounts={accounts} />
          </div>

          <Card className="h-fit border-metallic-gold/30 bg-card-bg">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="font-heading text-lg text-text-primary">
                  Formulir Pemesanan
                </CardTitle>
                {product.is_pre_order ? (
                  <Badge className="border border-metallic-gold/50 bg-metallic-gold/15 text-[10px] text-light-gold">
                    Pre-Order
                  </Badge>
                ) : (
                  <StatusBadge status={product.status} />
                )}
              </div>
              <p className="font-heading text-2xl font-bold text-light-gold">
                {formatRupiah(product.base_price)}
              </p>
            </CardHeader>
            <CardContent>
              <OrderForm
                productId={product.id}
                productName={product.name}
                basePrice={product.base_price}
                orderType={product.is_pre_order ? "pre_order" : "merchandise"}
                variants={product.product_variants}
                poOpen={poOpen}
              />
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
