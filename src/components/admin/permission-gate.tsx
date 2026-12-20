"use client";

interface PermissionGateProps {
  /** Evaluasi izin dari server atau context RBAC (hanya mengatur visibilitas UI) */
  allowed: boolean;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Catatan keamanan:
 * Komponen ini HANYA untuk kenyamanan UX (menyembunyikan tombol yang tidak relevan).
 * Setiap mutasi tetap WAJIB divalidasi di server dengan requireActionPermission()
 * atau requireApiPermission() serta RLS Supabase.
 */
export function PermissionGate({
  allowed,
  fallback = null,
  children,
}: PermissionGateProps) {
  return allowed ? <>{children}</> : <>{fallback}</>;
}