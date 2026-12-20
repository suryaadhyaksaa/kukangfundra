"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Heart, Menu, Shield, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const PRIMARY_NAV = [
  { label: "Beranda", href: "/" },
  { label: "Program", href: "/program" },
  { label: "Produk", href: "/produk" },
  { label: "Transparansi", href: "/transparansi" },
];

const MORE_NAV = [
  {
    label: "Pre-Order",
    href: "/pre-order",
    desc: "Pesan merchandise edisi terbatas",
  },
  {
    label: "Sponsorship",
    href: "/sponsorship",
    desc: "Paket kemitraan & kolaborasi tim",
  },
  {
    label: "Event",
    href: "/event",
    desc: "Agenda, workshop, & pameran EV",
  },
  {
    label: "Layanan",
    href: "/layanan",
    desc: "Jasa teknis & dukungan proyek",
  },
  {
    label: "Kontak",
    href: "/kontak",
    desc: "Hubungi Divisi Fundraising",
  },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const [moreOpenPath, setMoreOpenPath] = useState<string | null>(null);
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const moreOpen = moreOpenPath === pathname;
  const mobileOpen = mobileOpenPath === pathname;

  const isMoreActive = MORE_NAV.some((item) => pathname.startsWith(item.href));

  // Kunci scroll latar belakang saat menu mobile terbuka (mencegah rubber-band lag di iOS)
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMoreOpenPath(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle/80 bg-bg-primary/95 lg:bg-bg-primary/85 lg:backdrop-blur-md">
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-primary-red to-metallic-gold/80" />

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          onClick={() => setMobileOpenPath(null)}
          className="group flex shrink-0 items-center gap-3 touch-manipulation"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary-red to-deep-red font-heading text-base font-black text-white shadow-md shadow-primary-red/20 ring-1 ring-white/15 transition-transform active:scale-95 lg:group-hover:scale-105">
            K
          </div>
          <div className="leading-tight">
            <span className="block font-heading text-sm font-extrabold tracking-wide text-text-primary whitespace-nowrap">
              KUKANG <span className="text-light-gold">EV</span>
            </span>
            <span className="block text-[10px] font-medium tracking-[0.16em] text-text-secondary uppercase whitespace-nowrap">
              Fundraising Division
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {PRIMARY_NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "bg-white/[0.06] text-text-primary"
                    : "text-text-secondary hover:bg-white/[0.04] hover:text-text-primary"
                }`}
              >
                {item.label}
                {active ? (
                  <span className="absolute inset-x-3.5 -bottom-[13px] h-[2px] rounded-full bg-gradient-to-r from-primary-red to-metallic-gold" />
                ) : null}
              </Link>
            );
          })}

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() =>
                setMoreOpenPath((prev) => (prev === pathname ? null : pathname))
              }
              aria-expanded={moreOpen}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                isMoreActive || moreOpen
                  ? "bg-white/[0.06] text-text-primary"
                  : "text-text-secondary hover:bg-white/[0.04] hover:text-text-primary"
              }`}
            >
              Lainnya
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  moreOpen ? "rotate-180 text-light-gold" : ""
                }`}
              />
            </button>

            {moreOpen ? (
              <div className="absolute left-0 mt-2.5 w-72 rounded-xl border border-border-subtle bg-card-bg p-2 shadow-2xl shadow-black/60">
                {MORE_NAV.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMoreOpenPath(null)}
                      className={`block rounded-lg px-3 py-2.5 transition-colors ${
                        active
                          ? "bg-primary-red/15 text-text-primary"
                          : "hover:bg-white/[0.05]"
                      }`}
                    >
                      <span
                        className={`block text-sm font-semibold ${
                          active ? "text-light-gold" : "text-text-primary"
                        }`}
                      >
                        {item.label}
                      </span>
                      <span className="block text-xs text-text-secondary">
                        {item.desc}
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </div>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-9 border-border-subtle bg-bg-secondary/80 px-3.5 text-xs font-semibold text-text-secondary whitespace-nowrap hover:border-metallic-gold/50 hover:bg-card-bg hover:text-light-gold"
          >
            <Link href="/admin">
              <Shield className="mr-1.5 h-3.5 w-3.5 text-metallic-gold" />
              Admin
            </Link>
          </Button>

          <Button
            asChild
            size="sm"
            className="h-9 bg-gradient-to-r from-primary-red to-deep-red px-4 text-xs font-semibold text-white whitespace-nowrap shadow-md shadow-primary-red/25 hover:brightness-110"
          >
            <Link href="/donasi">
              <Heart className="mr-1.5 h-3.5 w-3.5 fill-current" />
              Dukung Tim
            </Link>
          </Button>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() =>
            setMobileOpenPath((prev) => (prev === pathname ? null : pathname))
          }
          aria-label="Buka menu navigasi"
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-card-bg text-text-primary touch-manipulation active:scale-95 lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile Drawer ringan tanpa backdrop-blur berat */}
      {mobileOpen ? (
        <div className="max-h-[calc(100dvh-4.25rem)] overflow-y-auto overscroll-contain border-t border-border-subtle bg-bg-primary px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {[...PRIMARY_NAV, ...MORE_NAV].map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch
                  onClick={() => setMobileOpenPath(null)}
                  className={`rounded-lg px-3 py-3 text-sm font-medium touch-manipulation transition-transform active:scale-[0.98] ${
                    active
                      ? "border border-metallic-gold/35 bg-card-bg text-light-gold"
                      : "bg-card-bg/40 text-text-secondary active:bg-card-bg active:text-text-primary"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-4 flex gap-2.5 border-t border-border-subtle pt-4">
            <Button
              asChild
              variant="outline"
              className="h-11 flex-1 border-border-subtle bg-card-bg text-xs font-semibold text-text-secondary touch-manipulation active:scale-[0.98]"
            >
              <Link href="/admin" onClick={() => setMobileOpenPath(null)}>
                <Shield className="mr-1.5 h-3.5 w-3.5 text-metallic-gold" />
                Portal Admin
              </Link>
            </Button>
            <Button
              asChild
              className="h-11 flex-1 bg-primary-red text-xs font-semibold text-white touch-manipulation active:scale-[0.98] hover:bg-deep-red"
            >
              <Link href="/donasi" onClick={() => setMobileOpenPath(null)}>
                <Heart className="mr-1.5 h-3.5 w-3.5 fill-current" />
                Dukung Tim
              </Link>
            </Button>
          </div>
        </div>
      ) : null}
    </header>
  );
}