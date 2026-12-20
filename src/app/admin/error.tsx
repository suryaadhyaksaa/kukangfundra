"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AdminError]", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="max-w-lg space-y-4 rounded-lg border border-primary-red/40 bg-card-bg p-6 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-primary-red" />
        <div className="space-y-1.5">
          <h2 className="font-heading text-lg font-bold text-text-primary">
            Modul Admin Gagal Dimuat
          </h2>
          <p className="text-xs text-text-secondary">
            Terjadi kesalahan saat membaca data modul. Pastikan koneksi Supabase
            aktif dan hak akses role Anda sesuai.
          </p>
          {error.digest ? (
            <p className="font-mono text-[10px] text-text-secondary">
              Digest: {error.digest}
            </p>
          ) : null}
        </div>
        <div className="flex justify-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={reset}
            className="bg-primary-red text-xs hover:bg-deep-red"
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Muat Ulang Modul
          </Button>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="border-border-subtle bg-bg-secondary text-xs"
          >
            <Link href="/admin">Kembali ke Dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}