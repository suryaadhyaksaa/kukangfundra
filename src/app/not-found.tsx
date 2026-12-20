import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-bg-primary px-6 text-center">
      <div className="max-w-md space-y-5 rounded-xl border border-border-subtle bg-card-bg p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-metallic-gold/40 bg-metallic-gold/10 text-light-gold">
          <Compass className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-xs font-semibold tracking-widest text-metallic-gold uppercase">
            Error 404
          </p>
          <h1 className="font-heading text-2xl font-bold text-text-primary">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-xs leading-relaxed text-text-secondary">
            Tautan yang Anda buka mungkin telah dipindahkan, kedaluwarsa, atau
            sudah tidak dipublikasikan.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <Button asChild size="sm" className="bg-primary-red text-xs hover:bg-deep-red">
            <Link href="/">
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
              Kembali ke Beranda
            </Link>
          </Button>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="border-border-subtle bg-bg-secondary text-xs text-text-secondary"
          >
            <Link href="/program">Lihat Program</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}