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

export default function Features() {
  return (
    <section id="features" className="bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Section Header */}
        <motion.div
          {...cardMotion}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px]">
            Feel the best experience{" "}
            <span className="block text-slate-900">
              with <span className="text-blue-600">VidFunds</span> features
            </span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-500 sm:text-base">
            Built for video creators across supported countries—from verified
            social accounts and 2-hour task slots to transparent VFC rewards.
          </p>
        </motion.div>

        {/* TOP ROW: 2 Equal Cards */}
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {/* Card 1: Reaction & Topic Video Tasks */}
          <motion.div
            {...cardMotion}
            className="flex flex-col justify-between rounded-3xl bg-slate-50/90 p-7 ring-1 ring-slate-200/70 transition-all hover:ring-blue-200 sm:p-8"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                <Video className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-xl font-bold leading-snug text-slate-900">
                Create reaction &amp; topic videos, get rewarded
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-500">
                Pick funded campaigns with clear instructions, creator limits,
                and VFC rewards. Publish on your verified account and submit
                your link before the deadline.
              </p>
            </div>

            {/* Visual Preview: Creator Pass & Task Reward Stack */}
            <div className="relative mt-8 pt-2">
              <div className="w-4/5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 p-5 text-white shadow-xl shadow-slate-900/15">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-semibold text-blue-400">VidFunds</span>
                  <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-medium text-slate-200">
                    REACTION TASK
                  </span>
                </div>
                <p className="mt-7 font-mono text-xs tracking-wider text-slate-300">
                  VF-00001245
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">
                      Creator
                    </p>
                    <p className="text-sm font-semibold text-white">
                      John M. David
                    </p>
                  </div>
                  <span className="text-sm font-bold text-blue-400">
                    +2.00 VFC
                  </span>
                </div>
              </div>

              <div className="ml-auto -mt-12 w-3/5 rounded-2xl border border-slate-200/80 bg-gradient-to-br from-blue-50 via-white to-slate-100 p-4 shadow-lg shadow-slate-900/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-700">
                    VFC Wallet
                  </span>
                  <Coins className="h-4 w-4 text-blue-600" />
                </div>
                <p className="mt-4 text-[11px] text-slate-500">
                  1 VFC = ₦50 Ref
                </p>
                <p className="mt-0.5 text-base font-extrabold text-slate-900">
                  100.00 VFC
                </p>
              </div>
            </div>
          </motion.div>

          {/* Card 2: VFC Ledger & Earnings Tracking */}
          <motion.div
            {...cardMotion}
            transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
            className="flex flex-col justify-between rounded-3xl bg-slate-50/90 p-7 ring-1 ring-slate-200/70 transition-all hover:ring-blue-200 sm:p-8"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                <Wallet className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-xl font-bold leading-snug text-slate-900">
                Track approved coins &amp; wallet balances clearly
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-500">
                Monitor available VFC, pending submissions, lifetime earnings,
                and exact ledger history in one place—with 1 VFC set at a ₦50
                NGN reference.
              </p>
            </div>

            {/* Visual Preview: Wallet & Approval Summary */}
            <div className="relative mt-8 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex gap-2 text-xs font-semibold">
                  <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-blue-700">
                    Available VFC
                  </span>
                  <span className="rounded-lg px-2.5 py-1 text-slate-400">
                    Pending Review
                  </span>
                </div>
                <span className="text-[11px] font-medium text-emerald-600">
                  Ledger Active
                </span>
              </div>

              <div className="mt-3.5 flex items-baseline justify-between">
                <div>
                  <p className="text-[11px] text-slate-400">Lifetime Earned</p>
                  <p className="text-xl font-extrabold text-slate-900">
                    500.00 VFC
                  </p>
                  <p className="text-[11px] font-medium text-emerald-600">
                    ₦25,000 NGN Reference Value
                  </p>
                </div>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                  Approved Only
                </span>
              </div>

              {/* Mini Bar Chart */}
              <div className="mt-4 grid grid-cols-6 items-end gap-2 pt-2">
                {[35, 52, 44, 70, 62, 88].map((height, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <div className="flex h-16 w-full items-end rounded-md bg-slate-100 p-0.5">
                      <div
                        style={{ height: `${height}%` }}
                        className={`w-full rounded-sm ${
                          idx === 5 ? "bg-blue-600" : "bg-blue-200"
                        }`}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][idx]}
                    </span>
                  </div>
                ))}
              </div>

              {/* Floating Callout Card */}
              <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/90 p-3 sm:absolute sm:-bottom-4 sm:right-4 sm:mt-0 sm:w-44 sm:bg-white sm:shadow-lg sm:shadow-slate-900/10">
                <p className="text-[10px] font-medium text-slate-400">
                  2-Hour Slot Timer
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                  01:48:20
                </p>
                <p className="mt-1 flex items-center gap-1 text-[10px] font-medium text-blue-600">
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
          className="mt-6 rounded-3xl bg-slate-50/90 p-7 ring-1 ring-slate-200/70 transition-all hover:ring-blue-200 sm:p-8"
        >
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                <Globe className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-xl font-bold leading-snug text-slate-900">
                Withdraw in supported countries &amp; currencies
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-500">
                Start with NGN reference conversions and request payouts in
                enabled local currencies using live exchange rates, transparent
                fees, and approved payment methods.
              </p>
            </div>

            {/* Visual Conversion Strip */}
            <div className="lg:col-span-7">
              <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:flex-row">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-xs font-extrabold text-blue-700">
                    NGN
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      100 VFC = ₦5,000
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Base NGN Reference
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
                  <span className="hidden h-px w-8 bg-blue-200 sm:inline-block" />
                  <span className="rounded-full bg-blue-50 px-3 py-1">
                    FX Rate &amp; Payout
                  </span>
                  <span className="hidden h-px w-8 bg-blue-200 sm:inline-block" />
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-left sm:text-right">
                    <p className="text-xs font-bold text-slate-900">
                      Local Payout
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Enabled Countries
                    </p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-xs font-extrabold text-white">
                    FX
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* BOTTOM ROW: 3 Equal Cards (2 Feature Cards + 1 Dark CTA Card) */}
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {/* Bottom Left Card */}
          <motion.div
            {...cardMotion}
            className="flex flex-col justify-between rounded-3xl bg-slate-50/90 p-7 ring-1 ring-slate-200/70 transition-all hover:ring-blue-200"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                <Share2 className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-bold leading-snug text-slate-900">
                Verify across 4 social platforms
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                Connect and verify TikTok, Facebook, Instagram, and YouTube
                separately—without ever sharing passwords.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2.5">
              {["TikTok", "Instagram", "Facebook", "YouTube"].map((platform) => (
                <div
                  key={platform}
                  className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                >
                  <span>{platform}</span>
                  <span className="h-2 w-2 rounded-full bg-blue-600" />
                </div>
              ))}
            </div>
          </motion.div>

          {/* Bottom Middle Card */}
          <motion.div
            {...cardMotion}
            transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
            className="flex flex-col justify-between rounded-3xl bg-slate-50/90 p-7 ring-1 ring-slate-200/70 transition-all hover:ring-blue-200"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                <Clock className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-bold leading-snug text-slate-900">
                Fair slots &amp; funded campaigns
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                Grab available slots with a default 2-hour countdown so active
                campaigns stay fair and pre-funded.
              </p>
            </div>

            <div className="mt-6 space-y-2 rounded-2xl border border-slate-200/80 bg-white p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">
                  Slot Reservation
                </span>
                <span className="font-bold text-blue-600">2 Hours</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-3/4 rounded-full bg-blue-600" />
              </div>
              <p className="text-[11px] text-slate-400">
                Expired slots automatically reopen
              </p>
            </div>
          </motion.div>

          {/* Bottom Right Card: Dark Accent CTA Card */}
          <motion.div
            {...cardMotion}
            transition={{ duration: 0.45, delay: 0.16, ease: "easeOut" }}
            className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 p-7 text-white shadow-xl shadow-slate-900/15"
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-blue-600/20 blur-2xl" />

            <div className="relative z-10">
              <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-300">
                Full Workflow
              </span>
              <h3 className="mt-5 text-2xl font-extrabold leading-tight">
                Check out our other platform features
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                Explore the full step-by-step creator journey from sign-up and
                WhatsApp verification to coin withdrawals.
              </p>
            </div>

            <div className="relative z-10 mt-8">
              <Link
                href="/how-it-works"
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-blue-500 sm:text-sm"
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