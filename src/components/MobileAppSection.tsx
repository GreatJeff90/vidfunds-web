"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Apple,
  ArrowUpRight,
  Bell,
  Check,
  Coins,
  Eye,
  EyeOff,
  Globe,
  Play,
  Smartphone,
  Sparkles,
} from "lucide-react";

export default function MobileAppSection() {
  const [balanceHidden, setBalanceHidden] = useState(false);
  const [unitMode, setUnitMode] = useState<"VFP" | "NGN">("VFP");
  const [notified, setNotified] = useState(false);

  const displayBalance = balanceHidden
    ? "••••••"
    : unitMode === "VFP"
    ? "100.00 VFP"
    : "₦5,000.00";

  return (
    <section className="relative overflow-hidden bg-black py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-[32px] border border-zinc-800/90 bg-zinc-950/90 px-6 pt-12 shadow-2xl sm:px-10 sm:pt-14 lg:px-16 lg:pt-16"
        >
          {/* Ambient Purple Glow */}
          <div className="pointer-events-none absolute left-1/2 top-10 h-64 w-[520px] -translate-x-1/2 rounded-full bg-purple-600/15 blur-[130px]" />

          {/* Centered Header + Coming Soon App Store / Google Play Badges */}
          <div className="relative z-20 mx-auto max-w-xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-3.5 py-1 text-xs font-semibold text-purple-300">
              <Smartphone className="h-3.5 w-3.5 text-purple-400" />
              <span>iOS &amp; Android Apps • Coming Soon</span>
            </div>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px]">
              Get the{" "}
              <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
                VidFunds
              </span>{" "}
              mobile app soon.
            </h2>

            <p className="mx-auto mt-3.5 max-w-md text-xs leading-relaxed text-zinc-400 sm:text-sm">
              Native iOS and Android apps are on the way. Start creating right
              now via our mobile-ready web app (installable to your home
              screen), and get notified the moment mobile downloads go live.
            </p>

            {/* Dual Store Coming Soon Badges + Interactive Waitlist Trigger */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => setNotified(true)}
                className="inline-flex items-center gap-3 rounded-full border border-zinc-800 bg-zinc-900/90 px-5 py-2.5 text-left transition-all hover:border-purple-500/50 hover:bg-zinc-900"
              >
                <Apple className="h-5 w-5 text-white" />
                <div className="leading-tight">
                  <span className="block text-[10px] font-medium uppercase tracking-wider text-purple-400">
                    Coming Soon
                  </span>
                  <span className="text-xs font-bold text-white sm:text-sm">
                    App Store
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setNotified(true)}
                className="inline-flex items-center gap-3 rounded-full border border-zinc-800 bg-zinc-900/90 px-5 py-2.5 text-left transition-all hover:border-purple-500/50 hover:bg-zinc-900"
              >
                <Play className="h-4 w-4 fill-purple-400 text-purple-400" />
                <div className="leading-tight">
                  <span className="block text-[10px] font-medium uppercase tracking-wider text-purple-400">
                    Coming Soon
                  </span>
                  <span className="text-xs font-bold text-white sm:text-sm">
                    Google Play
                  </span>
                </div>
              </button>
            </div>

            {/* Notify / Web App Action Row */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs">
              <button
                type="button"
                onClick={() => setNotified(true)}
                className="inline-flex items-center gap-1.5 font-semibold text-purple-300 transition-colors hover:text-purple-200"
              >
                {notified ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400">
                      You&apos;re on the mobile launch alert list
                    </span>
                  </>
                ) : (
                  <>
                    <Bell className="h-3.5 w-3.5" />
                    <span>Notify me at launch</span>
                  </>
                )}
              </button>
              <span className="text-zinc-700">•</span>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1 font-medium text-zinc-400 transition-colors hover:text-white"
              >
                <span>Use Web App Now</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Layered Cards Showcase + Diagonal Purple/Dark Stripe Band */}
          <div className="relative mx-auto mt-14 max-w-4xl pt-6 sm:mt-16">
            {/* Diagonal Geometric Purple/Indigo Accent Strip */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-36 overflow-hidden rounded-t-2xl sm:h-44"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(-45deg, rgba(139, 92, 246, 0.16) 0px, rgba(139, 92, 246, 0.16) 18px, rgba(24, 24, 27, 0.65) 18px, rgba(24, 24, 27, 0.65) 36px)",
              }}
            />

            <div className="relative z-10 grid items-end gap-6 pb-8 sm:grid-cols-12 sm:pb-10">
              {/* Left Wallet Preview Card */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.45, delay: 0.1 }}
                className="rounded-2xl border border-zinc-800 bg-zinc-900/95 p-5 shadow-2xl shadow-black/70 sm:col-span-5 sm:mb-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setUnitMode((prev) => (prev === "VFP" ? "NGN" : "VFP"))
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700/80 bg-zinc-950 px-3 py-1 text-xs font-semibold text-zinc-200 transition-colors hover:border-purple-500/50 hover:text-purple-300"
                  >
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-[9px] font-bold text-white">
                      {unitMode === "VFP" ? "V" : "₦"}
                    </span>
                    <span>{unitMode === "VFP" ? "VFP Points" : "NGN Ref"}</span>
                  </button>

                  <span className="text-xs font-extrabold tracking-tight text-purple-300">
                    1 VFP = ₦50
                  </span>
                </div>

                <div className="mt-5">
                  <p className="text-[11px] font-medium text-zinc-400">
                    Your available points
                  </p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-2xl font-extrabold tracking-tight text-white sm:text-[26px]">
                      {displayBalance}
                    </span>
                    <button
                      type="button"
                      onClick={() => setBalanceHidden((prev) => !prev)}
                      aria-label="Toggle balance visibility"
                      className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
                    >
                      {balanceHidden ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-zinc-800 pt-3 text-[11px] text-zinc-500">
                  <span>Creator Handle</span>
                  <span>Status</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-xs font-semibold text-zinc-200">
                  <span className="text-purple-400">@johncreator</span>
                  <span className="text-[11px] font-bold text-emerald-400">
                    VERIFIED
                  </span>
                </div>
              </motion.div>

              {/* Center-Right Creator Pass + Overlapping Platform Cards */}
              <div className="relative sm:col-span-7">
                {/* Dark Purple Gradient Creator Card */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.5, delay: 0.15 }}
                  className="ml-auto w-full max-w-xs rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-900/70 via-zinc-900 to-indigo-950 p-6 text-white shadow-2xl shadow-purple-950/40 sm:w-72"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold tracking-tight text-purple-300">
                      VidFunds Mobile
                    </span>
                    <Sparkles className="h-4 w-4 text-purple-300" />
                  </div>

                  <p className="mt-14 text-xs font-semibold tracking-wide text-purple-200">
                    @johncreator
                  </p>

                  <div className="mt-6 flex items-end justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-zinc-400">
                        Creator Pass
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-white">
                        John Michael David
                      </p>
                    </div>
                    <span className="rounded-md border border-purple-400/30 bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-200">
                      iOS • ANDROID
                    </span>
                  </div>
                </motion.div>

                {/* Overlapping Card: 5 Platforms Ready */}
                <motion.div
                  initial={{ opacity: 0, x: 16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                  className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900/95 p-4 shadow-xl shadow-black/70 sm:absolute sm:-bottom-4 sm:right-2 sm:mt-0 sm:w-52"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-purple-400">
                      VidFunds
                    </span>
                    <Globe className="h-4 w-4 text-purple-400" />
                  </div>
                  <p className="mt-6 text-[10px] text-zinc-400">
                    5 Platforms Supported
                  </p>
                  <p className="text-xs font-bold text-white">
                    TT • IG • YT • FB • X
                  </p>
                </motion.div>

                {/* Floating Top-Right Reward Pill */}
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.45, delay: 0.2 }}
                  className="mt-3 flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 shadow-xl shadow-black/70 sm:absolute sm:-right-4 sm:top-6 sm:mt-0"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-xs font-extrabold text-white">
                    <Coins className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-medium text-zinc-400">
                      Approved Reward
                    </p>
                    <p className="text-xs font-extrabold text-white">
                      500.00 VFP
                    </p>
                  </div>
                </motion.div>

                {/* Floating Mid-Right Payout Pill */}
                <motion.div
                  initial={{ opacity: 0, x: 12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.45, delay: 0.3 }}
                  className="mt-3 flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 shadow-xl shadow-black/70 sm:absolute sm:-right-8 sm:top-28 sm:mt-0"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold text-purple-300">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-medium text-zinc-400">
                      Payout Reference
                    </p>
                    <p className="text-xs font-extrabold text-white">
                      ₦25,000.00
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}