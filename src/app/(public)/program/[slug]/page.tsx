import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, HeartHandshake, Target } from "lucide-react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { PublicPageHeader } from "@/components/public/page-header";
import { StatusBadge } from "@/components/public/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getPublicStorageUrl } from "@/lib/supabase/storage";
import { formatRupiah } from "@/lib/utils";
import { getPublicProgramBySlug } from "@/services/public-data";

export const revalidate = 60;

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getPublicProgramBySlug(slug);
  if (!result) notFound();

  const { program, updates } = result;
  const posterUrl = getPublicStorageUrl("public-assets", program.poster_path);
  const pct =
    program.target_amount > 0
      ? Math.min(
          100,
          Math.round((program.collected_amount / program.target_amount) * 100),
        )
      : 0;

  return (
    <>
      <PublicPageHeader
        eyebrow={program.category.replaceAll("_", " ")}
        title={program.name}
        description={
          program.short_summary ?? "Detail program fundraising Kukang EV ITERA."
        }
        breadcrumb={[
          { label: "Program", href: "/program" },
          { label: program.name },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href="/program"
          className="mb-6 inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-light-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Daftar Program
        </Link>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="relative h-72 w-full overflow-hidden rounded-xl border border-border-subtle bg-bg-secondary sm:h-96">
              {posterUrl ? (
                <Image
                  src={posterUrl}
                  alt={program.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Target className="h-14 w-14 text-border-subtle" />
                </div>
              )}
            </div>

            <Card className="border-border-subtle bg-card-bg">
              <CardHeader>
                <CardTitle className="font-heading text-lg text-text-primary">
                  Deskripsi Program
                </CardTitle>
              </CardHeader>
              <CardContent className="whitespace-pre-line text-sm leading-relaxed text-text-secondary">
                {program.description}
              </CardContent>
            </Card>

            <Card className="border-border-subtle bg-card-bg">
              <CardHeader>
                <CardTitle className="font-heading text-lg text-text-primary">
                  Perkembangan & Dokumentasi
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {updates.length === 0 ? (
                  <p className="text-xs text-text-secondary">
                    Belum ada pembaruan yang dipublikasikan untuk program ini.
                  </p>
                ) : (
                  updates.map((u) => (
                    <div
                      key={u.id}
                      className="rounded-md border border-border-subtle bg-bg-secondary p-4"
                    >
                      <p className="text-[11px] text-metallic-gold">
                        {format(
                          new Date(u.published_at ?? u.created_at),
                          "d MMMM yyyy",
                          { locale: idLocale },
                        )}
                      </p>
                      <h3 className="mt-1 font-heading text-sm font-semibold text-text-primary">
                        {u.title}
                      </h3>
                      <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-text-secondary">
                        {u.content}
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-5">
            <Card className="sticky top-24 border-metallic-gold/30 bg-card-bg">
              <CardContent className="space-y-5 p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-text-secondary uppercase tracking-wider">
                    Status Program
                  </span>
                  <StatusBadge status={program.status} />
                </div>

                <div>
                  <p className="text-xs text-text-secondary">
                    Dana Terkumpul (Verified)
                  </p>
                  <p className="mt-1 font-heading text-2xl font-bold text-light-gold">
                    {formatRupiah(program.collected_amount)}
                  </p>
                  <Progress
                    value={pct}
                    className="mt-3 h-2.5 bg-bg-secondary"
                  />
                  <div className="mt-2 flex items-center justify-between text-xs text-text-secondary">
                    <span>{pct}% tercapai</span>
                    <span>Target {formatRupiah(program.target_amount)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-md border border-border-subtle bg-bg-secondary p-3 text-xs text-text-secondary">
                  <CalendarDays className="h-4 w-4 shrink-0 text-metallic-gold" />
                  <span>
                    {format(new Date(program.start_date), "d MMM yyyy", {
                      locale: idLocale,
                    })}
                    {program.end_date
                      ? ` s.d. ${format(new Date(program.end_date), "d MMM yyyy", { locale: idLocale })}`
                      : " (Berkelanjutan)"}
                  </span>
                </div>

                {program.status === "active" ? (
                  <Button
                    asChild
                    className="h-11 w-full bg-primary-red font-semibold hover:bg-deep-red"
                  >
                    <Link href={`/donasi?program=${program.id}`}>
                      <HeartHandshake className="mr-2 h-4 w-4" />
                      Donasi untuk Program Ini
                    </Link>
                  </Button>
                ) : null}

                <Button
                  asChild
                  variant="outline"
                  className="w-full border-border-subtle bg-transparent text-xs hover:border-metallic-gold/50 hover:text-light-gold"
                >
                  <Link href="/transparansi">Lihat Laporan Transparansi</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
}
