"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Lock,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const VFP_EXAMPLES = [
  { vfp: "0.10 VFP", ngn: "₦5" },
  { vfp: "0.50 VFP", ngn: "₦25" },
  { vfp: "1 VFP", ngn: "₦50" },
  { vfp: "10 VFP", ngn: "₦500" },
  { vfp: "100 VFP", ngn: "₦5,000" },
  { vfp: "300 VFP", ngn: "₦15,000" },
  { vfp: "1,000 VFP", ngn: "₦50,000" },
];

const CREATOR_LEVELS = [
  { level: "Level 1", gross: "₦50", commission: "10%", receives: "₦5", net: "₦45", vfp: "0.90 VFP" },
  { level: "Level 2", gross: "₦100", commission: "10%", receives: "₦10", net: "₦90", vfp: "1.80 VFP" },
  { level: "Level 3", gross: "₦200", commission: "15%", receives: "₦30", net: "₦170", vfp: "3.40 VFP" },
  { level: "Level 4", gross: "₦300", commission: "17%", receives: "₦51", net: "₦249", vfp: "4.98 VFP" },
  { level: "Level 5", gross: "₦500", commission: "20%", receives: "₦100", net: "₦400", vfp: "8.00 VFP" },
  { level: "Level 6", gross: "₦1,000", commission: "20%", receives: "₦200", net: "₦800", vfp: "16.00 VFP" },
];

const WITHDRAWAL_TIERS = [
  { vfp: 300, ngn: "₦15,000" },
  { vfp: 600, ngn: "₦30,000" },
  { vfp: 900, ngn: "₦45,000" },
  { vfp: 1500, ngn: "₦75,000" },
  { vfp: 3000, ngn: "₦150,000" },
  { vfp: 6000, ngn: "₦300,000" },
  { vfp: 9000, ngn: "₦450,000" },
  { vfp: 15000, ngn: "₦750,000" },
  { vfp: 21000, ngn: "₦1,050,000" },
  { vfp: 27000, ngn: "₦1,350,000" },
  { vfp: 30000, ngn: "₦1,500,000" },
];

export default function VidFundsPointsPage() {
  const [availableVfp, setAvailableVfp] = useState<number>(1500);
  const [selectedTier, setSelectedTier] = useState<number | null>(900);

  const safeBalance = Number.isFinite(availableVfp) && availableVfp >= 0 ? availableVfp : 0;
  const remainingAfterSelection =
    selectedTier !== null && safeBalance >= selectedTier
      ? safeBalance - selectedTier
      : null;

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <main className="relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-24 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-purple-600/15 blur-[150px]" />

        {/* Header */}
        <section className="relative z-10 mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6 lg:px-8 lg:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-xs font-semibold text-purple-300">
              <Coins className="h-3.5 w-3.5" />
              Internal Reward Accounting Unit • 1 VFP = ₦50 Reference
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
              VidFunds{" "}
              <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
                Points (VFP)
              </span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              VFP tracks approved creator rewards in an auditable ledger. It is
              not cryptocurrency, a blockchain token, or an investment asset.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-600/30 transition-all hover:brightness-110 sm:w-auto"
              >
                Create Free Account
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/creator-opportunities"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-zinc-800 bg-zinc-950 px-6 py-3.5 text-sm font-medium text-zinc-200 transition-all hover:border-purple-500/50 hover:text-white sm:w-auto"
              >
                View Opportunities
              </Link>
            </div>
          </div>

          {/* Fractional VFP Reference Strip */}
          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {VFP_EXAMPLES.map((item) => (
              <div
                key={item.vfp}
                className="rounded-2xl border border-zinc-800/90 bg-zinc-950 p-4 text-center"
              >
                <p className="text-sm font-extrabold text-purple-300">
                  {item.vfp}
                </p>
                <p className="mt-1 text-xs font-medium text-zinc-400">
                  {item.ngn}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Wallet Rules */}
        <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-zinc-800/90 bg-zinc-950 p-5">
              <div className="flex items-center gap-2.5 text-sm font-bold text-white">
                <Wallet className="h-4 w-4 text-purple-400" />
                Available vs. Pending VFP
              </div>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                Only approved rewards move into Available VFP. Pending VFP from
                submissions under review is never withdrawable.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800/90 bg-zinc-950 p-5">
              <div className="flex items-center gap-2.5 text-sm font-bold text-white">
                <ShieldCheck className="h-4 w-4 text-purple-400" />
                Anytime Tiered Requests
              </div>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                Request withdrawals 24/7 whenever eligible using approved fixed
                tiers (300 VFP minimum to 30,000 VFP max per request).
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800/90 bg-zinc-950 p-5">
              <div className="flex items-center gap-2.5 text-sm font-bold text-white">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                International Conversion
              </div>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                Non-NGN payouts convert from the NGN reference using active
                country rules, exchange rates, and applicable fees.
              </p>
            </div>
          </div>
        </section>

        {/* Six Creator Levels Table */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-zinc-800/90 bg-zinc-950 p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold tracking-tight">
              Default Level Rewards &amp; Commissions
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Standard gross values, platform commissions, net creator earnings,
              and VFP rewards at 1 VFP = ₦50.
            </p>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-400">
                    <th className="py-3 pr-4">Level</th>
                    <th className="py-3 px-4">Gross Value</th>
                    <th className="py-3 px-4">Commission</th>
                    <th className="py-3 px-4">VidFunds</th>
                    <th className="py-3 px-4">Creator Net</th>
                    <th className="py-3 pl-4">VFP Reward</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {CREATOR_LEVELS.map((row) => (
                    <tr key={row.level} className="text-zinc-200">
                      <td className="py-3.5 pr-4 font-bold text-white">
                        {row.level}
                      </td>
                      <td className="py-3.5 px-4">{row.gross}</td>
                      <td className="py-3.5 px-4 text-zinc-400">
                        {row.commission}
                      </td>
                      <td className="py-3.5 px-4 text-zinc-400">
                        {row.receives}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-emerald-400">
                        {row.net}
                      </td>
                      <td className="py-3.5 pl-4 font-semibold text-purple-300">
                        {row.vfp}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Fixed Withdrawal Tiers + Interactive Eligibility Preview */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-zinc-800/90 bg-zinc-950 p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">
                  Fixed Withdrawal Tiers (Preview)
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Only affordable tiers can be selected. Arbitrary amounts
                  outside approved tiers are not permitted.
                </p>
              </div>

              <label className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-xs">
                <span className="font-semibold text-zinc-300">
                  Sample Available VFP:
                </span>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={availableVfp}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setAvailableVfp(Number.isNaN(next) ? 0 : next);
                  }}
                  className="w-28 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-right font-bold text-white outline-none focus:border-purple-500"
                />
              </label>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {WITHDRAWAL_TIERS.map((tier) => {
                const affordable = safeBalance >= tier.vfp;
                const isSelected = selectedTier === tier.vfp && affordable;

                return (
                  <button
                    key={tier.vfp}
                    type="button"
                    disabled={!affordable}
                    onClick={() => setSelectedTier(tier.vfp)}
                    className={`rounded-2xl border p-4 text-left transition-all ${
                      !affordable
                        ? "cursor-not-allowed border-zinc-900 bg-zinc-950/60 opacity-45"
                        : isSelected
                          ? "border-purple-500 bg-purple-500/15 ring-1 ring-purple-500/50"
                          : "border-zinc-800 bg-zinc-900/70 hover:border-purple-500/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-white">
                        {tier.vfp.toLocaleString()} VFP
                      </span>
                      {!affordable && (
                        <Lock className="h-3.5 w-3.5 text-zinc-500" />
                      )}
                    </div>
                    <p className="mt-1 text-xs font-semibold text-emerald-400">
                      {tier.ngn} ref
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 text-xs sm:flex-row sm:items-center sm:text-sm">
              <div className="text-zinc-300">
                {selectedTier !== null && safeBalance >= selectedTier ? (
                  <>
                    Selected tier:{" "}
                    <strong className="text-white">
                      {selectedTier.toLocaleString()} VFP
                    </strong>{" "}
                    • Remaining available balance:{" "}
                    <strong className="text-purple-300">
                      {remainingAfterSelection?.toLocaleString()} VFP
                    </strong>
                  </>
                ) : (
                  <>
                    Minimum withdrawal tier is{" "}
                    <strong className="text-white">300 VFP (₦15,000)</strong>.
                    Increase the sample balance above to preview eligible tiers.
                  </>
                )}
              </div>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 px-5 py-2 text-xs font-semibold text-white"
              >
                Redeem in Dashboard
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}