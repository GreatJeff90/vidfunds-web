import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Coins,
  FileSearch,
  Link2,
  Lock,
  MessageSquareCheck,
  Search,
  ShieldCheck,
  Sparkles,
  User,
  Wallet,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

const DEFAULT_VFP_TO_NGN_RATE = 50;

function formatNgnReference(vfp: number, rate: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(vfp * rate);
}

function toSafeNumber(value: unknown) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

export const instant = false;

export default async function DashboardPage() {
  // Opt into dynamic request-time rendering before Supabase reads cookies/Date.now()
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const nowIso = new Date().toISOString();

  const [
    { data: profile, error: profileError },
    { data: balance, error: balanceError },
    { data: rateSetting, error: rateError },
    { count: verifiedSocialCount, error: socialError },
    { count: availableTasksCount, error: campaignsError },
    { count: activeReservationsCount, error: reservationsError },
    { count: pendingReviewCount, error: pendingError },
    { count: approvedSubmissionsCount, error: approvedError },
    { count: rejectedSubmissionsCount, error: rejectedError },
    { count: completedRedemptionsCount, error: redemptionsError },
  ] = await Promise.all([
    supabase
      .from("vf_profiles")
      .select(
        "member_id, full_name, username, avatar_url, country, whatsapp_number, account_status, whatsapp_verified, social_verified"
      )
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
      .from("vf_social_accounts")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "verified"),
    supabase
      .from("vf_campaigns")
      .select("id", { count: "exact", head: true })
      .eq("status", "open"),
    supabase
      .from("vf_task_reservations")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "active")
      .gt("expires_at", nowIso),
    supabase
      .from("vf_submissions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "pending"),
    supabase
      .from("vf_submissions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "approved"),
    supabase
      .from("vf_submissions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "rejected"),
    supabase
      .from("vf_redemptions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "completed"),
  ]);

  if (profileError) console.error("Dashboard profile fetch failed:", profileError.message);
  if (balanceError) console.error("Dashboard balance fetch failed:", balanceError.message);
  if (rateError) console.error("Dashboard rate fetch failed:", rateError.message);
  if (socialError) console.error("Dashboard social count failed:", socialError.message);
  if (campaignsError) console.error("Dashboard campaigns count failed:", campaignsError.message);
  if (reservationsError) console.error("Dashboard reservations count failed:", reservationsError.message);
  if (pendingError) console.error("Dashboard pending count failed:", pendingError.message);
  if (approvedError) console.error("Dashboard approved count failed:", approvedError.message);
  if (rejectedError) console.error("Dashboard rejected count failed:", rejectedError.message);
  if (redemptionsError) console.error("Dashboard redemptions count failed:", redemptionsError.message);

  const vfpToNgnRate =
    rateSetting?.value_numeric !== undefined && rateSetting?.value_numeric !== null
      ? toSafeNumber(rateSetting.value_numeric) || DEFAULT_VFP_TO_NGN_RATE
      : DEFAULT_VFP_TO_NGN_RATE;

  const fullName =
    profile?.full_name ||
    (user.user_metadata?.full_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Creator";
  const username =
    profile?.username ||
    (user.user_metadata?.username as string | undefined) ||
    user.email?.split("@")[0] ||
    "creator";
  const avatarUrl = profile?.avatar_url || "";
  const memberId =
    profile?.member_id || `VF-${user.id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
  const country =
    profile?.country ||
    (user.user_metadata?.country as string | undefined) ||
    "";
  const accountStatus = (profile?.account_status || "active").toLowerCase();
  const isAccountRestricted =
    accountStatus !== "active" && accountStatus !== "verified";

  const whatsappVerified = Boolean(profile?.whatsapp_verified);
  const socialVerified =
    Boolean(profile?.social_verified) || (verifiedSocialCount ?? 0) > 0;
  const readyToEarn =
    !isAccountRestricted && whatsappVerified && socialVerified;

  const availableVfp = toSafeNumber(balance?.available_vfp);
  const pendingVfp = toSafeNumber(balance?.pending_vfp);
  const lifetimeEarnedVfp = toSafeNumber(balance?.lifetime_earned_vfp);

  const initials =
    fullName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((part: string) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "VF";

  const checklist = [
    {
      title: "Account Created",
      description: country
        ? `Registered in ${country}. Task access unlocks once verification finishes.`
        : "Account active. Task access unlocks once verification finishes.",
      done: true,
      href: "/dashboard/profile",
      actionLabel: "View Profile",
      icon: CheckCircle2,
    },
    {
      title: "WhatsApp Verification",
      description: whatsappVerified
        ? "WhatsApp number verified for account security and support."
        : "Verify your WhatsApp phone number first before connecting social accounts.",
      done: whatsappVerified,
      href: "/dashboard/verify-whatsapp",
      actionLabel: whatsappVerified ? "Verified" : "Verify WhatsApp",
      icon: MessageSquareCheck,
    },
    {
      title: "Social Media Verification",
      description: socialVerified
        ? "At least one supported platform is verified."
        : "Connect and verify TikTok, Instagram, YouTube, Facebook, or X.",
      done: socialVerified,
      href: "/dashboard/platforms",
      actionLabel: socialVerified ? "Manage Platforms" : "Connect Platforms",
      icon: Link2,
    },
    {
      title: "Task Access Unlocked",
      description: readyToEarn
        ? "Eligible for paid video assignments (2-hr) and evidence tasks (1-hr)."
        : "Complete WhatsApp and social verification to unlock paid assignments.",
      done: readyToEarn,
      href: "/dashboard/tasks",
      actionLabel: readyToEarn ? "Find Tasks" : "Check Eligibility",
      icon: Sparkles,
    },
  ];

  const completedSteps = checklist.filter((step) => step.done).length;
  const progressDegrees = Math.min(
    360,
    Math.max(0, (completedSteps / checklist.length) * 360)
  );

  const quickActions = [
    {
      label: "Find Tasks",
      href: "/dashboard/tasks",
      icon: Search,
      primary: true,
    },
    {
      label: "Redeem Points",
      href: "/dashboard/redeem",
      icon: Wallet,
      primary: false,
    },
    {
      label: "My Platforms",
      href: "/dashboard/platforms",
      icon: Link2,
      primary: false,
    },
    {
      label: "Evidence Tasks",
      href: "/dashboard/evidence-tasks",
      icon: FileSearch,
      primary: false,
    },
  ];

  return (
    <div className="space-y-7">
      {/* TOP BAR */}
      <header className="flex flex-col justify-between gap-4 border-b border-zinc-900 pb-6 md:flex-row md:items-center">
        <div className="flex items-center gap-3.5">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={fullName}
              className="h-11 w-11 shrink-0 rounded-full border border-purple-500/40 object-cover"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-sm font-extrabold text-white shadow-lg shadow-purple-600/25">
              {initials}
            </div>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                Greetings, {fullName.split(" ")[0]}!
              </h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  isAccountRestricted
                    ? "border border-red-500/30 bg-red-500/10 text-red-300"
                    : readyToEarn
                      ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                      : "border border-amber-500/30 bg-amber-500/10 text-amber-300"
                }`}
              >
                {isAccountRestricted
                  ? accountStatus
                  : readyToEarn
                    ? "Verified"
                    : "Pending"}
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              @{username}
              {country ? ` • ${country}` : ""} • 1 VFP = ₦{vfpToNgnRate} Reference
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/dashboard/tasks"
            className="flex items-center gap-2.5 rounded-full border border-zinc-800 bg-zinc-900/90 px-4 py-2 text-xs text-zinc-400 transition hover:border-purple-500/50 hover:text-white sm:w-56"
          >
            <Search className="h-3.5 w-3.5 text-purple-400" />
            <span>Search video tasks...</span>
          </Link>

          <Link
            href="/dashboard/profile"
            className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:border-purple-500/50"
          >
            <User className="h-3.5 w-3.5 text-purple-400" />
            <span>My account</span>
          </Link>
        </div>
      </header>

      {/* Account Restriction Banner */}
      {isAccountRestricted && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs leading-relaxed text-red-200 sm:text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <div>
            <p className="font-bold text-red-100">
              Account Status: {accountStatus}
            </p>
            <p className="mt-0.5 text-red-200/85">
              Task reservations and withdrawals are currently restricted. Contact
              support via{" "}
              <Link href="/help" className="underline hover:text-white">
                Help &amp; Support
              </Link>{" "}
              for assistance.
            </p>
          </div>
        </div>
      )}

      {/* Verification Alert Banner when locked */}
      {!isAccountRestricted && !readyToEarn && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200 sm:flex-row sm:items-center sm:text-sm">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <p className="font-bold text-amber-100">
                Task Access Locked ({availableVfp.toFixed(2)} VFP)
              </p>
              <p className="mt-0.5 text-amber-200/85">
                Verify your WhatsApp number and at least one supported social
                platform (TikTok, Instagram, YouTube, Facebook, or X) to unlock
                paid tasks.
              </p>
            </div>
          </div>

          <Link
            href={
              !whatsappVerified
                ? "/dashboard/verify-whatsapp"
                : "/dashboard/platforms"
            }
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-400/20 px-4 py-2 text-xs font-bold text-amber-100 transition hover:bg-amber-400/30"
          >
            <span>
              {!whatsappVerified ? "Verify WhatsApp" : "Connect Platforms"}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* MAIN SPLIT WORKSPACE GRID */}
      <div className="grid gap-7 xl:grid-cols-12">
        {/* LEFT COLUMN */}
        <div className="space-y-7 xl:col-span-8">
          {/* Dual Cards Row */}
          <div>
            <div className="mb-3.5 flex items-center justify-between">
              <h2 className="text-sm font-bold tracking-wide text-zinc-300">
                Points &amp; Rewards
              </h2>
              <Link
                href="/dashboard/rewards"
                className="text-xs font-semibold text-purple-400 hover:text-purple-300"
              >
                See all
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* Left Primary Card: Available VFP */}
              <div className="relative overflow-hidden rounded-3xl border border-purple-500/30 bg-gradient-to-br from-purple-900/70 via-zinc-900 to-indigo-950 p-6 text-white shadow-xl shadow-purple-950/30">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-purple-200">
                    Available Points
                  </span>
                  <Coins className="h-4 w-4 text-purple-300" />
                </div>

                <p className="mt-5 text-3xl font-extrabold tracking-tight text-white">
                  {availableVfp.toFixed(2)}{" "}
                  <span className="text-base font-bold text-purple-300">
                    VFP
                  </span>
                </p>

                <div className="mt-6 flex items-end justify-between border-t border-white/10 pt-3.5">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-400">
                      NGN Reference
                    </p>
                    <p className="text-sm font-bold text-white">
                      {formatNgnReference(availableVfp, vfpToNgnRate)}
                    </p>
                  </div>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-purple-200">
                    VFP WALLET
                  </span>
                </div>
              </div>

              {/* Right Secondary Card: Pending & Lifetime VFP */}
              <div className="flex flex-col justify-between rounded-3xl border border-zinc-800/90 bg-zinc-900/80 p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-400">
                    Pending Review
                  </span>
                  <Clock className="h-4 w-4 text-purple-400" />
                </div>

                <p className="mt-5 text-3xl font-extrabold tracking-tight text-white">
                  {pendingVfp.toFixed(2)}{" "}
                  <span className="text-base font-bold text-zinc-400">VFP</span>
                </p>

                <div className="mt-6 flex items-end justify-between border-t border-zinc-800 pt-3.5">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                      Lifetime Earned
                    </p>
                    <p className="text-sm font-bold text-zinc-200">
                      {lifetimeEarnedVfp.toFixed(2)} VFP (
                      {formatNgnReference(lifetimeEarnedVfp, vfpToNgnRate)})
                    </p>
                  </div>
                  <span className="h-3 w-3 rounded-full bg-gradient-to-r from-purple-400 to-indigo-500" />
                </div>
              </div>
            </div>
          </div>

          {/* 4 Quick Action Pills Row */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  href={action.href}
                  className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-bold transition-all ${
                    action.primary
                      ? "bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 text-white shadow-lg shadow-purple-600/25 hover:brightness-110"
                      : "border border-zinc-800 bg-zinc-900/80 text-zinc-200 hover:border-purple-500/40 hover:text-white"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      action.primary
                        ? "bg-white/20 text-white"
                        : "bg-zinc-950 text-purple-400"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate">{action.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Onboarding Checklist Rows */}
          <div>
            <div className="mb-3.5 flex items-center justify-between">
              <h2 className="text-sm font-bold tracking-wide text-zinc-300">
                Onboarding &amp; Verification Checklist
              </h2>
              <span className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-[11px] font-bold text-purple-300">
                {completedSteps} / {checklist.length} Done
              </span>
            </div>

            <div className="space-y-2.5">
              {checklist.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/60 px-4 py-3.5 transition hover:border-purple-500/35 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          step.done
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-purple-500/15 text-purple-400"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-white">
                          {step.title}
                        </p>
                        <p className="text-xs text-zinc-400">
                          {step.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          step.done
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-amber-500/10 text-amber-300"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            step.done ? "bg-emerald-400" : "bg-amber-400"
                          }`}
                        />
                        {step.done ? "Completed" : "Pending"}
                      </span>

                      <Link
                        href={step.href}
                        className="inline-flex items-center gap-1 text-xs font-bold text-purple-400 hover:text-purple-300"
                      >
                        <span>{step.actionLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-6 xl:col-span-4">
          <div className="rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">Creator Overview</h2>
              <span className="rounded-full border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-[11px] font-medium text-zinc-400">
                All Time
              </span>
            </div>

            {/* Donut Progress Ring */}
            <div className="my-6 flex justify-center">
              <div className="relative flex h-40 w-40 items-center justify-center rounded-full bg-zinc-950 p-3 shadow-inner">
                <div
                  className="flex h-full w-full items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(#8b5cf6 ${progressDegrees}deg, #27272a 0deg)`,
                  }}
                >
                  <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-zinc-950 text-center">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                      Lifetime VFP
                    </span>
                    <span className="mt-0.5 text-lg font-extrabold text-white">
                      {lifetimeEarnedVfp.toFixed(2)}
                    </span>
                    <span className="text-[10px] font-semibold text-purple-400">
                      {formatNgnReference(lifetimeEarnedVfp, vfpToNgnRate)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Activity Metrics List */}
            <div className="space-y-3 border-t border-zinc-800/80 pt-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-500/15 text-purple-400">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">
                      Available Tasks
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      TT • IG • YT • FB • X
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-white">
                  {availableTasksCount ?? 0}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-400">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">
                      Active / Pending Review
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      2-hr video • 1-hr evidence
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-white">
                  {activeReservationsCount ?? 0} / {pendingReviewCount ?? 0}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">
                      Approved / Rejected
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Reviewed submissions
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-white">
                  {approvedSubmissionsCount ?? 0} / {rejectedSubmissionsCount ?? 0}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-zinc-300">
                    <Wallet className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">
                      Completed Redemptions
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      1 VFP = ₦{vfpToNgnRate} reference
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-white">
                  {completedRedemptionsCount ?? 0}
                </span>
              </div>
            </div>
          </div>

          {/* Private Member ID Card */}
          <div className="rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white">
                <Lock className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-white">
                  Private Account Information
                </p>
                <p className="text-[11px] text-zinc-400">
                  Visible only to you &amp; authorized staff
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Member ID
              </span>
              <span className="font-mono text-xs font-bold text-purple-300">
                {memberId}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}