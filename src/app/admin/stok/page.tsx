import { AdminModuleHeader } from "@/components/admin/module-header";
import { StockAdjustForm } from "@/components/admin/modules/product-stock-forms";
import { PermissionGate } from "@/components/admin/permission-gate";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePagePermission } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/permissions/matrix";
import { getAdminInventory } from "@/services/admin-data";

export default async function AdminInventoryPage() {
  const ctx = await requirePagePermission("inventory:view");
  const canManage = hasPermission(ctx.permissions, "inventory:manage");
  const variants = await getAdminInventory();

  return (
    <div className="space-y-6">
      <AdminModuleHeader
        title="Inventaris & Kontrol Stok"
        description="Pantau stok seluruh varian SKU merchandise dan lakukan penyesuaian restock/koreksi dengan catatan."
        badge={`${variants.length} SKU`}
      />

      <Card className="border-border-subtle bg-card-bg">
        <CardHeader>
          <CardTitle className="font-heading text-base text-text-primary">
            Daftar Stok Varian
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {variants.length === 0 ? (
            <p className="text-xs text-text-secondary">
              Belum ada varian produk.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-subtle text-[11px] text-text-secondary uppercase">
                <tr>
                  <th className="py-2.5 pr-4">Produk & Varian</th>
                  <th className="py-2.5 pr-4">SKU</th>
                  <th className="py-2.5 pr-4">Stok</th>
                  {canManage ? (
                    <th className="py-2.5">Penyesuaian Stok</th>
                  ) : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/60">
                {variants.map((v) => {
                  const prod = Array.isArray(v.products)
                    ? v.products[0]
                    : v.products;
                  const low = v.stock_quantity <= 5;
                  return (
                    <tr key={v.id}>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-text-primary">
                          {(prod as { name?: string } | null)?.name ?? "Produk"}
                        </p>
                        <p className="text-[11px] text-text-secondary">
                          {v.variant_name}
                        </p>
                      </td>
                      <td className="py-3 pr-4 font-mono text-[11px] text-text-secondary">
                        {v.sku}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge
                          className={
                            low
                              ? "border border-primary-red/50 bg-deep-red/30 text-text-primary"
                              : "border border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                          }
                        >
                          {v.stock_quantity} unit
                        </Badge>
                      </td>
                      {canManage ? (
                        <td className="py-3">
                          <PermissionGate allowed={canManage}>
                            <StockAdjustForm variantId={v.id} />
                          </PermissionGate>
                        </td>
                      ) : null}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
