"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { hasMinRole, normalizeRole } from "@/lib/auth/roles";
import type {
  AudienceMode,
  CombineRule,
  PlatformId,
  TaskTypeId,
} from "@/lib/campaigns/targeting";

export interface CreateTargetedCampaignInput {
  title: string;
  taskType: TaskTypeId;
  allowedPlatforms: PlatformId[];
  creatorLimit: number;
  budgetVfp: number;
  rewardVfp: number;
  rewardLevel: number;
  description: string;
  audioInstructionUrl?: string | null;
  videoInstructionUrl?: string | null;
  reservationDurationSeconds: number;
  audienceMode: AudienceMode;
  combineRule?: CombineRule | null;
  originCountries: string[];
  originStates: string[];
  residenceCountries: string[];
  residenceStates: string[];
  targetLevels: number[];
  targetGenders?: string[];
  includedUserIds: string[];
  excludedUserIds: string[];
}

export async function createTargetedCampaignAction(
  input: CreateTargetedCampaignInput
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { ok: false, message: "Please sign in first." };

  const { data: profile } = await supabase
    .from("vf_profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!hasMinRole(normalizeRole(profile?.role), "moderator")) {
    return { ok: false, message: "Insufficient permissions." };
  }

  if (input.title.trim().length < 3) {
    return { ok: false, message: "Campaign title must be at least 3 characters." };
  }

  if (!input.allowedPlatforms.length) {
    return { ok: false, message: "Select at least one social media platform." };
  }

  if (input.creatorLimit < 1) {
    return { ok: false, message: "Creator slot limit must be at least 1." };
  }

  const normalizedCombineRule: CombineRule | null =
    input.audienceMode === "combined"
      ? (input.combineRule ?? "must_match_filters")
      : null;

  const isFilterMode =
    input.audienceMode === "filters" || input.audienceMode === "combined";

  const normalizedGenders = isFilterMode
    ? Array.from(
        new Set(
          (input.targetGenders ?? [])
            .map((g) => g.trim().toLowerCase())
            .filter((g) => g === "male" || g === "female")
        )
      )
    : [];

  const { data: created, error } = await supabase
    .from("vf_campaigns")
    .insert({
      title: input.title.trim(),
      platform: input.allowedPlatforms[0],
      allowed_platforms: input.allowedPlatforms,
      task_type: input.taskType,
      description: input.description.trim(),
      audio_instruction_url: input.audioInstructionUrl ?? null,
      video_instruction_url: input.videoInstructionUrl ?? null,
      creator_limit: Math.floor(input.creatorLimit),
      budget_vfp: Number(input.budgetVfp),
      reward_vfp: Number(input.rewardVfp),
      reward_level: Math.min(6, Math.max(1, Number(input.rewardLevel))),
      reservation_duration_seconds: Math.max(
        60,
        Math.floor(input.reservationDurationSeconds)
      ),
      reservation_minutes: Math.max(
        1,
        Math.round(input.reservationDurationSeconds / 60)
      ),
      status: "open",
      audience_mode: input.audienceMode,
      combine_rule: normalizedCombineRule,
      origin_countries: isFilterMode ? input.originCountries : [],
      origin_states: isFilterMode ? input.originStates : [],
      residence_countries: isFilterMode ? input.residenceCountries : [],
      residence_states: isFilterMode ? input.residenceStates : [],
      target_levels: isFilterMode ? input.targetLevels : [],
      target_genders: normalizedGenders,
      included_user_ids:
        input.audienceMode === "specific_users" ||
        input.audienceMode === "combined"
          ? input.includedUserIds
          : [],
      excluded_user_ids: input.excludedUserIds,
    })
    .select("id")
    .single();

  if (error) {
    return { ok: false, message: error.message || "Failed to publish campaign." };
  }

  await supabase.from("vf_audit_logs").insert({
    actor_id: user.id,
    entity_type: "campaign",
    entity_id: String(created.id),
    action: "created_with_targeting",
    metadata: {
      audience_mode: input.audienceMode,
      combine_rule: normalizedCombineRule,
      target_genders: normalizedGenders,
      included_count: input.includedUserIds.length,
      excluded_count: input.excludedUserIds.length,
      reservation_duration_seconds: input.reservationDurationSeconds,
      has_audio_instruction: Boolean(input.audioInstructionUrl),
      has_video_instruction: Boolean(input.videoInstructionUrl),
    },
  });

  revalidatePath("/admin");
  revalidatePath("/dashboard/tasks");
  return { ok: true, message: "Campaign published with exact targeting rules." };
}

export async function runReservationExpirationCronAction() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("expire_overdue_reservations");
  if (error) return { ok: false, message: error.message };
  revalidatePath("/admin");
  revalidatePath("/dashboard/tasks");
  return { ok: true, expiredCount: Number(data ?? 0) };
}