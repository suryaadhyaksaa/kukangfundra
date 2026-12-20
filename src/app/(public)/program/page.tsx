import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Target } from "lucide-react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { PublicPageHeader } from "@/components/public/page-header";
import { StatusBadge } from "@/components/public/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getPublicStorageUrl } from "@/lib/supabase/storage";
import { formatRupiah } from "@/lib/utils";
import { getPublicPrograms } from "@/services/public-data";

export const revalidate = 60;

export default async function ProgramsPage() {
  const programs = await getPublicPrograms();

  return (
    <>
      <PublicPageHeader
        eyebrow="Program Fundraising"
        title="Daftar Program Pendanaan"
        description="Pantau target dana, realisasi terverifikasi, periode pelaksanaan, serta status seluruh program aktif Divisi Fundraising Kukang EV ITERA."
        breadcrumb={[{ label: "Program" }]}
      />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {programs.length === 0 ? (
          <Card className="border-dashed border-border-subtle bg-card-bg/60">
            <CardContent className="flex flex-col items-center gap-3 p-12 text-center">
              <Target className="h-8 w-8 text-metallic-gold/70" />
              <p className="font-heading text-base font-semibold text-text-primary">
                Belum ada program fundraising yang dipublikasikan
              </p>
              <p className="max-w-md text-xs text-text-secondary">
                Program yang diterbitkan melalui Dashboard Admin akan tampil
                otomatis di sini beserta progres realisasi dari buku kas
                terverifikasi.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {programs.map((program) => {
              const posterUrl = getPublicStorageUrl(
                "public-assets",
                program.poster_path,
              );
              const pct =
                program.target_amount > 0
                  ? Math.min(
                      100,
                      Math.round(
                        (program.collected_amount / program.target_amount) *
                          100,
                      ),
                    )
                  : 0;

              return (
                <Card
                  key={program.id}
                  className="flex flex-col overflow-hidden border-border-subtle bg-card-bg transition-colors hover:border-metallic-gold/40"
                >
                  <div className="relative h-44 w-full bg-bg-secondary">
                    {posterUrl ? (
                      <Image
                        src={posterUrl}
                        alt={program.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Target className="h-10 w-10 text-border-subtle" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <StatusBadge status={program.status} />
                    </div>
                  </div>

                  <CardContent className="flex flex-1 flex-col p-5">
                    <p className="text-[10px] font-semibold tracking-[0.16em] text-metallic-gold uppercase">
                      {program.category.replaceAll("_", " ")}
                    </p>
                    <h2 className="mt-1.5 font-heading text-lg font-bold text-text-primary">
                      {program.name}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-text-secondary">
                      {program.short_summary ?? program.description}
                    </p>

                    <div className="mt-5 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-light-gold">
                          {formatRupiah(program.collected_amount)}
                        </span>
                        <span className="text-text-secondary">{pct}%</span>
                      </div>
                      <Progress value={pct} className="h-2 bg-bg-secondary" />
                      <p className="text-[11px] text-text-secondary">
                        Target: {formatRupiah(program.target_amount)}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center gap-1.5 text-[11px] text-text-secondary">
                      <CalendarDays className="h-3.5 w-3.5 text-metallic-gold" />
                      {format(new Date(program.start_date), "d MMM yyyy", {
                        locale: idLocale,
                      })}
                      {program.end_date
                        ? ` – ${format(new Date(program.end_date), "d MMM yyyy", { locale: idLocale })}`
                        : " – Berkelanjutan"}
                    </div>

                    <div className="mt-5 pt-2">
                      <Button
                        asChild
                        size="sm"
                        className="w-full bg-primary-red hover:bg-deep-red"
                      >
                        <Link href={`/program/${program.slug}`}>
                          Lihat Detail Program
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
      </section>
    </>
  );
}
