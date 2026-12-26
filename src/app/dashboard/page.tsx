import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TaskMarketplaceClient from "@/components/tasks/TaskMarketplaceClient";
import type {
  CreatorEligibility,
  MarketplaceCampaign,
  SocialPlatform,
} from "@/components/tasks/TaskMarketplace";

export const instant = false;
function formatDeadline(expiresAt: string | null | undefined): string {
  if (!expiresAt) return "No deadline";
  const date = new Date(expiresAt);
  if (Number.isNaN(date.getTime())) return "No deadline";
  return new Intl.DateTimeFormat("en-NG", {
    month: "short",
    day: "numeric",
  }).format(date);
}

export default async function TasksPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [
    { data: profile },
    { data: socialAccounts },
    { data: dbCampaigns },
    { data: reservations },
    { data: rateSetting },
  ] = await Promise.all([
    supabase
      .from("vf_profiles")
      .select("whatsapp_verified, account_status")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("vf_social_accounts")
      .select("platform, status")
      .eq("user_id", user.id)
      .eq("status", "verified"),
    supabase
      .from("vf_campaigns")
      .select(
        "id, title, platform, task_type, description, reward_vfp, creator_limit, approved_count, pending_count, active_reservations_count, reservation_minutes, ends_at, status"
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("vf_task_reservations")
      .select("campaign_id, status, expires_at")
      .eq("user_id", user.id)
      .in("status", ["active", "submitted"]),
    supabase
      .from("vf_platform_settings")
      .select("value_numeric")
      .eq("key", "vfp_to_ngn_rate")
      .maybeSingle(),
  ]);

  const ngnPerVfp = Number(rateSetting?.value_numeric ?? 50);

  const verifiedPlatforms = (socialAccounts ?? [])
    .map((row) => row.platform as SocialPlatform)
    .filter(Boolean);

  const eligibility: CreatorEligibility = {
    whatsappVerified: Boolean(profile?.whatsapp_verified),
    verifiedPlatforms,
    accountStatus:
      profile?.account_status === "suspended" ? "suspended" : "active",
  };

  const reservationByCampaign = new Map<
    string,
    { status: string; expires_at: string | null }
  >();
  for (const r of reservations ?? []) {
    reservationByCampaign.set(String(r.campaign_id), {
      status: r.status,
      expires_at: r.expires_at,
    });
  }

  const campaigns: MarketplaceCampaign[] = (dbCampaigns ?? []).map((row) => {
    const id = String(row.id);
    const res = reservationByCampaign.get(id);
    const isActiveReservation =
      res?.status === "active" &&
      (!res.expires_at || new Date(res.expires_at).getTime() > Date.now());

    return {
      id,
      title: row.title,
      platform: row.platform as SocialPlatform,
      taskType: row.task_type === "reaction" ? "reaction" : "topic",
      description: row.description ?? "",
      rewardVfp: Number(row.reward_vfp ?? 0),
      creatorLimit: Number(row.creator_limit ?? 0),
      approvedCount: Number(row.approved_count ?? 0),
      pendingCount: Number(row.pending_count ?? 0),
      activeReservationsCount: Number(row.active_reservations_count ?? 0),
      reservationMinutes: Number(row.reservation_minutes ?? 120),
      deadlineLabel: formatDeadline(row.ends_at),
      status:
        row.status === "paused" || row.status === "closed"
          ? row.status
          : "open",
      alreadyParticipated: res?.status === "submitted" || isActiveReservation,
    };
  });

  return (
    <TaskMarketplaceClient
      campaigns={campaigns}
      eligibility={eligibility}
      ngnPerVfp={ngnPerVfp}
    />
  );
}