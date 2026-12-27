import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Coins,
  Globe,
  PlayCircle,
  ShieldCheck,
  Smartphone,
  Zap,
} from "lucide-react";

function TikTokGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.3a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.7a8.16 8.16 0 0 0 4.76 1.52V6.77a4.85 4.85 0 0 1-1-.08Z" />
    </svg>
  );
}

function InstagramGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-3.5 w-3.5" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YouTubeGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
    </svg>
  );
}

function FacebookGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
    </svg>
  );
}

function XGylph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-3 w-3" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function StoreBadge({
  eyebrow,
  store,
  variant,
}: {
  eyebrow: string;
  store: string;
  variant: "play" | "apple";
}) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg border border-purple-300/20 bg-black/95 px-3 py-1.5 text-left text-white shadow-inner">
      {variant === "play" ? (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <path fill="#34A853" d="M3.6 2.3 14.3 13 3.6 21.7c-.4-.3-.6-.8-.6-1.4V3.7c0-.6.2-1.1.6-1.4Z" />
          <path fill="#FBBC05" d="M17.8 9.5 14.3 13l3.5 3.5 3.9-2.2c.8-.5.8-1.6 0-2.1l-3.9-2.7Z" />
          <path fill="#4285F4" d="M3.6 21.7 14.3 13l3.5 3.5-13.2 5.6c-.4.2-.8.1-1-.4Z" />
          <path fill="#EA4335" d="M3.6 2.3c.2-.5.6-.6 1-.4l13.2 5.6-3.5 5.5L3.6 2.3Z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
          <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
        </svg>
      )}
      <span className="leading-none">
        <span className="block text-[9px] text-zinc-300">{eyebrow}</span>
        <span className="block text-[11px] font-bold tracking-tight text-white">
          {store}
        </span>
      </span>
    </span>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-purple-500/25 bg-[#080212] shadow-[0_0_90px_rgba(139,92,246,0.2)]">
      {/* Full-bleed dark-purple studio backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_25%,rgba(126,34,206,0.34),transparent_52%),radial-gradient(circle_at_82%_40%,rgba(147,51,234,0.42),transparent_55%),linear-gradient(135deg,#07020f_0%,#14052b_52%,#090214_100%)]" />

      {/* Main Hero Canvas */}
      <div className="relative z-10 mx-auto grid min-h-[430px] max-w-7xl items-center px-4 sm:px-6 lg:min-h-[490px] lg:grid-cols-12 lg:px-8">
        {/* Left Column: Copy, Dual CTAs, Trust Row */}
        <div className="space-y-5 py-9 lg:col-span-6 lg:py-12 lg:pr-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/35 bg-purple-950/75 px-3.5 py-1.5 text-xs font-medium text-purple-100 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-fuchsia-400" />
            <span>The Video Creator Rewards Platform</span>
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.03] tracking-tight text-white sm:text-5xl lg:text-[62px]">
            Create Videos,
            <span className="block bg-gradient-to-r from-purple-300 via-fuchsia-400 to-violet-400 bg-clip-text text-transparent">
              Earn Money.
            </span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-purple-100/80 sm:text-[15px]">
            Turn your creativity into real rewards. Join VidFunds, take video
            campaigns, publish on your social media, and earn VidFunds Points
            (VFP) after approval.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 via-violet-600 to-fuchsia-600 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(147,51,234,0.45)] transition hover:brightness-110"
            >
              <span>Create Free Account</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-2 rounded-xl border border-purple-400/35 bg-[#190833]/85 px-5 py-3.5 text-sm font-semibold text-purple-100 backdrop-blur transition hover:border-purple-300/60 hover:bg-purple-900/60"
            >
              <PlayCircle className="h-4 w-4 text-purple-300" />
              <span>Watch How It Works</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-purple-200/85">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-purple-300" />
              Verified &amp; Secure
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-fuchsia-300" />
              Fast &amp; Transparent
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-purple-300" />
              Nigeria &amp; Global
            </span>
          </div>
        </div>

        {/* Right Column: Full Uncropped Creator Photo + Floating Chips */}
        <div className="relative flex w-full items-end justify-center pt-2 lg:col-span-6 lg:h-full lg:min-h-[490px] lg:pt-6">
          <div className="relative aspect-[4/3] w-full max-w-[600px] lg:aspect-auto lg:h-[460px]">
            <Image
              src="/girl.png"
              alt="VidFunds creator with headphones, ring light, and VidFunds hoodie"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain object-bottom"
            />
          </div>

          {/* Floating Chip 1: Video Approved +16 VFP */}
          <div className="absolute left-2 top-4 z-10 flex items-center gap-2.5 rounded-2xl border border-emerald-400/40 bg-[#0d071b]/90 px-3.5 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.65)] backdrop-blur-md sm:left-4 sm:top-6 lg:left-2 lg:top-8">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <p className="text-[10px] font-medium text-zinc-300">
                Video Approved
              </p>
              <p className="text-xs font-extrabold text-emerald-300">
                +16 VFP
              </p>
            </div>
          </div>

          {/* Floating Chip 2: My Wallet 1,500 VFP */}
          <div className="absolute bottom-6 left-2 z-10 flex items-center gap-3 rounded-2xl border border-purple-400/45 bg-[#14072b]/92 px-4 py-2.5 shadow-[0_14px_36px_rgba(88,28,135,0.55)] backdrop-blur-md sm:bottom-8 sm:left-4 lg:bottom-10 lg:left-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-zinc-950 shadow-sm">
              <Coins className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <p className="text-[10px] font-medium text-purple-200/80">
                My Wallet
              </p>
              <p className="text-base font-extrabold tracking-tight text-amber-300">
                1,500 VFP
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Platforms & App Coming Soon Strip */}
      <div className="relative z-10 border-t border-purple-500/25 bg-[#110524]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3.5 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-purple-100">
              Create on these Platforms
            </span>
            <div className="flex items-center gap-2">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-950 text-white ring-1 ring-white/15"
                title="TikTok"
              >
                <TikTokGlyph />
              </span>
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white"
                title="Instagram"
              >
                <InstagramGlyph />
              </span>
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-600 text-white"
                title="YouTube"
              >
                <YouTubeGlyph />
              </span>
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white"
                title="Facebook"
              >
                <FacebookGlyph />
              </span>
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-950 text-white ring-1 ring-white/15"
                title="X"
              >
                <XGylph />
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 lg:border-l lg:border-purple-400/20 lg:pl-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-200">
              <Smartphone className="h-3.5 w-3.5 text-purple-300" />
              <span className="leading-tight">
                App Coming
                <span className="block text-[10px] text-purple-300/80">
                  Soon
                </span>
              </span>
            </span>
            <StoreBadge eyebrow="Get it on" store="Google Play" variant="play" />
            <StoreBadge
              eyebrow="Download on the"
              store="App Store"
              variant="apple"
            />
          </div>
        </div>
      </div>
    </section>
  );
}