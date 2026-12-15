import Link from "next/link";
import { cacheLife } from "next/cache";
import { ArrowUpRight, Play, ShieldCheck } from "lucide-react";

const platformLinks = [
  { label: "Home", href: "/" },
  { label: "About VidFunds", href: "/about" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Creator Opportunities", href: "/creator-opportunities" },
  { label: "VidFunds Points", href: "/vidfunds-points" },
];

const supportedSocialLinks = [
  { label: "Supported Platforms", href: "/supported-platforms" },
  { label: "TikTok Tasks", href: "/supported-platforms#tiktok" },
  { label: "Instagram Tasks", href: "/supported-platforms#instagram" },
  { label: "YouTube Tasks", href: "/supported-platforms#youtube" },
  { label: "Facebook Tasks", href: "/supported-platforms#facebook" },
  { label: "X Tasks", href: "/supported-platforms#x" },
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
    <footer className="relative overflow-hidden border-t border-zinc-900 bg-black">
      {/* Subtle Ambient Purple Glow */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[640px] -translate-x-1/2 rounded-full bg-purple-600/10 blur-[140px]" />

      {/* Pre-Footer CTA Strip */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-purple-500/30 bg-gradient-to-br from-zinc-950 via-purple-950/35 to-indigo-950/60 px-6 py-10 text-white shadow-2xl shadow-purple-950/20 sm:px-12 sm:py-12">
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-purple-600/25 blur-3xl" />

          <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="inline-block rounded-full border border-purple-500/30 bg-purple-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-purple-300">
                Create Videos. Earn Money.
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Ready to start earning{" "}
                <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
                  VidFunds Points?
                </span>
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                Register for free, verify your WhatsApp and social accounts, and
                submit approved reaction or original videos at 1 VFP = ₦50
                reference value.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-600/30 transition-all hover:brightness-110"
              >
                <span>Create Account</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full border border-zinc-700 bg-zinc-950/80 px-6 py-3 text-sm font-semibold text-white transition-all hover:border-purple-500/50 hover:bg-zinc-900"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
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

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-400">
              An international video creator earning platform. Complete approved
              video assignments, earn VidFunds Points (VFP), and redeem rewards
              in supported currencies.
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-950 px-3.5 py-1.5 text-xs font-medium text-zinc-300">
              <ShieldCheck className="h-4 w-4 text-purple-400" />
              <span>1 VFP = ₦50 Reference • Non-Crypto Reward</span>
            </div>
          </div>

          {/* Platform Links */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5">
              {platformLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-zinc-400 transition-colors hover:text-purple-400"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social Platforms */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Social Channels
            </h3>
            <ul className="mt-4 space-y-2.5">
              {supportedSocialLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-zinc-400 transition-colors hover:text-purple-400"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support & Legal */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Support &amp; Legal
            </h3>
            <ul className="mt-4 space-y-2.5">
              {legalAndSupportLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-zinc-400 transition-colors hover:text-purple-400"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Disclaimer Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-zinc-900 pt-7 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>
            © <CopyrightYear /> VidFunds. All rights reserved.
          </p>
          <p className="max-w-md text-left sm:text-right">
            VidFunds Points (VFP) are internal rewards for approved work, not
            cryptocurrency, blockchain tokens, or investment assets.
          </p>
        </div>
      </div>
    </footer>
  );
}