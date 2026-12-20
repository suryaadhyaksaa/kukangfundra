"use client";

import { useState, useTransition } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Ticket,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitEventRegistrationAction } from "@/lib/actions/public";
import { formatRupiah } from "@/lib/utils";

export function EventRegistrationForm({
  events,
}: {
  events: { id: string; title: string; ticket_price: number; status: string }[];
}) {
  const openEvents = events.filter(
    (e) => e.status === "upcoming" || e.status === "ongoing",
  );
  const [eventId, setEventId] = useState(openEvents[0]?.id ?? "");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    registration_code: string;
    total_amount: number;
    payment_status: string;
    registration_status: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const selected = openEvents.find((e) => e.id === eventId);
  const total = (selected?.ticket_price ?? 0) * qty;
  const isPaid = (selected?.ticket_price ?? 0) > 0;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    formData.set("event_id", eventId);
    formData.set("ticket_quantity", String(qty));

    startTransition(async () => {
      const res = await submitEventRegistrationAction(formData);
      if (res.ok) setSuccess(res.data);
      else setError(res.error);
    });
  };

  if (openEvents.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-border-subtle bg-bg-secondary p-4 text-xs text-text-secondary">
        Saat ini belum ada event yang membuka pendaftaran.
      </p>
    );
  }

  if (success) {
    return (
      <div className="space-y-3 rounded-lg border border-metallic-gold/40 bg-metallic-gold/10 p-5 text-xs">
        <div className="flex items-center gap-2 font-heading text-base font-bold text-light-gold">
          <CheckCircle2 className="h-5 w-5" />
          Pendaftaran Berhasil
        </div>
        <p className="font-mono text-sm text-text-primary">
          Kode:{" "}
          <span className="font-bold text-light-gold">
            {success.registration_code}
          </span>
        </p>
        <p className="text-text-secondary">
          Total: {formatRupiah(success.total_amount)} · Status Peserta:{" "}
          {success.registration_status} · Pembayaran: {success.payment_status}
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setSuccess(null)}
          className="border-border-subtle bg-card-bg text-xs"
        >
          Daftar Event Lain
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
        <Label className="text-xs text-text-secondary">Pilih Event</Label>
        <select
          value={eventId}
          onChange={(e) => setEventId(e.target.value)}
          className="flex h-10 w-full rounded-md border border-border-subtle bg-bg-secondary px-3 text-xs text-text-primary focus:ring-1 focus:ring-metallic-gold focus:outline-none"
          required
        >
          {openEvents.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title} (
              {e.ticket_price === 0 ? "Gratis" : formatRupiah(e.ticket_price)})
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Jumlah Tiket</Label>
          <Input
            type="number"
            min={1}
            max={20}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
            className="border-border-subtle bg-bg-secondary text-xs"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Total Biaya</Label>
          <div className="flex h-10 items-center rounded-md border border-metallic-gold/30 bg-bg-secondary px-3 font-heading text-sm font-bold text-light-gold">
            {total === 0 ? "Gratis" : formatRupiah(total)}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Nama Peserta</Label>
          <Input
            name="participant_name"
            required
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            WhatsApp / No. HP
          </Label>
          <Input
            name="participant_phone"
            required
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Email</Label>
          <Input
            name="participant_email"
            type="email"
            required
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            Instansi / Kampus (opsional)
          </Label>
          <Input
            name="institution"
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
      </div>

      {isPaid ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-text-secondary">
              Metode Pembayaran
            </Label>
            <select
              name="payment_method"
              defaultValue="bank_transfer"
              className="flex h-10 w-full rounded-md border border-border-subtle bg-bg-secondary px-3 text-xs text-text-primary focus:ring-1 focus:ring-metallic-gold focus:outline-none"
            >
              <option value="bank_transfer">Transfer Bank</option>
              <option value="qris">QRIS</option>
              <option value="ewallet">E-Wallet</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label className="flex items-center gap-1.5 text-xs text-text-secondary">
              <Upload className="h-3.5 w-3.5 text-metallic-gold" />
              Bukti Bayar (opsional saat daftar)
            </Label>
            <Input
              name="proof_file"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              className="border-border-subtle bg-bg-secondary text-xs file:mr-2 file:rounded file:border-0 file:bg-card-bg file:px-2 file:py-1 file:text-xs"
            />
          </div>
        </div>
      ) : null}

      <Button
        type="submit"
        disabled={isPending}
        className="w-full bg-primary-red font-semibold hover:bg-deep-red"
      >
        {isPending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Ticket className="mr-2 h-4 w-4" />
        )}
        Daftar Event
      </Button>
    </form>
  );
}
