import type { RoleCode } from "@/lib/permissions/roles";

export const PERMISSIONS = [
  // Dashboard
  "dashboard:view",

  // Program & Event
  "programs:view",
  "programs:manage",
  "programs:update_assigned",
  "events:view",
  "events:manage",
  "events:manage_assigned",

  // Produk, Stok, Pesanan & Layanan
  "products:view",
  "products:manage",
  "inventory:view",
  "inventory:manage",
  "orders:view",
  "orders:manage",
  "services:view",
  "services:manage",

  // Sponsorship & Donasi
  "sponsors:view",
  "sponsors:manage",
  "donations:view",
  "donations:manage",

  // Pembayaran, Keuangan & Laporan
  "payments:view",
  "payments:create",
  "payments:verify",
  "finance:view",
  "finance:manage",
  "finance:approve",
  "finance:approve_own",
  "finance:void",
  "reports:view",
  "reports:export",

  // Arsip Digital
  "documents:view",
  "documents:view_restricted",
  "documents:manage",

  // Administrasi & Sistem
  "members:view",
  "members:toggle_active",
  "members:assign_role",
  "contact_messages:manage",
  "audit:view",
  "settings:manage",
  "roles:manage",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const ROLE_PERMISSIONS: Record<RoleCode, readonly Permission[]> = {
  super_admin: PERMISSIONS,

  ketua_divisi: [
    "dashboard:view",
    "programs:view",
    "programs:manage",
    "events:view",
    "events:manage",
    "products:view",
    "products:manage",
    "inventory:view",
    "inventory:manage",
    "orders:view",
    "orders:manage",
    "services:view",
    "services:manage",
    "sponsors:view",
    "sponsors:manage",
    "donations:view",
    "donations:manage",
    "payments:view",
    "payments:create",
    "payments:verify",
    "finance:view",
    "finance:manage",
    "finance:approve",
    "finance:approve_own",
    "finance:void",
    "reports:view",
    "reports:export",
    "documents:view",
    "documents:view_restricted",
    "documents:manage",
    "members:view",
    "members:toggle_active",
    "contact_messages:manage",
    "audit:view",
    "settings:manage",
  ],

  bendahara: [
    "dashboard:view",
    "programs:view",
    "events:view",
    "inventory:view",
    "orders:view",
    "services:view",
    "sponsors:view",
    "donations:view",
    "donations:manage",
    "payments:view",
    "payments:create",
    "payments:verify",
    "finance:view",
    "finance:manage",
    "finance:approve",
    "reports:view",
    "reports:export",
    "documents:view",
    "documents:view_restricted",
    "documents:manage",
    "audit:view",
  ],

  admin_fundraising: [
    "dashboard:view",
    "programs:view",
    "programs:manage",
    "events:view",
    "events:manage",
    "products:view",
    "products:manage",
    "inventory:view",
    "inventory:manage",
    "orders:view",
    "orders:manage",
    "services:view",
    "services:manage",
    "sponsors:view",
    "sponsors:manage",
    "donations:view",
    "donations:manage",
    "payments:view",
    "payments:create",
    "finance:view",
    "finance:manage",
    "reports:view",
    "documents:view",
    "documents:manage",
    "members:view",
    "contact_messages:manage",
  ],

  koordinator_program: [
    "dashboard:view",
    "programs:view",
    "programs:update_assigned",
    "events:view",
    "events:manage_assigned",
    "products:view",
    "services:view",
    "documents:view",
  ],

  pic_penjualan: [
    "dashboard:view",
    "programs:view",
    "events:view",
    "products:view",
    "products:manage",
    "inventory:view",
    "inventory:manage",
    "orders:view",
    "orders:manage",
    "services:view",
    "services:manage",
    "payments:view",
    "payments:create",
    "documents:view",
  ],

  pic_sponsorship: [
    "dashboard:view",
    "programs:view",
    "events:view",
    "sponsors:view",
    "sponsors:manage",
    "payments:view",
    "payments:create",
    "documents:view",
    "documents:view_restricted",
    "documents:manage",
  ],

  anggota: [
    "dashboard:view",
    "programs:view",
    "events:view",
    "products:view",
    "services:view",
    "documents:view",
  ],
};

export function resolvePermissions(roleCodes: readonly RoleCode[]): Permission[] {
  const set = new Set<Permission>();
  for (const code of roleCodes) {
    const perms = ROLE_PERMISSIONS[code] ?? [];
    for (const perm of perms) {
      set.add(perm);
    }
  }
  return Array.from(set);
}

export function hasPermission(
  granted: readonly Permission[],
  required: Permission
): boolean {
  return granted.includes(required);
}

export function hasAnyPermission(
  granted: readonly Permission[],
  required: readonly Permission[]
): boolean {
  return required.some((perm) => granted.includes(perm));
}

export function hasAllPermissions(
  granted: readonly Permission[],
  required: readonly Permission[]
): boolean {
  return required.every((perm) => granted.includes(perm));
}