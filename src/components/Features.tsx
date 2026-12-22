"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Coins,
  Globe,
  Share2,
  Video,
  Wallet,
} from "lucide-react";

const cardMotion = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: "some" as const },
  transition: { duration: 0.45, ease: "easeOut" as const },
};

const supportedPlatforms = [
  { name: "TikTok", full: false },
  { name: "Instagram", full: false },
  { name: "YouTube", full: false },
  { name: "Facebook", full: false },
  { name: "X (formerly Twitter)", full: true },
];

export default function Features() {
  return (
    <section
      id="features"
      className="relative overflow-hidden bg-black py-20 lg:py-28"
    >
      {/* Subtle Ambient Purple Glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-[500px] w-[760px] -translate-x-1/2 rounded-full bg-purple-600/10 blur-[160px]" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Section Header */}
        <motion.div {...cardMotion} className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px]">
            Feel the best experience{" "}
            <span className="block text-white">
              with{" "}
              <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
                VidFunds
              </span>{" "}
              features
            </span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Built for video creators across approved countries—from verified
            social accounts and rolling task reservations to auditable VFP
            rewards.
          </p>
        </motion.div>

        {/* TOP ROW: 2 Equal Cards */}
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {/* Card 1: Original & Reaction Video Tasks */}
          <motion.div
            {...cardMotion}
            className="flex flex-col justify-between rounded-3xl border border-zinc-800/80 bg-zinc-950/90 p-7 transition-all hover:border-purple-500/40 sm:p-8"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white shadow-lg shadow-purple-500/25">
                <Video className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-xl font-bold leading-snug text-white">
                Create original &amp; reaction videos, get rewarded
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                Reserve funded campaigns with clear instructions, creator limits,
                and VFP rewards. Publish on your verified account and submit
                your link before the deadline.
              </p>
            </div>

            {/* Visual Preview: Creator Pass & Task Reward Stack (Privacy-safe: no private Member ID) */}
            <div className="relative mt-8 pt-2">
              <div className="w-4/5 rounded-2xl border border-purple-500/25 bg-gradient-to-br from-zinc-900 via-zinc-950 to-indigo-950/70 p-5 text-white shadow-2xl shadow-black/60">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span className="font-semibold text-purple-400">VidFunds</span>
                  <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-0.5 text-[10px] font-medium text-purple-300">
                    REACTION VIDEO
                  </span>
                </div>
                <p className="mt-6 text-xs font-medium text-purple-300">
                  @johncreator
                </p>
                <div className="mt-2.5 flex items-end justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-400">
                      Creator
                    </p>
                    <p className="text-sm font-semibold text-white">
                      John M. David
                    </p>
                  </div>
                  <span className="text-sm font-bold text-purple-400">
                    +16.00 VFP
                  </span>
                </div>
              </div>

              <div className="-mt-12 ml-auto w-3/5 rounded-2xl border border-zinc-800 bg-zinc-900/95 p-4 shadow-xl shadow-black/70">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-400">
                    VFP Rewards
                  </span>
                  <Coins className="h-4 w-4 text-purple-400" />
                </div>
                <p className="mt-4 text-[11px] text-zinc-400">
                  1 VFP = ₦50 Ref
                </p>
                <p className="mt-0.5 text-base font-extrabold text-white">
                  300.00 VFP
                </p>
              </div>
            </div>
          </motion.div>

          {/* Card 2: VFP Ledger & Earnings Tracking */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
            className="flex flex-col justify-between rounded-3xl border border-zinc-800/80 bg-zinc-950/90 p-7 transition-all hover:border-purple-500/40 sm:p-8"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white shadow-lg shadow-purple-500/25">
                <Wallet className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-xl font-bold leading-snug text-white">
                Track approved points &amp; reward balances clearly
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                Monitor available VFP, pending submissions, lifetime earnings,
                and ledger entries in one place—with pending VFP held until
                approval.
              </p>
            </div>

            {/* Visual Preview: Wallet & Approval Summary */}
            <div className="relative mt-8 rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-4">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div className="flex gap-2 text-xs font-semibold">
                  <span className="rounded-lg bg-purple-500/15 px-2.5 py-1 text-purple-300">
                    Available VFP
                  </span>
                  <span className="rounded-lg px-2.5 py-1 text-zinc-500">
                    Pending Review
                  </span>
                </div>
                <span className="text-[11px] font-medium text-emerald-400">
                  Ledger Active
                </span>
              </div>

              <div className="mt-3.5 flex items-baseline justify-between">
                <div>
                  <p className="text-[11px] text-zinc-400">Lifetime Earned</p>
                  <p className="text-xl font-extrabold text-white">
                    600.00 VFP
                  </p>
                  <p className="text-[11px] font-medium text-emerald-400">
                    ₦30,000 NGN Reference Value
                  </p>
                </div>
                <span className="rounded-full border border-purple-500/25 bg-purple-500/10 px-2.5 py-1 text-[11px] font-semibold text-purple-300">
                  Min Tier: 300 VFP
                </span>
              </div>

              {/* Mini Bar Chart */}
              <div className="mt-4 grid grid-cols-6 items-end gap-2 pt-2">
                {[35, 52, 44, 70, 62, 88].map((height, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <div className="flex h-16 w-full items-end rounded-md bg-zinc-950 p-0.5">
                      <div
                        style={{ height: `${height}%` }}
                        className={`w-full rounded-sm ${
                          idx === 5
                            ? "bg-gradient-to-t from-indigo-600 via-violet-600 to-purple-400"
                            : "bg-purple-500/25"
                        }`}
                      />
                    </div>
                    <span className="text-[10px] text-zinc-500">
                      {["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][idx]}
                    </span>
                  </div>
                ))}
              </div>

              {/* Floating Callout Card */}
              <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950 p-3 sm:absolute sm:-bottom-4 sm:right-4 sm:mt-0 sm:w-44 sm:shadow-xl sm:shadow-black/70">
                <p className="text-[10px] font-medium text-zinc-400">
                  2-Hour Slot Timer
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-white">
                  01:48:20
                </p>
                <p className="mt-1 flex items-center gap-1 text-[10px] font-medium text-purple-400">
                  <Clock className="h-3 w-3" />
                  Server-synced deadline
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* MIDDLE ROW: Full-Width Horizontal Card */}
        <motion.div
          {...cardMotion}
          className="mt-6 rounded-3xl border border-zinc-800/80 bg-zinc-950/90 p-7 transition-all hover:border-purple-500/40 sm:p-8"
        >
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white shadow-lg shadow-purple-500/25">
                <Globe className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-xl font-bold leading-snug text-white">
                Redeem in supported countries &amp; currencies
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                Start with NGN reference tiers (300 to 30,000 VFP) and request
                payouts in enabled local currencies using configured exchange
                rates, fees, and approved payment methods.
              </p>
            </div>

            {/* Visual Conversion Strip */}
            <div className="lg:col-span-7">
              <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-5 sm:flex-row">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-500/15 text-xs font-extrabold text-purple-300">
                    NGN
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">
                      300 VFP = ₦15,000
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      Starting Fixed Tier
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold text-purple-300">
                  <span className="hidden h-px w-8 bg-purple-500/30 sm:inline-block" />
                  <span className="rounded-full border border-purple-500/25 bg-purple-500/10 px-3 py-1">
                    FX Rate &amp; Payout
                  </span>
                  <span className="hidden h-px w-8 bg-purple-500/30 sm:inline-block" />
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-left sm:text-right">
                    <p className="text-xs font-bold text-white">Local Payout</p>
                    <p className="text-[11px] text-zinc-400">
                      Enabled Countries
                    </p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-xs font-extrabold text-white">
                    FX
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* BOTTOM ROW: 3 Equal Cards (2 Feature Cards + 1 Gradient CTA Card) */}
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {/* Bottom Left Card: 5 Supported Platforms */}
          <motion.div
            {...cardMotion}
            className="flex flex-col justify-between rounded-3xl border border-zinc-800/80 bg-zinc-950/90 p-7 transition-all hover:border-purple-500/40"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white shadow-lg shadow-purple-500/25">
                <Share2 className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-bold leading-snug text-white">
                Verify across 5 social platforms
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                Connect and verify TikTok, Instagram, YouTube, Facebook, and X
                independently—without ever sharing passwords.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2">
              {supportedPlatforms.map((platform) => (
                <div
                  key={platform.name}
                  className={`flex items-center justify-between rounded-xl border border-zinc-800/90 bg-zinc-900/70 px-3 py-2 text-xs font-semibold text-zinc-200 ${
                    platform.full ? "col-span-2" : ""
                  }`}
                >
                  <span>{platform.name}</span>
                  <span className="h-2 w-2 rounded-full bg-gradient-to-r from-purple-400 to-indigo-500" />
                </div>
              ))}
            </div>
          </motion.div>

          {/* Bottom Middle Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
            className="flex flex-col justify-between rounded-3xl border border-zinc-800/80 bg-zinc-950/90 p-7 transition-all hover:border-purple-500/40"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white shadow-lg shadow-purple-500/25">
                <Clock className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-bold leading-snug text-white">
                Rolling slots &amp; funded campaigns
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                Hold up to 5 active reservations at once with a default 2-hour
                deadline so funded campaigns stay active.
              </p>
            </div>

            <div className="mt-6 space-y-2 rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-200">
                  Slot Reservation
                </span>
                <span className="font-bold text-purple-400">Up to 5 • 2h</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-950">
                <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600" />
              </div>
              <p className="text-[11px] text-zinc-400">
                Expired slots automatically reopen
              </p>
            </div>
          </motion.div>

          {/* Bottom Right Card: Dark Purple-Accented CTA Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.45, delay: 0.16, ease: "easeOut" }}
            className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-purple-500/30 bg-gradient-to-br from-zinc-950 via-purple-950/40 to-indigo-950/60 p-7 text-white shadow-2xl shadow-purple-950/20"
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-purple-600/25 blur-2xl" />

            <div className="relative z-10">
              <span className="inline-block rounded-full border border-purple-500/30 bg-purple-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-purple-300">
                Full Workflow
              </span>
              <h3 className="mt-5 text-2xl font-extrabold leading-tight">
                Check out our other platform features
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                Explore the full creator journey from registration and WhatsApp
                verification to approved VFP redemptions.
              </p>
            </div>

            <div className="relative z-10 mt-8">
              <Link
                href="/how-it-works"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-purple-600/25 transition-all hover:brightness-110 sm:text-sm"
              >
                <span>View More</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}