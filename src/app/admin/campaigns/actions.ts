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

  const { error } = await auth.supabase
    .from("vf_campaigns")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", campaignId);

  if (error) {
    return { ok: false, message: error.message || "Could not update status." };
  }

  revalidatePath("/admin/campaigns");
  revalidatePath("/dashboard/tasks");
  return { ok: true, message: `Campaign marked as ${status}.` };
}

export async function editCampaignAction(input: {
  id: string;
  title: string;
  description: string;
  rewardVfp: number;
  maxParticipants: number | null;
  targetCountry: string;
  targetState: string;
  assignedUserId: string | null;
}) {
  const auth = await requireCampaignAdmin();
  if (!auth.ok) return auth;

  const title = input.title.trim();
  if (title.length < 3) {
    return { ok: false, message: "Campaign title is too short." };
  }

  const { error } = await auth.supabase
    .from("vf_campaigns")
    .update({
      title,
      description: input.description.trim(),
      reward_vfp: Number(input.rewardVfp) || 0,
      max_participants: input.maxParticipants,
      target_country: input.targetCountry.trim() || null,
      target_state: input.targetState.trim() || null,
      assigned_user_id: input.assignedUserId || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.id);

  if (error) {
    return { ok: false, message: error.message || "Could not update campaign." };
  }

  revalidatePath("/admin/campaigns");
  revalidatePath("/dashboard/tasks");
  return { ok: true, message: "Campaign updated successfully." };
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
  revalidatePath("/dashboard/tasks");
  return { ok: true, message: "Campaign deleted." };
}