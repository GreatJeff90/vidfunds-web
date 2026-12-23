import Link from "next/link";
import { ArrowRight, Clock, Coins, History, Wallet } from "lucide-react";

export const instant = false;

export default function RewardsPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 border-b border-zinc-900 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            My Rewards (VFP)
          </h1>
          <p className="text-xs text-zinc-400">
            Track your VidFunds Points balances, NGN reference value (1 VFP = ₦50), and ledger activity.
          </p>
        </div>

        <Link
          href="/dashboard/redeem"
          className="inline-flex w-fit items-center gap-1.5 rounded-full bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-purple-600/25"
        >
          <Wallet className="h-3.5 w-3.5" />
          <span>Redeem Points</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Available VFP",
            value: "0.00 VFP",
            sub: "₦0 reference",
            icon: Coins,
            accent: "text-purple-300",
          },
          {
            label: "Pending Review",
            value: "0.00 VFP",
            sub: "Not redeemable until approved",
            icon: Clock,
            accent: "text-amber-300",
          },
          {
            label: "Lifetime Earned",
            value: "0.00 VFP",
            sub: "₦0 reference",
            icon: History,
            accent: "text-emerald-300",
          },
          {
            label: "Total Redeemed",
            value: "0.00 VFP",
            sub: "Completed payouts",
            icon: Wallet,
            accent: "text-zinc-200",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-5"
            >
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span className="font-semibold">{card.label}</span>
                <Icon className={`h-4 w-4 ${card.accent}`} />
              </div>
              <p className="mt-4 text-2xl font-extrabold text-white">
                {card.value}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-6">
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
          <div>
            <h2 className="text-sm font-bold text-white">
              Ledger &amp; Transaction History
            </h2>
            <p className="text-xs text-zinc-400">
              Auditable earnings, reversals, and redemption records will populate here.
            </p>
          </div>
          <span className="rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1 text-[11px] font-semibold text-zinc-400">
            0 Entries
          </span>
        </div>

        <div className="py-12 text-center text-xs text-zinc-500">
          No VFP ledger entries recorded yet.
        </div>
      </div>
    </div>
  );
}