import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type {
  CreatorEligibility,
  MarketplaceCampaign,
  SocialPlatform,
} from "@/components/tasks/TaskMarketplace";
import TaskMarketplaceClient from "@/components/tasks/TaskMarketplaceClient";

export const instant = false;

const SAMPLE_CAMPAIGNS: MarketplaceCampaign[] = [
  {
    id: "camp-1",
    title: "Reaction: Creators Building Side Businesses in Lagos",
    platform: "tiktok",
    taskType: "reaction",
    description:
      "Watch the source clip and record an authentic reaction with commentary on monetization.",
    rewardVfp: 1,
    creatorLimit: 500,
    approvedCount: 120,
    pendingCount: 18,
    activeReservationsCount: 24,
    reservationMinutes: 120,
    deadlineLabel: "Dec 30",
    status: "open",
  },
  {
    id: "camp-2",
    title: "How to Spot Fake Giveaway Links Safely",
    platform: "instagram",
    taskType: "topic",
    description:
      "Create a short Reel explaining 3 practical checks before clicking promo links.",
    rewardVfp: 2,
    creatorLimit: 250,
    approvedCount: 64,
    pendingCount: 9,
    activeReservationsCount: 11,
    reservationMinutes: 120,
    deadlineLabel: "Jan 04",
    status: "open",
  },
  {
    id: "camp-3",
    title: "60-Second Review: Mobile Video Editing Gear",
    platform: "youtube",
    taskType: "topic",
    description:
      "Share an honest Shorts walkthrough of lighting or audio setups for phone creators.",
    rewardVfp: 4,
    creatorLimit: 100,
    approvedCount: 31,
    pendingCount: 6,
    activeReservationsCount: 5,
    reservationMinutes: 120,
    deadlineLabel: "Jan 08",
    status: "open",
  },
];

export default async function TasksPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const serverNowIso = new Date().toISOString();

  const [
    { data: profile },
    { data: socialAccounts },
    { data: dbCampaigns },
    { data: rateSetting },
    { data: userReservations },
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
        "id, title, platform, task_type, description, reward_vfp, creator_limit, approved_count, pending_count, active_reservations_count, reservation_minutes, status, closes_at"
      )
      .order("created_at", { ascending: false })
      .limit(30),
    supabase
      .from("vf_platform_settings")
      .select("value_numeric")
      .eq("key", "vfp_to_ngn_rate")
      .maybeSingle(),
    supabase
      .from("vf_task_reservations")
      .select("id, campaign_id, status, expires_at, reserved_at, submission_url")
      .eq("user_id", user.id)
      .in("status", ["reserved", "submitted"]),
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

  const campaigns: MarketplaceCampaign[] =
    dbCampaigns && dbCampaigns.length > 0
      ? dbCampaigns.map((row) => ({
          id: String(row.id),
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
          deadlineLabel: row.closes_at
            ? new Date(row.closes_at).toLocaleDateString("en-US", {
                month: "short",
                day: "2-digit",
              })
            : "Soon",
          status:
            row.status === "paused" || row.status === "closed"
              ? row.status
              : "open",
        }))
      : SAMPLE_CAMPAIGNS;

  const activeReservations = (userReservations ?? []).map((r) => ({
    id: String(r.id),
    campaignId: String(r.campaign_id),
    status: r.status as "reserved" | "submitted",
    expiresAt: r.expires_at,
    reservedAt: r.reserved_at,
    submissionUrl: r.submission_url,
  }));

  return (
    <TaskMarketplaceClient
      campaigns={campaigns}
      eligibility={eligibility}
      ngnPerVfp={ngnPerVfp}
      serverNowIso={serverNowIso}
      activeReservations={activeReservations}
    />
  );
}