"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AppError]", error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-bg-primary px-6 text-center">
      <div className="max-w-md space-y-5 rounded-xl border border-primary-red/40 bg-card-bg p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-primary-red/40 bg-deep-red/20 text-primary-red">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h1 className="font-heading text-xl font-bold text-text-primary">
            Terjadi Gangguan Sementara
          </h1>
          <p className="text-xs leading-relaxed text-text-secondary">
            Permintaan Anda belum dapat diproses. Silakan coba muat ulang
            halaman ini atau kembali ke beranda.
          </p>
          {error.digest ? (
            <p className="font-mono text-[10px] text-text-secondary">
              Kode Referensi: {error.digest}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap justify-center gap-2.5">
          <Button
            type="button"
            size="sm"
            onClick={reset}
            className="bg-primary-red text-xs hover:bg-deep-red"
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Coba Lagi
          </Button>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="border-border-subtle bg-bg-secondary text-xs text-text-secondary"
          >
            <Link href="/">Beranda</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}