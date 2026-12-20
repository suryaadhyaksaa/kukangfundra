"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  createProgramAction,
  createProgramUpdateAction,
  updateProgramStatusAction,
} from "@/lib/actions/admin-operations";

export function CreateProgramForm() {
  const router = useRouter();
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMsg(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const res = await createProgramAction(fd);
      if (res.ok) {
        setMsg({
          type: "ok",
          text: "Program fundraising berhasil ditambahkan.",
        });
        form.reset();
        router.refresh();
      } else {
        setMsg({ type: "err", text: res.error });
      }
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {msg ? (
        <div
          className={`flex items-center gap-2 rounded-md border px-3 py-2 text-xs ${
            msg.type === "ok"
              ? "border-metallic-gold/40 bg-metallic-gold/10 text-light-gold"
              : "border-primary-red/50 bg-deep-red/20 text-text-primary"
          }`}
        >
          {msg.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4 text-primary-red" />
          )}
          <span>{msg.text}</span>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Nama Program</Label>
          <Input
            name="name"
            required
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Kategori</Label>
          <select
            name="category"
            defaultValue="donasi_kampanye"
            className="flex h-10 w-full rounded-md border border-border-subtle bg-bg-secondary px-3 text-xs text-text-primary"
          >
            <option value="donasi_kampanye">Donasi & Kampanye</option>
            <option value="merchandise">Merchandise</option>
            <option value="sponsorship">Sponsorship</option>
            <option value="event">Event Fundraising</option>
            <option value="usaha_jasa">Usaha & Jasa</option>
          </select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            Target Dana (Rp)
          </Label>
          <Input
            name="target_amount"
            type="number"
            min={0}
            defaultValue={5000000}
            required
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Tanggal Mulai</Label>
          <Input
            name="start_date"
            type="date"
            required
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            Tanggal Selesai (opsional)
          </Label>
          <Input
            name="end_date"
            type="date"
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-text-secondary">Ringkasan Singkat</Label>
        <Input
          name="short_summary"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-text-secondary">Deskripsi Lengkap</Label>
        <Textarea
          name="description"
          rows={3}
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Status</Label>
          <select
            name="status"
            defaultValue="active"
            className="flex h-10 w-full rounded-md border border-border-subtle bg-bg-secondary px-3 text-xs text-text-primary"
          >
            <option value="draft">Draft</option>
            <option value="active">Aktif</option>
            <option value="paused">Dijeda</option>
            <option value="completed">Selesai</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Publikasi Web</Label>
          <select
            name="is_published"
            defaultValue="true"
            className="flex h-10 w-full rounded-md border border-border-subtle bg-bg-secondary px-3 text-xs text-text-primary"
          >
            <option value="true">Publikasikan</option>
            <option value="false">Internal / Draft</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            Poster (JPG/PNG/WebP)
          </Label>
          <Input
            name="poster_file"
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
      </div>

      <input type="hidden" name="is_featured" value="false" />

      <Button
        type="submit"
        disabled={isPending}
        className="bg-primary-red text-xs font-semibold hover:bg-deep-red"
      >
        {isPending ? (
          <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
        ) : (
          <Plus className="mr-2 h-3.5 w-3.5" />
        )}
        Simpan Program
      </Button>
    </form>
  );
}

export function ProgramStatusToggle({
  id,
  status,
  isPublished,
}: {
  id: string;
  status: string;
  isPublished: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleToggle = (nextStatus: string, nextPub: boolean) => {
    startTransition(async () => {
      await updateProgramStatusAction({
        id,
        status: nextStatus,
        is_published: nextPub,
      });
      router.refresh();
    });
  };

  return (
    <div className="flex flex-wrap gap-1.5">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={isPending}
        onClick={() => handleToggle(status, !isPublished)}
        className="h-7 border-border-subtle bg-bg-secondary text-[11px]"
      >
        {isPublished ? "Sembunyikan" : "Publikasikan"}
      </Button>
      {status !== "completed" ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() =>
            handleToggle(status === "active" ? "paused" : "active", isPublished)
          }
          className="h-7 border-metallic-gold/40 bg-transparent text-[11px] text-light-gold"
        >
          {status === "active" ? "Jeda" : "Aktifkan"}
        </Button>
      ) : null}
    </div>
  );
}

export function ProgramUpdateForm({
  programs,
}: {
  programs: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (programs.length === 0) return null;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const res = await createProgramUpdateAction(fd);
      if (res.ok) {
        setMsg("Pembaruan program diterbitkan.");
        form.reset();
        router.refresh();
      } else {
        setMsg(res.error);
      }
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {msg ? <p className="text-xs text-light-gold">{msg}</p> : null}
      <select
        name="program_id"
        required
        className="flex h-9 w-full rounded-md border border-border-subtle bg-bg-secondary px-3 text-xs"
      >
        {programs.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <Input
        name="title"
        placeholder="Judul perkembangan"
        required
        className="border-border-subtle bg-bg-secondary text-xs"
      />
      <Textarea
        name="content"
        rows={2}
        placeholder="Ringkasan progres lapangan / penyaluran..."
        required
        className="border-border-subtle bg-bg-secondary text-xs"
      />
      <input type="hidden" name="is_published" value="true" />
      <Button
        type="submit"
        size="sm"
        disabled={isPending}
        className="bg-primary-red text-xs hover:bg-deep-red"
      >
        {isPending ? (
          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
        ) : null}
        Tambah Update Program
      </Button>
    </form>
  );
}
