import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";
import { ForgotPasswordForm } from "@/components/forms/forgot-password-form";
import { BrandLogo } from "@/components/shared/brand-logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center text-center">
        <BrandLogo width={56} height={56} priority />
        <h1 className="mt-4 font-heading text-xl font-bold tracking-wider text-text-primary">
          Pemulihan Akses Akun
        </h1>
      </div>

      <Card className="border-border-subtle bg-card-bg/95 shadow-2xl shadow-black/50 backdrop-blur-sm">
        <CardHeader className="space-y-1.5 pb-4">
          <CardTitle className="flex items-center gap-2 font-heading text-base text-text-primary">
            <KeyRound className="h-4 w-4 text-metallic-gold" />
            Lupa Kata Sandi
          </CardTitle>
          <CardDescription className="text-xs leading-relaxed text-text-secondary">
            Masukkan email akun internal Anda untuk menerima tautan pembaruan
            kata sandi melalui Supabase Auth.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ForgotPasswordForm />
        </CardContent>
      </Card>

      <div className="text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs text-text-secondary transition-colors hover:text-light-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Halaman Login
        </Link>
      </div>
    </div>
  );
}
