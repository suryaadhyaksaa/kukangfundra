import { FileDown } from "lucide-react";
import { AdminModuleHeader } from "@/components/admin/module-header";
import {
  CreateServiceForm,
  ServiceToggleButton,
} from "@/components/admin/modules/event-service-donation-forms";
import { OrderFulfillmentForm } from "@/components/admin/modules/order-status-form";
import { PermissionGate } from "@/components/admin/permission-gate";
import { StatusBadge } from "@/components/public/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePagePermission } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/permissions/matrix";
import { formatRupiah } from "@/lib/utils";
import { getAdminServices } from "@/services/admin-data";

export default async function AdminServicesPage() {
  const ctx = await requirePagePermission("services:view");
  const canManage = hasPermission(ctx.permissions, "services:manage");
  const canManageOrders = hasPermission(ctx.permissions, "orders:manage");
  const { services, requests, programs } = await getAdminServices();

  return (
    <div className="space-y-6">
      <AdminModuleHeader
        title="Usaha & Jasa Fundraising"
        description="Kelola katalog jasa unit usaha divisi serta antrean penawaran harga (custom quote) dari klien."
        badge={`${services.length} Layanan · ${requests.length} Permintaan`}
      />

      <PermissionGate allowed={canManage}>
        <Card className="border-metallic-gold/30 bg-card-bg">
          <CardHeader>
            <CardTitle className="font-heading text-base">
              Tambah Layanan Usaha & Jasa
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CreateServiceForm programs={programs} />
          </CardContent>
        </Card>
      </PermissionGate>

      <div className="grid gap-4 md:grid-cols-2">
        {services.map((s) => (
          <Card key={s.id} className="border-border-subtle bg-card-bg">
            <CardContent className="flex items-start justify-between gap-3 p-4 text-xs">
              <div>
                <p className="text-[10px] text-metallic-gold uppercase">
                  {s.category}
                </p>
                <h3 className="font-heading text-sm font-bold text-text-primary">
                  {s.name}
                </h3>
                <p className="mt-1 font-semibold text-light-gold">
                  {s.pricing_type === "custom_quote"
                    ? "Custom Quote"
                    : s.pricing_type === "starting_from"
                      ? `Mulai ${formatRupiah(s.base_price)}`
                      : formatRupiah(s.base_price)}
                </p>
                <p className="mt-1 text-text-secondary">{s.description}</p>
              </div>
              <PermissionGate allowed={canManage}>
                <ServiceToggleButton id={s.id} isActive={s.is_active} />
              </PermissionGate>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border-subtle bg-card-bg">
        <CardHeader>
          <CardTitle className="font-heading text-base">
            Permintaan Jasa Masuk
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {requests.length === 0 ? (
            <p className="text-xs text-text-secondary">
              Belum ada permintaan jasa.
            </p>
          ) : (
            requests.map((r) => (
              <div
                key={r.id}
                className="space-y-2.5 rounded-lg border border-border-subtle bg-bg-secondary p-4 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-light-gold">
                      {r.order_code}
                    </span>
                    <StatusBadge status={r.fulfillment_status} />
                  </div>
                  <span className="font-semibold text-text-primary">
                    {formatRupiah(r.total_amount)}
                  </span>
                </div>
                <p className="font-medium text-text-primary">
                  {r.customer_name} · {r.customer_phone} · {r.customer_email}
                </p>
                {r.service_notes ? (
                  <p className="text-text-secondary">{r.service_notes}</p>
                ) : null}
                {r.brief_file_path ? (
                  <a
                    href={`/api/admin/files?bucket=private-documents&path=${encodeURIComponent(r.brief_file_path)}`}
                    className="inline-flex items-center gap-1 text-light-gold hover:underline"
                  >
                    <FileDown className="h-3.5 w-3.5" /> Unduh Brief Klien
                  </a>
                ) : null}
                <PermissionGate allowed={canManageOrders}>
                  <OrderFulfillmentForm
                    orderId={r.id}
                    currentStatus={r.fulfillment_status}
                    isService
                    currentTotal={r.total_amount}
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
