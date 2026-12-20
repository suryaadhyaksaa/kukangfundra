import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/auth/session";
import {
  hasAllPermissions,
  hasAnyPermission,
  type Permission,
} from "@/lib/permissions/matrix";
import type { RoleCode } from "@/lib/permissions/roles";
import type { AuthenticatedContext, GuardErrorCode } from "@/types/auth";

export type PermissionMode = "any" | "all";

function checkPermissions(
  granted: readonly Permission[],
  required: Permission | readonly Permission[],
  mode: PermissionMode
): boolean {
  const list: readonly Permission[] = typeof required === "string" ? [required] : required;
  return mode === "all"
    ? hasAllPermissions(granted, list)
    : hasAnyPermission(granted, list);
}

/** 1. Guard untuk Layout & Server Component `/admin/*` */
export async function requireAdminAccess(
  returnPath?: string
): Promise<AuthenticatedContext> {
  const ctx = await getAuthContext();

  if (ctx.status === "unauthenticated") {
    const query = returnPath ? `?next=${encodeURIComponent(returnPath)}` : "";
    redirect(`/login${query}`);
  }

  if (ctx.status === "missing_profile") {
    redirect("/akses-ditolak?reason=missing_profile");
  }

  if (ctx.status === "inactive") {
    redirect("/akses-ditolak?reason=inactive");
  }

  if (ctx.status === "no_role") {
    redirect("/akses-ditolak?reason=no_role");
  }

  return ctx as AuthenticatedContext;
}

/** 2. Guard per modul pada `/admin/<modul>/page.tsx` */
export async function requirePagePermission(
  required: Permission | readonly Permission[],
  mode: PermissionMode = "all"
): Promise<AuthenticatedContext> {
  const ctx = await requireAdminAccess();
  if (!checkPermissions(ctx.permissions, required, mode)) {
    const label = typeof required === "string" ? required : required.join(",");
    redirect(`/admin/unauthorized?required=${encodeURIComponent(label)}`);
  }
  return ctx;
}

/** 3. Guard untuk Server Actions (`"use server"`) */
export type ActionGuardResult =
  | { ok: true; context: AuthenticatedContext }
  | { ok: false; error: string; code: GuardErrorCode };

export async function requireActionPermission(
  required: Permission | readonly Permission[],
  mode: PermissionMode = "all"
): Promise<ActionGuardResult> {
  const ctx = await getAuthContext();

  if (ctx.status === "unauthenticated") {
    return { ok: false, code: "UNAUTHENTICATED", error: "Sesi berakhir. Silakan login kembali." };
  }

  if (ctx.status !== "ok") {
    return { ok: false, code: "INACTIVE", error: "Akun tidak aktif atau belum memiliki role internal." };
  }

  if (!checkPermissions(ctx.permissions, required, mode)) {
    return { ok: false, code: "FORBIDDEN", error: "Anda tidak memiliki izin untuk melakukan tindakan ini." };
  }

  return { ok: true, context: ctx as AuthenticatedContext };
}

export async function requireActionRole(
  allowedRoles: readonly RoleCode[]
): Promise<ActionGuardResult> {
  const ctx = await getAuthContext();

  if (ctx.status === "unauthenticated") {
    return { ok: false, code: "UNAUTHENTICATED", error: "Sesi berakhir. Silakan login kembali." };
  }

  if (ctx.status !== "ok") {
    return { ok: false, code: "INACTIVE", error: "Akun tidak aktif atau belum memiliki role internal." };
  }

  if (!ctx.roleCodes.some((code) => allowedRoles.includes(code))) {
    return { ok: false, code: "FORBIDDEN", error: "Role Anda tidak memiliki wewenang untuk operasi ini." };
  }

  return { ok: true, context: ctx as AuthenticatedContext };
}

/** 4. Guard untuk Route Handlers (`src/app/api/**`) — selalu mengembalikan JSON 401/403 */
export type ApiGuardResult =
  | { ok: true; context: AuthenticatedContext }
  | { ok: false; response: NextResponse };

export async function requireApiPermission(
  required?: Permission | readonly Permission[],
  mode: PermissionMode = "all"
): Promise<ApiGuardResult> {
  const ctx = await getAuthContext();

  if (ctx.status === "unauthenticated") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Autentikasi diperlukan.", code: "UNAUTHENTICATED" },
        { status: 401 }
      ),
    };
  }

  if (ctx.status !== "ok") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Akun tidak aktif atau belum memiliki akses internal.", code: ctx.status.toUpperCase() },
        { status: 403 }
      ),
    };
  }

  if (required && !checkPermissions(ctx.permissions, required, mode)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Akses ditolak: izin tidak mencukupi.", code: "FORBIDDEN" },
        { status: 403 }
      ),
    };
  }

  return { ok: true, context: ctx as AuthenticatedContext };
}