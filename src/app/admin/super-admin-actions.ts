"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { normalizeRole, type AdminRole } from "@/lib/auth/roles";

const LEVEL_FLOOR_VIDEOS: Record<number, number> = {
  1: 0,
  2: 1000,
  3: 2000,
  4: 3000,
  5: 4000,
  6: 5000,
};

async function requireSuperAdmin() {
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

  if (normalizeRole(profile?.role) !== "super_admin") {
    return {
      ok: false as const,
      message: "Only a Super Admin can perform this action.",
    };
  }

  return { ok: true as const, supabase, actorId: user.id };
}

export async function setUserRoleAction(input: {
  targetUserId: string;
  role: AdminRole;
}) {
  const gate = await requireSuperAdmin();
  if (!gate.ok) return gate;

  if (gate.actorId === input.targetUserId && input.role !== "super_admin") {
    return {
      ok: false,
      message: "You cannot demote your own Super Admin account.",
    };
  }

  const { error } = await gate.supabase
    .from("vf_profiles")
    .update({
      role: input.role,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.targetUserId);

  if (error) {
    return { ok: false, message: error.message || "Failed to update role." };
  }

  await gate.supabase.from("vf_audit_logs").insert({
    actor_id: gate.actorId,
    entity_type: "profile",
    entity_id: input.targetUserId,
    action: "role_assigned",
    metadata: { role: input.role },
  });

  revalidatePath("/admin");
  return { ok: true, message: `Role updated to ${input.role}.` };
}

export async function setUserLevelAction(input: {
  targetUserId: string;
  level: number;
  currentApprovedVideos?: number;
}) {
  const gate = await requireSuperAdmin();
  if (!gate.ok) return gate;

  const targetLevel = Math.min(6, Math.max(1, Math.floor(Number(input.level))));
  const minVideosForLevel = LEVEL_FLOOR_VIDEOS[targetLevel] ?? 0;
  const nextVideos = Math.max(
    Number(input.currentApprovedVideos ?? 0),
    minVideosForLevel
  );

  // Update approved_videos_count first if needed so any BEFORE trigger computes >= targetLevel,
  // then explicitly set level to guarantee exact manual override.
  const { error: videoErr } = await gate.supabase
    .from("vf_profiles")
    .update({
      approved_videos_count: nextVideos,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.targetUserId);

  if (videoErr) {
    return {
      ok: false,
      message: videoErr.message || "Failed to sync approved video count.",
    };
  }

  const { error: levelErr } = await gate.supabase
    .from("vf_profiles")
    .update({
      level: targetLevel,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.targetUserId);

  if (levelErr) {
    return {
      ok: false,
      message: levelErr.message || "Failed to update creator level.",
    };
  }

  await gate.supabase.from("vf_audit_logs").insert({
    actor_id: gate.actorId,
    entity_type: "profile",
    entity_id: input.targetUserId,
    action: "level_upgraded",
    metadata: { level: targetLevel, approved_videos_count: nextVideos },
  });

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/profile");

  return {
    ok: true,
    message: `Creator upgraded to Level ${targetLevel}.`,
  };
}

export async function setUserAccountStatusAction(input: {
  targetUserId: string;
  accountStatus: "active" | "pending" | "suspended";
}) {
  const gate = await requireSuperAdmin();
  if (!gate.ok) return gate;

  const { error } = await gate.supabase
    .from("vf_profiles")
    .update({
      account_status: input.accountStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.targetUserId);

  if (error) {
    return { ok: false, message: error.message || "Failed to update status." };
  }

  await gate.supabase.from("vf_audit_logs").insert({
    actor_id: gate.actorId,
    entity_type: "profile",
    entity_id: input.targetUserId,
    action: "account_status_changed",
    metadata: { account_status: input.accountStatus },
  });

  revalidatePath("/admin");
  return { ok: true, message: `Account status set to ${input.accountStatus}.` };
}