import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Handshake,
  Package,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  Zap,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { LOGO_PATH } from "@/lib/config/site";

export interface HeroMetrics {
  totalCollected: number;
  activeTarget: number;
  activeProgramsCount: number;
  verifiedDonations?: number;
  totalSponsors?: number;
}

export interface HeroSectionProps {
  metrics: HeroMetrics;
}

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);
}

const QUICK_ROUTES = [
  { href: "/produk", label: "Merchandise", icon: ShoppingBag },
  { href: "/pre-order", label: "Pre-Order", icon: Package },
  { href: "/sponsorship", label: "Sponsorship", icon: Handshake },
] as const;

export function HeroSection({ metrics }: HeroSectionProps) {
  const {
    totalCollected,
    activeTarget,
    activeProgramsCount,
    verifiedDonations = 0,
    totalSponsors = 0,
  } = metrics;

  const rawPercent =
    activeTarget > 0
      ? Math.min(100, Math.round((totalCollected / activeTarget) * 100))
      : 0;

  return (
    <section className="relative overflow-hidden border-b border-border-subtle bg-bg-primary">
      {/* Garis aksen atas khas Kukang EV (emas kiri -> merah kanan) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-metallic-gold/80 via-light-gold/70 to-primary-red/85"
      />

      {/* Grid sirkuit halus (ringan di GPU mobile) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_80%_70%_at_55%_30%,#000_55%,transparent_100%)]"
      />

      {/* Garis lintasan diagonal tipis di sudut kanan atas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 overflow-hidden lg:block"
      >
        <div className="absolute -top-24 right-20 h-[140%] w-px rotate-[24deg] bg-gradient-to-b from-transparent via-metallic-gold/20 to-transparent" />
        <div className="absolute -top-24 right-10 h-[140%] w-px rotate-[24deg] bg-gradient-to-b from-transparent via-primary-red/20 to-transparent" />
      </div>

      {/* Ambient radial glow selaras orientasi warna logo: emas kiri, merah kanan */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.16)_0%,transparent_68%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-4rem] bottom-[-6rem] h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(220,38,38,0.18)_0%,transparent_68%)]"
      />

      {/* Watermark emblem resmi Kukang EV (mix-blend-lighten langsung di wrapper) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -right-24 w-[310px] -translate-y-1/2 opacity-[0.09] mix-blend-lighten select-none sm:-right-16 sm:w-[420px] sm:opacity-[0.12] lg:-right-10 lg:w-[540px] lg:opacity-[0.16]"
      >
        <Image
          src={LOGO_PATH}
          alt=""
          width={540}
          height={540}
          className="h-auto w-full object-contain"
        />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        {/* Kolom Kiri: Identitas, Headline, CTA, & Jalur Cepat */}
        <div className="space-y-6 lg:col-span-7">
          {/* Eyebrow Pill dengan aksen split emas-merah */}
          <div className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-metallic-gold/30 bg-card-bg/90 px-3.5 py-1.5 shadow-sm shadow-black/30">
            <span
              aria-hidden="true"
              className="flex shrink-0 items-center gap-0.5"
            >
              <span className="h-2 w-2 rounded-full bg-metallic-gold" />
              <span className="h-2 w-2 rounded-full bg-primary-red" />
            </span>
            <span className="truncate text-[10px] font-semibold tracking-[0.13em] text-light-gold uppercase sm:text-[11px]">
              Portal Resmi Fundraising &bull; Kukang EV ITERA
            </span>
          </div>

          {/* Headline & Subtitle */}
          <div className="space-y-4">
            <h1 className="font-heading text-3xl leading-[1.08] font-black tracking-tight text-text-primary sm:text-5xl lg:text-[3.5rem]">
              Dukung Inovasi{" "}
              <span className="relative inline-block pb-1">
                <span className="bg-gradient-to-r from-light-gold via-metallic-gold to-amber-300 bg-clip-text text-transparent">
                  Mobil Listrik
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-gradient-to-r from-metallic-gold via-light-gold to-primary-red/90 opacity-90"
                />
              </span>{" "}
              Masa Depan.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-text-secondary sm:text-base lg:text-[1.05rem]">
              Setiap kontribusi, pembelian merchandise resmi, dan dukungan
              sponsorship mengalir secara transparan untuk riset, manufaktur,
              serta kompetisi{" "}
              <span className="font-semibold text-text-primary">
                Kukang EV Team ITERA
              </span>
              .
            </p>
          </div>

          {/* CTA Utama (seimbang 2 kolom di HP, rapat di desktop) */}
          <div className="space-y-3.5 pt-1">
            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <Button
                asChild
                size="lg"
                className="group h-12 bg-gradient-to-r from-primary-red to-deep-red px-4 text-sm font-semibold text-white shadow-lg shadow-primary-red/25 ring-1 ring-white/10 touch-manipulation transition-all active:scale-[0.98] sm:px-6 hover:brightness-110"
              >
                <Link href="/donasi">
                  Donasi Sekarang
                  <ArrowRight className="ml-2 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 border-border-subtle bg-card-bg/90 px-4 text-sm font-semibold text-text-primary touch-manipulation transition-all active:scale-[0.98] sm:px-6 hover:border-metallic-gold/55 hover:bg-bg-secondary hover:text-light-gold"
              >
                <Link href="/program">Lihat Program</Link>
              </Button>
            </div>

            {/* Jalur Kontribusi Cepat */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="mr-0.5 text-[11px] font-medium text-text-secondary/80">
                Jalur lain:
              </span>
              {QUICK_ROUTES.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle/80 bg-bg-secondary/70 px-3 py-1 text-[11px] font-medium text-text-secondary touch-manipulation transition-colors hover:border-metallic-gold/45 hover:bg-card-bg hover:text-light-gold"
                >
                  <Icon className="h-3 w-3 shrink-0 text-metallic-gold" />
                  <span>{label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Strip Kepercayaan */}
          <div className="grid grid-cols-1 gap-2.5 border-t border-border-subtle/70 pt-5 text-xs text-text-secondary sm:flex sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2.5">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-metallic-gold" />
              Terverifikasi Bendahara
            </span>
            <span className="inline-flex items-center gap-2">
              <TrendingUp className="h-4 w-4 shrink-0 text-primary-red" />
              Laporan Kas Real-Time
            </span>
            <span className="inline-flex items-center gap-2">
              <Zap className="h-4 w-4 shrink-0 text-light-gold" />
              100% Untuk Riset &amp; Kompetisi EV
            </span>
          </div>
        </div>

        {/* Kolom Kanan: Telemetry Pit-Board Card */}
        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-card-bg/95 p-5 shadow-2xl shadow-black/60 sm:p-6 lg:bg-card-bg/90 lg:backdrop-blur-md">
            {/* Garis aksen atas emas -> merah */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-metallic-gold via-light-gold to-primary-red"
            />

            {/* Corner HUD Bracket (nuansa telemetry balap) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-3 left-3 h-3 w-3 border-t border-l border-metallic-gold/40"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3 bottom-3 h-3 w-3 border-r border-b border-primary-red/40"
            />

            {/* Header Kartu dengan Emblem Kukang EV */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-metallic-gold/25 bg-bg-secondary/90 p-1">
                  <BrandLogo width={30} height={30} priority />
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-[11px] font-bold tracking-[0.14em] text-text-primary uppercase">
                    Progres Pendanaan Tim
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-text-secondary">
                    Kukang EV &middot; Kas Terverifikasi
                  </p>
                </div>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-emerald-400 uppercase">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse"
                />
                Live
              </span>
            </div>

            {/* Blok Angka Utama & Battery Charge Gauge */}
            <div className="mt-5 rounded-xl border border-border-subtle/80 bg-bg-secondary/65 p-4">
              <p className="font-heading text-3xl font-black tracking-tight text-text-primary tabular-nums sm:text-[2.25rem]">
                {formatRupiah(totalCollected)}
              </p>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-text-secondary">
                  Target aktif:{" "}
                  <strong className="font-semibold text-text-primary tabular-nums">
                    {formatRupiah(activeTarget)}
                  </strong>
                </span>
                <span className="rounded-md border border-metallic-gold/25 bg-metallic-gold/12 px-2 py-0.5 font-mono text-[11px] font-bold text-light-gold tabular-nums">
                  {rawPercent}% tercapai
                </span>
              </div>

              {/* Track progres bergaya indikator daya EV dengan pembagi 25/50/75% */}
              <div className="relative mt-3.5 h-3 w-full overflow-hidden rounded-full bg-bg-primary ring-1 ring-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary-red via-amber-500 to-light-gold transition-all duration-500"
                  style={{
                    width: `${Math.max(rawPercent, totalCollected > 0 ? 4 : 0)}%`,
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 grid grid-cols-4"
                >
                  <span className="border-r border-white/10" />
                  <span className="border-r border-white/10" />
                  <span className="border-r border-white/10" />
                  <span />
                </div>
              </div>
            </div>

            {/* 3 KPI Mini-Card */}
            <div className="mt-3.5 grid grid-cols-3 gap-2 sm:gap-2.5">
              <div className="rounded-xl border border-border-subtle/80 bg-bg-secondary/75 p-3 transition-colors hover:border-metallic-gold/35">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-light-gold/10 text-light-gold">
                  <Zap className="h-3.5 w-3.5" />
                </div>
                <p className="mt-2.5 font-heading text-xl font-extrabold text-text-primary tabular-nums">
                  {activeProgramsCount}
                </p>
                <p className="mt-0.5 text-[10px] leading-snug text-text-secondary sm:text-[11px]">
                  Program Aktif
                </p>
              </div>

              <div className="rounded-xl border border-border-subtle/80 bg-bg-secondary/75 p-3 transition-colors hover:border-primary-red/35">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-red/12 text-primary-red">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </div>
                <p className="mt-2.5 font-heading text-xl font-extrabold text-text-primary tabular-nums">
                  {verifiedDonations}
                </p>
                <p className="mt-0.5 text-[10px] leading-snug text-text-secondary sm:text-[11px]">
                  Donasi Valid
                </p>
              </div>

              <div className="rounded-xl border border-border-subtle/80 bg-bg-secondary/75 p-3 transition-colors hover:border-metallic-gold/35">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-metallic-gold/12 text-metallic-gold">
                  <Handshake className="h-3.5 w-3.5" />
                </div>
                <p className="mt-2.5 font-heading text-xl font-extrabold text-text-primary tabular-nums">
                  {totalSponsors}
                </p>
                <p className="mt-0.5 text-[10px] leading-snug text-text-secondary sm:text-[11px]">
                  Mitra Sponsor
                </p>
              </div>
            </div>

            {/* Footer Link Laporan Transparansi */}
            <div className="mt-4 border-t border-border-subtle/70 pt-3.5">
              <Link
                href="/transparansi"
                className="group flex items-center justify-between rounded-lg px-2 py-1.5 text-xs font-semibold text-text-secondary touch-manipulation transition-colors hover:bg-bg-secondary/80 hover:text-light-gold"
              >
                <span>Buka Laporan Transparansi Publik</span>
                <span className="flex h-6 w-6 items-center justify-center rounded-md border border-border-subtle bg-bg-secondary text-metallic-gold transition-colors group-hover:border-metallic-gold/50">
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}