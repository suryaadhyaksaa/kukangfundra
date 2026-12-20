"use server";

import { revalidatePath } from "next/cache";
import { requireActionPermission } from "@/lib/auth/guards";
import {
  createAdminClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  adminAssignRoleSchema,
  adminCreateMemberSchema,
} from "@/lib/validations/admin";
import type { ActionResult } from "@/types/auth";

export async function createMemberAccountAction(
  formData: FormData,
): Promise<ActionResult<{ email: string }>> {
  const guard = await requireActionPermission("members:assign_role");
  if (!guard.ok) return guard;

  if (!isServiceRoleConfigured()) {
    return {
      ok: false,
      error: "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi.",
    };
  }

  const parsed = adminCreateMemberSchema.safeParse({
    full_name: formData.get("full_name"),
    email: formData.get("email"),
    password: formData.get("password"),
    nim: formData.get("nim") || undefined,
    phone: formData.get("phone") || undefined,
    position: formData.get("position") || undefined,
    role_code: formData.get("role_code"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data pengurus tidak valid.",
    };
  }

  const admin = createAdminClient();
  const { data: roleRow } = await admin
    .from("roles")
    .select("id")
    .eq("code", parsed.data.role_code)
    .single();

  if (!roleRow)
    return { ok: false, error: "Role tidak ditemukan di database." };

  const { data: created, error: authErr } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.full_name },
  });

  if (authErr || !created.user) {
    return {
      ok: false,
      error: `Gagal membuat akun Auth: ${authErr?.message ?? "unknown"}`,
    };
  }

  const userId = created.user.id;
  await admin.from("profiles").upsert({
    id: userId,
    email: parsed.data.email,
    full_name: parsed.data.full_name,
    nim: parsed.data.nim ?? null,
    phone: parsed.data.phone ?? null,
    position: parsed.data.position ?? null,
    is_active: true,
  });

  const { error: roleErr } = await admin
    .from("user_roles")
    .insert({ user_id: userId, role_id: roleRow.id });

  if (roleErr) {
    return {
      ok: false,
      error: `Akun dibuat, namun gagal menetapkan role: ${roleErr.message}`,
    };
  }

  revalidatePath("/admin/anggota");
  return { ok: true, data: { email: parsed.data.email } };
}

export async function toggleMemberActiveAction(input: {
  user_id: string;
  is_active: boolean;
}): Promise<ActionResult> {
  const guard = await requireActionPermission("members:toggle_active");
  if (!guard.ok) return guard;

  if (input.user_id === guard.context.userId && !input.is_active) {
    return {
      ok: false,
      error: "Anda tidak dapat menonaktifkan akun Anda sendiri.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ is_active: input.is_active })
    .eq("id", input.user_id);

  if (error)
    return { ok: false, error: `Gagal mengubah status akun: ${error.message}` };

  revalidatePath("/admin/anggota");
  return { ok: true, data: undefined };
}

export async function assignMemberRoleAction(
  formData: FormData,
): Promise<ActionResult> {
  const guard = await requireActionPermission("members:assign_role");
  if (!guard.ok) return guard;

  const parsed = adminAssignRoleSchema.safeParse({
    user_id: formData.get("user_id"),
    role_code: formData.get("role_code"),
  });

  if (!parsed.success) {
    return { ok: false, error: "Input penetapan role tidak valid." };
  }

  const supabase = await createClient();
  const { data: role } = await supabase
    .from("roles")
    .select("id")
    .eq("code", parsed.data.role_code)
    .single();

  if (!role) return { ok: false, error: "Role tidak ditemukan." };

  const { error } = await supabase
    .from("user_roles")
    .upsert(
      { user_id: parsed.data.user_id, role_id: role.id },
      { onConflict: "user_id,role_id" },
    );

  if (error)
    return { ok: false, error: `Gagal menetapkan role: ${error.message}` };

  revalidatePath("/admin/anggota");
  return { ok: true, data: undefined };
}

export async function removeMemberRoleAction(input: {
  user_id: string;
  role_id: string;
  role_code: string;
}): Promise<ActionResult> {
  const guard = await requireActionPermission("members:assign_role");
  if (!guard.ok) return guard;

  if (
    input.user_id === guard.context.userId &&
    input.role_code === "super_admin"
  ) {
    return {
      ok: false,
      error:
        "Super Admin tidak dapat mencabut role super_admin miliknya sendiri.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("user_roles")
    .delete()
    .eq("user_id", input.user_id)
    .eq("role_id", input.role_id);

  if (error)
    return { ok: false, error: `Gagal mencabut role: ${error.message}` };

  revalidatePath("/admin/anggota");
  return { ok: true, data: undefined };
}

export async function updateContactMessageStatusAction(input: {
  id: string;
  status: "unread" | "read" | "replied" | "archived";
}): Promise<ActionResult> {
  const guard = await requireActionPermission("contact_messages:manage");
  if (!guard.ok) return guard;

  const supabase = await createClient();
  const { error } = await supabase
    .from("contact_messages")
    .update({ status: input.status })
    .eq("id", input.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/pengaturan");
  revalidatePath("/admin");
  return { ok: true, data: undefined };
}
