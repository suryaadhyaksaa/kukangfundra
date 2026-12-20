"use client";

import { useState, useTransition } from "react";
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Loader2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitServiceRequestAction } from "@/lib/actions/public";
import { formatRupiah } from "@/lib/utils";

export function ServiceRequestForm({
  services,
}: {
  services: {
    id: string;
    name: string;
    pricing_type: string;
    base_price: number | null;
  }[];
}) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    order_code: string;
    pricing_type: string;
    estimated_amount: number;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  if (services.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-border-subtle bg-bg-secondary p-4 text-xs text-text-secondary">
        Layanan usaha & jasa belum dipublikasikan oleh admin.
      </p>
    );
  }

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await submitServiceRequestAction(formData);
      if (res.ok) setSuccess(res.data);
      else setError(res.error);
    });
  };

  if (success) {
    return (
      <div className="space-y-3 rounded-lg border border-metallic-gold/40 bg-metallic-gold/10 p-5 text-xs">
        <div className="flex items-center gap-2 font-heading text-base font-bold text-light-gold">
          <CheckCircle2 className="h-5 w-5" />
          Permintaan Layanan Diterima
        </div>
        <p className="font-mono text-sm text-text-primary">
          Kode Permintaan:{" "}
          <span className="font-bold text-light-gold">
            {success.order_code}
          </span>
        </p>
        <p className="text-text-secondary">
          Status awal: <strong>Menunggu Penawaran</strong>
          {success.estimated_amount > 0
            ? ` · Estimasi dasar: ${formatRupiah(success.estimated_amount)}`
            : ""}
          .
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setSuccess(null)}
          className="border-border-subtle bg-card-bg text-xs"
        >
          Kirim Permintaan Baru
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error ? (
        <div className="flex items-start gap-2 rounded-md border border-primary-red/50 bg-deep-red/20 p-3 text-xs text-text-primary">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary-red" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label className="text-xs text-text-secondary">Pilih Layanan</Label>
        <select
          name="service_id"
          required
          className="flex h-10 w-full rounded-md border border-border-subtle bg-bg-secondary px-3 text-xs text-text-primary focus:ring-1 focus:ring-metallic-gold focus:outline-none"
        >
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} —{" "}
              {s.pricing_type === "custom_quote"
                ? "Custom Quote"
                : s.pricing_type === "starting_from"
                  ? `Mulai ${formatRupiah(s.base_price)}`
                  : formatRupiah(s.base_price)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            Nama Klien / Instansi
          </Label>
          <Input
            name="customer_name"
            required
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            WhatsApp / No. HP
          </Label>
          <Input
            name="customer_phone"
            required
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-text-secondary">Email</Label>
        <Input
          name="customer_email"
          type="email"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-text-secondary">
          Deskripsi Kebutuhan & Tenggat
        </Label>
        <Textarea
          name="service_notes"
          rows={3}
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="flex items-center gap-1.5 text-xs text-text-secondary">
          <Upload className="h-3.5 w-3.5 text-metallic-gold" />
          Upload Brief Proyek (opsional, maks. 10 MB: PDF/DOCX/XLSX/Gambar)
        </Label>
        <Input
          name="brief_file"
          type="file"
          accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png,.webp"
          className="border-border-subtle bg-bg-secondary text-xs file:mr-3 file:rounded file:border-0 file:bg-card-bg file:px-2.5 file:py-1 file:text-xs"
        />
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="w-full bg-primary-red font-semibold hover:bg-deep-red"
      >
        {isPending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Briefcase className="mr-2 h-4 w-4" />
        )}
        Ajukan Permintaan Layanan
      </Button>
    </form>
  );
}
