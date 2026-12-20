import { NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/auth/guards";

export async function GET() {
  const guard = await requireApiPermission();
  if (!guard.ok) return guard.response;

  const { profile, roles, primaryRole, permissions } = guard.context;

  return NextResponse.json({
    id: profile.id,
    email: profile.email,
    full_name: profile.full_name,
    is_active: profile.is_active,
    primary_role: primaryRole,
    roles,
    permissions_count: permissions.length,
    permissions,
  });
}