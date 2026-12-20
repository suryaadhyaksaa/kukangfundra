"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ExternalLink,
  LogOut,
  Menu,
  Settings,
  UserCircle2,
} from "lucide-react";
import { signOutAction } from "@/app/admin/actions";
import { AdminSidebarContent } from "@/components/admin/admin-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ADMIN_NAV_ITEMS } from "@/lib/config/site";

export function AdminHeader({
  userEmail,
  userName,
  roleLabel,
  allowedHrefs,
}: {
  userEmail: string;
  userName: string;
  roleLabel: string;
  allowedHrefs: string[];
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentItem =
    ADMIN_NAV_ITEMS.find((item) =>
      item.href === "/admin"
        ? pathname === "/admin"
        : pathname.startsWith(item.href)
    ) ?? ADMIN_NAV_ITEMS[0];

  const canOpenSettings = allowedHrefs.includes("/admin/pengaturan");

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border-subtle bg-bg-primary/95 px-4 sm:px-6 lg:bg-bg-primary/85 lg:backdrop-blur-md">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-metallic-gold/60 via-primary-red/50 to-transparent"
      />

      {/* Sisi Kiri: Tombol Drawer Mobile + Judul Halaman */}
      <div className="flex min-w-0 items-center gap-3">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 shrink-0 border-border-subtle bg-card-bg text-text-primary touch-manipulation active:scale-95 hover:border-metallic-gold/50 hover:text-light-gold lg:hidden"
              aria-label="Buka sidebar admin"
            >
              <Menu className="h-4.5 w-4.5" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="flex h-dvh w-72 max-w-[85vw] flex-col gap-0 overflow-hidden border-r border-border-subtle bg-bg-secondary p-0 [&>button]:top-4 [&>button]:right-4 [&>button]:flex [&>button]:h-8 [&>button]:w-8 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-full [&>button]:border [&>button]:border-border-subtle [&>button]:bg-card-bg [&>button]:text-text-secondary [&>button]:opacity-100 [&>button]:transition-colors [&>button]:hover:border-metallic-gold/50 [&>button]:hover:text-light-gold"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Navigasi Admin Fundraising</SheetTitle>
            </SheetHeader>
            <AdminSidebarContent
              allowedHrefs={allowedHrefs}
              roleLabel={roleLabel}
              onNavigate={() => setMobileOpen(false)}
            />
          </SheetContent>
        </Sheet>

        <div className="min-w-0 leading-tight">
          <h1 className="truncate font-heading text-sm font-bold tracking-tight text-text-primary sm:text-lg">
            {currentItem.label}
          </h1>
          <p className="hidden truncate text-[11px] text-text-secondary sm:block">
            {currentItem.group} &middot; Divisi Fundraising Kukang EV ITERA
          </p>
        </div>
      </div>

      {/* Sisi Kanan: Badge Role, Link Publik, Menu Akun */}
      <div className="flex shrink-0 items-center gap-2">
        <Badge className="hidden h-7 items-center gap-1.5 border border-metallic-gold/35 bg-metallic-gold/10 px-2.5 text-[10px] font-semibold tracking-wider text-light-gold uppercase hover:bg-metallic-gold/10 md:inline-flex">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-metallic-gold"
          />
          {roleLabel}
        </Badge>

        <Button
          asChild
          variant="outline"
          size="sm"
          className="hidden h-8 border-border-subtle bg-card-bg px-3 text-xs font-medium text-text-secondary touch-manipulation transition-colors hover:border-metallic-gold/50 hover:bg-bg-secondary hover:text-light-gold sm:inline-flex"
        >
          <Link href="/" target="_blank" rel="noopener noreferrer">
            Website Publik
            <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
          </Link>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-2 border-border-subtle bg-card-bg px-2 text-xs font-medium text-text-primary touch-manipulation transition-colors active:scale-[0.98] hover:border-metallic-gold/40 hover:bg-bg-secondary md:px-2.5"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-metallic-gold/15 text-metallic-gold">
                <UserCircle2 className="h-3.5 w-3.5" />
              </span>
              <span className="hidden max-w-[140px] truncate md:inline">
                {userName}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-64 border-border-subtle bg-card-bg p-1.5 text-text-primary shadow-2xl shadow-black/60"
          >
            <DropdownMenuLabel className="rounded-md bg-bg-secondary/70 px-2.5 py-2 font-normal">
              <p className="truncate text-xs font-semibold text-text-primary">
                {userName}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-text-secondary">
                {userEmail}
              </p>
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-metallic-gold uppercase">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                />
                {roleLabel}
              </p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="my-1.5 bg-border-subtle" />
            {canOpenSettings ? (
              <DropdownMenuItem
                asChild
                className="cursor-pointer gap-2 rounded-md px-2.5 py-2 text-xs focus:bg-white/[0.06]"
              >
                <Link href="/admin/pengaturan">
                  <Settings className="h-3.5 w-3.5 text-text-secondary" />
                  Pengaturan Sistem
                </Link>
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem
              asChild
              className="cursor-pointer gap-2 rounded-md px-2.5 py-2 text-xs focus:bg-white/[0.06]"
            >
              <Link href="/" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3.5 w-3.5 text-text-secondary" />
                Lihat Halaman Publik
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-1.5 bg-border-subtle" />
            <form action={signOutAction}>
              <button
                type="submit"
                className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-primary-red transition-colors hover:bg-deep-red/25 focus:bg-deep-red/25"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar
              </button>
            </form>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}