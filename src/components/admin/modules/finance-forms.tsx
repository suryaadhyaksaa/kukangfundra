"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Plus, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  createManualTransactionAction,
  reviewFinancialTransactionAction,
  verifyPaymentAction,
} from "@/lib/actions/admin-finance";

export function PaymentVerificationControls({
  paymentId,
  accounts,
}: {
  paymentId: string;
  accounts: { id: string; name: string; bank_name: string | null }[];
}) {
  const router = useRouter();
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "");
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const submitDecision = (decision: "verified" | "rejected") => {
    setFeedback(null);
    const fd = new FormData();
    fd.set("payment_id", paymentId);
    fd.set("decision", decision);
    fd.set("account_id", accountId);
    fd.set("notes", notes);

    startTransition(async () => {
      const res = await verifyPaymentAction(fd);
      if (res.ok) {
        setFeedback(
          decision === "verified"
            ? "Terverifikasi & tercatat di buku kas."
            : "Pembayaran ditolak.",
        );
        router.refresh();
      } else {
        setFeedback(res.error);
      }
    });
  };

  return (
    <div className="space-y-2.5 rounded-md border border-border-subtle bg-card-bg p-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label className="text-[11px] text-text-secondary">
            Akun Kas Tujuan
          </Label>
          <select
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="flex h-8 w-full rounded border border-border-subtle bg-bg-secondary px-2 text-xs"
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} {a.bank_name ? `(${a.bank_name})` : ""}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label className="text-[11px] text-text-secondary">
            Catatan Verifikasi / Alasan Tolak
          </Label>
          <Input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Wajib diisi jika menolak..."
            className="h-8 border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          disabled={isPending || accounts.length === 0}
          onClick={() => submitDecision("verified")}
          className="h-8 bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          {isPending ? (
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
          ) : (
            <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
          )}
          Verifikasi & Masuk Buku Kas
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() => submitDecision("rejected")}
          className="h-8 border-primary-red/60 bg-transparent text-xs text-primary-red hover:bg-deep-red/20"
        >
          <XCircle className="mr-1.5 h-3.5 w-3.5" />
          Tolak
        </Button>
        {feedback ? (
          <span className="text-[11px] text-light-gold">{feedback}</span>
        ) : null}
      </div>
    </div>
  );
}

export function CreateManualTransactionForm({
  accounts,
  programs,
  canAutoApprove,
}: {
  accounts: { id: string; name: string }[];
  programs: { id: string; name: string }[];
  canAutoApprove: boolean;
}) {
  const router = useRouter();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMsg(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const res = await createManualTransactionAction(fd);
      if (res.ok) {
        setMsg({ ok: true, text: "Transaksi keuangan berhasil dicatat." });
        form.reset();
        router.refresh();
      } else {
        setMsg({ ok: false, text: res.error });
      }
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {msg ? (
        <p
          className={`rounded border px-3 py-2 text-xs ${
            msg.ok
              ? "border-metallic-gold/40 bg-metallic-gold/10 text-light-gold"
              : "border-primary-red/50 bg-deep-red/20 text-text-primary"
          }`}
        >
          {msg.text}
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="space-y-1">
          <Label className="text-[11px] text-text-secondary">Jenis</Label>
          <select
            name="transaction_type"
            defaultValue="expense"
            className="flex h-9 w-full rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
          >
            <option value="expense">Pengeluaran</option>
            <option value="income">Pemasukan Manual</option>
          </select>
        </div>
        <div className="space-y-1">
          <Label className="text-[11px] text-text-secondary">Akun Kas</Label>
          <select
            name="account_id"
            required
            className="flex h-9 w-full rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label className="text-[11px] text-text-secondary">
            Nominal (Rp)
          </Label>
          <Input
            name="amount"
            type="number"
            min={1}
            required
            className="h-9 border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[11px] text-text-secondary">Tanggal</Label>
          <Input
            name="transaction_date"
            type="date"
            required
            className="h-9 border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <Label className="text-[11px] text-text-secondary">Kategori</Label>
          <Input
            name="category"
            placeholder="produksi_merch / logistik / operasional / sponsorship"
            required
            className="h-9 border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[11px] text-text-secondary">
            Program Terkait
          </Label>
          <select
            name="program_id"
            defaultValue=""
            className="flex h-9 w-full rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs"
          >
            <option value="">Umum / Operasional Divisi</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label className="text-[11px] text-text-secondary">
            Lampiran Nota / Bukti
          </Label>
          <Input
            name="proof_file"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf"
            className="h-9 border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-[11px] text-text-secondary">
          Keterangan / Uraian
        </Label>
        <Textarea
          name="description"
          rows={2}
          required
          placeholder="Contoh: Pembayaran sablon batch 1 kaos Kukang EV sebanyak 50 pcs..."
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {canAutoApprove ? (
          <label className="flex items-center gap-2 text-xs text-text-secondary">
            <input
              type="checkbox"
              name="auto_approve"
              value="true"
              defaultChecked
            />
            <span>Langsung setujui (approved) masuk perhitungan saldo</span>
          </label>
        ) : (
          <input type="hidden" name="auto_approve" value="false" />
        )}

        <Button
          type="submit"
          size="sm"
          disabled={isPending || accounts.length === 0}
          className="bg-primary-red text-xs font-semibold hover:bg-deep-red"
        >
          {isPending ? (
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="mr-1.5 h-3.5 w-3.5" />
          )}
          Simpan Transaksi
        </Button>
      </div>
    </form>
  );
}

export function TransactionReviewButtons({
  transactionId,
}: {
  transactionId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handle = (decision: "approved" | "rejected") => {
    startTransition(async () => {
      await reviewFinancialTransactionAction({
        transaction_id: transactionId,
        decision,
      });
      router.refresh();
    });
  };

  return (
    <div className="flex gap-1.5">
      <Button
        type="button"
        size="sm"
        disabled={isPending}
        onClick={() => handle("approved")}
        className="h-7 bg-emerald-600 text-[11px] text-white hover:bg-emerald-700"
      >
        Setujui
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={isPending}
        onClick={() => handle("rejected")}
        className="h-7 border-primary-red/60 bg-transparent text-[11px] text-primary-red"
      >
        Tolak
      </Button>
    </div>
  );
}
