"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  createEventAction,
  createServiceAction,
  recordOfflineDonationAction,
  toggleServiceActiveAction,
  updateEventRegistrationStatusAction,
} from "@/lib/actions/admin-operations";
import { uploadArchiveDocumentAction } from "@/lib/actions/admin-partners-docs";

export function OfflineDonationForm({
  programs,
}: {
  programs: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const res = await recordOfflineDonationAction(fd);
      if (res.ok) {
        setMsg(
          `Donasi dicatat (${res.data.donation_code}) dengan status pending verifikasi.`,
        );
        form.reset();
        router.refresh();
      } else setMsg(res.error);
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {msg ? (
        <p className="rounded border border-metallic-gold/40 bg-bg-secondary px-3 py-2 text-xs text-light-gold">
          {msg}
        </p>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-3">
        <Input
          name="donor_name"
          placeholder="Nama Donatur"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="amount"
          type="number"
          min={1000}
          placeholder="Nominal (Rp)"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <select
          name="payment_method"
          defaultValue="cash"
          className="flex h-9 rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
        >
          <option value="cash">Tunai / Offline</option>
          <option value="bank_transfer">Transfer Bank</option>
          <option value="qris">QRIS</option>
          <option value="ewallet">E-Wallet</option>
        </select>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <select
          name="program_id"
          defaultValue=""
          className="flex h-9 rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
        >
          <option value="">Dana Umum</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <Input
          name="donor_phone"
          placeholder="No. HP (opsional)"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="proof_file"
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.pdf"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>
      <input type="hidden" name="is_anonymous" value="false" />
      <Button
        type="submit"
        size="sm"
        disabled={isPending}
        className="bg-primary-red text-xs hover:bg-deep-red"
      >
        {isPending ? (
          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
        ) : (
          <Plus className="mr-1.5 h-3.5 w-3.5" />
        )}
        Catat Donasi Masuk
      </Button>
    </form>
  );
}

export function CreateEventForm({
  programs,
}: {
  programs: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const res = await createEventAction(fd);
      if (res.ok) {
        setMsg("Event fundraising berhasil ditambahkan.");
        form.reset();
        router.refresh();
      } else setMsg(res.error);
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {msg ? <p className="text-xs text-light-gold">{msg}</p> : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <Input
          name="title"
          placeholder="Judul Event"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="location"
          placeholder="Lokasi / Platform"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-4">
        <div className="space-y-1">
          <Label className="text-[11px] text-text-secondary">Mulai Event</Label>
          <Input
            name="event_start_at"
            type="datetime-local"
            required
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[11px] text-text-secondary">
            Harga Tiket (0=Gratis)
          </Label>
          <Input
            name="ticket_price"
            type="number"
            min={0}
            defaultValue={0}
            required
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[11px] text-text-secondary">
            Kuota Peserta
          </Label>
          <Input
            name="capacity"
            type="number"
            min={1}
            placeholder="Opsional"
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[11px] text-text-secondary">Program</Label>
          <select
            name="program_id"
            defaultValue=""
            className="flex h-9 w-full rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
          >
            <option value="">Umum</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <Textarea
        name="description"
        rows={2}
        placeholder="Deskripsi event..."
        required
        className="border-border-subtle bg-bg-secondary text-xs"
      />
      <div className="grid gap-2 sm:grid-cols-2">
        <Input
          name="poster_file"
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <select
          name="status"
          defaultValue="upcoming"
          className="flex h-9 rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
        >
          <option value="upcoming">Akan Datang</option>
          <option value="ongoing">Berlangsung</option>
          <option value="draft">Draft</option>
        </select>
      </div>
      <input type="hidden" name="is_published" value="true" />
      <Button
        type="submit"
        size="sm"
        disabled={isPending}
        className="bg-primary-red text-xs hover:bg-deep-red"
      >
        Buat Event
      </Button>
    </form>
  );
}

export function AttendanceButton({
  id,
  currentStatus,
}: {
  id: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={isPending || currentStatus === "attended"}
      onClick={() =>
        startTransition(async () => {
          await updateEventRegistrationStatusAction({
            id,
            registration_status: "attended",
          });
          router.refresh();
        })
      }
      className="h-7 border-metallic-gold/40 bg-transparent text-[11px] text-light-gold"
    >
      {currentStatus === "attended" ? "Sudah Hadir" : "Tandai Hadir"}
    </Button>
  );
}

export function CreateServiceForm({
  programs,
}: {
  programs: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const res = await createServiceAction(fd);
      if (res.ok) {
        setMsg("Layanan usaha & jasa ditambahkan.");
        form.reset();
        router.refresh();
      } else setMsg(res.error);
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {msg ? <p className="text-xs text-light-gold">{msg}</p> : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <Input
          name="name"
          placeholder="Nama Layanan (cth: Jasa Desain 3D CAD)"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="category"
          placeholder="Kategori (Desain / Engineering / Media)"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <select
          name="pricing_type"
          defaultValue="starting_from"
          className="flex h-9 rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
        >
          <option value="fixed">Harga Tetap</option>
          <option value="starting_from">Mulai Dari</option>
          <option value="custom_quote">Custom Quote</option>
        </select>
        <Input
          name="base_price"
          type="number"
          min={0}
          placeholder="Harga dasar (Rp)"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="estimated_duration"
          placeholder="Estimasi (cth: 3-5 hari)"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>
      <select
        name="program_id"
        defaultValue=""
        className="flex h-9 w-full rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
      >
        <option value="">Umum</option>
        {programs.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <Textarea
        name="description"
        rows={2}
        placeholder="Deskripsi ruang lingkup layanan..."
        required
        className="border-border-subtle bg-bg-secondary text-xs"
      />
      <input type="hidden" name="is_active" value="true" />
      <Button
        type="submit"
        size="sm"
        disabled={isPending}
        className="bg-primary-red text-xs hover:bg-deep-red"
      >
        Tambah Layanan
      </Button>
    </form>
  );
}

export function ServiceToggleButton({
  id,
  isActive,
}: {
  id: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await toggleServiceActiveAction({ id, is_active: !isActive });
          router.refresh();
        })
      }
      className="h-7 border-border-subtle bg-bg-secondary text-[11px]"
    >
      {isActive ? "Nonaktifkan" : "Aktifkan"}
    </Button>
  );
}

export function UploadDocumentForm({
  canUploadRestricted,
}: {
  canUploadRestricted: boolean;
}) {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const res = await uploadArchiveDocumentAction(fd);
      if (res.ok) {
        setMsg("Dokumen berhasil diarsipkan.");
        form.reset();
        router.refresh();
      } else setMsg(res.error);
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {msg ? <p className="text-xs text-light-gold">{msg}</p> : null}
      <div className="grid gap-2 sm:grid-cols-3">
        <Input
          name="title"
          placeholder="Judul Dokumen"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="document_type"
          placeholder="Jenis (Laporan / MoU / Proposal / LPJ)"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="period_label"
          placeholder="Periode (cth: Q4 2026)"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <select
          name="visibility"
          defaultValue="internal"
          className="flex h-9 rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
        >
          <option value="public">
            Publik (tampil di halaman Transparansi)
          </option>
          <option value="internal">Internal (seluruh pengurus aktif)</option>
          {canUploadRestricted ? (
            <option value="restricted">
              Restricted (Pimpinan / Bendahara / PIC Sponsor)
            </option>
          ) : null}
        </select>
        <Input
          name="document_file"
          type="file"
          required
          accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png,.webp"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>
      <Input
        name="description"
        placeholder="Keterangan singkat (opsional)"
        className="border-border-subtle bg-bg-secondary text-xs"
      />
      <Button
        type="submit"
        size="sm"
        disabled={isPending}
        className="bg-primary-red text-xs hover:bg-deep-red"
      >
        Unggah ke Arsip Digital
      </Button>
    </form>
  );
}
