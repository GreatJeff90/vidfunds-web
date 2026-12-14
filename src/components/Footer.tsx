import Link from "next/link";
import { cacheLife } from "next/cache";
import { ArrowUpRight, Play, ShieldCheck } from "lucide-react";

const platformLinks = [
  { label: "Home", href: "/" },
  { label: "About VidFunds", href: "/about" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Creator Opportunities", href: "/creator-opportunities" },
  { label: "VidFunds Coins", href: "/vidfunds-coins" },
];

const supportedSocialLinks = [
  { label: "Supported Platforms", href: "/supported-platforms" },
  { label: "TikTok Tasks", href: "/supported-platforms#tiktok" },
  { label: "Instagram Tasks", href: "/supported-platforms#instagram" },
  { label: "Facebook Tasks", href: "/supported-platforms#facebook" },
  { label: "YouTube Tasks", href: "/supported-platforms#youtube" },
];

const legalAndSupportLinks = [
  { label: "Help and Support", href: "/help" },
  { label: "Report Impersonation", href: "/report-impersonation" },
  { label: "Terms and Conditions", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
];

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export default function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-white">
      {/* Pre-Footer CTA Strip */}
      <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 px-6 py-10 text-white shadow-xl shadow-slate-900/15 sm:px-12 sm:py-12">
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-blue-600/20 blur-3xl" />

          <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-300">
                Create Videos. Earn Money.
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Ready to start earning VidFunds Coins?
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                Register for free, verify your WhatsApp and social accounts, and
                submit approved reaction or original videos at 1 VFC = ₦50
                reference value.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-500"
              >
                <span>Create Account</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                <Play className="h-4 w-4 fill-current" />
              </span>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Vid<span className="text-blue-600">Funds</span>
              </span>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-500">
              An international video creator earning platform. Complete approved
              video assignments, earn VidFunds Coins (VFC), and withdraw in
              supported currencies.
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-600">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              <span>1 VFC = ₦50 Reference • Non-Crypto Credit</span>
            </div>
          </div>

          {/* Platform Links */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5">
              {platformLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-slate-500 transition-colors hover:text-blue-600"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social Platforms */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Social Channels
            </h3>
            <ul className="mt-4 space-y-2.5">
              {supportedSocialLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-slate-500 transition-colors hover:text-blue-600"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support & Legal */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Support &amp; Legal
            </h3>
            <ul className="mt-4 space-y-2.5">
              {legalAndSupportLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-slate-500 transition-colors hover:text-blue-600"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Disclaimer Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-100 pt-7 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            © <CopyrightYear /> VidFunds. All rights reserved.
          </p>
          <p className="max-w-md text-left sm:text-right">
            VidFunds Coins (VFC) are internal virtual reward credits and not a
            cryptocurrency or investment asset.
          </p>
        </div>
      </div>
    </footer>
  );
}