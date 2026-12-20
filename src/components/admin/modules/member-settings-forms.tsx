"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  assignMemberRoleAction,
  createMemberAccountAction,
  removeMemberRoleAction,
  toggleMemberActiveAction,
  updateContactMessageStatusAction,
} from "@/lib/actions/admin-system";
import { ROLE_DEFINITIONS, type RoleCode } from "@/lib/permissions/roles";

export function CreateMemberForm() {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const res = await createMemberAccountAction(fd);
      if (res.ok) {
        setMsg(`Akun ${res.data.email} berhasil dibuat & siap login.`);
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
          name="full_name"
          placeholder="Nama Lengkap"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="email"
          type="email"
          placeholder="Email Pengurus"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="password"
          type="password"
          placeholder="Sandi awal (min. 8 huruf+angka)"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-4">
        <Input
          name="nim"
          placeholder="NIM (opsional)"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="phone"
          placeholder="WhatsApp"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="position"
          placeholder="Jabatan"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <select
          name="role_code"
          defaultValue="anggota"
          className="flex h-9 rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
        >
          {Object.values(ROLE_DEFINITIONS).map((r) => (
            <option key={r.code} value={r.code}>
              {r.label}
            </option>
          ))}
        </select>
      </div>
      <Button
        type="submit"
        size="sm"
        disabled={isPending}
        className="bg-primary-red text-xs hover:bg-deep-red"
      >
        {isPending ? (
          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
        ) : (
          <UserPlus className="mr-1.5 h-3.5 w-3.5" />
        )}
        Buat Akun Pengurus
      </Button>
    </form>
  );
}

export function MemberRowControls({
  userId,
  isActive,
  assignedRoles,
  canToggleActive,
  canAssignRole,
}: {
  userId: string;
  isActive: boolean;
  assignedRoles: { id: string; code: RoleCode; name: string }[];
  canToggleActive: boolean;
  canAssignRole: boolean;
}) {
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onAssign = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr(null);
    const fd = new FormData(e.currentTarget);
    fd.set("user_id", userId);
    startTransition(async () => {
      const res = await assignMemberRoleAction(fd);
      if (res.ok) router.refresh();
      else setErr(res.error);
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {assignedRoles.map((r) => (
          <Badge
            key={r.id}
            className="gap-1 border border-metallic-gold/40 bg-metallic-gold/10 text-[10px] text-light-gold"
          >
            {r.name}
            {canAssignRole ? (
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  startTransition(async () => {
                    const res = await removeMemberRoleAction({
                      user_id: userId,
                      role_id: r.id,
                      role_code: r.code,
                    });
                    if (res.ok) router.refresh();
                    else setErr(res.error);
                  })
                }
                aria-label={`Cabut role ${r.name}`}
              >
                <X className="h-3 w-3 hover:text-primary-red" />
              </button>
            ) : null}
          </Badge>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {canAssignRole ? (
          <form onSubmit={onAssign} className="flex items-center gap-1">
            <select
              name="role_code"
              defaultValue="anggota"
              className="h-7 rounded border border-border-subtle bg-bg-secondary px-2 text-[11px]"
            >
              {Object.values(ROLE_DEFINITIONS).map((r) => (
                <option key={r.code} value={r.code}>
                  {r.label}
                </option>
              ))}
            </select>
            <Button
              type="submit"
              size="sm"
              variant="outline"
              disabled={isPending}
              className="h-7 border-metallic-gold/40 bg-transparent text-[11px] text-light-gold"
            >
              + Role
            </Button>
          </form>
        ) : null}

        {canToggleActive ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                const res = await toggleMemberActiveAction({
                  user_id: userId,
                  is_active: !isActive,
                });
                if (res.ok) router.refresh();
                else setErr(res.error);
              })
            }
            className="h-7 border-border-subtle bg-bg-secondary text-[11px]"
          >
            {isActive ? "Nonaktifkan" : "Aktifkan"}
          </Button>
        ) : null}
      </div>

      {err ? <p className="text-[11px] text-primary-red">{err}</p> : null}
    </div>
  );
}

export function ContactMessageStatusButton({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <select
      defaultValue={status}
      disabled={isPending}
      onChange={(e) => {
        const next = e.target.value as
          | "unread"
          | "read"
          | "replied"
          | "archived";
        startTransition(async () => {
          await updateContactMessageStatusAction({ id, status: next });
          router.refresh();
        });
      }}
      className="h-7 rounded border border-border-subtle bg-bg-secondary px-2 text-[11px]"
    >
      <option value="unread">Belum Dibaca</option>
      <option value="read">Dibaca</option>
      <option value="replied">Dibalas</option>
      <option value="archived">Arsip</option>
    </select>
  );
}
