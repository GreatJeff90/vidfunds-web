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

const primaryNavSections = [
  {
    heading: "Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
    ],
  },
  {
    heading: "Tasks",
    items: [
      { label: "Find Tasks", href: "/dashboard/tasks", icon: Search },
      { label: "My Active Tasks", href: "/dashboard/active-tasks", icon: Play },
      {
        label: "Evidence Tasks (1-Hr)",
        href: "/dashboard/evidence-tasks",
        icon: FileSearch,
      },
    ],
  },
  {
    heading: "Earnings",
    items: [
      { label: "My Rewards (VFP)", href: "/dashboard/rewards", icon: Coins },
      { label: "Redeem Points", href: "/dashboard/redeem", icon: Wallet },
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
      {
        label: "Report Impersonation",
        href: "/dashboard/report-impersonation",
        icon: ShieldAlert,
      },
    ],
  },
];

const accountNavItems = [
  { label: "My Profile", href: "/dashboard/profile", icon: User },
  { label: "Account Settings", href: "/dashboard/settings", icon: Settings },
  { label: "Help and Support", href: "/help", icon: HelpCircle },
];

const allNavItems = [
  ...primaryNavSections.flatMap((section) => section.items),
  ...accountNavItems,
];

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
    <div className="min-h-screen bg-[#090214] text-white lg:flex">
      {/* Desktop Sidebar — sized to fit all sections on one viewport without scrolling */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:overflow-hidden lg:border-r lg:border-purple-500/20 lg:bg-[#0d041c]">
        {/* Brand Header */}
        <div className="flex h-11 shrink-0 items-center border-b border-purple-500/15 px-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 via-violet-600 to-fuchsia-600 text-white shadow-md shadow-purple-600/30">
              <Play className="h-3 w-3 fill-current" />
            </span>
            <span className="text-base font-bold tracking-tight text-white">
              Vid
              <span className="bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
                Funds
              </span>
            </span>
          </Link>
        </div>

        {/* Navigation Sections */}
        <nav className="flex min-h-0 flex-1 flex-col justify-between px-2.5 py-1.5">
          <div className="space-y-1">
            {primaryNavSections.map((section) => (
              <div key={section.heading}>
                <p className="px-2.5 pb-0.5 pt-1 text-[9px] font-bold uppercase tracking-wider text-purple-300/55">
                  {section.heading}
                </p>
                <div className="space-y-px">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-2 rounded-lg px-2.5 py-1 text-[12px] leading-tight font-medium transition-all ${
                          active
                            ? "bg-gradient-to-r from-purple-600/90 to-fuchsia-600/80 text-white shadow-sm shadow-purple-900/40"
                            : "text-purple-100/75 hover:bg-purple-950/60 hover:text-white"
                        }`}
                      >
                        <Icon
                          className={`h-3.5 w-3.5 shrink-0 ${
                            active ? "text-white" : "text-purple-400"
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Account & Logout */}
          <div className="mt-1 border-t border-purple-500/15 pt-1">
            <p className="px-2.5 pb-0.5 text-[9px] font-bold uppercase tracking-wider text-purple-300/55">
              Account
            </p>
            <div className="space-y-px">
              {accountNavItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 rounded-lg px-2.5 py-1 text-[12px] leading-tight font-medium transition-all ${
                      active
                        ? "bg-gradient-to-r from-purple-600/90 to-fuchsia-600/80 text-white shadow-sm shadow-purple-900/40"
                        : "text-purple-100/75 hover:bg-purple-950/60 hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${
                        active ? "text-white" : "text-purple-400"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1 text-[12px] leading-tight font-medium text-red-300/90 transition-colors hover:bg-red-500/10 hover:text-red-200 disabled:opacity-50"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" />
                <span>{signingOut ? "Logging out..." : "Logout"}</span>
              </button>
            </div>
          </div>
        </nav>
      </aside>

      {/* Compact Mobile Top Brand Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-purple-500/20 bg-[#090214]/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-violet-600 to-fuchsia-600 text-white">
            <Play className="h-3.5 w-3.5 fill-current" />
          </span>
          <span className="text-lg font-bold tracking-tight text-white">
            Vid
            <span className="bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
              Funds
            </span>
          </span>
        </Link>

        <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-purple-200">
          1 VFP = ₦50
        </span>
      </header>

      {/* Main Workspace Container */}
      <main className="min-w-0 flex-1 bg-gradient-to-b from-[#0d041c] via-[#090214] to-[#090214] px-4 pb-28 pt-6 sm:px-6 lg:p-8">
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

          <div className="fixed inset-x-3 bottom-24 z-50 rounded-3xl border border-purple-500/25 bg-[#110524]/95 p-4 shadow-2xl shadow-purple-950/60 backdrop-blur-xl lg:hidden">
            <div className="mb-3 flex items-center justify-between px-1">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-200/80">
                More Workspace Tools
              </span>
              <button
                type="button"
                onClick={() => setMoreMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-purple-950 text-purple-200 hover:text-white"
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
                        ? "border-fuchsia-500/50 bg-gradient-to-br from-purple-600/25 to-fuchsia-600/25 text-white"
                        : "border-purple-500/20 bg-[#090214]/80 text-purple-100/80 hover:border-purple-500/40 hover:text-white"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                        active
                          ? "bg-gradient-to-br from-purple-500 via-violet-600 to-fuchsia-600 text-white"
                          : "bg-purple-950/80 text-purple-300"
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
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-red-500/25 bg-red-500/10 px-2 py-3 text-center text-red-300 transition-all hover:bg-red-500/20 disabled:opacity-50"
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
        className="fixed inset-x-3 bottom-3 z-50 flex items-center justify-around rounded-2xl border border-purple-500/25 bg-[#110524]/95 px-2 py-2 shadow-2xl shadow-black/90 backdrop-blur-xl lg:hidden"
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
                  : "text-purple-200/60 hover:text-purple-100"
              }`}
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${
                  active
                    ? "bg-gradient-to-br from-purple-500 via-violet-600 to-fuchsia-600 text-white shadow-md shadow-purple-600/30"
                    : "text-purple-300/80"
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
              : "text-purple-200/60 hover:text-purple-100"
          }`}
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${
              moreMenuOpen || isMoreRouteActive
                ? "bg-gradient-to-br from-purple-500 via-violet-600 to-fuchsia-600 text-white shadow-md shadow-purple-600/30"
                : "bg-purple-950/80 text-purple-200"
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