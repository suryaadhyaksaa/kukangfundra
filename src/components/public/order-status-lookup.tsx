"use client";

import { useState, useTransition } from "react";
import { AlertCircle, Loader2, Search } from "lucide-react";
import { StatusBadge } from "@/components/public/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lookupTransactionStatusAction } from "@/lib/actions/public";
import { formatRupiah } from "@/lib/utils";

export function OrderStatusLookup() {
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    code: string;
    kind: string;
    amount: number;
    payment_status: string;
    progress_status: string;
    created_at: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    startTransition(async () => {
      const res = await lookupTransactionStatusAction({ code, email });
      if (res.ok) setResult(res.data);
      else setError(res.error);
    });
  };

  return (
    <Card className="border-border-subtle bg-card-bg">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 font-heading text-base text-text-primary">
          <Search className="h-4 w-4 text-metallic-gold" />
          Cek Status Transaksi
        </CardTitle>
        <CardDescription className="text-xs text-text-secondary">
          Masukkan kode transaksi (ORD / DON / EVT) dan email yang digunakan.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label
              htmlFor="lookup-code"
              className="text-xs text-text-secondary"
            >
              Kode Transaksi
            </Label>
            <Input
              id="lookup-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="ORD-202612-00001"
              className="border-border-subtle bg-bg-secondary font-mono text-xs uppercase"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="lookup-email"
              className="text-xs text-text-secondary"
            >
              Email Pemesan / Donatur
            </Label>
            <Input
              id="lookup-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="border-border-subtle bg-bg-secondary text-xs"
              required
            />
          </div>
          <div className="flex items-end">
            <Button
              type="submit"
              disabled={isPending}
              className="w-full bg-primary-red text-xs font-semibold hover:bg-deep-red"
            >
              {isPending ? (
                <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Search className="mr-2 h-3.5 w-3.5" />
              )}
              Cek Status
            </Button>
          </div>
        </form>

        {error ? (
          <div className="flex items-center gap-2 rounded-md border border-primary-red/50 bg-deep-red/20 px-3 py-2 text-xs text-text-primary">
            <AlertCircle className="h-4 w-4 shrink-0 text-primary-red" />
            <span>{error}</span>
          </div>
        ) : null}

        {result ? (
          <div className="grid gap-3 rounded-md border border-metallic-gold/30 bg-bg-secondary p-4 text-xs sm:grid-cols-4">
            <div>
              <p className="text-text-secondary">Kode</p>
              <p className="mt-1 font-mono font-semibold text-light-gold">
                {result.code}
              </p>
            </div>
            <div>
              <p className="text-text-secondary">Jenis & Nominal</p>
              <p className="mt-1 font-medium text-text-primary">
                {result.kind} · {formatRupiah(result.amount)}
              </p>
            </div>
            <div>
              <p className="text-text-secondary">Pembayaran</p>
              <div className="mt-1">
                <StatusBadge status={result.payment_status} />
              </div>
            </div>
            <div>
              <p className="text-text-secondary">Status Proses</p>
              <div className="mt-1">
                <StatusBadge status={result.progress_status} />
              </div>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
