"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, Play, X } from "lucide-react";

const primaryLinks = [
  { label: "Home", href: "/" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Creator Opportunities", href: "/creator-opportunities" },
  { label: "VidFunds Coins", href: "/vidfunds-coins" },
];

const moreLinks = [
  { label: "About VidFunds", href: "/about" },
  { label: "Supported Platforms", href: "/supported-platforms" },
  { label: "Report Impersonation", href: "/report-impersonation" },
  { label: "Help and Support", href: "/help" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-black/95 backdrop-blur-md">
      <div className="mx-auto flex h-24 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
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
        <nav className="hidden items-center gap-1.5 lg:flex">
          {primaryLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full bg-zinc-900/90 px-5 py-2.5 text-sm font-medium text-zinc-300 transition-all hover:bg-zinc-800 hover:text-white"
            >
              {item.label}
            </Link>
          ))}

          {/* Support & Info Pill Dropdown */}
          <div className="group relative">
            <button
              type="button"
              className="flex items-center gap-1.5 rounded-full bg-zinc-900/90 px-5 py-2.5 text-sm font-medium text-zinc-300 transition-all hover:bg-zinc-800 hover:text-white"
            >
              Support &amp; Info
              <ChevronDown className="h-4 w-4 transition-transform duration-200 group-hover:rotate-180" />
            </button>
            <div className="invisible absolute left-0 top-full pt-3 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
              <div className="w-56 rounded-2xl border border-zinc-800 bg-zinc-950 p-2 shadow-2xl shadow-black/80">
                {moreLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-purple-500/15 hover:text-purple-300"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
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
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle Menu"
          className="inline-flex items-center justify-center rounded-full border border-zinc-800 p-2.5 text-zinc-300 hover:bg-zinc-900 hover:text-white lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-zinc-900 bg-black px-4 pb-6 pt-4 lg:hidden">
          <div className="flex flex-col space-y-1.5">
            {[...primaryLinks, ...moreLinks].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-full bg-zinc-900/70 px-4 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-purple-300"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-5 flex items-center gap-3 border-t border-zinc-900 pt-4">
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