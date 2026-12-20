"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitContactMessageAction } from "@/lib/actions/public";
import {
  publicContactSchema,
  type PublicContactInput,
} from "@/lib/validations/public";

export function ContactForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PublicContactInput>({
    resolver: zodResolver(publicContactSchema),
    defaultValues: {
      sender_name: "",
      sender_email: "",
      sender_phone: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = (data: PublicContactInput) => {
    setServerError(null);
    startTransition(async () => {
      const res = await submitContactMessageAction(data);
      if (res.ok) {
        setSubmitted(true);
        reset();
      } else {
        setServerError(res.error);
      }
    });
  };

  if (submitted) {
    return (
      <div className="space-y-3 rounded-lg border border-metallic-gold/40 bg-metallic-gold/10 p-6 text-xs">
        <div className="flex items-center gap-2 font-heading text-base font-bold text-light-gold">
          <CheckCircle2 className="h-5 w-5" />
          Pesan Terkirim
        </div>
        <p className="text-text-secondary">
          Pesan Anda telah disimpan dan akan ditindaklanjuti oleh Divisi
          Fundraising Kukang EV ITERA.
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setSubmitted(false)}
          className="border-border-subtle bg-card-bg text-xs"
        >
          Kirim Pesan Lain
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError ? (
        <div className="flex items-start gap-2 rounded-md border border-primary-red/50 bg-deep-red/20 p-3 text-xs text-text-primary">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary-red" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Nama Lengkap</Label>
          <Input
            {...register("sender_name")}
            className="border-border-subtle bg-bg-secondary text-xs"
          />
          {errors.sender_name ? (
            <p className="text-xs text-primary-red">
              {errors.sender_name.message}
            </p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Email</Label>
          <Input
            type="email"
            {...register("sender_email")}
            className="border-border-subtle bg-bg-secondary text-xs"
          />
          {errors.sender_email ? (
            <p className="text-xs text-primary-red">
              {errors.sender_email.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            WhatsApp / Telepon (opsional)
          </Label>
          <Input
            {...register("sender_phone")}
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Subjek</Label>
          <Input
            {...register("subject")}
            className="border-border-subtle bg-bg-secondary text-xs"
          />
          {errors.subject ? (
            <p className="text-xs text-primary-red">{errors.subject.message}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-text-secondary">Pesan</Label>
        <Textarea
          rows={4}
          {...register("message")}
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        {errors.message ? (
          <p className="text-xs text-primary-red">{errors.message.message}</p>
        ) : null}
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="w-full bg-primary-red font-semibold hover:bg-deep-red"
      >
        {isPending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Send className="mr-2 h-4 w-4" />
        )}
        Kirim Pesan
      </Button>
    </form>
  );
}
