"use client";

import { useState, useTransition } from "react";
import {
  AlertCircle,
  CheckCircle2,
  HeartHandshake,
  Loader2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitDonationAction } from "@/lib/actions/public";
import { formatRupiah } from "@/lib/utils";

const PRESET_AMOUNTS = [25000, 50000, 100000, 250000, 500000, 1000000];

export function DonationForm({
  programs,
  defaultProgramId,
}: {
  programs: { id: string; name: string }[];
  defaultProgramId?: string;
}) {
  const [amount, setAmount] = useState<number>(50000);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    donation_code: string;
    payment_code: string;
    amount: number;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    formData.set("amount", String(amount));
    formData.set("is_anonymous", String(isAnonymous));

    startTransition(async () => {
      const res = await submitDonationAction(formData);
      if (res.ok) setSuccess(res.data);
      else setError(res.error);
    });
  };

  if (success) {
    return (
      <div className="space-y-4 rounded-lg border border-metallic-gold/40 bg-metallic-gold/10 p-6">
        <div className="flex items-center gap-2 font-heading text-lg font-bold text-light-gold">
          <CheckCircle2 className="h-5 w-5" />
          Terima Kasih atas Dukungan Anda
        </div>
        <p className="text-xs leading-relaxed text-text-secondary">
          Donasi Anda telah tercatat dengan status{" "}
          <strong className="text-text-primary">menunggu verifikasi</strong>{" "}
          Bendahara. Dana baru akan masuk ke laporan keuangan publik setelah
          diverifikasi.
        </p>
        <div className="rounded-md border border-border-subtle bg-bg-secondary p-4 font-mono text-xs">
          <p className="text-text-secondary">
            Kode Donasi:{" "}
            <span className="text-sm font-bold text-light-gold">
              {success.donation_code}
            </span>
          </p>
          <p className="mt-1 text-text-secondary">
            Kode Pembayaran:{" "}
            <span className="text-text-primary">{success.payment_code}</span>
          </p>
          <p className="mt-1 text-text-secondary">
            Nominal:{" "}
            <span className="text-text-primary">
              {formatRupiah(success.amount)}
            </span>
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSuccess(null)}
          className="border-border-subtle bg-card-bg text-xs"
        >
          Kirim Donasi Lainnya
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {error ? (
        <div className="flex items-start gap-2 rounded-md border border-primary-red/50 bg-deep-red/20 p-3 text-xs text-text-primary">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary-red" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="program_id" className="text-xs text-text-secondary">
          Program Tujuan Donasi
        </Label>
        <select
          id="program_id"
          name="program_id"
          defaultValue={defaultProgramId ?? ""}
          className="flex h-10 w-full rounded-md border border-border-subtle bg-bg-secondary px-3 text-xs text-text-primary focus:ring-1 focus:ring-metallic-gold focus:outline-none"
        >
          <option value="">Dana Umum Divisi Fundraising</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2.5">
        <Label className="text-xs text-text-secondary">
          Pilih Nominal Donasi
        </Label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {PRESET_AMOUNTS.map((val) => {
            const active = amount === val;
            return (
              <button
                key={val}
                type="button"
                onClick={() => setAmount(val)}
                className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "border-metallic-gold bg-metallic-gold/15 text-light-gold"
                    : "border-border-subtle bg-bg-secondary text-text-secondary hover:border-metallic-gold/40 hover:text-text-primary"
                }`}
              >
                {formatRupiah(val)}
              </button>
            );
          })}
        </div>
        <div className="space-y-1">
          <Label
            htmlFor="custom-amount"
            className="text-[11px] text-text-secondary"
          >
            Atau Nominal Bebas (Rp, min. 10.000)
          </Label>
          <Input
            id="custom-amount"
            type="number"
            min={10000}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value) || 0)}
            className="border-border-subtle bg-bg-secondary font-heading text-sm font-bold text-light-gold"
            required
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Nama Donatur</Label>
          <Input
            name="donor_name"
            required
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            Email (untuk cek status)
          </Label>
          <Input
            name="donor_email"
            type="email"
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            No. WhatsApp (opsional)
          </Label>
          <Input
            name="donor_phone"
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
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
            <option value="cash">Tunai</option>
          </select>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-md border border-border-subtle bg-bg-secondary p-3">
        <Checkbox
          id="is_anonymous"
          checked={isAnonymous}
          onCheckedChange={(checked) => setIsAnonymous(checked === true)}
          className="mt-0.5"
        />
        <Label
          htmlFor="is_anonymous"
          className="cursor-pointer text-xs leading-relaxed text-text-secondary"
        >
          Tampilkan sebagai{" "}
          <strong className="text-text-primary">Donatur Anonim</strong> pada
          halaman transparansi publik (identitas tetap tersimpan aman khusus
          untuk audit internal).
        </Label>
      </div>

      <div className="space-y-1.5">
        <Label className="flex items-center gap-1.5 text-xs text-text-secondary">
          <Upload className="h-3.5 w-3.5 text-metallic-gold" />
          Bukti Transfer (Wajib, maks. 5 MB: JPG/PNG/WebP/PDF)
        </Label>
        <Input
          name="proof_file"
          type="file"
          required
          accept=".jpg,.jpeg,.png,.webp,.pdf"
          className="border-border-subtle bg-bg-secondary text-xs file:mr-3 file:rounded file:border-0 file:bg-card-bg file:px-2.5 file:py-1 file:text-xs file:text-text-primary"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-text-secondary">
          Pesan / Doa Dukungan (opsional)
        </Label>
        <Textarea
          name="message"
          rows={2}
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="h-11 w-full bg-primary-red font-semibold hover:bg-deep-red"
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Mengirim Donasi...
          </>
        ) : (
          <>
            <HeartHandshake className="mr-2 h-4 w-4" />
            Kirim Konfirmasi Donasi ({formatRupiah(amount)})
          </>
        )}
      </Button>
    </form>
  );
}
