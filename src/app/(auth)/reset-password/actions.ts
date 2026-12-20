"use server";

import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { resetPasswordSchema } from "@/lib/validations/auth";
import type { ActionResult } from "@/types/auth";

export async function resetPasswordAction(values: {
  password: string;
  confirmPassword: string;
}): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Kata sandi tidak valid.",
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      code: "CONFIG_ERROR",
      error: "Kredensial Supabase belum dikonfigurasi.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      code: "UNAUTHENTICATED",
      error: "Sesi pemulihan tidak ditemukan atau sudah kedaluwarsa.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return {
      ok: false,
      error: "Gagal memperbarui kata sandi. Pastikan tautan masih berlaku.",
    };
  }

  // Keluar dari sesi recovery agar pengguna login ulang dengan sandi baru
  await supabase.auth.signOut();
  redirect("/login?reset=success");
}