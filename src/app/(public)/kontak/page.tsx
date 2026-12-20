import { ArrowUpRight, Globe, Mail, MessageCircle } from "lucide-react";
import { ContactForm } from "@/components/forms/public/contact-form";
import { PublicPageHeader } from "@/components/public/page-header";
import { InstagramIcon } from "@/components/shared/instagram-icon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SITE_CONFIG } from "@/lib/config/site";

export default function ContactPage() {
  const { contact, mainWebsiteUrl } = SITE_CONFIG;

  return (
    <>
      <PublicPageHeader
        eyebrow="Hubungi Kami"
        title="Kontak Resmi Divisi Fundraising"
        description="Ada pertanyaan seputar donasi, merchandise, sponsorship, event, atau layanan jasa? Kirim pesan langsung melalui formulir resmi di bawah ini."
        breadcrumb={[{ label: "Kontak" }]}
      />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-5">
            <Card className="border-border-subtle bg-card-bg">
              <CardHeader>
                <CardTitle className="font-heading text-base text-text-primary">
                  Saluran Resmi
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-xs text-text-secondary">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-metallic-gold" />
                  <div>
                    <p className="font-semibold text-text-primary">
                      Email Divisi
                    </p>
                    <p>{contact.email ?? "Diatur melalui Pengaturan Admin"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-metallic-gold" />
                  <div>
                    <p className="font-semibold text-text-primary">
                      WhatsApp PIC
                    </p>
                    <p>
                      {contact.whatsapp ?? "Diatur melalui Pengaturan Admin"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <InstagramIcon className="mt-0.5 h-4 w-4 shrink-0 text-metallic-gold" />
                  <div>
                    <p className="font-semibold text-text-primary">
                      Instagram Kukang EV
                    </p>
                    {contact.instagramUrl ? (
                      <a
                        href={contact.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-light-gold hover:underline"
                      >
                        Kunjungi Instagram Resmi
                      </a>
                    ) : (
                      <p>Diatur melalui Pengaturan Admin</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-metallic-gold/30 bg-card-bg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-heading text-base text-text-primary">
                  <Globe className="h-4 w-4 text-metallic-gold" />
                  Website Utama Kukang EV ITERA
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-text-secondary">
                <p>
                  Halaman ini khusus mengelola operasional Divisi Fundraising.
                  Untuk informasi resmi organisasi dan teknis kendaraan,
                  kunjungi website utama tim.
                </p>
                {mainWebsiteUrl ? (
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="w-full border-metallic-gold/50 text-light-gold"
                  >
                    <a
                      href={mainWebsiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Buka Website Utama
                      <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                    </a>
                  </Button>
                ) : (
                  <p className="rounded border border-dashed border-border-subtle bg-bg-secondary p-2.5 text-[11px]">
                    URL website utama belum ditetapkan oleh admin
                    (NEXT_PUBLIC_MAIN_SITE_URL / Pengaturan Admin).
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="border-metallic-gold/30 bg-card-bg lg:col-span-2">
            <CardHeader>
              <CardTitle className="font-heading text-lg text-text-primary">
                Formulir Pertanyaan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ContactForm />
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
