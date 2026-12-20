import type { Permission } from "@/lib/permissions/matrix";
import type { RoleCode } from "@/lib/permissions/roles";

export interface RoleSummary {
  id: string;
  code: RoleCode;
  name: string;
  level: number;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  nim: string | null;
  phone: string | null;
  position: string | null;
  avatar_url: string | null;
  is_active: boolean;
}

export type AuthAccessStatus =
  | "unauthenticated"
  | "missing_profile"
  | "inactive"
  | "no_role"
  | "ok";

export interface AuthContext {
  status: AuthAccessStatus;
  userId: string | null;
  email: string | null;
  profile: UserProfile | null;
  roles: RoleSummary[];
  roleCodes: RoleCode[];
  primaryRole: RoleSummary | null;
  permissions: Permission[];
}

export interface AuthenticatedContext extends AuthContext {
  status: "ok";
  userId: string;
  email: string;
  profile: UserProfile;
}

export type GuardErrorCode = "UNAUTHENTICATED" | "INACTIVE" | "FORBIDDEN" | "CONFIG_ERROR";

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: GuardErrorCode };