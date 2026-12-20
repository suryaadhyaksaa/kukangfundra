import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Shield } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { LoginForm } from "@/components/forms/login-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAuthContext } from "@/lib/auth/session";
import { SITE_CONFIG } from "@/lib/config/site";
import { sanitizeNextPath } from "@/lib/permissions/routes";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ setup?: string; next?: string; reset?: string }>;
}) {
  const params = await searchParams;
  const ctx = await getAuthContext();

  // Redirect aman hanya bila profil aktif & memiliki role internal
  if (ctx.status === "ok") {
    redirect(sanitizeNextPath(params.next, "/admin"));
  }
  if (ctx.status === "inactive" || ctx.status === "no_role" || ctx.status === "missing_profile") {
    redirect(`/akses-ditolak?reason=${ctx.status}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center text-center">
        <BrandLogo width={64} height={64} priority />
        <h1 className="mt-4 font-heading text-2xl font-bold tracking-wider text-text-primary">
          {SITE_CONFIG.name}
        </h1>
        <p className="mt-1 text-xs font-medium tracking-[0.2em] text-metallic-gold uppercase">
          Portal Internal Pengurus
        </p>
      </div>

      <Card className="border-border-subtle bg-card-bg/95 shadow-2xl shadow-black/50 backdrop-blur-sm">
        <CardHeader className="space-y-1.5 pb-4">
          <CardTitle className="flex items-center gap-2 font-heading text-lg text-text-primary">
            <Shield className="h-4 w-4 text-metallic-gold" />
            Autentikasi Pengurus
          </CardTitle>
          <CardDescription className="text-xs leading-relaxed text-text-secondary">
            Akses dashboard hanya tersedia bagi akun aktif yang didaftarkan oleh
            administrator Divisi Fundraising.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <LoginForm
            setupRequired={params.setup === "required"}
            resetSuccess={params.reset === "success"}
            nextPath={params.next}
          />

          <div className="gold-hairline h-px w-full opacity-40" />

          <p className="text-center text-[11px] leading-relaxed text-text-secondary">
            Tidak ada pendaftaran mandiri. Penambahan akun dan role dilakukan
            oleh Super Admin.
          </p>
        </CardContent>
      </Card>

      <div className="text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-text-secondary transition-colors hover:text-light-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Website Publik Fundraising
        </Link>
      </div>
    </div>
  );
}