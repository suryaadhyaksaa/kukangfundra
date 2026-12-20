import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { PublicPageHeader } from "@/components/public/page-header";
import { OrderStatusLookup } from "@/components/public/order-status-lookup";
import { StatusBadge } from "@/components/public/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getPublicStorageUrl } from "@/lib/supabase/storage";
import { formatRupiah } from "@/lib/utils";
import { getPublicProducts } from "@/services/public-data";

export const revalidate = 60;

export default async function ProductsPage() {
  const products = await getPublicProducts();

  return (
    <>
      <PublicPageHeader
        eyebrow="Merchandise Resmi"
        title="Katalog Produk Fundraising"
        description="Jelajahi merchandise ready stock maupun pre-order resmi. Seluruh transaksi tercatat otomatis dan diverifikasi melalui sistem keuangan divisi."
        breadcrumb={[{ label: "Merchandise" }]}
      />

      <section className="mx-auto max-w-7xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        {products.length === 0 ? (
          <Card className="border-dashed border-border-subtle bg-card-bg/60">
            <CardContent className="flex flex-col items-center gap-3 p-12 text-center">
              <ShoppingBag className="h-8 w-8 text-metallic-gold/70" />
              <p className="font-heading text-base font-semibold text-text-primary">
                Katalog merchandise belum tersedia
              </p>
              <p className="max-w-md text-xs text-text-secondary">
                Produk yang diaktifkan melalui Dashboard Admin (/admin/produk)
                akan tampil otomatis beserta stok varian aktualnya.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
              const imgUrl = getPublicStorageUrl(
                "merchandise-images",
                product.thumbnail_path,
              );
              const totalStock = product.product_variants.reduce(
                (sum, v) => sum + v.stock_quantity,
                0,
              );

              return (
                <Card
                  key={product.id}
                  className="flex flex-col overflow-hidden border-border-subtle bg-card-bg transition-colors hover:border-metallic-gold/40"
                >
                  <div className="relative h-56 w-full bg-bg-secondary">
                    {imgUrl ? (
                      <Image
                        src={imgUrl}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <ShoppingBag className="h-10 w-10 text-border-subtle" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3 flex gap-1.5">
                      {product.is_pre_order ? (
                        <Badge className="border border-metallic-gold/50 bg-metallic-gold/15 text-[10px] text-light-gold">
                          Pre-Order
                        </Badge>
                      ) : (
                        <StatusBadge
                          status={
                            totalStock > 0 ? product.status : "out_of_stock"
                          }
                        />
                      )}
                    </div>
                  </div>

                  <CardContent className="flex flex-1 flex-col p-5">
                    <p className="text-[10px] font-semibold tracking-[0.16em] text-text-secondary uppercase">
                      {product.category}
                    </p>
                    <h2 className="mt-1 font-heading text-lg font-bold text-text-primary">
                      {product.name}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-xs text-text-secondary">
                      {product.description}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                      <p className="font-heading text-lg font-bold text-light-gold">
                        {formatRupiah(product.base_price)}
                      </p>
                      <span className="text-[11px] text-text-secondary">
                        {product.is_pre_order
                          ? `${product.product_variants.length} varian`
                          : `Stok: ${totalStock}`}
                      </span>
                    </div>

                    <div className="mt-5 pt-2">
                      <Button
                        asChild
                        size="sm"
                        className="w-full bg-primary-red hover:bg-deep-red"
                      >
                        <Link href={`/produk/${product.slug}`}>
                          Detail & Pesan
                          <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <OrderStatusLookup />
      </section>
    </>
  );
}
