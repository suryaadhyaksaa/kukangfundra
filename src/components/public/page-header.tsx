import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { BrandWatermark } from "@/components/shared/brand-watermark";

export function PublicPageHeader({
  eyebrow,
  title,
  description,
  breadcrumb,
}: {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumb?: { label: string; href?: string }[];
}) {
  return (
    <section className="relative overflow-hidden border-b border-border-subtle bg-bg-secondary/80">
      <div className="surface-grid pointer-events-none absolute inset-0 opacity-40" />
      <BrandWatermark
        opacity={0.05}
        position="right"
        imageClassName="h-[260px] w-[260px] sm:h-[340px] sm:w-[340px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {breadcrumb && breadcrumb.length > 0 ? (
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-text-secondary"
          >
            <Link href="/" className="hover:text-light-gold">
              Beranda
            </Link>
            {breadcrumb.map((item) => (
              <span
                key={item.label}
                className="inline-flex items-center gap-1.5"
              >
                <ChevronRight className="h-3.5 w-3.5 text-border-subtle" />
                {item.href ? (
                  <Link href={item.href} className="hover:text-light-gold">
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-text-primary">{item.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : null}

        <p className="text-xs font-semibold tracking-[0.2em] text-metallic-gold uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
          {description}
        </p>
      </div>
    </section>
  );
}
