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
}) {
  const gate = await requireRole("moderator");
  if (!gate.ok) return gate;

  const title = input.title.trim();
  if (title.length < 3) {
    return { ok: false, message: "Campaign title is too short." };
  }

  const { error } = await gate.supabase.from("vf_campaigns").insert({
    title,
    platform: input.platform,
    task_type: input.taskType,
    description: input.description.trim(),
    reward_vfp: Math.max(1, Number(input.rewardVfp)),
    creator_limit: Math.max(1, Number(input.creatorLimit)),
    reservation_minutes: Math.max(15, Number(input.reservationMinutes)),
    ends_at: input.endsAt ? new Date(input.endsAt).toISOString() : null,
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