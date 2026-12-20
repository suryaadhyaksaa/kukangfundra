import { BrandWatermark } from "@/components/shared/brand-watermark";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg-primary px-4 py-12 text-text-primary">
      <div className="surface-grid pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute top-1/3 left-1/2 h-[380px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-red/12 blur-[120px]" />

      {/* Watermark Logo di Halaman Login (opacity 5-12%) */}
      <BrandWatermark opacity={0.07} position="center" />

      <main className="relative z-10 w-full max-w-md">{children}</main>
    </div>
  );
}
