import { cache } from "react";
import { resolvePermissions } from "@/lib/permissions/matrix";
import { getHighestRole, isRoleCode } from "@/lib/permissions/roles";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { AuthContext, RoleSummary, UserProfile } from "@/types/auth";

function parseRoleJoin(raw: unknown): RoleSummary | null {
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  if (!candidate || typeof candidate !== "object") return null;

  const rec = candidate as Record<string, unknown>;
  if (
    typeof rec.id !== "string" ||
    typeof rec.code !== "string" ||
    typeof rec.name !== "string" ||
    typeof rec.level !== "number"
  ) {
    return null;
  }

  if (!isRoleCode(rec.code)) return null;

  return {
    id: rec.id,
    code: rec.code,
    name: rec.name,
    level: rec.level,
  };
}

function emptyContext(status: AuthContext["status"], userId: string | null = null, email: string | null = null): AuthContext {
  return {
    status,
    userId,
    email,
    profile: null,
    roles: [],
    roleCodes: [],
    primaryRole: null,
    permissions: [],
  };
}

export const getAuthContext = cache(async (): Promise<AuthContext> => {
  if (!isSupabaseConfigured()) {
    return emptyContext("unauthenticated");
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return emptyContext("unauthenticated");
  }

  const email = user.email ?? "";

  const [{ data: profileData, error: profileError }, { data: roleRows, error: roleError }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, email, full_name, nim, phone, position, avatar_url, is_active")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("user_roles")
        .select("roles ( id, code, name, level )")
        .eq("user_id", user.id),
    ]);

  if (profileError || !profileData) {
    return emptyContext("missing_profile", user.id, email);
  }

  const profile: UserProfile = {
    id: profileData.id,
    email: profileData.email,
    full_name: profileData.full_name,
    nim: profileData.nim,
    phone: profileData.phone,
    position: profileData.position,
    avatar_url: profileData.avatar_url,
    is_active: Boolean(profileData.is_active),
  };

  if (!profile.is_active) {
    return {
      ...emptyContext("inactive", user.id, email),
      profile,
    };
  }

  const roles: RoleSummary[] = [];
  if (!roleError && Array.isArray(roleRows)) {
    for (const row of roleRows) {
      const parsed = parseRoleJoin((row as { roles?: unknown }).roles);
      if (parsed && !roles.some((r) => r.code === parsed.code)) {
        roles.push(parsed);
      }
    }
  }

  roles.sort((a, b) => b.level - a.level);

  if (roles.length === 0) {
    return {
      ...emptyContext("no_role", user.id, email),
      profile,
    };
  }

  const roleCodes = roles.map((r) => r.code);
  const permissions = resolvePermissions(roleCodes);
  const primaryRole = getHighestRole(roles);

  return {
    status: "ok",
    userId: user.id,
    email,
    profile,
    roles,
    roleCodes,
    primaryRole,
    permissions,
  };
});