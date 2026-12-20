import Image from "next/image";
import { CalendarDays, MapPin, Ticket } from "lucide-react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { EventRegistrationForm } from "@/components/forms/public/event-registration-form";
import { OrderStatusLookup } from "@/components/public/order-status-lookup";
import { PublicPageHeader } from "@/components/public/page-header";
import { PaymentInstructionsCard } from "@/components/public/payment-instructions-card";
import { StatusBadge } from "@/components/public/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPublicStorageUrl } from "@/lib/supabase/storage";
import { formatRupiah } from "@/lib/utils";
import {
  getPublicEvents,
  getPublicPaymentInstructions,
} from "@/services/public-data";

export const revalidate = 60;

export default async function EventsPage() {
  const [events, accounts] = await Promise.all([
    getPublicEvents(),
    getPublicPaymentInstructions(),
  ]);

  // Pengelompokan kalender per bulan
  const groupedByMonth = events.reduce<Record<string, typeof events>>(
    (acc, ev) => {
      const key = format(new Date(ev.event_start_at), "MMMM yyyy", {
        locale: idLocale,
      });
      if (!acc[key]) acc[key] = [];
      acc[key].push(ev);
      return acc;
    },
    {},
  );

  return (
    <>
      <PublicPageHeader
        eyebrow="Fundraising Events"
        title="Kalender & Pendaftaran Event"
        description="Ikuti agenda penggalangan dana resmi Divisi Fundraising Kukang EV ITERA. Cek lokasi, harga tiket, jadwal, dan lakukan pendaftaran langsung."
        breadcrumb={[{ label: "Event" }]}
      />

      <section className="mx-auto max-w-7xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Kalender & Daftar Event */}
          <div className="space-y-8 lg:col-span-2">
            {events.length === 0 ? (
              <Card className="border-dashed border-border-subtle bg-card-bg/60">
                <CardContent className="flex flex-col items-center gap-3 p-12 text-center">
                  <CalendarDays className="h-8 w-8 text-metallic-gold/70" />
                  <p className="font-heading text-base font-semibold text-text-primary">
                    Belum ada event fundraising terjadwal
                  </p>
                  <p className="max-w-md text-xs text-text-secondary">
                    Agenda yang dipublikasikan melalui Dashboard Admin akan
                    tampil otomatis per bulan di sini.
                  </p>
                </CardContent>
              </Card>
            ) : (
              Object.entries(groupedByMonth).map(([monthLabel, items]) => (
                <div key={monthLabel} className="space-y-4">
                  <h2 className="border-b border-border-subtle pb-2 font-heading text-lg font-bold text-light-gold">
                    {monthLabel}
                  </h2>
                  <div className="space-y-4">
                    {items.map((ev) => {
                      const posterUrl = getPublicStorageUrl(
                        "public-assets",
                        ev.poster_path,
                      );
                      return (
                        <Card
                          key={ev.id}
                          className="overflow-hidden border-border-subtle bg-card-bg"
                        >
                          <div className="grid sm:grid-cols-3">
                            <div className="relative h-44 bg-bg-secondary sm:h-auto">
                              {posterUrl ? (
                                <Image
                                  src={posterUrl}
                                  alt={ev.title}
                                  fill
                                  className="object-cover"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center">
                                  <CalendarDays className="h-10 w-10 text-border-subtle" />
                                </div>
                              )}
                            </div>
                            <CardContent className="space-y-3 p-5 sm:col-span-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <StatusBadge status={ev.status} />
                                <span className="inline-flex items-center gap-1 font-heading text-xs font-bold text-light-gold">
                                  <Ticket className="h-3.5 w-3.5" />
                                  {ev.ticket_price === 0
                                    ? "Gratis"
                                    : formatRupiah(ev.ticket_price)}
                                </span>
                              </div>
                              <h3 className="font-heading text-lg font-bold text-text-primary">
                                {ev.title}
                              </h3>
                              <p className="text-xs leading-relaxed text-text-secondary">
                                {ev.description}
                              </p>
                              <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
                                <span className="inline-flex items-center gap-1.5">
                                  <CalendarDays className="h-3.5 w-3.5 text-metallic-gold" />
                                  {format(
                                    new Date(ev.event_start_at),
                                    "d MMM yyyy, HH:mm",
                                    { locale: idLocale },
                                  )}{" "}
                                  WIB
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <MapPin className="h-3.5 w-3.5 text-metallic-gold" />
                                  {ev.location}
                                </span>
                              </div>
                            </CardContent>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Form Pendaftaran & Rekening */}
          <div className="space-y-5">
            <Card className="border-metallic-gold/30 bg-card-bg">
              <CardHeader>
                <CardTitle className="font-heading text-base text-text-primary">
                  Formulir Pendaftaran
                </CardTitle>
              </CardHeader>
              <CardContent>
                <EventRegistrationForm
                  events={events.map((e) => ({
                    id: e.id,
                    title: e.title,
                    ticket_price: e.ticket_price,
                    status: e.status,
                  }))}
                />
              </CardContent>
            </Card>
            <PaymentInstructionsCard accounts={accounts} />
          </div>
        </div>

        <OrderStatusLookup />
      </section>
    </>
  );
}
