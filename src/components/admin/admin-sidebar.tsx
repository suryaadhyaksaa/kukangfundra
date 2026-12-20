"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  Briefcase,
  CalendarDays,
  FileBarChart,
  FolderArchive,
  Handshake,
  HeartHandshake,
  History,
  LayoutDashboard,
  Receipt,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Target,
  Users,
  Wallet,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import {
  ADMIN_NAV_GROUPS,
  ADMIN_NAV_ITEMS,
  type AdminIconKey,
} from "@/lib/config/site";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<
  AdminIconKey,
  React.ComponentType<{ className?: string }>
> = {
  "layout-dashboard": LayoutDashboard,
  target: Target,
  "shopping-bag": ShoppingBag,
  boxes: Boxes,
  receipt: Receipt,
  handshake: Handshake,
  "heart-handshake": HeartHandshake,
  "calendar-days": CalendarDays,
  briefcase: Briefcase,
  wallet: Wallet,
  "shield-check": ShieldCheck,
  "file-bar-chart": FileBarChart,
  "folder-archive": FolderArchive,
  users: Users,
  history: History,
  settings: Settings,
};

export function AdminSidebarContent({
  allowedHrefs,
  roleLabel,
  onNavigate,
}: {
  allowedHrefs: string[];
  roleLabel: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const allowedSet = new Set(allowedHrefs);

  return (
    <div className="flex h-full max-h-dvh min-h-0 flex-1 flex-col overflow-hidden bg-bg-secondary text-text-primary">
      {/* Header Brand (terkunci di atas) */}
      <Link
        href="/admin"
        onClick={onNavigate}
        className="relative flex h-16 shrink-0 items-center gap-3 border-b border-border-subtle px-4 pr-14 touch-manipulation lg:px-5 lg:pr-5"
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-primary-red via-primary-red/80 to-metallic-gold/60"
        />
        <BrandLogo width={34} height={34} />
        <div className="flex min-w-0 flex-col leading-none">
          <span className="truncate font-heading text-sm font-bold tracking-wider text-text-primary">
            KUKANG <span className="text-light-gold">EV</span>
          </span>
          <span className="mt-1 truncate text-[10px] font-semibold tracking-[0.16em] text-metallic-gold uppercase">
            Fundraising Admin
          </span>
        </div>
      </Link>

      {/* Area Menu Scrollable (native momentum scroll di desktop, iOS, & Android) */}
      <nav
        aria-label="Menu Admin"
        className="admin-sidebar-scroll min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-3"
      >
        {ADMIN_NAV_GROUPS.map((group) => {
          const items = ADMIN_NAV_ITEMS.filter(
            (i) => i.group === group && allowedSet.has(i.href)
          );
          if (items.length === 0) return null;

          return (
            <div key={group}>
              <p className="mb-1 px-2.5 text-[10px] font-semibold tracking-[0.16em] text-text-secondary/65 uppercase">
                {group}
              </p>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const Icon = ICON_MAP[item.icon];
                  const isActive =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "relative flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium touch-manipulation transition-colors active:scale-[0.99]",
                          isActive
                            ? "bg-card-bg text-light-gold ring-1 ring-metallic-gold/20"
                            : "text-text-secondary hover:bg-card-bg/60 hover:text-text-primary"
                        )}
                      >
                        {isActive ? (
                          <span
                            aria-hidden="true"
                            className="absolute top-1/2 left-0 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-primary-red"
                          />
                        ) : null}
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            isActive
                              ? "text-metallic-gold"
                              : "text-text-secondary/90"
                          )}
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Footer Info Role (terkunci di bawah, aman dari home indicator iOS) */}
      <div className="shrink-0 border-t border-border-subtle bg-bg-secondary px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle/70 bg-card-bg/60 px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"
            />
            <span className="truncate text-[10px] font-semibold tracking-wider text-light-gold uppercase">
              {roleLabel}
            </span>
          </div>
          <span className="shrink-0 font-mono text-[10px] text-text-secondary">
            {allowedHrefs.length}/{ADMIN_NAV_ITEMS.length}
          </span>
        </div>
      </div>
    </div>
  );
}

export function AdminSidebar({
  allowedHrefs,
  roleLabel,
}: {
  allowedHrefs: string[];
  roleLabel: string;
}) {
  return (
    <aside
      className="hidden w-64 shrink-0 lg:block"
      aria-label="Sidebar Admin"
    >
      <div className="fixed inset-y-0 left-0 z-30 flex h-dvh w-64 flex-col overflow-hidden border-r border-border-subtle bg-bg-secondary">
        <AdminSidebarContent allowedHrefs={allowedHrefs} roleLabel={roleLabel} />
      </div>
    </aside>
  );
}