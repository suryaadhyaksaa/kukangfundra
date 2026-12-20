"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Handshake, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitSponsorshipInquiryAction } from "@/lib/actions/public";
import {
  publicSponsorshipSchema,
  type PublicSponsorshipInput,
} from "@/lib/validations/public";

export function SponsorshipForm({
  packages,
  programs,
}: {
  packages: { id: string; name: string }[];
  programs: { id: string; name: string }[];
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    company_name: string;
    deal_code: string | null;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PublicSponsorshipInput>({
    resolver: zodResolver(publicSponsorshipSchema),
    defaultValues: {
      company_name: "",
      industry: "",
      contact_person: "",
      contact_email: "",
      contact_phone: "",
      website_url: "",
      package_id: "",
      program_id: "",
      notes: "",
      allow_public_display: false,
    },
  });

  const onSubmit = (data: PublicSponsorshipInput) => {
    setServerError(null);
    startTransition(async () => {
      const res = await submitSponsorshipInquiryAction(data);
      if (res.ok) {
        setSuccess(res.data);
        reset();
      } else {
        setServerError(res.error);
      }
    });
  };

  if (success) {
    return (
      <div className="space-y-3 rounded-lg border border-metallic-gold/40 bg-metallic-gold/10 p-6 text-xs">
        <div className="flex items-center gap-2 font-heading text-base font-bold text-light-gold">
          <CheckCircle2 className="h-5 w-5" />
          Pengajuan Kemitraan Diterima
        </div>
        <p className="text-text-secondary">
          Terima kasih,{" "}
          <strong className="text-text-primary">{success.company_name}</strong>.
          PIC Sponsorship Divisi Fundraising akan menindaklanjuti pengajuan
          Anda.
          {success.deal_code ? (
            <>
              {" "}
              Kode referensi:{" "}
              <span className="font-mono text-light-gold">
                {success.deal_code}
              </span>
              .
            </>
          ) : null}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSuccess(null)}
          className="border-border-subtle bg-card-bg text-xs"
        >
          Ajukan Kemitraan Lain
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
          <Label className="text-xs text-text-secondary">
            Nama Perusahaan / Instansi
          </Label>
          <Input
            {...register("company_name")}
            className="border-border-subtle bg-bg-secondary text-xs"
          />
          {errors.company_name ? (
            <p className="text-xs text-primary-red">
              {errors.company_name.message}
            </p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Bidang Industri</Label>
          <Input
            {...register("industry")}
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            Nama Contact Person
          </Label>
          <Input
            {...register("contact_person")}
            className="border-border-subtle bg-bg-secondary text-xs"
          />
          {errors.contact_person ? (
            <p className="text-xs text-primary-red">
              {errors.contact_person.message}
            </p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            Telepon / WhatsApp PIC
          </Label>
          <Input
            {...register("contact_phone")}
            className="border-border-subtle bg-bg-secondary text-xs"
          />
          {errors.contact_phone ? (
            <p className="text-xs text-primary-red">
              {errors.contact_phone.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Email Resmi</Label>
          <Input
            type="email"
            {...register("contact_email")}
            className="border-border-subtle bg-bg-secondary text-xs"
          />
          {errors.contact_email ? (
            <p className="text-xs text-primary-red">
              {errors.contact_email.message}
            </p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            Website (opsional)
          </Label>
          <Input
            placeholder="https://"
            {...register("website_url")}
            className="border-border-subtle bg-bg-secondary text-xs"
          />
          {errors.website_url ? (
            <p className="text-xs text-primary-red">
              {errors.website_url.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            Paket yang Diminati
          </Label>
          <select
            {...register("package_id")}
            className="flex h-10 w-full rounded-md border border-border-subtle bg-bg-secondary px-3 text-xs text-text-primary focus:ring-1 focus:ring-metallic-gold focus:outline-none"
          >
            <option value="">Skema Custom / Diskusi</option>
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            Program Tujuan (opsional)
          </Label>
          <select
            {...register("program_id")}
            className="flex h-10 w-full rounded-md border border-border-subtle bg-bg-secondary px-3 text-xs text-text-primary focus:ring-1 focus:ring-metallic-gold focus:outline-none"
          >
            <option value="">Umum / Seluruh Program</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-text-secondary">
          Rincian Minat & Bentuk Kerja Sama
        </Label>
        <Textarea
          rows={3}
          {...register("notes")}
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        {errors.notes ? (
          <p className="text-xs text-primary-red">{errors.notes.message}</p>
        ) : null}
      </div>

      <label className="flex items-start gap-2 text-xs text-text-secondary">
        <input
          type="checkbox"
          {...register("allow_public_display")}
          className="mt-0.5 rounded border-border-subtle bg-bg-secondary"
        />
        <span>
          Kami mengizinkan nama & logo perusahaan ditampilkan setelah
          kesepakatan aktif.
        </span>
      </label>

      <Button
        type="submit"
        disabled={isPending}
        className="w-full bg-primary-red font-semibold hover:bg-deep-red"
      >
        {isPending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Handshake className="mr-2 h-4 w-4" />
        )}
        Kirim Pengajuan Sponsor
      </Button>
    </form>
  );
}
