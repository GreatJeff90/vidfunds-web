"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { hasMinRole, normalizeRole, type AdminRole } from "@/lib/auth/roles";

async function requireRole(minRole: AdminRole) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false as const, message: "Please sign in first." };
  }

  const { data: profile } = await supabase
    .from("vf_profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const role = normalizeRole(profile?.role);
  if (!hasMinRole(role, minRole)) {
    return { ok: false as const, message: "Insufficient permissions." };
  }

  return { ok: true as const, supabase, userId: user.id, role };
}

export async function reviewSocialAccountAction(input: {
  accountId: string;
  userId: string;
  decision: "verified" | "rejected";
  rejectionReason?: string;
}) {
  const gate = await requireRole("moderator");
  if (!gate.ok) return gate;

  const reason = input.rejectionReason?.trim() || null;
  const nowIso = new Date().toISOString();

  const { error } = await gate.supabase
    .from("vf_social_accounts")
    .update({
      status: input.decision,
      rejection_reason: input.decision === "rejected" ? reason : null,
      verified_at: input.decision === "verified" ? nowIso : null,
      updated_at: nowIso,
    })
    .eq("id", input.accountId);

  if (error) {
    return { ok: false, message: error.message || "Failed to review account." };
  }

  if (input.decision === "verified") {
    await gate.supabase
      .from("vf_profiles")
      .update({ social_verified: true })
      .eq("id", input.userId);
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard/platforms");
  revalidatePath("/dashboard");

  return {
    ok: true,
    message:
      input.decision === "verified"
        ? "Social account approved."
        : "Social account rejected.",
  };
}

export async function createCampaignAction(input: {
  title: string;
  platform: "tiktok" | "instagram" | "youtube" | "facebook" | "x";
  taskType: "topic" | "reaction";
  description: string;
  rewardVfp: number;
  creatorLimit: number;
  reservationMinutes: number;
  endsAt?: string;
  targetFeatureId?: string;
  targetUserId?: string;
  targetCountry?: string;
  targetState?: string;
  targetRegionType?: "residence" | "origin" | "either";
  minLevel?: number;
}) {
  const gate = await requireRole("moderator");
  if (!gate.ok) return gate;

  const title = input.title.trim();
  if (title.length < 3) {
    return { ok: false, message: "Campaign title is too short." };
  }

  const clampedLevel = Math.min(6, Math.max(1, Number(input.minLevel ?? 1)));

  const { error } = await gate.supabase.from("vf_campaigns").insert({
    title,
    platform: input.platform,
    task_type: input.taskType,
    description: input.description.trim(),
    reward_vfp: Math.max(1, Number(input.rewardVfp)),
    creator_limit: Math.max(1, Number(input.creatorLimit)),
    reservation_minutes: Math.max(15, Number(input.reservationMinutes)),
    ends_at: input.endsAt ? new Date(input.endsAt).toISOString() : null,
    target_feature_id: input.targetFeatureId || null,
    target_user_id: input.targetUserId || null,
    target_country: input.targetCountry?.trim() || null,
    target_state: input.targetState?.trim() || null,
    target_region_type: input.targetRegionType ?? "residence",
    min_level: Number.isFinite(clampedLevel) ? clampedLevel : 1,
    status: "open",
  });

  if (error) {
    return { ok: false, message: error.message || "Could not create campaign." };
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard/tasks");
  revalidatePath("/dashboard");

  return { ok: true, message: "Campaign published." };
}

export async function updateCampaignStatusAction(
  campaignId: string,
  status: "open" | "paused" | "closed"
) {
  const gate = await requireRole("moderator");
  if (!gate.ok) return gate;

  const { error } = await gate.supabase
    .from("vf_campaigns")
    .update({ status })
    .eq("id", campaignId);

  if (error) {
    return { ok: false, message: error.message || "Could not update campaign." };
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard/tasks");
  return { ok: true, message: `Campaign marked as ${status}.` };
}

export async function updateVfpRateAction(rate: number) {
  const gate = await requireRole("finance_admin");
  if (!gate.ok) return gate;

  if (!Number.isFinite(rate) || rate <= 0) {
    return { ok: false, message: "Rate must be greater than 0." };
  }

  const { error } = await gate.supabase.from("vf_platform_settings").upsert(
    {
      key: "vfp_to_ngn_rate",
      value_numeric: rate,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" }
  );

  if (error) {
    return { ok: false, message: error.message || "Could not update VFP rate." };
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/tasks");

  return { ok: true, message: `Updated VFP rate to ₦${rate}.` };
}

export async function updateUserAccessAction(input: {
  targetUserId: string;
  role: AdminRole;
  accountStatus: "active" | "suspended" | "pending";
}) {
  const gate = await requireRole("super_admin");
  if (!gate.ok) return gate;

  const { error } = await gate.supabase
    .from("vf_profiles")
    .update({
      role: input.role,
      account_status: input.accountStatus,
    })
    .eq("id", input.targetUserId);

  if (error) {
    return { ok: false, message: error.message || "Could not update user." };
  }

  revalidatePath("/admin");
  return { ok: true, message: "User role and status updated." };
}

export async function createFeatureAction(input: {
  name: string;
  description?: string;
}) {
  const gate = await requireRole("moderator");
  if (!gate.ok) return gate;

  const name = input.name.trim();
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  if (!name || !slug) {
    return { ok: false, message: "Enter a valid feature name." };
  }

  const { error } = await gate.supabase.from("vf_features").insert({
    name,
    slug,
    description: input.description?.trim() || null,
    created_by: gate.userId,
  });

  if (error) {
    return { ok: false, message: error.message || "Could not create feature." };
  }

  revalidatePath("/admin");
  return { ok: true, message: `Feature "${name}" created.` };
}

export async function assignFeatureToUserAction(input: {
  userId: string;
  featureId: string;
}) {
  const gate = await requireRole("moderator");
  if (!gate.ok) return gate;

  const { error } = await gate.supabase.from("vf_user_features").upsert(
    {
      user_id: input.userId,
      feature_id: input.featureId,
      assigned_by: gate.userId,
    },
    { onConflict: "user_id,feature_id" }
  );

  if (error) {
    return { ok: false, message: error.message || "Could not assign feature." };
  }

  revalidatePath("/admin");
  return { ok: true, message: "Feature assigned to user." };
}

export async function searchUsersByLocationAction(filters: {
  query?: string;
  countryOfOrigin?: string;
  stateOfOrigin?: string;
  countryOfResidence?: string;
  stateOfResidence?: string;
}) {
  const gate = await requireRole("moderator");
  if (!gate.ok) return gate;

  let q = gate.supabase
    .from("vf_profiles")
    .select(
      "id, username, full_name, role, account_status, level, approved_videos_count, country_of_origin, state_of_origin, country_of_residence, state_of_residence"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (filters.countryOfOrigin?.trim()) {
    q = q.ilike("country_of_origin", `%${filters.countryOfOrigin.trim()}%`);
  }
  if (filters.stateOfOrigin?.trim()) {
    q = q.ilike("state_of_origin", `%${filters.stateOfOrigin.trim()}%`);
  }
  if (filters.countryOfResidence?.trim()) {
    q = q.ilike(
      "country_of_residence",
      `%${filters.countryOfResidence.trim()}%`
    );
  }
  if (filters.stateOfResidence?.trim()) {
    q = q.ilike("state_of_residence", `%${filters.stateOfResidence.trim()}%`);
  }
  if (filters.query?.trim()) {
    const term = filters.query.trim();
    q = q.or(`username.ilike.%${term}%,full_name.ilike.%${term}%`);
  }

  const { data, error } = await q;
  if (error) {
    return { ok: false as const, message: error.message || "Search failed." };
  }
  return { ok: true as const, users: data ?? [] };
}

export async function assignTaskToUserAction(input: {
  campaignId: string;
  userId: string;
  reservationMinutes?: number;
}) {
  const gate = await requireRole("moderator");
  if (!gate.ok) return gate;

  const expiresAt = new Date(
    Date.now() + Math.max(15, input.reservationMinutes ?? 120) * 60 * 1000
  ).toISOString();

  const { error } = await gate.supabase.from("vf_task_reservations").insert({
    campaign_id: input.campaignId,
    user_id: input.userId,
    status: "active",
    expires_at: expiresAt,
  });

  if (error) {
    return { ok: false, message: error.message || "Could not assign task." };
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard/tasks");
  return { ok: true, message: "Task assigned directly to user." };
}