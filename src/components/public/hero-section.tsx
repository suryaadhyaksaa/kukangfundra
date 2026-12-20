import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Handshake,
  ShieldCheck,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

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
      {/* Grid ringan & ambient radial-gradient (tanpa filter blur berat di GPU mobile) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,#000_60%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(220,38,38,0.18)_0%,transparent_68%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.14)_0%,transparent_68%)]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
        {/* Kolom Kiri */}
        <div className="space-y-6 lg:col-span-7 lg:space-y-7">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-metallic-gold/30 bg-card-bg/90 px-3.5 py-1.5">
            <span className="h-2 w-2 rounded-full bg-primary-red" />
            <span className="text-[11px] font-semibold tracking-[0.12em] text-light-gold uppercase">
              Portal Resmi Divisi Fundraising &bull; Kukang EV Team
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="font-heading text-3xl leading-[1.1] font-black tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
              Dukung Inovasi{" "}
              <span className="bg-gradient-to-r from-light-gold via-metallic-gold to-amber-300 bg-clip-text text-transparent">
                Mobil Listrik
              </span>{" "}
              Masa Depan.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-text-secondary sm:text-base lg:text-lg">
              Setiap kontribusi, pembelian merchandise resmi, dan dukungan
              sponsorship mengalir secara transparan untuk riset, manufaktur,
              dan kompetisi{" "}
              <span className="font-semibold text-text-primary">
                Kukang EV Team
              </span>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              asChild
              size="lg"
              className="group h-12 flex-1 bg-gradient-to-r from-primary-red to-deep-red px-6 text-sm font-semibold text-white shadow-lg shadow-primary-red/25 touch-manipulation transition-transform active:scale-[0.98] sm:flex-none hover:brightness-110"
            >
              <Link href="/donasi">
                Donasi Sekarang
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>

            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 flex-1 border-border-subtle bg-card-bg px-6 text-sm font-semibold text-text-primary touch-manipulation transition-transform active:scale-[0.98] sm:flex-none hover:border-metallic-gold/50 hover:text-light-gold"
            >
              <Link href="/program">Lihat Program</Link>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border-subtle/70 pt-5 text-xs text-text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-metallic-gold" />
              Terverifikasi Bendahara
            </span>
            <span className="inline-flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 shrink-0 text-primary-red" />
              Laporan Kas Real-Time
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 shrink-0 text-light-gold" />
              100% Untuk Riset &amp; Kompetisi EV
            </span>
          </div>
        </div>

        {/* Kolom Kanan: Telemetry Funding Card */}
        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-card-bg p-5 shadow-xl shadow-black/50 sm:p-7 lg:bg-card-bg/90 lg:backdrop-blur-md">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary-red via-metallic-gold to-light-gold" />

            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold tracking-[0.16em] text-text-secondary uppercase">
                Progres Pendanaan Tim
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-emerald-400 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Live
              </span>
            </div>

            <div className="mt-4">
              <p className="font-heading text-3xl font-black tracking-tight text-text-primary sm:text-4xl">
                {formatRupiah(totalCollected)}
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-text-secondary">
                  Target aktif:{" "}
                  <strong className="font-semibold text-text-primary">
                    {formatRupiah(activeTarget)}
                  </strong>
                </span>
                <span className="rounded-md bg-metallic-gold/15 px-2 py-0.5 font-mono text-xs font-bold text-light-gold">
                  {rawPercent}% tercapai
                </span>
              </div>
            </div>

            <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-bg-secondary ring-1 ring-white/5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary-red via-amber-500 to-light-gold transition-all duration-500"
                style={{
                  width: `${Math.max(rawPercent, totalCollected > 0 ? 4 : 0)}%`,
                }}
              />
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-2.5">
              <div className="rounded-xl border border-border-subtle/80 bg-bg-secondary/80 p-3 sm:p-3.5">
                <Zap className="h-4 w-4 text-light-gold" />
                <p className="mt-2 font-heading text-lg font-extrabold text-text-primary sm:text-xl">
                  {activeProgramsCount}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-text-secondary">
                  Program Aktif
                </p>
              </div>

              <div className="rounded-xl border border-border-subtle/80 bg-bg-secondary/80 p-3 sm:p-3.5">
                <CheckCircle2 className="h-4 w-4 text-primary-red" />
                <p className="mt-2 font-heading text-lg font-extrabold text-text-primary sm:text-xl">
                  {verifiedDonations}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-text-secondary">
                  Donasi Valid
                </p>
              </div>

              <div className="rounded-xl border border-border-subtle/80 bg-bg-secondary/80 p-3 sm:p-3.5">
                <Handshake className="h-4 w-4 text-metallic-gold" />
                <p className="mt-2 font-heading text-lg font-extrabold text-text-primary sm:text-xl">
                  {totalSponsors}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-text-secondary">
                  Mitra Sponsor
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-border-subtle/70 pt-4">
              <Link
                href="/transparansi"
                className="group flex items-center justify-between py-1 text-xs font-semibold text-text-secondary touch-manipulation transition-colors hover:text-light-gold"
              >
                <span>Buka Laporan Transparansi Publik</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}