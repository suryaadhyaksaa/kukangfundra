import { InstagramIcon } from "@/components/shared/instagram-icon";
import Link from "next/link";
import {
  ArrowUpRight,
  Mail,
  MessageCircle,
  Globe,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { BrandWatermark } from "@/components/shared/brand-watermark";
import { PUBLIC_NAV_ITEMS, SITE_CONFIG } from "@/lib/config/site";

export function PublicFooter() {
  const { mainWebsiteUrl, contact } = SITE_CONFIG;
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-border-subtle bg-bg-secondary">
      <BrandWatermark
        opacity={0.06}
        position="bottom-right"
        imageClassName="h-[320px] w-[320px] sm:h-[420px] sm:w-[420px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Kolom 1: Identitas Divisi */}
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center gap-3">
              <BrandLogo width={44} height={44} />
              <div>
                <p className="font-heading text-base font-bold tracking-wider text-text-primary">
                  {SITE_CONFIG.name}
                </p>
                <p className="text-xs tracking-wide text-metallic-gold">
                  {SITE_CONFIG.tagline}
                </p>
              </div>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-text-secondary">
              Platform pendukung terpisah untuk pengelolaan operasional,
              pendanaan, penjualan merchandise, sponsorship, donasi, dan
              transparansi keuangan {SITE_CONFIG.division}.
            </p>

            {/* Link ke Website Utama Kukang EV ITERA (diatur dinamis oleh admin) */}
            <div className="pt-2">
              {mainWebsiteUrl ? (
                <a
                  href={mainWebsiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-metallic-gold/40 bg-card-bg px-4 py-2 text-xs font-semibold tracking-wide text-light-gold transition-colors hover:border-metallic-gold hover:bg-metallic-gold/10"
                >
                  <Globe className="h-3.5 w-3.5" />
                  Kunjungi Website Utama Kukang EV ITERA
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-md border border-dashed border-border-subtle bg-bg-primary/60 px-3.5 py-2 text-xs text-text-secondary">
                  <Globe className="h-3.5 w-3.5 text-metallic-gold/70" />
                  Website Utama Kukang EV ITERA — tautan diatur admin di
                  Pengaturan
                </div>
              )}
            </div>
          </div>

          {/* Kolom 2: Navigasi Fundraising */}
          <div>
            <h3 className="mb-4 font-heading text-xs font-semibold tracking-[0.18em] text-metallic-gold uppercase">
              Platform Fundraising
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {PUBLIC_NAV_ITEMS.filter((i) => i.href !== "/").map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-text-secondary transition-colors hover:text-text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3: Kontak Resmi */}
          <div>
            <h3 className="mb-4 font-heading text-xs font-semibold tracking-[0.18em] text-metallic-gold uppercase">
              Kontak Divisi
            </h3>
            <ul className="space-y-3 text-sm text-text-secondary">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-metallic-gold" />
                <span>
                  {contact.email ?? "Diatur melalui Pengaturan Admin"}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-metallic-gold" />
                <span>
                  {contact.whatsapp
                    ? `WhatsApp PIC: ${contact.whatsapp}`
                    : "WhatsApp PIC diatur oleh Admin"}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <InstagramIcon className="mt-0.5 h-4 w-4 shrink-0 text-metallic-gold" />
                {contact.instagramUrl ? (
                  <a
                    href={contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-text-primary"
                  >
                    Instagram Kukang EV
                  </a>
                ) : (
                  <span>Instagram diatur oleh Admin</span>
                )}
              </li>
            </ul>

            <div className="mt-6">
              <Link
                href="/login"
                className="text-xs font-medium text-text-secondary underline decoration-border-subtle underline-offset-4 transition-colors hover:text-light-gold hover:decoration-metallic-gold"
              >
                Akses Dashboard Pengurus →
              </Link>
            </div>
          </div>
        </div>

        <div className="gold-hairline my-8 h-px w-full opacity-50" />

        <div className="flex flex-col items-start justify-between gap-2 text-xs text-text-secondary sm:flex-row sm:items-center">
          <p>
            © {year} {SITE_CONFIG.division}. Seluruh hak cipta dilindungi.
          </p>
          <p className="text-text-secondary/80">
            Fundraising Management System — Transparan, Terukur, Akuntabel
          </p>
        </div>
      </div>
    </footer>
  );
}
