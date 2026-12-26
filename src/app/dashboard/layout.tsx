"use client";

import { Suspense, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Coins,
  FileSearch,
  HelpCircle,
  LayoutDashboard,
  Link2,
  LogOut,
  MessageSquareCheck,
  MoreHorizontal,
  Play,
  Search,
  Settings,
  ShieldAlert,
  User,
  Wallet,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const navSections = [
  {
    heading: "Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "My Profile", href: "/dashboard/profile", icon: User },
      { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
    ],
  },
  {
    heading: "Verification",
    items: [
      {
        label: "WhatsApp Verification",
        href: "/dashboard/verify-whatsapp",
        icon: MessageSquareCheck,
      },
      { label: "My Platforms (5)", href: "/dashboard/platforms", icon: Link2 },
    ],
  },
  {
    heading: "Video Tasks (2-Hr)",
    items: [
      { label: "Find Tasks", href: "/dashboard/tasks", icon: Search },
      {
        label: "My Active Tasks",
        href: "/dashboard/active-tasks",
        icon: Play,
      },
    ],
  },
  {
    heading: "Impersonation Service",
    items: [
      {
        label: "Evidence Tasks (1-Hr)",
        href: "/dashboard/evidence-tasks",
        icon: FileSearch,
      },
      {
        label: "Report Impersonation",
        href: "/dashboard/report-impersonation",
        icon: ShieldAlert,
      },
    ],
  },
  {
    heading: "Points & Payouts",
    items: [
      { label: "My Rewards (VFP)", href: "/dashboard/rewards", icon: Coins },
      { label: "Redeem Points", href: "/dashboard/redeem", icon: Wallet },
      { label: "Account Settings", href: "/dashboard/settings", icon: Settings },
      { label: "Help and Support", href: "/help", icon: HelpCircle },
    ],
  },
];

const allNavItems = navSections.flatMap((section) => section.items);

// Primary 4 destinations pinned directly on the mobile bottom bar
const mobilePrimaryItems = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "Tasks", href: "/dashboard/tasks", icon: Search },
  { label: "Rewards", href: "/dashboard/rewards", icon: Coins },
  { label: "Profile", href: "/dashboard/profile", icon: User },
];

const primaryHrefs = new Set(mobilePrimaryItems.map((item) => item.href));

// Remaining items shown inside the "More" (3-dots) popup sheet
const mobileMoreItems = allNavItems.filter(
  (item) => !primaryHrefs.has(item.href)
);

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const isMoreRouteActive = mobileMoreItems.some(
    (item) => pathname === item.href
  );

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white lg:flex lg:p-3">
      {/* Desktop Slim Icon Rail */}
      <aside className="hidden lg:flex lg:w-20 lg:shrink-0 lg:flex-col lg:items-center lg:justify-between lg:py-4">
        <div className="flex flex-col items-center gap-6">
          <Link
            href="/"
            title="VidFunds Home"
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30 transition-transform hover:scale-105"
          >
            <Play className="h-4 w-4 fill-current" />
          </Link>

          <nav className="flex flex-col items-center gap-2">
            {allNavItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={`group relative flex h-10 w-10 items-center justify-center rounded-xl transition-all ${
                    active
                      ? "bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white shadow-md shadow-purple-600/30"
                      : "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="pointer-events-none invisible absolute left-14 z-50 whitespace-nowrap rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          title="Logout"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-500 transition-colors hover:bg-zinc-900 hover:text-red-400 disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </aside>

      {/* Compact Mobile Top Brand Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-900 bg-black/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white">
            <Play className="h-3.5 w-3.5 fill-current" />
          </span>
          <span className="text-lg font-bold tracking-tight text-white">
            Vid
            <span className="bg-gradient-to-r from-purple-400 to-violet-500 bg-clip-text text-transparent">
              Funds
            </span>
          </span>
        </Link>

        <span className="rounded-full border border-purple-500/25 bg-purple-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-purple-300">
          1 VFP = ₦50
        </span>
      </header>

      {/* Main Workspace Container (extra bottom padding on mobile for bottom nav) */}
      <main className="flex-1 bg-zinc-950/90 px-4 pb-28 pt-6 sm:px-6 lg:rounded-[32px] lg:border lg:border-zinc-800/80 lg:p-8">
        <Suspense
          fallback={
            <div className="flex min-h-[240px] items-center justify-center text-sm text-purple-200/70">
              Loading...
            </div>
          }
        >
          {children}
        </Suspense>
      </main>

      {/* Mobile "3 Dots" Pop-up Menu Backdrop & Grid Sheet */}
      {moreMenuOpen && (
        <>
          <div
            onClick={() => setMoreMenuOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
          />

          <div className="fixed inset-x-3 bottom-24 z-50 rounded-3xl border border-zinc-800 bg-zinc-950/95 p-4 shadow-2xl shadow-purple-950/40 backdrop-blur-xl lg:hidden">
            <div className="mb-3 flex items-center justify-between px-1">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                More Workspace Tools
              </span>
              <button
                type="button"
                onClick={() => setMoreMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-900 text-zinc-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {mobileMoreItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreMenuOpen(false)}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border px-2 py-3 text-center transition-all ${
                      active
                        ? "border-purple-500/40 bg-gradient-to-br from-purple-500/20 to-indigo-600/20 text-purple-200"
                        : "border-zinc-800/80 bg-zinc-900/70 text-zinc-300 hover:border-purple-500/30 hover:text-white"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                        active
                          ? "bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white"
                          : "bg-zinc-950 text-purple-400"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="line-clamp-1 text-[11px] font-semibold">
                      {item.label}
                    </span>
                  </Link>
                );
              })}

              {/* Logout Action Tile inside Pop-up */}
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-red-500/20 bg-red-500/10 px-2 py-3 text-center text-red-300 transition-all hover:bg-red-500/20 disabled:opacity-50"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
                  <LogOut className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-semibold">
                  {signingOut ? "Leaving..." : "Logout"}
                </span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Mobile Floating Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-3 bottom-3 z-50 flex items-center justify-around rounded-2xl border border-zinc-800/90 bg-zinc-950/95 px-2 py-2 shadow-2xl shadow-black/90 backdrop-blur-xl lg:hidden"
      >
        {mobilePrimaryItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMoreMenuOpen(false)}
              className={`flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition-all ${
                active
                  ? "text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${
                  active
                    ? "bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white shadow-md shadow-purple-600/30"
                    : "text-zinc-400"
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}

        {/* 3-Dots Pop-up Trigger */}
        <button
          type="button"
          onClick={() => setMoreMenuOpen((prev) => !prev)}
          aria-expanded={moreMenuOpen}
          aria-label="More navigation icons"
          className={`flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition-all ${
            moreMenuOpen || isMoreRouteActive
              ? "text-white"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${
              moreMenuOpen || isMoreRouteActive
                ? "bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white shadow-md shadow-purple-600/30"
                : "bg-zinc-900 text-zinc-300"
            }`}
          >
            {moreMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <MoreHorizontal className="h-4 w-4" />
            )}
          </span>
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}