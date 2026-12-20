import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { AdminModuleHeader } from "@/components/admin/module-header";
import {
  AttendanceButton,
  CreateEventForm,
} from "@/components/admin/modules/event-service-donation-forms";
import { PermissionGate } from "@/components/admin/permission-gate";
import { StatusBadge } from "@/components/public/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePagePermission } from "@/lib/auth/guards";
import { hasAnyPermission, hasPermission } from "@/lib/permissions/matrix";
import { formatRupiah } from "@/lib/utils";
import { getAdminEvents } from "@/services/admin-data";

export default async function AdminEventsPage() {
  const ctx = await requirePagePermission("events:view");
  const canCreate = hasPermission(ctx.permissions, "events:manage");
  const canCheckIn = hasAnyPermission(ctx.permissions, [
    "events:manage",
    "events:manage_assigned",
  ]);
  const { events, registrations, programs } = await getAdminEvents();

  return (
    <div className="space-y-6">
      <AdminModuleHeader
        title="Manajemen Event Fundraising"
        description="Kelola jadwal event penggalangan dana, tiket, kuota, dan daftar kehadiran peserta."
        badge={`${events.length} Event · ${registrations.length} Pendaftar`}
      />

      <PermissionGate allowed={canCreate}>
        <Card className="border-metallic-gold/30 bg-card-bg">
          <CardHeader>
            <CardTitle className="font-heading text-base">
              Buat Event Baru
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CreateEventForm programs={programs} />
          </CardContent>
        </Card>
      </PermissionGate>

      <div className="grid gap-4 md:grid-cols-2">
        {events.map((e) => (
          <Card key={e.id} className="border-border-subtle bg-card-bg">
            <CardContent className="space-y-2 p-4 text-xs">
              <div className="flex items-center justify-between">
                <StatusBadge status={e.status} />
                <span className="font-semibold text-light-gold">
                  {e.ticket_price === 0
                    ? "Gratis"
                    : formatRupiah(e.ticket_price)}
                </span>
              </div>
              <h3 className="font-heading text-sm font-bold text-text-primary">
                {e.title}
              </h3>
              <p className="text-text-secondary">
                {format(new Date(e.event_start_at), "d MMM yyyy, HH:mm", {
                  locale: idLocale,
                })}{" "}
                WIB · {e.location}
              </p>
              <p className="text-[11px] text-text-secondary">
                Kuota: {e.capacity ?? "Tanpa batas"} ·{" "}
                {e.is_published ? "Dipublikasikan" : "Draft"}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border-subtle bg-card-bg">
        <CardHeader>
          <CardTitle className="font-heading text-base">
            Daftar Peserta Event
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {registrations.length === 0 ? (
            <p className="text-xs text-text-secondary">
              Belum ada peserta mendaftar.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-subtle text-[11px] text-text-secondary uppercase">
                <tr>
                  <th className="py-2 pr-3">Kode</th>
                  <th className="py-2 pr-3">Peserta</th>
                  <th className="py-2 pr-3">Event</th>
                  <th className="py-2 pr-3">Tiket / Total</th>
                  <th className="py-2 pr-3">Status</th>
                  {canCheckIn ? <th className="py-2">Kehadiran</th> : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/60">
                {registrations.map((r) => {
                  const ev = Array.isArray(r.program_events)
                    ? r.program_events[0]
                    : r.program_events;
                  return (
                    <tr key={r.id}>
                      <td className="py-3 pr-3 font-mono text-light-gold">
                        {r.registration_code}
                      </td>
                      <td className="py-3 pr-3">
                        <p className="font-medium text-text-primary">
                          {r.participant_name}
                        </p>
                        <p className="text-[11px] text-text-secondary">
                          {r.participant_phone}
                        </p>
                      </td>
                      <td className="py-3 pr-3 text-text-secondary">
                        {(ev as { title?: string } | null)?.title ?? "—"}
                      </td>
                      <td className="py-3 pr-3 text-text-primary">
                        {r.ticket_quantity} tiket ·{" "}
                        {formatRupiah(r.total_amount)}
                      </td>
                      <td className="py-3 pr-3">
                        <div className="flex flex-wrap gap-1">
                          <StatusBadge status={r.payment_status} />
                          <StatusBadge status={r.registration_status} />
                        </div>
                      </td>
                      {canCheckIn ? (
                        <td className="py-3">
                          <AttendanceButton
                            id={r.id}
                            currentStatus={r.registration_status}
                          />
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
