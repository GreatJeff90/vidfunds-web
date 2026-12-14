"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  Coins,
  ShieldCheck,
  Sparkles,
  Video,
} from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-white pb-20 pt-10 sm:pt-16 lg:pb-28 lg:pt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          {/* LEFT COLUMN: Phone Mockup + Floating Cards */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="relative mx-auto flex w-full max-w-md justify-center lg:col-span-6 lg:max-w-none"
          >
            {/* Subtle background glow */}
            <div className="absolute -inset-4 rounded-full bg-blue-100/60 blur-3xl" />

            {/* Main Smartphone Frame */}
            <div className="relative z-10 w-[285px] rounded-[42px] border-[8px] border-slate-900 bg-slate-50 p-4 shadow-2xl shadow-slate-900/15 sm:w-[305px]">
              {/* Dynamic Island */}
              <div className="mx-auto mb-4 h-5 w-24 rounded-full bg-slate-900" />

              {/* Phone Header */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-medium text-slate-400">
                    Welcome back,
                  </p>
                  <p className="text-xs font-bold text-slate-900">
                    John Michael David
                  </p>
                </div>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Verified
                </span>
              </div>

              {/* Balance Area inside Phone */}
              <div className="mt-4 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-100">
                <p className="text-[11px] font-medium text-slate-400">
                  Available Balance
                </p>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-2xl font-extrabold tracking-tight text-slate-900">
                    100.00
                  </span>
                  <span className="text-xs font-bold text-blue-600">VFC</span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  ≈ ₦5,000 NGN Reference
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-blue-600 py-1.5 text-center text-[11px] font-semibold text-white">
                    Find Tasks
                  </div>
                  <div className="rounded-xl bg-slate-100 py-1.5 text-center text-[11px] font-semibold text-slate-700">
                    Withdraw
                  </div>
                </div>
              </div>

              {/* Recent Activity inside Phone */}
              <div className="mt-4">
                <p className="mb-2 text-[11px] font-semibold text-slate-700">
                  Recent Approvals
                </p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between rounded-xl bg-white p-2.5 ring-1 ring-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        <Video className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <p className="text-[11px] font-semibold text-slate-800">
                          TikTok Reaction
                        </p>
                        <p className="text-[10px] text-slate-400">Approved</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-600">
                      +2.00 VFC
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-white p-2.5 ring-1 ring-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                        <Video className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <p className="text-[11px] font-semibold text-slate-800">
                          YouTube Original
                        </p>
                        <p className="text-[10px] text-slate-400">Approved</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-600">
                      +5.00 VFC
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Left Top Badge (mirrors white floating card) */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="absolute -left-2 top-16 z-20 hidden w-36 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-xl shadow-slate-900/10 sm:block lg:left-2"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Video className="h-4 w-4" />
              </div>
              <p className="mt-2.5 text-xs font-bold leading-snug text-slate-900">
                4 Platforms, One Wallet
              </p>
              <p className="mt-0.5 text-[10px] text-slate-500">
                TikTok • IG • FB • YT
              </p>
            </motion.div>

            {/* Floating Left Bottom Badge (mirrors green-accent card) */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="absolute -left-2 bottom-14 z-20 hidden w-36 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl shadow-slate-900/10 sm:block lg:left-4"
            >
              <div className="bg-blue-50 px-3 py-2 text-blue-700">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div className="p-3">
                <p className="text-xs font-bold leading-snug text-slate-900">
                  Verified Payouts
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  1 VFC = ₦50 Ref
                </p>
              </div>
            </motion.div>

            {/* Floating Dark Creator Card Overlapping Right (mirrors dark Visa card) */}
            <motion.div
              initial={{ opacity: 0, x: 20, y: 12 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.65, delay: 0.25 }}
              className="absolute -right-2 top-24 z-20 hidden w-48 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 p-4 text-white shadow-2xl shadow-slate-950/30 sm:block lg:right-0"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wide text-blue-400">
                  VidFunds
                </span>
                <Sparkles className="h-4 w-4 text-blue-400" />
              </div>

              <div className="mt-6">
                <p className="text-[10px] uppercase tracking-wider text-slate-400">
                  Creator Member ID
                </p>
                <p className="mt-0.5 font-mono text-xs font-semibold tracking-wider text-white">
                  VF-00001245
                </p>
              </div>

              <div className="mt-5 flex items-end justify-between border-t border-white/10 pt-3">
                <div>
                  <p className="text-[10px] text-slate-400">Creator</p>
                  <p className="text-xs font-semibold">John M. David</p>
                </div>
                <span className="rounded-md bg-blue-600/30 px-2 py-0.5 text-[10px] font-semibold text-blue-300">
                  ACTIVE
                </span>
              </div>
            </motion.div>
          </motion.div>

          {/* RIGHT COLUMN: Headline, Intro Copy, CTAs & Social/Value Proof */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/80 px-3.5 py-1.5 text-xs font-semibold text-blue-700">
              <Coins className="h-3.5 w-3.5" />
              <span>Official Reward Rate: 1 VFC = ₦50 Reference</span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-[56px]">
              Create Videos.{" "}
              <span className="text-blue-600">Earn Money.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Welcome to VidFunds, a global video creator earning platform.
              Discover video creation opportunities, complete approved
              assignments, and earn VidFunds Coins for your creative work.
            </p>

            {/* Primary & Secondary Pill CTAs (matching reference style) */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-700"
              >
                Create Free Account
                <ArrowUpRight className="h-4 w-4" />
              </Link>

              <Link
                href="/how-it-works"
                className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-slate-800 transition-all hover:border-slate-900 hover:bg-slate-50"
              >
                See How It Works
              </Link>
            </div>

            {/* Bottom Proof Row (mirrors avatar stack + big stat in reference) */}
            <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-slate-100 pt-7">
              <div className="flex -space-x-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-slate-900 text-xs font-bold text-white">
                  TT
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-blue-600 text-xs font-bold text-white">
                  IG
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-blue-800 text-xs font-bold text-white">
                  FB
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-slate-700 text-xs font-bold text-white">
                  YT
                </span>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span className="text-xl font-extrabold tracking-tight text-slate-900">
                    4 Platforms Supported
                  </span>
                </div>
                <p className="mt-0.5 max-w-xs text-xs leading-relaxed text-slate-500">
                  Publish original or reaction videos on TikTok, Instagram,
                  Facebook, and YouTube and withdraw in your local currency.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}