"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  Menu,
  Play,
  User,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface NavItem {
  label: string;
  href: string;
}

const primaryLinks: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Creator Opportunities", href: "/creator-opportunities" },
  { label: "VidFunds Points", href: "/vidfunds-points" },
];

const moreLinks: NavItem[] = [
  { label: "About VidFunds", href: "/about" },
  { label: "Supported Platforms", href: "/supported-platforms" },
  { label: "Report Impersonation", href: "/report-impersonation" },
  { label: "Help and Support", href: "/help" },
];

const legalLinks: NavItem[] = [
  { label: "Terms and Conditions", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : Boolean(pathname?.startsWith(href));

  const isMoreActive = moreLinks.some((item) => isActive(item.href));

  useEffect(() => {
    let mounted = true;
    let subscription: { unsubscribe: () => void } | null = null;

    try {
      const supabase = createClient();

      supabase.auth.getSession().then(({ data: { session } }) => {
        if (!mounted) return;
        setIsAuthenticated(Boolean(session?.user));
        setAuthChecked(true);
      });

      const authListener = supabase.auth.onAuthStateChange((_event, session) => {
        if (!mounted) return;
        setIsAuthenticated(Boolean(session?.user));
        setAuthChecked(true);
      });
      subscription = authListener.data.subscription;
    } catch {
      if (mounted) {
        setIsAuthenticated(false);
        setAuthChecked(true);
      }
    }

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-purple-500/20 bg-[#090214]/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:h-24 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-violet-600 to-fuchsia-600 text-white shadow-lg shadow-purple-600/25">
            <Play className="h-4 w-4 fill-current" />
          </span>
          <span className="text-xl font-bold tracking-tight text-white">
            Vid
            <span className="bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
              Funds
            </span>
          </span>
        </Link>

        {/* Desktop Nav - Pill Tabs */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1.5 lg:flex"
        >
          {primaryLinks.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-fuchsia-500/20 text-fuchsia-200 ring-1 ring-fuchsia-500/50"
                    : "bg-[#110524] text-purple-100/80 hover:bg-purple-950/70 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {/* Support & Info Pill Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              onClick={() => setDropdownOpen((prev) => !prev)}
              onBlur={(e) => {
                if (!e.currentTarget.parentElement?.contains(e.relatedTarget)) {
                  setDropdownOpen(false);
                }
              }}
              className={`flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
                isMoreActive || dropdownOpen
                  ? "bg-fuchsia-500/20 text-fuchsia-200 ring-1 ring-fuchsia-500/50"
                  : "bg-[#110524] text-purple-100/80 hover:bg-purple-950/70 hover:text-white"
              }`}
            >
              Support &amp; Info
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {dropdownOpen && (
              <div
                role="menu"
                className="absolute left-0 top-full mt-2 w-60 rounded-2xl border border-purple-500/25 bg-[#110524] p-2 shadow-2xl shadow-black/80"
              >
                {moreLinks.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      role="menuitem"
                      href={item.href}
                      onClick={() => setDropdownOpen(false)}
                      className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? "bg-fuchsia-500/20 text-fuchsia-200"
                          : "text-purple-100/80 hover:bg-purple-500/15 hover:text-fuchsia-200"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Desktop Auth / Account Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {!authChecked ? (
            <div className="h-10 w-36 rounded-full border border-purple-500/20 bg-[#110524]" />
          ) : isAuthenticated ? (
            <>
              <Link
                href="/dashboard/profile"
                aria-label="My Profile"
                title="My Profile"
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all ${
                  isActive("/dashboard/profile")
                    ? "border-fuchsia-500/60 bg-fuchsia-500/20 text-fuchsia-200"
                    : "border-purple-500/30 bg-[#110524] text-purple-100 hover:border-fuchsia-500/60 hover:text-white"
                }`}
              >
                <User className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-purple-900/40 transition-all hover:from-purple-500 hover:to-fuchsia-500"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2.5 text-sm font-medium text-purple-100/85 transition-colors hover:text-white"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="rounded-full border border-purple-500/40 bg-[#110524] px-6 py-2.5 text-sm font-medium text-white transition-all hover:border-fuchsia-500 hover:bg-fuchsia-500/15"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-full border border-purple-500/30 bg-[#110524] p-2.5 text-purple-100 hover:border-fuchsia-500/50 hover:text-white lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-purple-500/20 bg-[#090214] px-4 pb-6 pt-4 lg:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1.5">
            {[...primaryLinks, ...moreLinks].map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-fuchsia-500/20 text-fuchsia-200 ring-1 ring-fuchsia-500/50"
                      : "bg-[#110524] text-purple-100/80 hover:bg-purple-950/70 hover:text-fuchsia-200"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 px-2 text-xs text-purple-300/70">
            {legalLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-3 border-t border-purple-500/20 pt-4">
            {!authChecked ? (
              <div className="h-10 w-full rounded-full border border-purple-500/20 bg-[#110524]" />
            ) : isAuthenticated ? (
              <>
                <Link
                  href="/dashboard/profile"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-1/2 items-center justify-center gap-2 rounded-full border border-purple-500/35 bg-[#110524] py-2.5 text-sm font-medium text-white hover:border-fuchsia-500/60"
                >
                  <User className="h-4 w-4 text-fuchsia-300" />
                  <span>Profile</span>
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-1/2 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-600 py-2.5 text-sm font-semibold text-white hover:from-purple-500 hover:to-fuchsia-500"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Dashboard</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-1/2 rounded-full bg-[#110524] py-2.5 text-center text-sm font-medium text-purple-100 hover:bg-purple-950/70"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="w-1/2 rounded-full border border-purple-500/40 py-2.5 text-center text-sm font-medium text-white hover:border-fuchsia-500"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}