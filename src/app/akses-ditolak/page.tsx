import Link from "next/link";
import { ArrowLeft, LogOut, ShieldOff } from "lucide-react";
import { signOutAction } from "@/app/admin/actions";
import { BrandLogo } from "@/components/shared/brand-logo";
import { BrandWatermark } from "@/components/shared/brand-watermark";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAuthContext } from "@/lib/auth/session";

const REASON_MESSAGES: Record<string, { title: string; body: string }> = {
  inactive: {
    title: "Akun Sedang Dinonaktifkan",
    body: "Akun Anda berstatus tidak aktif pada sistem Divisi Fundraising. Hubungi Super Admin atau Ketua Divisi untuk mengaktifkan kembali akses.",
  },
  no_role: {
    title: "Role Belum Ditetapkan",
    body: "Akun Anda berhasil diautentikasi, tetapi belum memiliki penugasan role pada tabel user_roles. Minta Super Admin menetapkan role Anda.",
  },
  missing_profile: {
    title: "Profil Pengurus Belum Tersedia",
    body: "Data profil Anda belum tercatat pada tabel public.profiles. Hubungi Super Admin untuk sinkronisasi akun.",
  },
};

export default async function AccessDeniedPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const params = await searchParams;
  const ctx = await getAuthContext();
  const reasonKey =
    params.reason ??
    (ctx.status !== "ok" && ctx.status !== "unauthenticated"
      ? ctx.status
      : "no_role");
  const message = REASON_MESSAGES[reasonKey] ?? REASON_MESSAGES.no_role;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg-primary px-4 py-12 text-text-primary">
      <BrandWatermark opacity={0.07} position="center" />

      <Card className="relative z-10 w-full max-w-md border-primary-red/40 bg-card-bg/95 shadow-2xl shadow-black/50 backdrop-blur-sm">
        <CardHeader className="items-center text-center">
          <BrandLogo width={48} height={48} />
          <div className="mt-4 flex h-12 w-12 items-center justify-center rounded-full border border-primary-red/40 bg-deep-red/20 text-primary-red">
            <ShieldOff className="h-6 w-6" />
          </div>
          <CardTitle className="mt-3 font-heading text-lg text-text-primary">
            {message.title}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-5 text-center">
          <p className="text-xs leading-relaxed text-text-secondary">
            {message.body}
          </p>

          {ctx.email ? (
            <p className="rounded-md border border-border-subtle bg-bg-secondary px-3 py-2 text-[11px] text-text-secondary">
              Akun saat ini:{" "}
              <span className="font-medium text-text-primary">{ctx.email}</span>
            </p>
          ) : null}

          <div className="flex flex-col gap-2.5">
            <form action={signOutAction}>
              <Button
                type="submit"
                className="w-full bg-primary-red text-text-primary hover:bg-deep-red"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Keluar & Ganti Akun
              </Button>
            </form>
            <Button
              asChild
              variant="outline"
              className="w-full border-border-subtle bg-transparent text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
            >
              <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Kembali ke Website Publik
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
