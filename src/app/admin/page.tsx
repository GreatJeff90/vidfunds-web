import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  canAccessSection,
  formatRoleLabel,
  isAnyStaff,
  normalizeRole,
} from "@/lib/auth/roles";
import SuperAdminDeckClient, {
  type SuperAdminUserRow,
} from "./SuperAdminDeckClient";

export const instant = false;

export default async function AdminOverviewPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: selfProfile } = await supabase
    .from("vf_profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const actorRole = normalizeRole(selfProfile?.role);
  if (!isAnyStaff(actorRole)) {
    redirect("/dashboard");
  }

  const [
    { count: pendingVerificationsCount },
    { count: openCampaignsCount },
    { count: activeReservationsCount },
    { data: users },
  ] = await Promise.all([
    supabase
      .from("vf_profiles")
      .select("id", { count: "exact", head: true })
      .eq("account_verified", false),
    supabase
      .from("vf_campaigns")
      .select("id", { count: "exact", head: true })
      .eq("status", "open"),
    supabase
      .from("vf_task_reservations")
      .select("id", { count: "exact", head: true })
      .eq("status", "reserved"),
    canAccessSection(actorRole, "team")
      ? supabase
          .from("vf_profiles")
          .select(
            "id, member_id, username, full_name, role, account_status, level, approved_videos_count, country_of_origin, state_of_origin, country_of_residence, state_of_residence"
          )
          .order("created_at", { ascending: false })
          .limit(500)
      : Promise.resolve({ data: [] }),
  ]);

  const superAdminUsers: SuperAdminUserRow[] = (users ?? []).map((u) => {
    const status =
      u.account_status === "pending" || u.account_status === "suspended"
        ? u.account_status
        : "active";

    return {
      id: String(u.id),
      memberId:
        u.member_id ||
        `VF-${String(u.id).replace(/-/g, "").slice(0, 8).toUpperCase()}`,
      fullName: u.full_name ?? "",
      username: u.username ?? "",
      role: normalizeRole(u.role),
      accountStatus: status,
      level: Number(u.level ?? 1),
      approvedVideosCount: Number(u.approved_videos_count ?? 0),
      countryOfOrigin: u.country_of_origin ?? "",
      stateOfOrigin: u.state_of_origin ?? "",
      countryOfResidence: u.country_of_residence ?? "",
      stateOfResidence: u.state_of_residence ?? "",
    };
  });

  const quickLinks = [
    {
      key: "verifications" as const,
      title: "Account Verifications",
      desc: "Approve WhatsApp & social handles to unlock tasks.",
      href: "/admin/verifications",
      stat: `${pendingVerificationsCount ?? 0} pending`,
    },
    {
      key: "campaigns" as const,
      title: "Campaign Builder",
      desc: "Create campaigns, voice/video instructions & targeting.",
      href: "/admin/campaigns",
      stat: `${openCampaignsCount ?? 0} open`,
    },
    {
      key: "reviews" as const,
      title: "Video Reviews",
      desc: "Inspect, approve, or flag submitted creator videos.",
      href: "/admin/reviews",
      stat: `${activeReservationsCount ?? 0} reserved`,
    },
    {
      key: "payouts" as const,
      title: "Payout Agents",
      desc: "Claim, process, and complete withdrawal requests.",
      href: "/admin/payouts",
      stat: "Queue",
    },
    {
      key: "support" as const,
      title: "Support Desk",
      desc: "Answer creator tickets & manage FAQ responses.",
      href: "/admin/support",
      stat: "Tickets",
    },
    {
      key: "team" as const,
      title: "Staff & Roles",
      desc: "Assign staff roles across your admin logins.",
      href: "/admin/team",
      stat: `${superAdminUsers.length} users`,
    },
  ].filter((item) => canAccessSection(actorRole, item.key));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Admin Overview</h1>
          <p className="text-xs text-purple-200/80">
            Signed in as {formatRoleLabel(actorRole)}.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {quickLinks.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-2xl border border-purple-500/25 bg-[#110524] p-4 transition hover:border-fuchsia-400/60"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-white">{card.title}</p>
              <span className="rounded-lg bg-purple-950 px-2 py-0.5 text-[11px] font-semibold text-purple-200">
                {card.stat}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-zinc-400">{card.desc}</p>
          </Link>
        ))}
      </div>

      {canAccessSection(actorRole, "team") && (
        <SuperAdminDeckClient actorRole={actorRole} users={superAdminUsers} />
      )}
    </div>
  );
}