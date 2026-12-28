import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type {
  CreatorEligibility,
  MarketplaceCampaign,
  SocialPlatform,
  TargetGender,
} from "@/components/tasks/TaskMarketplace";
import TaskMarketplaceClient from "@/components/tasks/TaskMarketplaceClient";

export const instant = false;

function isCampaignEligibleForUser(
  row: {
    audience_mode?: string | null;
    combine_rule?: string | null;
    origin_countries?: string[] | null;
    origin_states?: string[] | null;
    residence_countries?: string[] | null;
    residence_states?: string[] | null;
    target_levels?: number[] | null;
    target_genders?: string[] | null;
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
    gender: string;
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
  const matchesGender =
    !row.target_genders?.length ||
    row.target_genders.includes(creator.gender);

  const matchesFilters =
    matchesOriginCountry &&
    matchesOriginState &&
    matchesResidenceCountry &&
    matchesResidenceState &&
    matchesLevel &&
    matchesGender;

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
        "whatsapp_verified, account_status, country, country_of_origin, state_of_origin, country_of_residence, state_of_residence, level, gender"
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
        "id, title, platform, allowed_platforms, task_type, description, audio_instruction_url, video_instruction_url, reward_vfp, creator_limit, approved_count, pending_count, active_reservations_count, reservation_minutes, reservation_duration_seconds, status, closes_at, audience_mode, combine_rule, origin_countries, origin_states, residence_countries, residence_states, target_levels, target_genders, included_user_ids, excluded_user_ids"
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
    gender: typeof profile?.gender === "string" ? profile.gender.toLowerCase() : "",
  };

  const reservedCampaignIds = new Set(
    (userReservations ?? []).map((r) => String(r.campaign_id))
  );

  const campaigns: MarketplaceCampaign[] = (dbCampaigns ?? [])
    .filter((row) => isCampaignEligibleForUser(row, user.id, creatorMeta))
    .map((row) => {
      const primaryPlatform =
        (row.platform as SocialPlatform) ||
        ((row.allowed_platforms as SocialPlatform[] | null)?.[0] ?? "tiktok");
      const durationMins = row.reservation_duration_seconds
        ? Math.max(1, Math.round(Number(row.reservation_duration_seconds) / 60))
        : Number(row.reservation_minutes ?? 120);
      const targetGenders = Array.isArray(row.target_genders)
        ? row.target_genders.filter(
            (g): g is TargetGender => g === "male" || g === "female"
          )
        : [];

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
        activeReservationsCount: Number(row.active_reservations_count ?? 0),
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
        targetGenders,
      };
    });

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