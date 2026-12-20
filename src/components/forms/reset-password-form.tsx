"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { resetPasswordAction } from "@/app/(auth)/reset-password/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/validations/auth";

export function ResetPasswordForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = (data: ResetPasswordInput) => {
    setServerError(null);
    startTransition(async () => {
      const result = await resetPasswordAction(data);
      if (result && !result.ok) {
        setServerError(result.error);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-primary-red/50 bg-deep-red/20 px-3.5 py-2.5 text-xs text-text-primary"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary-red" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="password" className="text-xs font-medium text-text-secondary">
          Kata Sandi Baru
        </Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            disabled={isPending}
            className="border-border-subtle bg-bg-secondary pr-10 text-text-primary focus-visible:ring-metallic-gold"
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute top-1/2 right-3 -translate-y-1/2 text-text-secondary hover:text-text-primary"
            aria-label={showPassword ? "Sembunyikan sandi" : "Lihat sandi"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password ? (
          <p className="text-xs text-primary-red">{errors.password.message}</p>
        ) : (
          <p className="text-[11px] text-text-secondary">
            Minimal 8 karakter, kombinasi huruf dan angka.
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label
          htmlFor="confirmPassword"
          className="text-xs font-medium text-text-secondary"
        >
          Ulangi Kata Sandi Baru
        </Label>
        <Input
          id="confirmPassword"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          disabled={isPending}
          className="border-border-subtle bg-bg-secondary text-text-primary focus-visible:ring-metallic-gold"
          {...register("confirmPassword")}
        />
        {errors.confirmPassword ? (
          <p className="text-xs text-primary-red">{errors.confirmPassword.message}</p>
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
            Menyimpan...
          </>
        ) : (
          "Simpan Kata Sandi Baru"
        )}
      </Button>
    </form>
  );
}