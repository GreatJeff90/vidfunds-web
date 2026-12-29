"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Globe,
  Loader2,
  ShieldCheck,
  Wallet,
  XCircle,
} from "lucide-react";
import { requestRedemptionAction } from "@/app/dashboard/redeem/actions";

export interface RedemptionHistoryItem {
  id: string;
  vfpAmount: number;
  currency: string;
  ngnReferenceAmount: number;
  status: string;
  createdAt: string;
}

const FIXED_VFP_TIERS = [
  10, 20, 40, 60, 100, 150, 200, 300, 500, 750, 1000,
];

function formatNgn(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function RedeemPointsClient({
  availableVfp,
  pendingVfp,
  vfpToNgnRate,
  tiers,
  recentRedemptions,
}: {
  availableVfp: number;
  pendingVfp: number;
  vfpToNgnRate: number;
  tiers?: number[];
  recentRedemptions: RedemptionHistoryItem[];
}) {
  const router = useRouter();
  const activeTiers = tiers && tiers.length > 0 ? tiers : FIXED_VFP_TIERS;

  const [selectedVfp, setSelectedVfp] = useState<number>(activeTiers[0] ?? 10);
  const [currency, setCurrency] = useState("NGN");
  const [bankName, setBankName] = useState("");
  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const canAfford = selectedVfp > 0 && selectedVfp <= availableVfp;
  const estimatedNgn = selectedVfp * vfpToNgnRate;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!canAfford) {
      setFeedback({
        type: "err",
        text: `You need at least ${selectedVfp} VFP available to redeem this tier.`,
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestRedemptionAction({
        vfpAmount: selectedVfp,
        currency,
        bankName,
        accountName,
        accountNumber,
      });
      setFeedback({
        type: res.ok ? "ok" : "err",
        text: res.message || (res.ok ? "Request submitted." : "Request failed."),
      });
      if (res.ok) {
        setBankName("");
        setAccountName("");
        setAccountNumber("");
        router.refresh();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 text-purple-50">
      <header className="flex flex-col justify-between gap-3 border-b border-purple-500/20 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            Redeem Points
          </h1>
          <p className="text-xs text-purple-200/80">
            Select one of the fixed VFP withdrawal tiers (1 VFP = ₦{vfpToNgnRate}{" "}
            reference) and submit your payout details for admin review.
          </p>
        </div>

        <Link
          href="/dashboard/rewards"
          className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-purple-500/35 bg-[#110524] px-4 py-2 text-xs font-semibold text-purple-100 transition hover:border-fuchsia-500/50 hover:bg-purple-950/60"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-fuchsia-300" />
          <span>Back to Rewards</span>
        </Link>
      </header>

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-emerald-700/60 bg-emerald-950/50 text-emerald-200"
              : "border-rose-700/60 bg-rose-950/50 text-rose-200"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-purple-500/25 bg-[#110524] p-6 lg:col-span-7"
        >
          {/* Fixed Tier Picker */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-purple-300/80">
              Select Fixed VFP Tier
            </p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {activeTiers.map((tier) => {
                const isSelected = selectedVfp === tier;
                const affordable = tier <= availableVfp;
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setSelectedVfp(tier)}
                    className={`rounded-xl border px-3 py-2 text-left transition ${
                      isSelected
                        ? "border-fuchsia-500/70 bg-fuchsia-950/55 text-white shadow-sm shadow-purple-900/40"
                        : affordable
                          ? "border-purple-500/20 bg-[#090214] text-purple-100 hover:border-purple-500/45"
                          : "border-purple-500/10 bg-[#090214]/50 text-purple-300/45"
                    }`}
                  >
                    <p className="text-xs font-bold">{tier} VFP</p>
                    <p className="text-[10px] text-purple-300/70">
                      {formatNgn(tier * vfpToNgnRate)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="payout-currency"
                className="block text-xs font-semibold uppercase tracking-wider text-purple-300/80"
              >
                Payout Currency
              </label>
              <select
                id="payout-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="mt-2 w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-sm text-white focus:border-fuchsia-500/60 focus:outline-none"
              >
                <option value="NGN">NGN (₦ Reference)</option>
                <option value="USD">USD (FX quote on payout)</option>
                <option value="GBP">GBP (FX quote on payout)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="bank-name"
                className="block text-xs font-semibold uppercase tracking-wider text-purple-300/80"
              >
                Bank / Provider Name
              </label>
              <input
                id="bank-name"
                type="text"
                required
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="e.g. GTBank, OPay, Access"
                className="mt-2 w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-sm text-white placeholder:text-purple-300/40 focus:border-fuchsia-500/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="account-name"
                className="block text-xs font-semibold uppercase tracking-wider text-purple-300/80"
              >
                Account Name
              </label>
              <input
                id="account-name"
                type="text"
                required
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="Full name on account"
                className="mt-2 w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-sm text-white placeholder:text-purple-300/40 focus:border-fuchsia-500/60 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="account-number"
                className="block text-xs font-semibold uppercase tracking-wider text-purple-300/80"
              >
                Account Number / ID
              </label>
              <input
                id="account-number"
                type="text"
                required
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="0123456789"
                className="mt-2 w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-sm text-white placeholder:text-purple-300/40 focus:border-fuchsia-500/60 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !canAfford}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-3 text-xs font-bold text-white shadow-md shadow-purple-900/40 transition hover:from-purple-500 hover:to-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Wallet className="h-4 w-4" />
            )}
            <span>
              {submitting
                ? "Submitting Request..."
                : !canAfford
                  ? `Insufficient Balance for ${selectedVfp} VFP`
                  : `Request ${selectedVfp} VFP Payout`}
            </span>
          </button>
        </form>

        <aside className="space-y-4 rounded-2xl border border-purple-500/25 bg-[#110524] p-6 lg:col-span-5">
          <h2 className="text-sm font-bold text-white">Conversion Summary</h2>

          <div className="space-y-2.5 rounded-xl border border-purple-500/20 bg-[#090214] p-4 text-xs">
            <div className="flex items-center justify-between text-purple-200/75">
              <span className="inline-flex items-center gap-1.5">
                <Coins className="h-3.5 w-3.5 text-fuchsia-300" /> Available
                Balance
              </span>
              <span className="font-bold text-white">
                {availableVfp.toFixed(2)} VFP
              </span>
            </div>
            <div className="flex items-center justify-between text-purple-200/75">
              <span>Pending Review</span>
              <span className="font-medium text-purple-100">
                {pendingVfp.toFixed(2)} VFP
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-purple-500/15 pt-2.5 text-purple-200/75">
              <span>Selected Tier</span>
              <span className="font-bold text-white">
                {selectedVfp.toFixed(2)} VFP
              </span>
            </div>
            <div className="flex items-center justify-between text-purple-200/75">
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-purple-400" /> NGN Reference
              </span>
              <span className="font-bold text-emerald-300">
                {formatNgn(estimatedNgn)}
              </span>
            </div>
            <div className="flex items-center justify-between text-purple-200/75">
              <span>Fees &amp; FX Rate</span>
              <span className="text-purple-100">Confirmed on review</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-xs text-purple-200/80">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <p>
              Only approved points can be redeemed. Pending review balances are
              locked until approval.
            </p>
          </div>
        </aside>
      </div>

      {/* Recent Redemption Requests */}
      <section className="space-y-3 rounded-2xl border border-purple-500/25 bg-[#110524] p-6">
        <h2 className="text-sm font-bold text-white">
          Recent Redemption Requests
        </h2>

        {recentRedemptions.length === 0 ? (
          <p className="text-xs text-purple-300/60">
            No redemption requests submitted yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-purple-500/20 text-purple-300">
                <tr>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">VFP</th>
                  <th className="py-2 pr-3">Currency</th>
                  <th className="py-2 pr-3">NGN Ref</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentRedemptions.map((r) => (
                  <tr key={r.id} className="border-b border-purple-500/15">
                    <td className="py-2.5 pr-3 text-purple-200/75">
                      {r.createdAt}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-white">
                      {r.vfpAmount.toFixed(2)} VFP
                    </td>
                    <td className="py-2.5 pr-3 text-purple-100">
                      {r.currency}
                    </td>
                    <td className="py-2.5 pr-3 text-purple-100">
                      {formatNgn(r.ngnReferenceAmount)}
                    </td>
                    <td className="py-2.5">
                      <span
                        className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          r.status === "completed" || r.status === "approved"
                            ? "border-emerald-700/60 bg-emerald-950/50 text-emerald-300"
                            : r.status === "rejected"
                              ? "border-rose-700/60 bg-rose-950/50 text-rose-300"
                              : "border-fuchsia-500/35 bg-fuchsia-950/40 text-fuchsia-200"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}