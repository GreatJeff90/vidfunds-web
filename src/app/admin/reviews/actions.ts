"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { canAccessSection, normalizeRole } from "@/lib/auth/roles";

export type ReviewDecision =
  | "approved"
  | "rejected"
  | "changes_requested"
  | "flagged";

async function requireReviewer() {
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
  if (!canAccessSection(role, "reviews")) {
    return { error: "Insufficient permissions to review submissions." as const };
  }

  return { supabase, reviewerId: user.id };
}

export async function reviewSubmissionAction(formData: FormData) {
  const submissionId = String(formData.get("submissionId") ?? "").trim();
  const decision = String(formData.get("decision") ?? "").trim() as ReviewDecision;
  const reviewNotes = String(formData.get("reviewNotes") ?? "").trim();

  if (!submissionId) return;
  if (
    decision !== "approved" &&
    decision !== "rejected" &&
    decision !== "changes_requested" &&
    decision !== "flagged"
  ) {
    return;
  }

  const auth = await requireReviewer();
  if ("error" in auth) return;
  const { supabase, reviewerId } = auth;

  const { data: existing } = await supabase
    .from("vf_submissions")
    .select("id, review_status, user_id, campaign_id")
    .eq("id", submissionId)
    .maybeSingle();

  // Prevent double-approving an already approved submission
  if (!existing || existing.review_status === "approved") {
    return;
  }

  const nowIso = new Date().toISOString();

  await supabase
    .from("vf_submissions")
    .update({
      review_status: decision,
      review_notes: reviewNotes || null,
      reviewed_by: reviewerId,
      reviewed_at: nowIso,
    })
    .eq("id", submissionId);

  await supabase.from("vf_audit_logs").insert({
    actor_id: reviewerId,
    entity_type: "submission",
    entity_id: submissionId,
    action: `review_${decision}`,
    metadata: {
      creator_id: existing.user_id,
      campaign_id: existing.campaign_id,
      notes: reviewNotes || null,
    },
  });

  revalidatePath("/admin/reviews");
  revalidatePath("/admin");
  revalidatePath("/dashboard");
}