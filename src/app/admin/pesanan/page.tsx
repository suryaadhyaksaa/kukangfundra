import Link from "next/link";
import { FileDown } from "lucide-react";
import { AdminModuleHeader } from "@/components/admin/module-header";
import { OrderFulfillmentForm } from "@/components/admin/modules/order-status-form";
import { PermissionGate } from "@/components/admin/permission-gate";
import { StatusBadge } from "@/components/public/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePagePermission } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/permissions/matrix";
import { formatRupiah } from "@/lib/utils";
import { getAdminOrders } from "@/services/admin-data";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; status?: string }>;
}) {
  const ctx = await requirePagePermission("orders:view");
  const canManage = hasPermission(ctx.permissions, "orders:manage");
  const params = await searchParams;
  const orders = await getAdminOrders(params.type, params.status);

  const types = [
    { key: "all", label: "Semua" },
    { key: "merchandise", label: "Merchandise" },
    { key: "pre_order", label: "Pre-Order" },
    { key: "service", label: "Usaha & Jasa" },
  ];

  return (
    <div className="space-y-6">
      <AdminModuleHeader
        title="Manajemen Pesanan"
        description="Kelola seluruh pesanan merchandise, pre-order, dan permintaan jasa serta progres produksinya."
        badge={`${orders.length} Pesanan`}
      />

      <div className="flex flex-wrap gap-2">
        {types.map((t) => (
          <Button
            key={t.key}
            asChild
            size="sm"
            variant={(params.type ?? "all") === t.key ? "default" : "outline"}
            className={
              (params.type ?? "all") === t.key
                ? "bg-primary-red text-xs hover:bg-deep-red"
                : "border-border-subtle bg-card-bg text-xs text-text-secondary"
            }
          >
            <Link
              href={
                t.key === "all"
                  ? "/admin/pesanan"
                  : `/admin/pesanan?type=${t.key}`
              }
            >
              {t.label}
            </Link>
          </Button>
        ))}
      </div>

      <Card className="border-border-subtle bg-card-bg">
        <CardHeader>
          <CardTitle className="font-heading text-base text-text-primary">
            Daftar Pesanan Masuk
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-xs text-text-secondary">
              Belum ada pesanan pada filter ini.
            </p>
          ) : (
            orders.map((o) => (
              <div
                key={o.id}
                className="space-y-3 rounded-lg border border-border-subtle bg-bg-secondary p-4 text-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-light-gold">
                        {o.order_code}
                      </span>
                      <StatusBadge status={o.payment_status} />
                      <StatusBadge status={o.fulfillment_status} />
                    </div>
                    <p className="mt-1 font-medium text-text-primary">
                      {o.customer_name} · {o.customer_phone} ·{" "}
                      {o.customer_email}
                    </p>
                    {o.shipping_address ? (
                      <p className="mt-0.5 text-[11px] text-text-secondary">
                        Alamat: {o.shipping_address}
                      </p>
                    ) : null}
                    {o.service_notes ? (
                      <p className="mt-0.5 text-[11px] text-text-secondary">
                        Brief: {o.service_notes}
                      </p>
                    ) : null}
                  </div>
                  <div className="text-right">
                    <p className="font-heading text-base font-bold text-light-gold">
                      {formatRupiah(o.total_amount)}
                    </p>
                    {o.brief_file_path ? (
                      <a
                        href={`/api/admin/files?bucket=private-documents&path=${encodeURIComponent(o.brief_file_path)}`}
                        className="mt-1 inline-flex items-center gap-1 text-[11px] text-metallic-gold hover:underline"
                      >
                        <FileDown className="h-3.5 w-3.5" />
                        Unduh Brief
                      </a>
                    ) : null}
                  </div>
                </div>

                {o.order_items.length > 0 ? (
                  <div className="rounded border border-border-subtle bg-card-bg px-3 py-2 text-[11px] text-text-secondary">
                    {o.order_items.map((item) => (
                      <p key={item.id}>
                        {item.quantity}× {item.item_name_snapshot}
                        {item.variant_label_snapshot
                          ? ` (${item.variant_label_snapshot})`
                          : ""}{" "}
                        — {formatRupiah(item.unit_price_snapshot)}
                      </p>
                    ))}
                  </div>
                ) : null}

                <PermissionGate allowed={canManage}>
                  <OrderFulfillmentForm
                    orderId={o.id}
                    currentStatus={o.fulfillment_status}
                    isService={o.order_type === "service"}
                    currentTotal={o.total_amount}
                  />
                </PermissionGate>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
