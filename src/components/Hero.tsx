"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Coins,
  Search,
  ShieldCheck,
  Sparkles,
  Video,
  CheckCircle2,
  Clock,
} from "lucide-react";

function TikTokIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.3a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.7a8.16 8.16 0 0 0 4.76 1.52V6.77a4.85 4.85 0 0 1-1-.08Z" />
    </svg>
  );
}

function InstagramIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4.002 0 1 1 12.63 8 4 4.002 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YouTubeIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
    </svg>
  );
}

function FacebookIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
    </svg>
  );
}

function XIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-black pb-0 pt-12 sm:pt-16 lg:pt-20">
      {/* Subtle Ambient Purple Glow behind the center hero image */}
      <div className="pointer-events-none absolute left-1/2 top-44 z-0 h-[440px] w-[680px] -translate-x-1/2 rounded-full bg-purple-600/20 blur-[140px]" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* TOP CENTERED BLOCK (Mirrors Reference Image Layout) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="mx-auto flex max-w-3xl flex-col items-center text-center"
        >
          {/* Platform Logos + 5 Platforms Proof Pill */}
          <div className="inline-flex items-center gap-3 rounded-full border border-zinc-800/90 bg-zinc-950/90 px-3.5 py-1.5 shadow-lg">
            <div className="flex -space-x-2">
              <span
                title="TikTok"
                aria-label="TikTok"
                className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-black bg-zinc-900 text-white"
              >
                <TikTokIcon className="h-3.5 w-3.5" />
              </span>
              <span
                title="Instagram"
                aria-label="Instagram"
                className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-black bg-gradient-to-br from-pink-500 via-purple-500 to-amber-500 text-white"
              >
                <InstagramIcon className="h-3.5 w-3.5" />
              </span>
              <span
                title="YouTube"
                aria-label="YouTube"
                className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-black bg-red-600 text-white"
              >
                <YouTubeIcon className="h-3.5 w-3.5" />
              </span>
              <span
                title="Facebook"
                aria-label="Facebook"
                className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-black bg-blue-600 text-white"
              >
                <FacebookIcon className="h-3.5 w-3.5" />
              </span>
              <span
                title="X"
                aria-label="X"
                className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-black bg-zinc-950 text-white"
              >
                <XIcon className="h-3 w-3" />
              </span>
            </div>
            <div className="text-left leading-tight">
              <p className="text-xs font-extrabold text-white">5 Platforms</p>
              <p className="text-[10px] text-zinc-400">Global Creators</p>
            </div>
          </div>

          {/* Main Centered Headline with Inline Visual Badge */}
          <h1 className="mt-7 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-[64px]">
            Create{" "}
            <span className="mx-1 inline-flex -translate-y-1 items-center gap-1.5 rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 px-3.5 py-1.5 align-middle text-white shadow-lg shadow-purple-500/25">
              <Video className="h-6 w-6 sm:h-8 sm:w-8" />
            </span>{" "}
            Videos,{" "}
            <span className="block bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
              Earn Money.
            </span>
          </h1>

          {/* Subtitle from Specification */}
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Welcome to VidFunds, a global platform where video creators discover
            creative opportunities, complete approved assignments, and earn{" "}
            <span className="font-semibold text-zinc-200">
              VidFunds Points (1 VFP = ₦50)
            </span>{" "}
            for approved work.
          </p>

          {/* Dual CTA Row (Solid Pill + Browse Pill) */}
          <div className="mt-8 flex w-full max-w-md flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-600/30 transition-all hover:brightness-110 sm:w-auto"
            >
              Create Free Account
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <Link
              href="/creator-opportunities"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-zinc-800 bg-zinc-950 px-6 py-3.5 text-sm font-medium text-zinc-300 transition-all hover:border-purple-500/50 hover:text-white sm:w-auto"
            >
              <Search className="h-4 w-4 text-purple-400" />
              Browse Video Tasks
            </Link>
          </div>
        </motion.div>

        {/* BOTTOM CENTERED VISUAL SHOWCASE: Left Stacked Pills + Center hero.png + Right Tilted Cards */}
        <div className="relative mx-auto mt-12 grid max-w-6xl items-center gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-4">
          {/* LEFT STACKED FEATURE PILLS (5-tier vertical stack matching reference) */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="flex flex-col items-center space-y-2.5 pb-6 lg:col-span-4 lg:items-end lg:pb-16"
          >
            {/* Faded Top Pill */}
            <div className="flex w-60 items-center gap-3 rounded-full border border-zinc-900 bg-zinc-950/40 px-4 py-2 opacity-45">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-900 text-zinc-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
              </span>
              <span className="text-xs font-medium text-zinc-400">
                WhatsApp &amp; Social Verified
              </span>
            </div>

            {/* Semi-faded Second Pill */}
            <div className="flex w-64 items-center gap-3 rounded-full border border-zinc-800/80 bg-zinc-950/75 px-4 py-2.5 opacity-75">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-500/15 text-purple-400">
                <Clock className="h-4 w-4" />
              </span>
              <span className="text-xs font-medium text-zinc-300">
                2-Hour Video Task Slots
              </span>
            </div>

            {/* Active Highlighted Center Pill (Purple Gradient Accent) */}
            <div className="flex w-72 items-center gap-3.5 rounded-full border border-purple-500/40 bg-zinc-900 px-4 py-3 shadow-xl shadow-purple-950/30">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white shadow-md shadow-purple-500/30">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div className="text-left">
                <p className="text-xs font-bold text-white">
                  100% Funded Campaigns
                </p>
                <p className="text-[11px] text-purple-300">
                  Protected VFP creator budgets
                </p>
              </div>
            </div>

            {/* Semi-faded Fourth Pill */}
            <div className="flex w-64 items-center gap-3 rounded-full border border-zinc-800/80 bg-zinc-950/75 px-4 py-2.5 opacity-75">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-400">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="text-xs font-medium text-zinc-300">
                Original &amp; Reaction Videos
              </span>
            </div>

            {/* Faded Bottom Pill */}
            <div className="flex w-60 items-center gap-3 rounded-full border border-zinc-900 bg-zinc-950/40 px-4 py-2 opacity-45">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-900 text-zinc-400">
                <Coins className="h-3.5 w-3.5" />
              </span>
              <span className="text-xs font-medium text-zinc-400">
                Global Currency Payouts
              </span>
            </div>
          </motion.div>

          {/* CENTER FOCAL IMAGE: /hero.png */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="relative mx-auto flex w-full max-w-[340px] items-end justify-center self-end sm:max-w-[380px] lg:col-span-4 lg:max-w-none"
          >
            <Image
              src="/hero.png"
              alt="VidFunds creator dashboard showing 100.00 VFP available points and approved video tasks"
              width={560}
              height={960}
              priority
              className="h-auto w-full max-w-[360px] object-contain object-bottom drop-shadow-[0_20px_50px_rgba(139,92,246,0.22)] select-none"
            />
            {/* Smooth bottom fade into the black section edge */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black via-black/70 to-transparent" />
          </motion.div>

          {/* RIGHT TILTED STAT CARDS (Mirrors the two stacked tilted cards on the right of reference) */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col items-center space-y-4 pb-12 lg:col-span-4 lg:items-start lg:pb-16"
          >
            {/* Upper Tilted Card: Reward Value Scale */}
            <div className="w-64 -rotate-3 rounded-3xl border border-zinc-800 bg-zinc-950 p-5 shadow-2xl transition-transform hover:rotate-0">
              <p className="text-[11px] font-medium text-zinc-400">
                Official Reward Rate
              </p>
              <p className="mt-1 text-2xl font-extrabold tracking-tight text-white">
                1 VFP = ₦50
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-zinc-800/80 pt-3">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
                  <Coins className="h-3.5 w-3.5" />
                </span>
                <div className="flex gap-1.5 text-[10px] font-semibold text-zinc-400">
                  <span>0.1 VFP</span>
                  <span>•</span>
                  <span className="text-purple-400">100 VFP</span>
                  <span>•</span>
                  <span>1,000 VFP</span>
                </div>
              </div>
            </div>

            {/* Lower Tilted Card: Supported Social Platforms */}
            <div className="w-64 rotate-3 rounded-3xl border border-purple-500/25 bg-zinc-950 p-5 shadow-2xl transition-transform hover:rotate-0">
              <p className="text-[11px] font-medium text-zinc-400">
                Supported Channels
              </p>
              <p className="mt-1 text-2xl font-extrabold tracking-tight text-white">
                5 Platforms
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-zinc-800/80 pt-3">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-purple-500/15 text-purple-400">
                  <Video className="h-3.5 w-3.5" />
                </span>
                <span className="text-[11px] font-medium text-zinc-300">
                  TT • IG • YT • FB • X
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}