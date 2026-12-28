"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { normalizeRole } from "@/lib/auth/roles";

async function requireSuperAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Please sign in first." as const };

  const { data: profile } = await supabase
    .from("vf_profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (normalizeRole(profile?.role) !== "super_admin") {
    return { error: "Super Admin access required." as const };
  }

  return { supabase, actorId: user.id };
}

export async function updateRewardLevelAction(formData: FormData) {
  const level = Number(formData.get("level") ?? 0);
  const name = String(formData.get("name") ?? "").trim();
  const grossNgn = Math.max(0, Number(formData.get("grossNgn") ?? 0));
  const commissionPct = Math.min(
    100,
    Math.max(0, Number(formData.get("commissionPct") ?? 0))
  );
  const requiredVideos = Math.max(
    0,
    Number(formData.get("requiredVideos") ?? 0)
  );
  const isActive = String(formData.get("isActive") ?? "true") === "true";

  if (!level || !name) return;

  const auth = await requireSuperAdmin();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  await supabase
    .from("vf_reward_levels")
    .update({
      name,
      gross_ngn: grossNgn,
      commission_pct: commissionPct,
      required_videos_for_next: requiredVideos,
      is_active: isActive,
      updated_at: new Date().toISOString(),
    })
    .eq("level", level);

  await supabase.from("vf_audit_logs").insert({
    actor_id: actorId,
    entity_type: "reward_level",
    entity_id: String(level),
    action: "reward_level_updated",
    metadata: { name, gross_ngn: grossNgn, commission_pct: commissionPct, is_active: isActive },
  });

  revalidatePath("/admin/rewards");
}

export async function manualCreatorLevelUpdateAction(formData: FormData) {
  const userId = String(formData.get("userId") ?? "").trim();
  const newLevel = Math.min(6, Math.max(1, Number(formData.get("newLevel") ?? 1)));
  const newEligibility =
    String(formData.get("eligibilityActive") ?? "true") === "true";
  const reason =
    String(formData.get("reason") ?? "").trim() || "Administrative Adjustment";

  if (!userId) return;

  const auth = await requireSuperAdmin();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  const { data: target } = await supabase
    .from("vf_profiles")
    .select("level, level_eligibility_active")
    .eq("id", userId)
    .maybeSingle();

  if (!target) return;

  const prevLevel = Number(target.level ?? 1);
  const prevEligibility = Boolean(target.level_eligibility_active ?? true);

  await supabase
    .from("vf_profiles")
    .update({
      level: newLevel,
      level_eligibility_active: newEligibility,
    })
    .eq("id", userId);

  await supabase.from("vf_level_history").insert({
    user_id: userId,
    previous_level: prevLevel,
    new_level: newLevel,
    previous_eligibility: prevEligibility,
    new_eligibility: newEligibility,
    reason,
    changed_by: actorId,
  });

  await supabase.from("vf_audit_logs").insert({
    actor_id: actorId,
    entity_type: "creator_level",
    entity_id: userId,
    action: "manual_level_change",
    metadata: {
      previous_level: prevLevel,
      new_level: newLevel,
      previous_eligibility: prevEligibility,
      new_eligibility: newEligibility,
      reason,
    },
  });

  revalidatePath("/admin/rewards");
  revalidatePath("/admin");
}