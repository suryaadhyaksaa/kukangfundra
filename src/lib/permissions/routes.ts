import { hasPermission, type Permission } from "@/lib/permissions/matrix";

interface AdminRouteRule {
  prefix: string;
  permission: Permission;
}

/** Urutkan dari prefix paling spesifik ke umum */
const ADMIN_ROUTE_RULES: AdminRouteRule[] = [
  { prefix: "/admin/verifikasi", permission: "payments:verify" },
  { prefix: "/admin/pengaturan", permission: "settings:manage" },
  { prefix: "/admin/aktivitas", permission: "audit:view" },
  { prefix: "/admin/keuangan", permission: "finance:view" },
  { prefix: "/admin/sponsorship", permission: "sponsors:view" },
  { prefix: "/admin/anggota", permission: "members:view" },
  { prefix: "/admin/program", permission: "programs:view" },
  { prefix: "/admin/pesanan", permission: "orders:view" },
  { prefix: "/admin/laporan", permission: "reports:view" },
  { prefix: "/admin/dokumen", permission: "documents:view" },
  { prefix: "/admin/layanan", permission: "services:view" },
  { prefix: "/admin/produk", permission: "products:view" },
  { prefix: "/admin/donasi", permission: "donations:view" },
  { prefix: "/admin/event", permission: "events:view" },
  { prefix: "/admin/stok", permission: "inventory:view" },
];

export function getRequiredPermissionForAdminPath(
  pathname: string
): Permission | null {
  if (pathname === "/admin/unauthorized" || pathname.startsWith("/admin/unauthorized/")) {
    return null;
  }

  if (pathname === "/admin" || pathname === "/admin/") {
    return "dashboard:view";
  }

  const matched = ADMIN_ROUTE_RULES.find(
    (rule) => pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`)
  );

  return matched?.permission ?? "dashboard:view";
}

export function canAccessAdminPath(
  permissions: readonly Permission[],
  pathname: string
): boolean {
  const required = getRequiredPermissionForAdminPath(pathname);
  if (!required) return true;
  return hasPermission(permissions, required);
}

/** Cegah open redirect (tolak URL eksternal, "//", dan backslash) */
export function isSafeInternalPath(path: string | null | undefined): path is string {
  if (!path || typeof path !== "string") return false;
  if (!path.startsWith("/")) return false;
  if (path.startsWith("//")) return false;
  if (path.includes("\\") || path.includes("://")) return false;
  return true;
}

export function sanitizeNextPath(
  path: string | null | undefined,
  fallback = "/admin"
): string {
  if (!isSafeInternalPath(path)) return fallback;
  if (path === "/login" || path.startsWith("/login?")) return fallback;
  return path;
}