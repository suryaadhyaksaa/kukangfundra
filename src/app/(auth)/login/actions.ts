"use server";

import { redirect } from "next/navigation";
import { sanitizeNextPath } from "@/lib/permissions/routes";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validations/auth";

export interface LoginActionResult {
  error?: string;
}

export async function loginAction(values: {
  email: string;
  password: string;
  next?: string;
}): Promise<LoginActionResult> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data login tidak valid.",
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      error:
        "Kredensial Supabase belum dikonfigurasi pada .env.local.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      error: "Email atau kata sandi tidak sesuai, atau akun belum dikonfirmasi.",
    };
  }

  // Periksa status profil aktif & keberadaan role internal
  const [{ data: profile }, { data: roles }] = await Promise.all([
    supabase
      .from("profiles")
      .select("is_active")
      .eq("id", data.user.id)
      .maybeSingle(),
    supabase
      .from("user_roles")
      .select("id")
      .eq("user_id", data.user.id)
      .limit(1),
  ]);

  if (!profile) {
    redirect("/akses-ditolak?reason=missing_profile");
  }

  if (!profile.is_active) {
    redirect("/akses-ditolak?reason=inactive");
  }

  if (!roles || roles.length === 0) {
    redirect("/akses-ditolak?reason=no_role");
  }

  redirect(sanitizeNextPath(parsed.data.next, "/admin"));
}