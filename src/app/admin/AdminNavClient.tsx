"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Building2,
  CheckSquare,
  Coins,
  CreditCard,
  FileText,
  Globe,
  Headphones,
  LayoutDashboard,
  MapPin,
  Megaphone,
  MoreHorizontal,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
  Video,
  Wallet,
  X,
} from "lucide-react";
import type { AdminSectionKey } from "@/lib/auth/roles";

export interface AdminNavItem {
  key: AdminSectionKey;
  label: string;
  shortLabel: string;
  href: string;
  group: "Operations" | "Catalog & Rewards" | "Governance";
}

const ICONS: Record<AdminSectionKey, typeof LayoutDashboard> = {
  overview: LayoutDashboard,
  verifications: CheckSquare,
  campaigns: Megaphone,
  reviews: Video,
  payouts: Wallet,
  support: Headphones,
  impersonation: ShieldAlert,
  locations: Globe,
  "location-requests": MapPin,
  rewards: Coins,
  "withdrawals-config": CreditCard,
  announcements: Bell,
  departments: Building2,
  team: Users,
  "audit-logs": FileText,
  settings: Settings,
};

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminSidebar({
  items,
  roleLabel,
  userEmail,
}: {
  items: AdminNavItem[];
  roleLabel: string;
  userEmail?: string | null;
}) {
  const pathname = usePathname();
  const groups: AdminNavItem["group"][] = [
    "Operations",
    "Catalog & Rewards",
    "Governance",
  ];

  return (
    <aside className="hidden w-60 shrink-0 border-r border-zinc-800 bg-zinc-950 md:flex md:flex-col">
      <div className="flex items-center gap-2.5 border-b border-zinc-800 px-4 py-4">
        <ShieldCheck className="h-4 w-4 text-zinc-300" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-zinc-100">VidFunds</p>
          <p className="truncate text-[11px] text-zinc-500">{roleLabel}</p>
        </div>
      </div>

      <nav aria-label="Admin sidebar" className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
        {groups.map((group) => {
          const groupItems = items.filter((i) => i.group === group);
          if (groupItems.length === 0) return null;

          return (
            <div key={group} className="space-y-1">
              <p className="px-2.5 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                {group}
              </p>
              {groupItems.map((item) => {
                const Icon = ICONS[item.key] ?? LayoutDashboard;
                const active = isActive(pathname, item.href);

                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition-colors ${
                      active
                        ? "bg-zinc-800 font-medium text-white"
                        : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {userEmail && (
        <div className="border-t border-zinc-800 px-4 py-3">
          <p className="truncate text-[11px] text-zinc-500">{userEmail}</p>
        </div>
      )}
    </aside>
  );
}

export function AdminMobileNav({ items }: { items: AdminNavItem[] }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryItems = items.slice(0, 4);
  const overflowItems = items.slice(4);
  const isOverflowActive = overflowItems.some((item) =>
    isActive(pathname, item.href)
  );

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  return (
    <>
      {moreOpen && overflowItems.length > 0 && (
        <div
          className="fixed inset-0 z-40 flex items-end bg-black/60 md:hidden"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="max-h-[70vh] w-full overflow-y-auto rounded-t-xl border-t border-zinc-800 bg-zinc-950 p-4 pb-24"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-2.5">
              <p className="text-xs font-medium text-zinc-300">All sections</p>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-900 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {overflowItems.map((item) => {
                const Icon = ICONS[item.key] ?? LayoutDashboard;
                const active = isActive(pathname, item.href);

                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={`flex items-center gap-2 rounded-md px-3 py-2.5 text-xs ${
                      active
                        ? "bg-zinc-800 font-medium text-white"
                        : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile admin navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-zinc-800 bg-zinc-950 md:hidden"
      >
        <div className="grid grid-cols-5">
          {primaryItems.map((item) => {
            const Icon = ICONS[item.key] ?? LayoutDashboard;
            const active = isActive(pathname, item.href);

            return (
              <Link
                key={item.key}
                href={item.href}
                className={`flex flex-col items-center gap-1 py-2.5 text-[10px] ${
                  active ? "font-medium text-white" : "text-zinc-500"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate">{item.shortLabel}</span>
              </Link>
            );
          })}

          {overflowItems.length > 0 && (
            <button
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              aria-expanded={moreOpen}
              className={`flex flex-col items-center gap-1 py-2.5 text-[10px] ${
                moreOpen || isOverflowActive
                  ? "font-medium text-white"
                  : "text-zinc-500"
              }`}
            >
              <MoreHorizontal className="h-4 w-4" />
              <span>More</span>
            </button>
          )}
        </div>
      </nav>
    </>
  );
}