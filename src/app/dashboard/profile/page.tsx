import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Globe,
  Lock,
  Mail,
  MessageSquareCheck,
  ShieldCheck,
  User,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

type ProfileRow = {
  id: string;
  member_id: string | null;
  email: string | null;
  full_name: string | null;
  username: string | null;
  country: string | null;
  region: string | null;
  whatsapp_number: string | null;
  account_status: string | null;
  whatsapp_verified: boolean | null;
  social_verified: boolean | null;
  created_at: string | null;
};

type BalanceRow = {
  lifetime_earned_vfp: number | string | null;
};

function getInitials(name: string | null | undefined, username: string | null | undefined) {
  const source = (name || username || "VF").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatVfp(value: number | string | null | undefined) {
  const num = typeof value === "string" ? Number(value) : value;
  if (typeof num !== "number" || Number.isNaN(num)) return "0.00";
  return num.toFixed(2);
}

export default async function ProfilePage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const [{ data: profileData }, { data: balanceData }] = await Promise.all([
    supabase
      .from("vf_profiles")
      .select(
        "id, member_id, email, full_name, username, country, region, whatsapp_number, account_status, whatsapp_verified, social_verified, created_at"
      )
      .eq("id", user.id)
      .maybeSingle<ProfileRow>(),
    supabase
      .from("vf_points_balances")
      .select("lifetime_earned_vfp")
      .eq("user_id", user.id)
      .maybeSingle<BalanceRow>(),
  ]);

  const fullName = profileData?.full_name || "VidFunds Creator";
  const username = profileData?.username || "creator";
  const country = profileData?.country || "Nigeria";
  const region = profileData?.region;
  const locationLabel = region ? `${country} • ${region}` : country;
  const email = profileData?.email || user.email || "Private to account owner";
  const whatsappNumber = profileData?.whatsapp_number || "Not added yet";
  const memberId = profileData?.member_id || "Pending assignment";
  const whatsappVerified = Boolean(profileData?.whatsapp_verified);
  const socialVerified = Boolean(profileData?.social_verified);
  const accountStatus = profileData?.account_status || "active";
  const lifetimeEarnedVfp = formatVfp(balanceData?.lifetime_earned_vfp);

  const infoItems = [
    { label: "Full Name", value: fullName, icon: User },
    { label: "Email Address", value: email, icon: Mail },
    { label: "Country / Region", value: region ? `${country}, ${region}` : country, icon: Globe },
    {
      label: "WhatsApp Number",
      value: whatsappVerified ? `${whatsappNumber} (Verified)` : whatsappNumber,
      icon: MessageSquareCheck,
    },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 border-b border-zinc-900 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            My Profile
          </h1>
          <p className="text-xs text-zinc-400">
            Manage your creator details and view your private account information.
          </p>
        </div>
        <Link
          href="/dashboard/settings"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:border-purple-500/50"
        >
          Edit in Settings
        </Link>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-5 rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-6 lg:col-span-8">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-xl font-extrabold text-white shadow-lg shadow-purple-600/25">
              {getInitials(fullName, username)}
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{fullName}</h2>
              <p className="text-xs text-zinc-400">
                @{username} • {locationLabel}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {whatsappVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> WhatsApp Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                    <Clock className="h-3 w-3" /> WhatsApp Pending
                  </span>
                )}
                {socialVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> Socials Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-2.5 py-0.5 text-[10px] font-bold text-zinc-300">
                    <ShieldCheck className="h-3 w-3" /> Socials Not Verified
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-3 border-t border-zinc-800/80 pt-5 sm:grid-cols-2">
            {infoItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4"
                >
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    <Icon className="h-3.5 w-3.5 text-purple-400" />
                    <span>{item.label}</span>
                  </div>
                  <p className="mt-1.5 break-all text-sm font-semibold text-zinc-200">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <aside className="space-y-4 rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-6 lg:col-span-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-white">Private Member ID</h2>
              <p className="text-[11px] text-zinc-400">
                Visible only to you &amp; authorized staff
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 font-mono text-sm font-bold text-purple-300">
            {memberId}
          </div>

          <div className="space-y-2 border-t border-zinc-800/80 pt-4 text-xs text-zinc-400">
            <div className="flex items-center justify-between">
              <span>Approved Tasks</span>
              <span className="font-bold text-white">0</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Lifetime Earned</span>
              <span className="font-bold text-purple-300">{lifetimeEarnedVfp} VFP</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Account Status</span>
              <span className="inline-flex items-center gap-1 font-bold capitalize text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" /> {accountStatus}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}