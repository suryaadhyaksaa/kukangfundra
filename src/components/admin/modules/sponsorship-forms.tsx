"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  createSponsorAction,
  createSponsorshipDealAction,
  createSponsorshipPackageAction,
  updateSponsorStatusAction,
} from "@/lib/actions/admin-partners-docs";

export function CreateSponsorForm() {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const res = await createSponsorAction(fd);
      if (res.ok) {
        setMsg("Sponsor berhasil disimpan.");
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
          name="company_name"
          placeholder="Nama Perusahaan"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="industry"
          placeholder="Industri"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <Input
          name="contact_person"
          placeholder="Nama PIC"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="contact_email"
          type="email"
          placeholder="Email PIC"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="contact_phone"
          placeholder="Telepon PIC"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <Input
          name="website_url"
          placeholder="https://perusahaan.com"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <select
          name="status"
          defaultValue="lead"
          className="flex h-9 rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
        >
          <option value="lead">Lead</option>
          <option value="contacted">Dihubungi</option>
          <option value="proposal_sent">Proposal Terkirim</option>
          <option value="negotiating">Negosiasi</option>
          <option value="active">Aktif</option>
        </select>
        <select
          name="allow_public_display"
          defaultValue="false"
          className="flex h-9 rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
        >
          <option value="false">Privat (Internal)</option>
          <option value="true">Tampilkan di Web Publik</option>
        </select>
      </div>
      <Textarea
        name="notes"
        rows={2}
        placeholder="Catatan tindak lanjut..."
        className="border-border-subtle bg-bg-secondary text-xs"
      />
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
        Tambah Sponsor
      </Button>
    </form>
  );
}

export function SponsorQuickControls({
  id,
  status,
  allowPublic,
}: {
  id: string;
  status: string;
  allowPublic: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap gap-1.5">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await updateSponsorStatusAction({
              id,
              status: status === "active" ? "negotiating" : "active",
              allow_public_display: allowPublic,
            });
            router.refresh();
          })
        }
        className="h-7 border-metallic-gold/40 bg-transparent text-[11px] text-light-gold"
      >
        {status === "active" ? "Set Negosiasi" : "Set Aktif"}
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await updateSponsorStatusAction({
              id,
              status,
              allow_public_display: !allowPublic,
            });
            router.refresh();
          })
        }
        className="h-7 border-border-subtle bg-bg-secondary text-[11px]"
      >
        {allowPublic ? "Sembunyikan Web" : "Publikasikan Logo"}
      </Button>
    </div>
  );
}

export function CreatePackageForm() {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const res = await createSponsorshipPackageAction(fd);
      if (res.ok) {
        setMsg("Paket sponsorship ditambahkan.");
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
          name="code"
          placeholder="Kode (cth: GOLD)"
          required
          className="border-border-subtle bg-bg-secondary font-mono text-xs uppercase"
        />
        <Input
          name="name"
          placeholder="Nama Paket (cth: Gold Partner)"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="min_amount"
          type="number"
          min={1000}
          placeholder="Minimal (Rp)"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <Input
          name="max_amount"
          type="number"
          placeholder="Maksimal (opsional)"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="quota"
          type="number"
          min={1}
          placeholder="Kuota"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="sort_order"
          type="number"
          defaultValue={1}
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>
      <Textarea
        name="benefits_text"
        rows={3}
        placeholder="Tulis 1 benefit per baris..."
        className="border-border-subtle bg-bg-secondary text-xs"
      />
      <div className="space-y-1">
        <Label className="text-[11px] text-text-secondary">
          Proposal PDF (opsional, maks. 10 MB)
        </Label>
        <Input
          name="proposal_file"
          type="file"
          accept=".pdf"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>
      <input type="hidden" name="is_active" value="true" />
      <Button
        type="submit"
        size="sm"
        disabled={isPending}
        className="bg-primary-red text-xs hover:bg-deep-red"
      >
        Simpan Paket
      </Button>
    </form>
  );
}

export function CreateDealForm({
  sponsors,
  packages,
  programs,
}: {
  sponsors: { id: string; company_name: string }[];
  packages: { id: string; name: string }[];
  programs: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (sponsors.length === 0)
    return (
      <p className="text-xs text-text-secondary">
        Tambahkan sponsor terlebih dahulu.
      </p>
    );

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const res = await createSponsorshipDealAction(fd);
      if (res.ok) {
        setMsg("Deal sponsorship tercatat.");
        form.reset();
        router.refresh();
      } else setMsg(res.error);
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {msg ? <p className="text-xs text-light-gold">{msg}</p> : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <select
          name="sponsor_id"
          required
          className="flex h-9 rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
        >
          {sponsors.map((s) => (
            <option key={s.id} value={s.id}>
              {s.company_name}
            </option>
          ))}
        </select>
        <select
          name="package_id"
          defaultValue=""
          className="flex h-9 rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
        >
          <option value="">Skema Custom</option>
          {packages.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <Input
          name="title"
          placeholder="Judul Kesepakatan / MoU"
          required
          className="border-border-subtle bg-bg-secondary text-xs sm:col-span-2"
        />
        <Input
          name="committed_amount"
          type="number"
          min={1000}
          placeholder="Nilai Komitmen (Rp)"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <select
          name="program_id"
          defaultValue=""
          className="flex h-9 rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
        >
          <option value="">Umum</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <select
          name="deal_status"
          defaultValue="proposal"
          className="flex h-9 rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
        >
          <option value="inquiry">Inquiry</option>
          <option value="proposal">Proposal</option>
          <option value="negotiation">Negosiasi</option>
          <option value="mou_signed">MoU Ditandatangani</option>
          <option value="active">Aktif</option>
          <option value="completed">Selesai</option>
        </select>
      </div>
      <Button
        type="submit"
        size="sm"
        disabled={isPending}
        className="bg-primary-red text-xs hover:bg-deep-red"
      >
        Catat Deal Sponsorship
      </Button>
    </form>
  );
}
