"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  canAccessSectionWithCustomRole,
  loadUserCustomRole,
  normalizeRole,
  normalizeRoles,
} from "@/lib/auth/roles";

export type CampaignStatus = "active" | "paused" | "closed";

async function requireCampaignAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false as const, message: "Please sign in first." };
  }

  const [{ data: me }, customRole] = await Promise.all([
    supabase
      .from("vf_profiles")
      .select("role, roles")
      .eq("id", user.id)
      .maybeSingle(),
    loadUserCustomRole(supabase, user.id),
  ]);

  const meRole = normalizeRole(me?.role);
  const meRoles = normalizeRoles(me?.roles, me?.role);
  if (
    !canAccessSectionWithCustomRole(meRole, "campaigns", customRole, meRoles)
  ) {
    return { ok: false as const, message: "Unauthorized." };
  }

  return { ok: true as const, supabase };
}

export async function updateCampaignStatusAction(
  campaignId: string,
  status: CampaignStatus
) {
  const auth = await requireCampaignAdmin();
  if (!auth.ok) return auth;

  // DB check constraint uses 'open' for live campaigns, not 'active'
  const dbStatus = status === "active" ? "open" : status;

  const { error } = await auth.supabase
    .from("vf_campaigns")
    .update({ status: dbStatus })
    .eq("id", campaignId);

  if (error) {
    return { ok: false, message: error.message || "Could not update status." };
  }

  revalidatePath("/admin/campaigns");
  revalidatePath("/admin/active-campaigns");
  revalidatePath("/dashboard/tasks");
  return {
    ok: true,
    message:
      dbStatus === "open"
        ? "Campaign resumed and is now live."
        : `Campaign marked as ${dbStatus}.`,
  };
}

export async function editCampaignAction(input: {
  id: string;
  title: string;
  taskType: string;
  allowedPlatforms: string[];
  creatorLimit: number;
  budgetVfp: number;
  rewardVfp: number;
  description: string;
  audioInstructionUrl: string | null;
  videoInstructionUrl: string | null;
  reservationDurationSeconds: number;
  audienceMode: string;
  combineRule: string | null;
  originCountries: string[];
  originStates: string[];
  residenceCountries: string[];
  residenceStates: string[];
  targetLevels: number[];
  targetGenders: string[];
  includedUserIds: string[];
  excludedUserIds: string[];
  assignedUserId: string | null;
}) {
  const auth = await requireCampaignAdmin();
  if (!auth.ok) return auth;

  const title = input.title.trim();
  if (title.length < 3) {
    return { ok: false, message: "Campaign title is too short." };
  }

  const primaryPlatform = input.allowedPlatforms[0] || null;
  const primaryCountry = input.residenceCountries[0] || null;
  const primaryState = input.residenceStates[0] || null;

  const { error } = await auth.supabase
    .from("vf_campaigns")
    .update({
      title,
      task_type: input.taskType,
      platform: primaryPlatform,
      allowed_platforms: input.allowedPlatforms,
      max_participants: Number(input.creatorLimit) || null,
      budget_vfp: Number(input.budgetVfp) || 0,
      reward_vfp: Number(input.rewardVfp) || 0,
      description: input.description.trim(),
      audio_instruction_url: input.audioInstructionUrl,
      video_instruction_url: input.videoInstructionUrl,
      reservation_duration_seconds:
        Number(input.reservationDurationSeconds) || 7200,
      audience_mode: input.audienceMode,
      combine_rule: input.combineRule,
      origin_countries: input.originCountries,
      origin_states: input.originStates,
      residence_countries: input.residenceCountries,
      residence_states: input.residenceStates,
      target_country: primaryCountry,
      target_state: primaryState,
      target_levels: input.targetLevels,
      target_genders: input.targetGenders,
      included_user_ids: input.includedUserIds,
      excluded_user_ids: input.excludedUserIds,
      assigned_user_id: input.assignedUserId || null,
    })
    .eq("id", input.id);

  if (error) {
    return { ok: false, message: error.message || "Could not update campaign." };
  }

  revalidatePath("/admin/campaigns");
  revalidatePath("/admin/active-campaigns");
  revalidatePath("/dashboard/tasks");
  return { ok: true, message: "Campaign updated with all settings." };
}

export async function deleteCampaignAction(campaignId: string) {
  const auth = await requireCampaignAdmin();
  if (!auth.ok) return auth;

  const { error } = await auth.supabase
    .from("vf_campaigns")
    .delete()
    .eq("id", campaignId);

  if (error) {
    return { ok: false, message: error.message || "Could not delete campaign." };
  }

  revalidatePath("/admin/campaigns");
  revalidatePath("/admin/active-campaigns");
  revalidatePath("/dashboard/tasks");
  return { ok: true, message: "Campaign deleted." };
}