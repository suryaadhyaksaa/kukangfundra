export const ROLE_CODES = [
  "super_admin",
  "ketua_divisi",
  "bendahara",
  "admin_fundraising",
  "koordinator_program",
  "pic_penjualan",
  "pic_sponsorship",
  "anggota",
] as const;

export type RoleCode = (typeof ROLE_CODES)[number];

export interface RoleMeta {
  code: RoleCode;
  label: string;
  level: number;
  description: string;
}

export const ROLE_DEFINITIONS: Record<RoleCode, RoleMeta> = {
  super_admin: {
    code: "super_admin",
    label: "Super Admin",
    level: 100,
    description: "Kontrol teknis penuh atas sistem, konfigurasi, dan penetapan role.",
  },
  ketua_divisi: {
    code: "ketua_divisi",
    label: "Ketua Divisi",
    level: 90,
    description: "Pengawasan seluruh aktivitas, persetujuan pengeluaran, dan void transaksi.",
  },
  bendahara: {
    code: "bendahara",
    label: "Bendahara",
    level: 80,
    description: "Verifikasi pembayaran, pembukuan, pengelolaan pengeluaran, dan laporan.",
  },
  admin_fundraising: {
    code: "admin_fundraising",
    label: "Admin Fundraising",
    level: 70,
    description: "Pengelolaan operasional harian lintas modul fundraising.",
  },
  koordinator_program: {
    code: "koordinator_program",
    label: "Koordinator Program",
    level: 50,
    description: "Pengelolaan program dan event sesuai penugasan.",
  },
  pic_penjualan: {
    code: "pic_penjualan",
    label: "PIC Penjualan",
    level: 50,
    description: "Pengelolaan produk merchandise, stok, pesanan, dan jasa.",
  },
  pic_sponsorship: {
    code: "pic_sponsorship",
    label: "PIC Sponsorship",
    level: 50,
    description: "Pengelolaan database sponsor, paket, proposal, MoU, dan deal.",
  },
  anggota: {
    code: "anggota",
    label: "Anggota",
    level: 10,
    description: "Akses baca informasi internal sesuai kewenangan.",
  },
};

export function isRoleCode(value: string): value is RoleCode {
  return (ROLE_CODES as readonly string[]).includes(value);
}

export function getHighestRole<T extends { level: number }>(
  roles: readonly T[]
): T | null {
  if (roles.length === 0) return null;
  return [...roles].sort((a, b) => b.level - a.level)[0] ?? null;
}