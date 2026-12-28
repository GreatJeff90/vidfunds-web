"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isAnyStaff, normalizeRole } from "@/lib/auth/roles";

export type CaseStatus = "open" | "investigating" | "resolved" | "archived";
export type EvidenceDecision = "approved" | "rejected" | "clarification_needed";

async function requireStaff() {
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

  const role = normalizeRole(profile?.role);
  if (!isAnyStaff(role)) {
    return { error: "Insufficient permissions." as const };
  }

  return { supabase, actorId: user.id };
}

export async function createImpersonationCaseAction(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const platform = String(formData.get("platform") ?? "tiktok").trim();
  const genuineUrl = String(formData.get("genuineUrl") ?? "").trim();
  const suspectedUrl = String(formData.get("suspectedUrl") ?? "").trim();
  const genuineScreenshotUrl = String(
    formData.get("genuineScreenshotUrl") ?? ""
  ).trim();
  const suspectedScreenshotUrl = String(
    formData.get("suspectedScreenshotUrl") ?? ""
  ).trim();
  const instructions = String(formData.get("instructions") ?? "").trim();
  const participantSlots = Math.max(
    1,
    Number(formData.get("participantSlots") ?? 10)
  );
  const rewardVfp = Math.max(0, Number(formData.get("rewardVfp") ?? 1));
  const deadlineMinutes = Math.max(
    10,
    Number(formData.get("deadlineMinutes") ?? 60)
  );

  if (!title || !genuineUrl || !suspectedUrl || !instructions) return;

  const auth = await requireStaff();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  const { data: inserted } = await supabase
    .from("vf_impersonation_cases")
    .insert({
      title,
      platform,
      genuine_url: genuineUrl,
      suspected_url: suspectedUrl,
      genuine_screenshot_url: genuineScreenshotUrl || null,
      suspected_screenshot_url: suspectedScreenshotUrl || null,
      instructions,
      participant_slots: participantSlots,
      reward_vfp: rewardVfp,
      deadline_seconds: deadlineMinutes * 60,
      status: "open",
      created_by: actorId,
    })
    .select("id")
    .maybeSingle();

  if (inserted?.id) {
    await supabase.from("vf_audit_logs").insert({
      actor_id: actorId,
      entity_type: "impersonation_case",
      entity_id: inserted.id,
      action: "case_created",
      metadata: { platform, suspected_url: suspectedUrl },
    });
  }

  revalidatePath("/admin/impersonation");
}

export async function updateCaseStatusAction(formData: FormData) {
  const caseId = String(formData.get("caseId") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim() as CaseStatus;

  if (!caseId) return;
  if (
    status !== "open" &&
    status !== "investigating" &&
    status !== "resolved" &&
    status !== "archived"
  ) {
    return;
  }

  const auth = await requireStaff();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  await supabase
    .from("vf_impersonation_cases")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", caseId);

  await supabase.from("vf_audit_logs").insert({
    actor_id: actorId,
    entity_type: "impersonation_case",
    entity_id: caseId,
    action: `case_status_${status}`,
    metadata: {},
  });

  revalidatePath("/admin/impersonation");
}

export async function reviewEvidenceAction(formData: FormData) {
  const evidenceId = String(formData.get("evidenceId") ?? "").trim();
  const decision = String(
    formData.get("decision") ?? ""
  ).trim() as EvidenceDecision;
  const reviewNotes = String(formData.get("reviewNotes") ?? "").trim();

  if (!evidenceId) return;
  if (
    decision !== "approved" &&
    decision !== "rejected" &&
    decision !== "clarification_needed"
  ) {
    return;
  }

  const auth = await requireStaff();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  await supabase
    .from("vf_impersonation_evidence")
    .update({
      status: decision,
      review_notes: reviewNotes || null,
      reviewed_by: actorId,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", evidenceId);

  await supabase.from("vf_audit_logs").insert({
    actor_id: actorId,
    entity_type: "impersonation_evidence",
    entity_id: evidenceId,
    action: `evidence_${decision}`,
    metadata: { notes: reviewNotes || null },
  });

  revalidatePath("/admin/impersonation");
}