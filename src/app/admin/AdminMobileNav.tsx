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
  Scale,
  Settings,
  ShieldAlert,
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
  "audit-logs": FileText,
  departments: Building2,
  team: Users,
  settings: Settings,
};

function isItemActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminMobileNav({ items }: { items: AdminNavItem[] }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryItems = items.slice(0, 4);
  const overflowItems = items.slice(4);
  const isOverflowActive = overflowItems.some((item) =>
    isItemActive(pathname, item.href)
  );

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  return (
    <>
      {moreOpen && overflowItems.length > 0 && (
        <div
          className="fixed inset-0 z-40 flex items-end bg-black/65 p-3 backdrop-blur-xs md:hidden"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="mb-20 max-h-[65vh] w-full space-y-3 overflow-y-auto rounded-3xl border border-purple-500/35 bg-[#110524] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-purple-500/20 pb-2.5">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-fuchsia-400" />
                <p className="text-xs font-extrabold uppercase tracking-wider text-purple-200">
                  More Admin Sections
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close more menu"
                className="rounded-lg p-1 text-purple-200 hover:bg-purple-600/25 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {overflowItems.map((item) => {
                const Icon = ICONS[item.key] ?? LayoutDashboard;
                const active = isItemActive(pathname, item.href);
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={`flex items-center gap-2.5 rounded-2xl border px-3 py-3 text-xs font-bold transition ${
                      active
                        ? "border-fuchsia-400/60 bg-fuchsia-600/25 text-white"
                        : "border-purple-500/20 bg-[#090214] text-purple-100 hover:bg-purple-600/20"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-fuchsia-300" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Admin navigation"
        className="fixed inset-x-3 bottom-3 z-50 rounded-2xl border border-purple-500/35 bg-[#110524]/95 p-1.5 shadow-2xl shadow-purple-950/60 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-flow-col auto-cols-fr gap-1">
          {primaryItems.map((item) => {
            const Icon = ICONS[item.key] ?? LayoutDashboard;
            const active = isItemActive(pathname, item.href);

            return (
              <Link
                key={item.key}
                href={item.href}
                className={`flex flex-col items-center gap-1 rounded-xl px-1.5 py-2 text-[10px] font-bold transition active:scale-95 ${
                  active
                    ? "bg-purple-600/35 text-white"
                    : "text-purple-100 hover:bg-purple-600/20 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 text-fuchsia-300" />
                <span className="truncate">{item.shortLabel}</span>
              </Link>
            );
          })}

          {overflowItems.length > 0 && (
            <button
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              aria-expanded={moreOpen}
              className={`flex flex-col items-center gap-1 rounded-xl px-1.5 py-2 text-[10px] font-bold transition active:scale-95 ${
                moreOpen || isOverflowActive
                  ? "bg-fuchsia-600/35 text-white"
                  : "text-purple-100 hover:bg-purple-600/20 hover:text-white"
              }`}
            >
              <MoreHorizontal className="h-4 w-4 text-fuchsia-300" />
              <span>More</span>
            </button>
          )}
        </div>
      </nav>
    </>
  );
}