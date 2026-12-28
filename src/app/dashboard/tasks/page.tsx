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
    deadlineLabel: "Open",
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
    deadlineLabel: "Open",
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
    deadlineLabel: "Open",
    status: "open",
  },
];

function isCampaignEligibleForUser(
  row: {
    audience_mode?: string | null;
    combine_rule?: string | null;
    origin_countries?: string[] | null;
    origin_states?: string[] | null;
    residence_countries?: string[] | null;
    residence_states?: string[] | null;
    target_levels?: number[] | null;
    included_user_ids?: string[] | null;
    excluded_user_ids?: string[] | null;
  },
  userId: string,
  creator: {
    countryOfOrigin: string;
    stateOfOrigin: string;
    countryOfResidence: string;
    stateOfResidence: string;
    level: number;
  }
): boolean {
  const excluded = row.excluded_user_ids ?? [];
  if (excluded.includes(userId)) return false;

  const mode = row.audience_mode || "all_users";
  if (mode === "all_users") return true;

  const included = row.included_user_ids ?? [];
  const isExplicitlyIncluded = included.includes(userId);

  const matchesOriginCountry =
    !row.origin_countries?.length ||
    row.origin_countries.includes(creator.countryOfOrigin);
  const matchesOriginState =
    !row.origin_states?.length ||
    row.origin_states.includes(creator.stateOfOrigin);
  const matchesResidenceCountry =
    !row.residence_countries?.length ||
    row.residence_countries.includes(creator.countryOfResidence);
  const matchesResidenceState =
    !row.residence_states?.length ||
    row.residence_states.includes(creator.stateOfResidence);
  const matchesLevel =
    !row.target_levels?.length || row.target_levels.includes(creator.level);

  const matchesFilters =
    matchesOriginCountry &&
    matchesOriginState &&
    matchesResidenceCountry &&
    matchesResidenceState &&
    matchesLevel;

  if (mode === "specific_users") return isExplicitlyIncluded;
  if (mode === "filters") return matchesFilters;
  if (mode === "combined") {
    return row.combine_rule === "include_either"
      ? isExplicitlyIncluded || matchesFilters
      : isExplicitlyIncluded && matchesFilters;
  }

  return true;
}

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
      .select(
        "whatsapp_verified, account_status, country, country_of_origin, state_of_origin, country_of_residence, state_of_residence, level"
      )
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
        "id, title, platform, allowed_platforms, task_type, description, audio_instruction_url, video_instruction_url, reward_vfp, creator_limit, approved_count, pending_count, active_reservations_count, reservation_minutes, reservation_duration_seconds, status, closes_at, audience_mode, combine_rule, origin_countries, origin_states, residence_countries, residence_states, target_levels, included_user_ids, excluded_user_ids"
      )
      .order("created_at", { ascending: false })
      .limit(50),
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

  const creatorMeta = {
    countryOfOrigin: profile?.country_of_origin ?? "",
    stateOfOrigin: profile?.state_of_origin ?? "",
    countryOfResidence: profile?.country_of_residence ?? profile?.country ?? "",
    stateOfResidence: profile?.state_of_residence ?? "",
    level: Number(profile?.level ?? 1),
  };

  const reservedCampaignIds = new Set(
    (userReservations ?? []).map((r) => String(r.campaign_id))
  );

  const campaigns: MarketplaceCampaign[] =
    dbCampaigns && dbCampaigns.length > 0
      ? dbCampaigns
          .filter((row) => isCampaignEligibleForUser(row, user.id, creatorMeta))
          .map((row) => {
            const primaryPlatform =
              (row.platform as SocialPlatform) ||
              ((row.allowed_platforms as SocialPlatform[] | null)?.[0] ??
                "tiktok");
            const durationMins = row.reservation_duration_seconds
              ? Math.max(
                  1,
                  Math.round(Number(row.reservation_duration_seconds) / 60)
                )
              : Number(row.reservation_minutes ?? 120);

            return {
              id: String(row.id),
              title: row.title,
              platform: primaryPlatform,
              taskType: row.task_type === "reaction" ? "reaction" : "topic",
              description: row.description ?? "",
              audioInstructionUrl: row.audio_instruction_url ?? null,
              videoInstructionUrl: row.video_instruction_url ?? null,
              rewardVfp: Number(row.reward_vfp ?? 0),
              creatorLimit: Number(row.creator_limit ?? 0),
              approvedCount: Number(row.approved_count ?? 0),
              pendingCount: Number(row.pending_count ?? 0),
              activeReservationsCount: Number(
                row.active_reservations_count ?? 0
              ),
              reservationMinutes: durationMins,
              deadlineLabel: row.closes_at
                ? new Date(row.closes_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "2-digit",
                  })
                : "Open",
              status:
                row.status === "paused" || row.status === "closed"
                  ? row.status
                  : "open",
              alreadyParticipated: reservedCampaignIds.has(String(row.id)),
            };
          })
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