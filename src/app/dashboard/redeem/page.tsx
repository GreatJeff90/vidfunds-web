import Link from "next/link";
import { ArrowLeft, Coins, Globe, ShieldCheck, Wallet } from "lucide-react";

export const instant = false;

export default function RedeemPointsPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 border-b border-zinc-900 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Redeem Points
          </h1>
          <p className="text-xs text-zinc-400">
            Convert eligible VFP at the 1 VFP = ₦50 reference rate and review local FX/fee estimates before confirming.
          </p>
        </div>

        <Link
          href="/dashboard/rewards"
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:border-purple-500/50"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-purple-400" />
          <span>Back to Rewards</span>
        </Link>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-5 rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-6 lg:col-span-7">
          <div>
            <label
              htmlFor="redeem-vfp"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-400"
            >
              VFP Amount to Redeem
            </label>
            <input
              id="redeem-vfp"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              disabled
              className="mt-2 w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none disabled:opacity-60"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="payout-currency"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-400"
              >
                Payout Currency
              </label>
              <select
                id="payout-currency"
                defaultValue="NGN"
                disabled
                className="mt-2 w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none disabled:opacity-60"
              >
                <option value="NGN">NGN (₦ Reference)</option>
                <option value="USD">USD (FX quote on payout)</option>
                <option value="GBP">GBP (FX quote on payout)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="payout-method"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-400"
              >
                Payment Method
              </label>
              <input
                id="payout-method"
                type="text"
                placeholder="Configured in Settings"
                disabled
                className="mt-2 w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none disabled:opacity-60"
              />
            </div>
          </div>

          <button
            type="button"
            disabled
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 px-5 py-3 text-xs font-bold text-white opacity-60"
          >
            <Wallet className="h-4 w-4" />
            <span>Confirm Redemption (Wiring Next)</span>
          </button>
        </section>

        <aside className="space-y-4 rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-6 lg:col-span-5">
          <h2 className="text-sm font-bold text-white">Conversion Summary</h2>

          <div className="space-y-2.5 rounded-2xl border border-zinc-800 bg-zinc-950 p-4 text-xs">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Coins className="h-3.5 w-3.5 text-purple-400" /> Available Balance
              </span>
              <span className="font-bold text-white">0.00 VFP</span>
            </div>
            <div className="flex items-center justify-between text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-indigo-400" /> NGN Reference
              </span>
              <span className="font-bold text-white">₦0</span>
            </div>
            <div className="flex items-center justify-between text-zinc-400">
              <span>Fees &amp; FX Rate</span>
              <span className="font-semibold text-zinc-300">Server-quoted</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-xs text-zinc-400">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <p>
              Only approved points can be redeemed. Pending review balances are locked until approval.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}