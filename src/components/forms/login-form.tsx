"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { loginAction } from "@/app/(auth)/login/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";

export function LoginForm({
  setupRequired,
  resetSuccess,
  nextPath,
}: {
  setupRequired?: boolean;
  resetSuccess?: boolean;
  nextPath?: string;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(
    setupRequired
      ? "Konfigurasi .env.local Supabase belum lengkap. Isi variabel sebelum login."
      : null
  );
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", next: nextPath },
  });

  const onSubmit = (data: LoginInput) => {
    setServerError(null);
    startTransition(async () => {
      const result = await loginAction({ ...data, next: nextPath });
      if (result?.error) {
        setServerError(result.error);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {resetSuccess ? (
        <div className="flex items-start gap-2.5 rounded-md border border-metallic-gold/40 bg-metallic-gold/10 px-3.5 py-2.5 text-xs leading-relaxed text-light-gold">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Kata sandi berhasil diperbarui. Silakan masuk dengan sandi baru.</span>
        </div>
      ) : null}

      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-primary-red/50 bg-deep-red/20 px-3.5 py-2.5 text-xs leading-relaxed text-text-primary"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary-red" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="email" className="text-xs font-medium text-text-secondary">
          Email Pengurus
        </Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="nama@domain-organisasi.id"
          disabled={isPending}
          className="border-border-subtle bg-bg-secondary text-text-primary placeholder:text-text-secondary/50 focus-visible:ring-metallic-gold"
          {...register("email")}
        />
        {errors.email ? (
          <p className="text-xs text-primary-red">{errors.email.message}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password" className="text-xs font-medium text-text-secondary">
            Kata Sandi
          </Label>
          <Link
            href="/forgot-password"
            className="text-[11px] font-medium text-metallic-gold transition-colors hover:text-light-gold"
          >
            Lupa kata sandi?
          </Link>
        </div>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••"
            disabled={isPending}
            className="border-border-subtle bg-bg-secondary pr-10 text-text-primary placeholder:text-text-secondary/50 focus-visible:ring-metallic-gold"
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute top-1/2 right-3 -translate-y-1/2 text-text-secondary transition-colors hover:text-text-primary"
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password ? (
          <p className="text-xs text-primary-red">{errors.password.message}</p>
        ) : null}
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="h-10 w-full bg-primary-red font-semibold text-text-primary hover:bg-deep-red"
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Memverifikasi...
          </>
        ) : (
          <>
            <Lock className="mr-2 h-4 w-4" />
            Masuk ke Dashboard
          </>
        )}
      </Button>
    </form>
  );
}