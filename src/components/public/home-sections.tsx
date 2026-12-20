import { InstagramIcon } from "@/components/shared/instagram-icon";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CalendarDays,
  Handshake,
  HeartHandshake,
  Mail,
  MessageCircle,
  Package,
  ShieldCheck,
  ShoppingBag,
  Target,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SITE_CONFIG } from "@/lib/config/site";
import { formatRupiah } from "@/lib/utils";

interface TransparencySnapshot {
  income: number | null;
  expense: number | null;
  balance: number | null;
}

interface HomeSectionsProps {
  transparency: TransparencySnapshot;
}

function SectionHeading({
  eyebrow,
  title,
  description,
  actionHref,
  actionLabel,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.2em] text-metallic-gold uppercase">
          {eyebrow}
        </p>
        <h2 className="mt-2 font-heading text-2xl font-bold text-text-primary sm:text-3xl">
          {title}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
          {description}
        </p>
      </div>
      {actionHref && actionLabel ? (
        <Button
          asChild
          variant="outline"
          size="sm"
          className="shrink-0 border-border-subtle bg-card-bg text-text-primary hover:border-metallic-gold/60 hover:text-light-gold"
        >
          <Link href={actionHref}>
            {actionLabel}
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Link>
        </Button>
      ) : null}
    </div>
  );
}

function EmptyDataCard({
  icon: Icon,
  title,
  description,
  href,
  cta,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  href: string;
  cta: string;
}) {
  return (
    <Card className="border-dashed border-border-subtle bg-card-bg/60">
      <CardContent className="flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-bg-secondary text-metallic-gold">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-heading text-base font-semibold text-text-primary">
              {title}
            </h3>
            <p className="mt-1 max-w-xl text-sm text-text-secondary">
              {description}
            </p>
          </div>
        </div>
        <Button
          asChild
          size="sm"
          variant="outline"
          className="shrink-0 border-border-subtle bg-bg-secondary text-text-primary hover:border-metallic-gold/60 hover:text-light-gold"
        >
          <Link href={href}>
            {cta}
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export function HomeSections({ transparency }: HomeSectionsProps) {
  const pillars = [
    {
      icon: Target,
      title: "Program Pendanaan Terarah",
      text: "Merancang dan memantau target pendanaan per periode dengan alokasi penggunaan yang jelas.",
    },
    {
      icon: ShoppingBag,
      title: "Merchandise & Pre-Order",
      text: "Mengelola produksi, stok, serta sistem pre-order resmi guna membangun pendanaan mandiri.",
    },
    {
      icon: Handshake,
      title: "Sponsorship & Kemitraan",
      text: "Menghubungkan mitra industri dengan skema kolaborasi terstruktur, proposal resmi, dan MoU.",
    },
    {
      icon: Briefcase,
      title: "Unit Usaha & Jasa",
      text: "Menjalankan layanan dan kegiatan usaha produktif untuk menjaga arus kas divisi tetap sehat.",
    },
  ];

  return (
    <>
      {/* 2. About Fundraising */}
      <section
        id="tentang"
        className="border-b border-border-subtle bg-bg-secondary/60 py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Tentang Divisi"
            title="Fungsi & Peran Divisi Fundraising"
            description="Platform ini dikhususkan untuk aktivitas operasional Divisi Fundraising Kukang EV ITERA—mulai dari penggalangan dana, pengelolaan usaha, verifikasi pembayaran, hingga pelaporan keuangan publik."
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card
                  key={pillar.title}
                  className="border-border-subtle bg-card-bg transition-colors hover:border-metallic-gold/40"
                >
                  <CardContent className="p-6">
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md border border-border-subtle bg-bg-secondary text-metallic-gold">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-heading text-base font-semibold text-text-primary">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                      {pillar.text}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Featured Programs */}
      <section
        id="program"
        className="border-b border-border-subtle bg-bg-primary py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Program Aktif"
            title="Program Fundraising Unggulan"
            description="Pantau target dana, realisasi terverifikasi, periode pelaksanaan, dan status setiap program yang sedang berjalan."
            actionHref="/program"
            actionLabel="Lihat Semua Program"
          />

          <EmptyDataCard
            icon={Target}
            title="Program akan tampil otomatis dari database"
            description="Setelah migrasi tabel programs pada Tahap 2 dan publikasi program oleh admin, daftar kartu progres pendanaan akan ditampilkan di sini secara real-time."
            href="/program"
            cta="Buka Halaman Program"
          />
        </div>
      </section>

      {/* 4. Merchandise & Pre-Order */}
      <section
        id="merchandise"
        className="border-b border-border-subtle bg-bg-secondary/60 py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Katalog Resmi"
            title="Merchandise & Pre-Order"
            description="Setiap pembelian merchandise ready stock maupun pre-order tercatat otomatis sebagai kontribusi untuk mendukung operasional pendanaan."
            actionHref="/produk"
            actionLabel="Jelajahi Katalog"
          />

          <div className="grid gap-5 md:grid-cols-2">
            <Card className="border-border-subtle bg-card-bg">
              <CardContent className="flex h-full flex-col justify-between p-6">
                <div>
                  <Badge className="mb-4 border border-border-subtle bg-bg-secondary text-text-secondary hover:bg-bg-secondary">
                    Ready Stock
                  </Badge>
                  <div className="flex items-center gap-3">
                    <ShoppingBag className="h-5 w-5 text-metallic-gold" />
                    <h3 className="font-heading text-lg font-semibold text-text-primary">
                      Produk Tersedia
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
                    Lihat varian ukuran, warna, harga snapshot transaksi, serta
                    ketersediaan stok aktual langsung dari inventaris divisi.
                  </p>
                </div>
                <Button
                  asChild
                  size="sm"
                  className="mt-6 w-fit bg-primary-red text-text-primary hover:bg-deep-red"
                >
                  <Link href="/produk">Buka Katalog Produk</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-border-subtle bg-card-bg">
              <CardContent className="flex h-full flex-col justify-between p-6">
                <div>
                  <Badge className="mb-4 border border-metallic-gold/40 bg-metallic-gold/10 text-light-gold hover:bg-metallic-gold/10">
                    Pre-Order Batch
                  </Badge>
                  <div className="flex items-center gap-3">
                    <Package className="h-5 w-5 text-metallic-gold" />
                    <h3 className="font-heading text-lg font-semibold text-text-primary">
                      Sesi Pre-Order Terjadwal
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
                    Informasi periode pemesanan, pilihan varian, estimasi waktu
                    produksi, status pembayaran, dan pelacakan pesanan.
                  </p>
                </div>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="mt-6 w-fit border-metallic-gold/50 bg-transparent text-light-gold hover:border-metallic-gold hover:bg-metallic-gold/10"
                >
                  <Link href="/pre-order">Lihat Jadwal Pre-Order</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* 5. Sponsorship (Tanpa nama sponsor fiktif) */}
      <section
        id="sponsorship"
        className="border-b border-border-subtle bg-bg-primary py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Kemitraan Strategis"
            title="Sponsorship & Partnership"
            description="Kami membuka skema kerja sama sponsorship dengan benefit terukur, proposal resmi, serta laporan pertanggungjawaban yang dapat diaudit."
            actionHref="/sponsorship"
            actionLabel="Lihat Paket & Proposal"
          />

          <EmptyDataCard
            icon={Handshake}
            title="Paket sponsorship & mitra terverifikasi"
            description="Daftar paket sponsorship serta mitra resmi yang telah memberikan izin publikasi akan tampil di sini langsung dari database. Tidak ada nama sponsor fiktif yang ditampilkan."
            href="/sponsorship"
            cta="Ajukan Kemitraan"
          />
        </div>
      </section>

      {/* 6. Donation */}
      <section
        id="donasi"
        className="border-b border-border-subtle bg-bg-secondary/60 py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-xl border border-metallic-gold/30 bg-gradient-to-br from-card-bg via-card-bg to-deep-red/20 p-8 sm:p-10 lg:p-12">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary-red/40 bg-primary-red/15 px-3 py-1 text-xs font-medium text-text-primary">
                <HeartHandshake className="h-3.5 w-3.5 text-light-gold" />
                Salurkan Dukungan Secara Transparan
              </div>
              <h2 className="font-heading text-2xl font-bold text-text-primary sm:text-3xl">
                Dukung Program Melalui Donasi Resmi
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
                Pilih program tujuan donasi, nominal pilihan atau nominal bebas,
                opsi publikasi anonim, unggah bukti transfer, dan simpan kode
                transaksi unik Anda. Hanya pembayaran terverifikasi yang masuk
                ke laporan keuangan.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button
                  asChild
                  size="lg"
                  className="bg-primary-red text-text-primary hover:bg-deep-red"
                >
                  <Link href="/donasi">
                    Donasi Sekarang
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-border-subtle bg-bg-secondary text-text-primary hover:border-metallic-gold/50 hover:text-light-gold"
                >
                  <Link href="/transparansi">Cek Transparansi Dana</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Fundraising Events */}
      <section
        id="event"
        className="border-b border-border-subtle bg-bg-primary py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Agenda & Layanan"
            title="Fundraising Events & Unit Usaha"
            description="Jelajahi jadwal kegiatan penggalangan dana terbaru sekaligus layanan usaha jasa yang dikelola oleh Divisi Fundraising."
            actionHref="/event"
            actionLabel="Lihat Kalender Event"
          />

          <div className="grid gap-5 md:grid-cols-2">
            <EmptyDataCard
              icon={CalendarDays}
              title="Jadwal Event Fundraising"
              description="Kalender event, informasi lokasi, tiket, dan formulir pendaftaran akan otomatis dimuat dari database program_events."
              href="/event"
              cta="Buka Event"
            />
            <EmptyDataCard
              icon={Briefcase}
              title="Katalog Usaha dan Jasa"
              description="Daftar jasa, estimasi biaya, formulir permintaan layanan, dan unggahan brief klien dikelola melalui modul /layanan."
              href="/layanan"
              cta="Lihat Layanan"
            />
          </div>
        </div>
      </section>

      {/* 8. Financial Transparency */}
      <section
        id="transparansi"
        className="border-b border-border-subtle bg-bg-secondary/60 py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Akuntabilitas Publik"
            title="Ringkasan Transparansi Keuangan"
            description="Data yang dipublikasikan tidak menampilkan informasi pribadi donatur, nomor rekening lengkap, maupun dokumen internal."
            actionHref="/transparansi"
            actionLabel="Buka Laporan Publik"
          />

          <div className="grid gap-5 sm:grid-cols-3">
            <Card className="border-border-subtle bg-card-bg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between text-text-secondary">
                  <span className="text-xs font-medium tracking-[0.14em] uppercase">
                    Total Pemasukan
                  </span>
                  <Wallet className="h-4 w-4 text-metallic-gold" />
                </div>
                <p className="mt-3 font-heading text-2xl font-bold text-text-primary">
                  {transparency.income !== null
                    ? formatRupiah(transparency.income)
                    : "Belum Dipublikasikan"}
                </p>
                <p className="mt-1.5 text-xs text-text-secondary">
                  Hanya transaksi berstatus verified
                </p>
              </CardContent>
            </Card>

            <Card className="border-border-subtle bg-card-bg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between text-text-secondary">
                  <span className="text-xs font-medium tracking-[0.14em] uppercase">
                    Total Pengeluaran
                  </span>
                  <BarChart3 className="h-4 w-4 text-primary-red" />
                </div>
                <p className="mt-3 font-heading text-2xl font-bold text-text-primary">
                  {transparency.expense !== null
                    ? formatRupiah(transparency.expense)
                    : "Belum Dipublikasikan"}
                </p>
                <p className="mt-1.5 text-xs text-text-secondary">
                  Pengeluaran yang telah disetujui otoritas
                </p>
              </CardContent>
            </Card>

            <Card className="border-metallic-gold/30 bg-card-bg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between text-text-secondary">
                  <span className="text-xs font-medium tracking-[0.14em] uppercase">
                    Saldo Dana
                  </span>
                  <ShieldCheck className="h-4 w-4 text-light-gold" />
                </div>
                <p className="mt-3 font-heading text-2xl font-bold text-light-gold">
                  {transparency.balance !== null
                    ? formatRupiah(transparency.balance)
                    : "Belum Dipublikasikan"}
                </p>
                <p className="mt-1.5 text-xs text-text-secondary">
                  Saldo = Pemasukan − Pengeluaran
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* 9. Contact */}
      <section id="kontak" className="bg-bg-primary py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Hubungi Kami"
            title="Kontak Resmi Divisi Fundraising"
            description="Sampaikan pertanyaan mengenai donasi, pemesanan merchandise, peluang sponsorship, maupun layanan jasa."
            actionHref="/kontak"
            actionLabel="Buka Formulir Kontak"
          />

          <div className="grid gap-5 sm:grid-cols-3">
            <Card className="border-border-subtle bg-card-bg">
              <CardContent className="p-6">
                <Mail className="h-5 w-5 text-metallic-gold" />
                <h3 className="mt-4 font-heading text-sm font-semibold text-text-primary">
                  Email Divisi
                </h3>
                <p className="mt-1.5 text-sm text-text-secondary">
                  {SITE_CONFIG.contact.email ??
                    "Dikonfigurasi melalui Pengaturan Admin"}
                </p>
              </CardContent>
            </Card>

            <Card className="border-border-subtle bg-card-bg">
              <CardContent className="p-6">
                <MessageCircle className="h-5 w-5 text-metallic-gold" />
                <h3 className="mt-4 font-heading text-sm font-semibold text-text-primary">
                  WhatsApp PIC
                </h3>
                <p className="mt-1.5 text-sm text-text-secondary">
                  {SITE_CONFIG.contact.whatsapp ??
                    "Dikonfigurasi melalui Pengaturan Admin"}
                </p>
              </CardContent>
            </Card>

            <Card className="border-border-subtle bg-card-bg">
              <CardContent className="p-6">
                <InstagramIcon className="h-5 w-5 text-metallic-gold" />
                <h3 className="mt-4 font-heading text-sm font-semibold text-text-primary">
                  Instagram Resmi
                </h3>
                <p className="mt-1.5 text-sm text-text-secondary">
                  {SITE_CONFIG.contact.instagramUrl ? (
                    <a
                      href={SITE_CONFIG.contact.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-light-gold underline underline-offset-4"
                    >
                      Buka Instagram Kukang EV
                    </a>
                  ) : (
                    "Dikonfigurasi melalui Pengaturan Admin"
                  )}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
}
