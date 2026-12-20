"use server";

import { headers } from "next/headers";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import type { ActionResult } from "@/types/auth";

export async function forgotPasswordAction(values: {
  email: string;
}): Promise<ActionResult<{ message: string }>> {
  const parsed = forgotPasswordSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Email tidak valid.",
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      code: "CONFIG_ERROR",
      error: "Kredensial Supabase belum dikonfigurasi pada .env.local.",
    };
  }

  const configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") ?? hdrs.get("host");
  const proto =
    hdrs.get("x-forwarded-proto") ??
    (host?.startsWith("localhost") || host?.startsWith("127.0.0.1") ? "http" : "https");
  const baseUrl = (configuredAppUrl || (host ? `${proto}://${host}` : "http://localhost:3000")).replace(
    /\/+$/,
    ""
  );

  const supabase = await createClient();
  // Abaikan apakah email ditemukan/tidak agar mencegah email enumeration
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${baseUrl}/api/auth/callback?next=/reset-password`,
  });

  return {
    ok: true,
    data: {
      message:
        "Jika email terdaftar pada sistem internal, tautan reset kata sandi telah dikirim. Periksa kotak masuk maupun folder spam.",
    },
  };
}