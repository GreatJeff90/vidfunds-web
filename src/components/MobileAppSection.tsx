"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Coins,
  Eye,
  EyeOff,
  Globe,
  Smartphone,
  Sparkles,
} from "lucide-react";

export default function MobileAppSection() {
  const [balanceHidden, setBalanceHidden] = useState(false);
  const [unitMode, setUnitMode] = useState<"VFC" | "NGN">("VFC");

  const displayBalance = balanceHidden
    ? "••••••"
    : unitMode === "VFC"
    ? "100.00 VFC"
    : "₦5,000.00";

  return (
    <section className="bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-[32px] bg-slate-50/90 px-6 pt-12 ring-1 ring-slate-200/70 sm:px-10 sm:pt-14 lg:px-16 lg:pt-16"
        >
          {/* Centered Header + Pill Buttons */}
          <div className="relative z-20 mx-auto max-w-xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px]">
              Get the <span className="text-blue-600">VidFunds</span> mobile
              experience.
            </h2>
            <p className="mx-auto mt-3.5 max-w-md text-xs leading-relaxed text-slate-500 sm:text-sm">
              With this platform, you can access your creator dashboard, grab
              video tasks, track your VFC wallet, and install to your home screen
              anytime.
            </p>

            {/* Dual Pill Buttons (mirrors App Store / Play Store pill pair) */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-900 shadow-xs transition-all hover:border-blue-300 hover:bg-blue-50/40 sm:text-sm"
              >
                <Smartphone className="h-4 w-4 text-blue-600" />
                <span>Install Web App</span>
              </Link>

              <Link
                href="/vidfunds-coins"
                className="inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-900 shadow-xs transition-all hover:border-blue-300 hover:bg-blue-50/40 sm:text-sm"
              >
                <Coins className="h-4 w-4 text-blue-600" />
                <span>Explore VFC Coins</span>
              </Link>
            </div>
          </div>

          {/* Layered Cards Showcase + Diagonal Blue/Charcoal Stripe Band */}
          <div className="relative mx-auto mt-14 max-w-4xl pt-6 sm:mt-16">
            {/* Diagonal Geometric Accent Strip behind cards (mirrors yellow diagonal motif) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-36 overflow-hidden rounded-t-2xl sm:h-44"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(-45deg, rgba(37, 99, 235, 0.14) 0px, rgba(37, 99, 235, 0.14) 18px, rgba(15, 23, 42, 0.08) 18px, rgba(15, 23, 42, 0.08) 36px)",
              }}
            />

            <div className="relative z-10 grid items-end gap-6 pb-8 sm:grid-cols-12 sm:pb-10">
              {/* Left Light Balance Card (mirrors "$40,500.80" card) */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.45, delay: 0.1 }}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xl shadow-slate-900/10 sm:col-span-5 sm:mb-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setUnitMode((prev) => (prev === "VFC" ? "NGN" : "VFC"))
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800 transition-colors hover:bg-blue-50 hover:text-blue-700"
                  >
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[9px] font-bold text-white">
                      {unitMode === "VFC" ? "V" : "₦"}
                    </span>
                    <span>{unitMode === "VFC" ? "VFC Coin" : "NGN Ref"}</span>
                  </button>

                  <span className="text-xs font-extrabold tracking-tight text-slate-900">
                    1 VFC = ₦50
                  </span>
                </div>

                <div className="mt-5">
                  <p className="text-[11px] font-medium text-slate-400">
                    Your available balance
                  </p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[26px]">
                      {displayBalance}
                    </span>
                    <button
                      type="button"
                      onClick={() => setBalanceHidden((prev) => !prev)}
                      aria-label="Toggle balance visibility"
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                    >
                      {balanceHidden ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-400">
                  <span>Member ID</span>
                  <span>Status</span>
                </div>
                <div className="mt-1 flex items-center justify-between font-mono text-xs font-semibold text-slate-700">
                  <span>VF-00001245</span>
                  <span className="font-sans text-[11px] font-bold text-emerald-600">
                    VERIFIED
                  </span>
                </div>
              </motion.div>

              {/* Center-Right Dark Creator Card + Overlapping Light Card */}
              <div className="relative sm:col-span-7">
                {/* Dark Card (mirrors dark Finsy Visa card) */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.5, delay: 0.15 }}
                  className="ml-auto w-full max-w-xs rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 p-6 text-white shadow-2xl shadow-slate-950/25 sm:w-72"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold tracking-tight text-blue-400">
                      VidFunds
                    </span>
                    <Sparkles className="h-4 w-4 text-blue-400" />
                  </div>

                  <p className="mt-14 font-mono text-xs tracking-widest text-slate-300">
                    VF-00001245
                  </p>

                  <div className="mt-6 flex items-end justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-400">
                        Creator Pass
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-white">
                        John Michael David
                      </p>
                    </div>
                    <span className="rounded-md bg-blue-600/30 px-2 py-0.5 text-[10px] font-bold text-blue-300">
                      NGN • FX
                    </span>
                  </div>
                </motion.div>

                {/* Overlapping Light Accent Card (mirrors right light card) */}
                <motion.div
                  initial={{ opacity: 0, x: 16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                  className="mt-4 rounded-2xl border border-slate-200/80 bg-gradient-to-br from-blue-50 via-white to-slate-100 p-4 shadow-xl shadow-slate-900/10 sm:absolute sm:-bottom-4 sm:right-2 sm:mt-0 sm:w-52"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-blue-700">
                      VidFunds
                    </span>
                    <Globe className="h-4 w-4 text-blue-600" />
                  </div>
                  <p className="mt-6 text-[10px] text-slate-500">
                    Multi-Platform Ready
                  </p>
                  <p className="text-xs font-bold text-slate-900">
                    TikTok • IG • FB • YT
                  </p>
                </motion.div>

                {/* Floating Top-Right Payout Pill */}
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.45, delay: 0.2 }}
                  className="mt-3 flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 shadow-lg shadow-slate-900/10 sm:absolute sm:-right-4 sm:top-6 sm:mt-0"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-extrabold text-white">
                    ₦
                  </span>
                  <div>
                    <p className="text-[10px] font-medium text-slate-400">
                      Approved Reward
                    </p>
                    <p className="text-xs font-extrabold text-slate-900">
                      500.00 VFC
                    </p>
                  </div>
                </motion.div>

                {/* Floating Mid-Right FX Pill */}
                <motion.div
                  initial={{ opacity: 0, x: 12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.45, delay: 0.3 }}
                  className="mt-3 flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 shadow-lg shadow-slate-900/10 sm:absolute sm:-right-8 sm:top-28 sm:mt-0"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-medium text-slate-400">
                      Payout Reference
                    </p>
                    <p className="text-xs font-extrabold text-slate-900">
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