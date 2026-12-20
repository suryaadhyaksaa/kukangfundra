import {
  Download,
  Globe,
  Handshake,
  Mail,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { SponsorshipForm } from "@/components/forms/public/sponsorship-form";
import { PublicPageHeader } from "@/components/public/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SITE_CONFIG } from "@/lib/config/site";
import { formatRupiah } from "@/lib/utils";
import {
  getPublicPrograms,
  getPublicSponsorshipData,
} from "@/services/public-data";

export const revalidate = 60;

export default async function SponsorshipPage() {
  const [{ packages, sponsors }, programs] = await Promise.all([
    getPublicSponsorshipData(),
    getPublicPrograms(),
  ]);

  return (
    <>
      <PublicPageHeader
        eyebrow="Kemitraan Strategis"
        title="Sponsorship & Partnership"
        description="Bangun kolaborasi berdampak bersama Divisi Fundraising Kukang EV ITERA melalui paket sponsorship terukur dan pelaporan pertanggungjawaban yang transparan."
        breadcrumb={[{ label: "Sponsorship" }]}
      />

      <section className="mx-auto max-w-7xl space-y-14 px-4 py-14 sm:px-6 lg:px-8">
        {/* Paket Sponsorship */}
        <div>
          <h2 className="mb-6 font-heading text-2xl font-bold text-text-primary">
            Paket Sponsorship
          </h2>
          {packages.length === 0 ? (
            <Card className="border-dashed border-border-subtle bg-card-bg/60">
              <CardContent className="p-8 text-center text-xs text-text-secondary">
                Paket sponsorship resmi akan ditampilkan otomatis setelah
                diaktifkan pada Dashboard Admin. Anda tetap dapat mengajukan
                diskusi kerja sama custom melalui formulir di bawah.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => {
                const benefits = Array.isArray(pkg.benefits)
                  ? pkg.benefits.map((b) => String(b))
                  : [];

                return (
                  <Card
                    key={pkg.id}
                    className="flex flex-col border-border-subtle bg-card-bg hover:border-metallic-gold/50"
                  >
                    <CardHeader>
                      <Badge className="mb-2 w-fit border border-metallic-gold/40 bg-metallic-gold/10 text-[10px] text-light-gold">
                        {pkg.code}
                      </Badge>
                      <CardTitle className="font-heading text-xl text-text-primary">
                        {pkg.name}
                      </CardTitle>
                      <p className="font-heading text-lg font-bold text-light-gold">
                        Mulai {formatRupiah(pkg.min_amount)}
                        {pkg.max_amount
                          ? ` – ${formatRupiah(pkg.max_amount)}`
                          : ""}
                      </p>
                    </CardHeader>
                    <CardContent className="flex flex-1 flex-col justify-between space-y-5">
                      <div className="space-y-3">
                        {pkg.description ? (
                          <p className="text-xs leading-relaxed text-text-secondary">
                            {pkg.description}
                          </p>
                        ) : null}
                        {benefits.length > 0 ? (
                          <ul className="space-y-1.5 text-xs text-text-primary">
                            {benefits.map((b) => (
                              <li key={b} className="flex items-start gap-2">
                                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-metallic-gold" />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>

                      {pkg.proposal_path ? (
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="w-full border-metallic-gold/50 bg-transparent text-xs text-light-gold hover:bg-metallic-gold/10"
                        >
                          <a href={`/api/public/files?packageId=${pkg.id}`}>
                            <Download className="mr-1.5 h-3.5 w-3.5" />
                            Unduh Proposal Paket
                          </a>
                        </Button>
                      ) : null}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Form Pengajuan + Kontak PIC */}
        <div className="grid gap-8 lg:grid-cols-3">
          <Card className="border-metallic-gold/30 bg-card-bg lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-heading text-lg text-text-primary">
                <Handshake className="h-5 w-5 text-metallic-gold" />
                Formulir Pengajuan Sponsorship
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SponsorshipForm
                packages={packages.map((p) => ({ id: p.id, name: p.name }))}
                programs={programs.map((p) => ({ id: p.id, name: p.name }))}
              />
            </CardContent>
          </Card>

          <div className="space-y-5">
            <Card className="border-border-subtle bg-card-bg">
              <CardHeader>
                <CardTitle className="font-heading text-base text-text-primary">
                  Kontak PIC Sponsorship
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-text-secondary">
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-metallic-gold" />
                  <span>
                    {SITE_CONFIG.contact.email ??
                      "Diatur melalui Pengaturan Admin"}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MessageCircle className="h-4 w-4 text-metallic-gold" />
                  <span>
                    {SITE_CONFIG.contact.whatsapp ??
                      "Diatur melalui Pengaturan Admin"}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Mitra yang Mengizinkan Publikasi (Tanpa Nama Sponsor Fiktif) */}
        <div>
          <h2 className="mb-4 font-heading text-xl font-bold text-text-primary">
            Mitra Resmi Terpublikasi
          </h2>
          {sponsors.length === 0 ? (
            <Card className="border-dashed border-border-subtle bg-card-bg/60">
              <CardContent className="p-8 text-center text-xs text-text-secondary">
                Belum ada mitra yang dipublikasikan. Sistem hanya menampilkan
                mitra resmi yang telah memberikan izin publikasi di database.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {sponsors.map((s) => (
                <Card key={s.id} className="border-border-subtle bg-card-bg">
                  <CardContent className="space-y-2 p-5">
                    <p className="font-heading text-sm font-bold text-text-primary">
                      {s.company_name}
                    </p>
                    {s.industry ? (
                      <p className="text-[11px] text-text-secondary">
                        {s.industry}
                      </p>
                    ) : null}
                    {s.website_url ? (
                      <a
                        href={s.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-light-gold hover:underline"
                      >
                        <Globe className="h-3 w-3" />
                        Website Mitra
                      </a>
                    ) : null}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
