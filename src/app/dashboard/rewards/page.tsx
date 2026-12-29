import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowRight, Award, Clock, Coins, History, Wallet } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getLevelProgress } from "@/lib/levels";

export const instant = false;

const DEFAULT_VFP_TO_NGN_RATE = 50;

function formatNgn(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

function toSafeNumber(value: unknown) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

type LedgerEntry = {
  id: string;
  date: string;
  rawDate: number;
  type: "earning" | "redemption";
  label: string;
  vfpAmount: number;
  status: string;
};

export default async function RewardsPage() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [
    { data: profile },
    { data: balance },
    { data: rateSetting },
    { data: redemptions },
    { data: submissions },
  ] = await Promise.all([
    supabase
      .from("vf_profiles")
      .select("level, approved_videos_count")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("vf_points_balances")
      .select("available_vfp, pending_vfp, lifetime_earned_vfp")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("vf_platform_settings")
      .select("value_numeric")
      .eq("key", "vfp_to_ngn_rate")
      .maybeSingle(),
    supabase
      .from("vf_redemptions")
      .select("id, vfp_amount, currency, status, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("vf_submissions")
      .select("id, reward_vfp, status, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const vfpToNgnRate =
    rateSetting?.value_numeric !== undefined && rateSetting?.value_numeric !== null
      ? toSafeNumber(rateSetting.value_numeric) || DEFAULT_VFP_TO_NGN_RATE
      : DEFAULT_VFP_TO_NGN_RATE;

  const availableVfp = toSafeNumber(balance?.available_vfp);
  const pendingVfp = toSafeNumber(balance?.pending_vfp);
  const lifetimeEarnedVfp = toSafeNumber(balance?.lifetime_earned_vfp);

  const totalRedeemedVfp = (redemptions ?? [])
    .filter((r) => r.status === "completed" || r.status === "approved")
    .reduce((sum, r) => sum + toSafeNumber(r.vfp_amount), 0);

  const progress = getLevelProgress(Number(profile?.approved_videos_count ?? 0));

  const ledgerEntries: LedgerEntry[] = [
    ...(submissions ?? []).map((s) => ({
      id: `sub-${s.id}`,
      rawDate: s.created_at ? new Date(s.created_at).getTime() : 0,
      date: s.created_at
        ? new Date(s.created_at).toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
          })
        : "—",
      type: "earning" as const,
      label: "Video Submission Reward",
      vfpAmount: toSafeNumber(s.reward_vfp),
      status: s.status || "pending",
    })),
    ...(redemptions ?? []).map((r) => ({
      id: `red-${r.id}`,
      rawDate: r.created_at ? new Date(r.created_at).getTime() : 0,
      date: r.created_at
        ? new Date(r.created_at).toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
          })
        : "—",
      type: "redemption" as const,
      label: `Redemption (${r.currency || "NGN"})`,
      vfpAmount: toSafeNumber(r.vfp_amount),
      status: r.status || "pending",
    })),
  ].sort((a, b) => b.rawDate - a.rawDate);

  const cards = [
    {
      label: "Available VFP",
      value: `${availableVfp.toFixed(2)} VFP`,
      sub: `${formatNgn(availableVfp * vfpToNgnRate)} reference`,
      icon: Coins,
    },
    {
      label: "Pending Review",
      value: `${pendingVfp.toFixed(2)} VFP`,
      sub: "Not redeemable until approved",
      icon: Clock,
    },
    {
      label: "Lifetime Earned",
      value: `${lifetimeEarnedVfp.toFixed(2)} VFP`,
      sub: `${formatNgn(lifetimeEarnedVfp * vfpToNgnRate)} reference`,
      icon: History,
    },
    {
      label: "Total Redeemed",
      value: `${totalRedeemedVfp.toFixed(2)} VFP`,
      sub: "Approved & completed payouts",
      icon: Wallet,
    },
  ];

  return (
    <div className="space-y-6 text-purple-50">
      <header className="flex flex-col justify-between gap-3 border-b border-purple-500/20 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            My Rewards (VFP)
          </h1>
          <p className="text-xs text-purple-200/80">
            Track your VidFunds Points balances, NGN reference value (1 VFP = ₦
            {vfpToNgnRate}), and ledger activity.
          </p>
        </div>

        <Link
          href="/dashboard/redeem"
          className="inline-flex w-fit items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-purple-900/40 transition hover:from-purple-500 hover:to-fuchsia-500"
        >
          <Wallet className="h-3.5 w-3.5" />
          <span>Redeem Points</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-purple-500/25 bg-[#110524] p-5 transition hover:border-fuchsia-500/40"
            >
              <div className="flex items-center justify-between text-xs text-purple-300/80">
                <span className="font-medium">{card.label}</span>
                <Icon className="h-4 w-4 text-fuchsia-300" />
              </div>
              <p className="mt-4 text-2xl font-bold text-white">
                {card.value}
              </p>
              <p className="mt-1 text-[11px] text-purple-200/65">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Level Progress */}
      <div className="rounded-2xl border border-purple-500/25 bg-[#110524] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-2 font-bold text-white">
            <Award className="h-4 w-4 text-fuchsia-300" />
            Creator Level {progress.level}
          </span>
          <span className="text-purple-200/80">
            {progress.current.toLocaleString()} /{" "}
            {progress.nextThreshold.toLocaleString()} approved videos
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#090214]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-fuchsia-500 transition-all duration-500"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
        <p className="mt-2 text-[11px] text-purple-300/70">
          {progress.level >= 6
            ? "Maximum tier reached (Level 6)."
            : `${(progress.nextThreshold - progress.current).toLocaleString()} more approved videos to reach Level ${progress.level + 1}.`}
        </p>
      </div>

      <div className="rounded-2xl border border-purple-500/25 bg-[#110524] p-6">
        <div className="flex items-center justify-between border-b border-purple-500/20 pb-4">
          <div>
            <h2 className="text-sm font-bold text-white">
              Ledger &amp; Transaction History
            </h2>
            <p className="text-xs text-purple-200/80">
              Earnings from submissions and payout redemption requests.
            </p>
          </div>
          <span className="rounded-lg border border-purple-500/30 bg-[#090214] px-2.5 py-1 text-[11px] font-medium text-purple-200">
            {ledgerEntries.length}{" "}
            {ledgerEntries.length === 1 ? "Entry" : "Entries"}
          </span>
        </div>

        {ledgerEntries.length === 0 ? (
          <div className="py-12 text-center text-xs text-purple-300/60">
            No VFP ledger entries recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto pt-3">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-purple-500/20 text-purple-300">
                <tr>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Activity</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {ledgerEntries.map((entry) => (
                  <tr key={entry.id} className="border-b border-purple-500/15">
                    <td className="py-2.5 pr-3 text-purple-200/75">
                      {entry.date}
                    </td>
                    <td className="py-2.5 pr-3 font-medium text-purple-100">
                      {entry.label}
                    </td>
                    <td
                      className={`py-2.5 pr-3 font-semibold ${
                        entry.type === "redemption"
                          ? "text-purple-200/80"
                          : "text-emerald-300"
                      }`}
                    >
                      {entry.type === "redemption" ? "-" : "+"}
                      {entry.vfpAmount.toFixed(2)} VFP
                    </td>
                    <td className="py-2.5">
                      <span
                        className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          entry.status === "approved" ||
                          entry.status === "completed"
                            ? "border-emerald-700/60 bg-emerald-950/50 text-emerald-300"
                            : entry.status === "rejected"
                              ? "border-rose-700/60 bg-rose-950/50 text-rose-300"
                              : "border-fuchsia-500/35 bg-fuchsia-950/40 text-fuchsia-200"
                        }`}
                      >
                        {entry.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}