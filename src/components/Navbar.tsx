"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Play, X } from "lucide-react";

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

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : Boolean(pathname?.startsWith(href));

  const isMoreActive = moreLinks.some((item) => isActive(item.href));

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
    <header className="sticky top-0 z-50 border-b border-zinc-900/90 bg-black/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:h-24 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white shadow-lg shadow-purple-500/25">
            <Play className="h-4 w-4 fill-current" />
          </span>
          <span className="text-xl font-bold tracking-tight text-white">
            Vid
            <span className="bg-gradient-to-r from-purple-400 to-violet-500 bg-clip-text text-transparent">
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
                    ? "bg-purple-500/20 text-purple-200 ring-1 ring-purple-500/50"
                    : "bg-zinc-900/90 text-zinc-300 hover:bg-zinc-800 hover:text-white"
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
                  ? "bg-purple-500/20 text-purple-200 ring-1 ring-purple-500/50"
                  : "bg-zinc-900/90 text-zinc-300 hover:bg-zinc-800 hover:text-white"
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
                className="absolute left-0 top-full mt-2 w-60 rounded-2xl border border-zinc-800 bg-zinc-950 p-2 shadow-2xl shadow-black/80"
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
                          ? "bg-purple-500/20 text-purple-200"
                          : "text-zinc-300 hover:bg-purple-500/15 hover:text-purple-300"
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

        {/* Desktop Auth Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/login"
            className="rounded-full px-4 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:text-white"
          >
            Login
          </Link>
          <Link
            href="/signup"
            className="rounded-full border border-zinc-700 bg-transparent px-6 py-2.5 text-sm font-medium text-white transition-all hover:border-purple-500 hover:bg-purple-500/10"
          >
            Sign Up
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-full border border-zinc-800 p-2.5 text-zinc-300 hover:bg-zinc-900 hover:text-white lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-zinc-900 bg-black px-4 pb-6 pt-4 lg:hidden">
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
                      ? "bg-purple-500/20 text-purple-200 ring-1 ring-purple-500/50"
                      : "bg-zinc-900/70 text-zinc-300 hover:bg-zinc-800 hover:text-purple-300"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 px-2 text-xs text-zinc-400">
            {legalLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="hover:text-zinc-200"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-3 border-t border-zinc-900 pt-4">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="w-1/2 rounded-full bg-zinc-900 py-2.5 text-center text-sm font-medium text-zinc-200 hover:bg-zinc-800"
            >
              Login
            </Link>
            <Link
              href="/signup"
              onClick={() => setMobileOpen(false)}
              className="w-1/2 rounded-full border border-zinc-700 py-2.5 text-center text-sm font-medium text-white hover:border-purple-500"
            >
              Sign Up
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}