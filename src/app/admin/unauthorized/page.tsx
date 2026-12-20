import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdminAccess } from "@/lib/auth/guards";

export default async function AdminUnauthorizedPage({
  searchParams,
}: {
  searchParams: Promise<{ required?: string }>;
}) {
  const params = await searchParams;
  const ctx = await requireAdminAccess();

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="w-full max-w-lg border-primary-red/40 bg-card-bg/95">
        <CardHeader className="items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-primary-red/40 bg-deep-red/20 text-primary-red">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <CardTitle className="mt-3 font-heading text-xl text-text-primary">
            Akses Modul Dibatasi (403)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-sm leading-relaxed text-text-secondary">
            Role aktif Anda (
            <span className="font-semibold text-light-gold">
              {ctx.primaryRole?.name ?? "Pengurus"}
            </span>
            ) tidak memiliki izin untuk membuka halaman ini.
          </p>

          {params.required ? (
            <p className="rounded-md border border-border-subtle bg-bg-secondary px-3 py-2 font-mono text-[11px] text-text-secondary">
              Permission dibutuhkan: {params.required}
            </p>
          ) : null}

          <Button
            asChild
            className="bg-primary-red text-text-primary hover:bg-deep-red"
          >
            <Link href="/admin">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Kembali ke Dashboard
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}