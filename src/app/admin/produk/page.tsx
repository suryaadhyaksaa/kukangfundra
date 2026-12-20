import { AdminModuleHeader } from "@/components/admin/module-header";
import {
  CreateProductForm,
  CreateVariantForm,
} from "@/components/admin/modules/product-stock-forms";
import { PermissionGate } from "@/components/admin/permission-gate";
import { StatusBadge } from "@/components/public/status-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePagePermission } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/permissions/matrix";
import { formatRupiah } from "@/lib/utils";
import { getAdminProducts } from "@/services/admin-data";

export default async function AdminProductsPage() {
  const ctx = await requirePagePermission("products:view");
  const canManage = hasPermission(ctx.permissions, "products:manage");
  const { products, programs } = await getAdminProducts();

  return (
    <div className="space-y-6">
      <AdminModuleHeader
        title="Merchandise & Pre-Order"
        description="Kelola katalog produk ready stock maupun batch pre-order beserta varian SKU dan harganya."
        badge={`${products.length} Produk`}
      />

      <PermissionGate allowed={canManage}>
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border-metallic-gold/30 bg-card-bg lg:col-span-2">
            <CardHeader>
              <CardTitle className="font-heading text-base text-text-primary">
                Tambah Produk Baru
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CreateProductForm programs={programs} />
            </CardContent>
          </Card>

          <Card className="border-border-subtle bg-card-bg">
            <CardHeader>
              <CardTitle className="font-heading text-base text-text-primary">
                Tambah Varian SKU
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CreateVariantForm
                products={products.map((p) => ({ id: p.id, name: p.name }))}
              />
            </CardContent>
          </Card>
        </div>
      </PermissionGate>

      <Card className="border-border-subtle bg-card-bg">
        <CardHeader>
          <CardTitle className="font-heading text-base text-text-primary">
            Katalog Produk & Varian
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {products.length === 0 ? (
            <p className="text-xs text-text-secondary">
              Belum ada produk merchandise.
            </p>
          ) : (
            products.map((p) => (
              <div
                key={p.id}
                className="rounded-lg border border-border-subtle bg-bg-secondary p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-heading text-sm font-bold text-text-primary">
                        {p.name}
                      </h3>
                      <StatusBadge status={p.status} />
                      {p.is_pre_order ? (
                        <Badge className="border border-metallic-gold/40 bg-metallic-gold/10 text-[10px] text-light-gold">
                          PO
                        </Badge>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-text-secondary">
                      {p.category} · Harga dasar:{" "}
                      <span className="font-semibold text-light-gold">
                        {formatRupiah(p.base_price)}
                      </span>
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-text-secondary">
                    /{p.slug}
                  </span>
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {p.product_variants.length === 0 ? (
                    <p className="text-[11px] text-primary-red">
                      Belum ada varian SKU — tambahkan agar bisa dipesan.
                    </p>
                  ) : (
                    p.product_variants.map((v) => (
                      <div
                        key={v.id}
                        className="flex items-center justify-between rounded border border-border-subtle bg-card-bg px-3 py-2 text-xs"
                      >
                        <div>
                          <p className="font-medium text-text-primary">
                            {v.variant_name}
                          </p>
                          <p className="font-mono text-[10px] text-text-secondary">
                            {v.sku}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-light-gold">
                            {formatRupiah(v.price_override ?? p.base_price)}
                          </p>
                          <p className="text-[10px] text-text-secondary">
                            Stok: {v.stock_quantity}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
