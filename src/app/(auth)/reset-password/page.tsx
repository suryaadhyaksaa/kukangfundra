import Link from "next/link";
import { AlertTriangle, KeyRound } from "lucide-react";
import { ResetPasswordForm } from "@/components/forms/reset-password-form";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export default async function ResetPasswordPage() {
  let hasSession = false;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    hasSession = Boolean(user);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center text-center">
        <BrandLogo width={56} height={56} priority />
        <h1 className="mt-4 font-heading text-xl font-bold tracking-wider text-text-primary">
          Atur Ulang Kata Sandi
        </h1>
      </div>

      <Card className="border-border-subtle bg-card-bg/95 shadow-2xl shadow-black/50 backdrop-blur-sm">
        <CardHeader className="space-y-1.5 pb-4">
          <CardTitle className="flex items-center gap-2 font-heading text-base text-text-primary">
            <KeyRound className="h-4 w-4 text-metallic-gold" />
            Kata Sandi Baru
          </CardTitle>
          <CardDescription className="text-xs leading-relaxed text-text-secondary">
            Buat kata sandi kuat untuk mengamankan akun pengurus Divisi
            Fundraising Anda.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {hasSession ? (
            <ResetPasswordForm />
          ) : (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-md border border-primary-red/40 bg-deep-red/20 p-3.5 text-xs leading-relaxed text-text-primary">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-primary-red" />
                <span>
                  Tautan pemulihan tidak valid atau sudah kedaluwarsa. Minta
                  tautan baru dari halaman lupa kata sandi.
                </span>
              </div>
              <Button
                asChild
                className="w-full bg-primary-red text-text-primary hover:bg-deep-red"
              >
                <Link href="/forgot-password">Minta Tautan Baru</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}