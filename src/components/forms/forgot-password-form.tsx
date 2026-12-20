"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2, MailCheck } from "lucide-react";
import { forgotPasswordAction } from "@/app/(auth)/forgot-password/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/validations/auth";

export function ForgotPasswordForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = (data: ForgotPasswordInput) => {
    setServerError(null);
    setSuccessMessage(null);
    startTransition(async () => {
      const result = await forgotPasswordAction(data);
      if (result.ok) {
        setSuccessMessage(result.data.message);
      } else {
        setServerError(result.error);
      }
    });
  };

  if (successMessage) {
    return (
      <div className="flex items-start gap-3 rounded-md border border-metallic-gold/40 bg-metallic-gold/10 p-4 text-xs leading-relaxed text-light-gold">
        <MailCheck className="mt-0.5 h-5 w-5 shrink-0" />
        <span>{successMessage}</span>
      </div>
    );
  }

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
        <Label htmlFor="email" className="text-xs font-medium text-text-secondary">
          Email Terdaftar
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

      <Button
        type="submit"
        disabled={isPending}
        className="h-10 w-full bg-primary-red font-semibold text-text-primary hover:bg-deep-red"
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Mengirim Tautan...
          </>
        ) : (
          "Kirim Tautan Reset Sandi"
        )}
      </Button>
    </form>
  );
}