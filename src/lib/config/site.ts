export const LOGO_PATH = "/images/kukang-ev-logo.png";

export const SITE_CONFIG = {
  name: "KUKANG EV FUNDRAISING",
  subtitle: "Fundraising Management System",
  division: "Divisi Fundraising Kukang EV ITERA",
  tagline: "Silent Drive, Powerful Impact",
  description:
    "Platform resmi pendukung operasional Divisi Fundraising Kukang EV ITERA untuk pengelolaan program pendanaan, merchandise, sponsorship, donasi, event, jasa, dan transparansi keuangan.",
  /**
   * URL website utama Kukang EV ITERA wajib dikonfigurasi via env atau /admin/pengaturan.
   * Tidak diasumsikan agar tidak mengarah ke domain keliru.
   */
  mainWebsiteUrl: process.env.NEXT_PUBLIC_MAIN_SITE_URL?.trim() || null,
  contact: {
    email: process.env.NEXT_PUBLIC_FUNDRAISING_EMAIL?.trim() || null,
    whatsapp: process.env.NEXT_PUBLIC_FUNDRAISING_WHATSAPP?.trim() || null,
    instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() || null,
  },
} as const;

export interface NavItem {
  label: string;
  href: string;
}

export const PUBLIC_NAV_ITEMS: NavItem[] = [
  { label: "Beranda", href: "/" },
  { label: "Program", href: "/program" },
  { label: "Merchandise", href: "/produk" },
  { label: "Pre-Order", href: "/pre-order" },
  { label: "Sponsorship", href: "/sponsorship" },
  { label: "Donasi", href: "/donasi" },
  { label: "Event", href: "/event" },
  { label: "Layanan", href: "/layanan" },
  { label: "Transparansi", href: "/transparansi" },
  { label: "Kontak", href: "/kontak" },
];

export type AdminIconKey =
  | "layout-dashboard"
  | "target"
  | "shopping-bag"
  | "boxes"
  | "receipt"
  | "handshake"
  | "heart-handshake"
  | "calendar-days"
  | "briefcase"
  | "wallet"
  | "shield-check"
  | "file-bar-chart"
  | "folder-archive"
  | "users"
  | "history"
  | "settings";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: AdminIconKey;
  group: "Ringkasan" | "Operasional" | "Keuangan" | "Administrasi";
}

/** 16 menu wajib Admin Dashboard Divisi Fundraising */
export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: "layout-dashboard",
    group: "Ringkasan",
  },
  {
    label: "Program Fundraising",
    href: "/admin/program",
    icon: "target",
    group: "Operasional",
  },
  {
    label: "Merchandise",
    href: "/admin/produk",
    icon: "shopping-bag",
    group: "Operasional",
  },
  {
    label: "Inventaris",
    href: "/admin/stok",
    icon: "boxes",
    group: "Operasional",
  },
  {
    label: "Pesanan",
    href: "/admin/pesanan",
    icon: "receipt",
    group: "Operasional",
  },
  {
    label: "Sponsorship",
    href: "/admin/sponsorship",
    icon: "handshake",
    group: "Operasional",
  },
  {
    label: "Donasi",
    href: "/admin/donasi",
    icon: "heart-handshake",
    group: "Operasional",
  },
  {
    label: "Fundraising Event",
    href: "/admin/event",
    icon: "calendar-days",
    group: "Operasional",
  },
  {
    label: "Usaha dan Jasa",
    href: "/admin/layanan",
    icon: "briefcase",
    group: "Operasional",
  },
  {
    label: "Keuangan",
    href: "/admin/keuangan",
    icon: "wallet",
    group: "Keuangan",
  },
  {
    label: "Verifikasi Pembayaran",
    href: "/admin/verifikasi",
    icon: "shield-check",
    group: "Keuangan",
  },
  {
    label: "Laporan",
    href: "/admin/laporan",
    icon: "file-bar-chart",
    group: "Keuangan",
  },
  {
    label: "Arsip Digital",
    href: "/admin/dokumen",
    icon: "folder-archive",
    group: "Administrasi",
  },
  {
    label: "Manajemen Anggota",
    href: "/admin/anggota",
    icon: "users",
    group: "Administrasi",
  },
  {
    label: "Audit Log",
    href: "/admin/aktivitas",
    icon: "history",
    group: "Administrasi",
  },
  {
    label: "Pengaturan",
    href: "/admin/pengaturan",
    icon: "settings",
    group: "Administrasi",
  },
];

export const ADMIN_NAV_GROUPS: AdminNavItem["group"][] = [
  "Ringkasan",
  "Operasional",
  "Keuangan",
  "Administrasi",
];
