"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface EvidenceActionResult {
  ok: boolean;
  message?: string;
}

export async function grabEvidenceTaskAction(
  taskId: string
): Promise<EvidenceActionResult> {
  const cleanId = taskId.trim();
  if (!cleanId) {
    return { ok: false, message: "Invalid evidence assignment ID." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: "Please sign in first." };
  }

  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

  const { data: updated, error } = await supabase
    .from("vf_evidence_tasks")
    .update({
      assigned_to: user.id,
      status: "reserved",
      reserved_at: new Date().toISOString(),
      expires_at: expiresAt,
    })
    .eq("id", cleanId)
    .eq("status", "open")
    .is("assigned_to", null)
    .select("id")
    .maybeSingle();

  if (error) {
    return {
      ok: false,
      message: error.message || "Could not reserve this evidence task.",
    };
  }

  if (!updated) {
    return {
      ok: false,
      message: "This assignment was just claimed or is no longer open.",
    };
  }

  revalidatePath("/dashboard/evidence-tasks");
  revalidatePath("/dashboard");

  return {
    ok: true,
    message: "1-hour evidence window started. Submit your proof link before it expires.",
  };
}

export async function submitEvidenceProofAction(input: {
  taskId: string;
  evidenceUrl: string;
  notes?: string;
}): Promise<EvidenceActionResult> {
  const taskId = input.taskId.trim();
  const evidenceUrl = input.evidenceUrl.trim();
  const notes = (input.notes ?? "").trim();

  if (!taskId) {
    return { ok: false, message: "Invalid evidence assignment ID." };
  }

  if (!/^https?:\/\/.+/i.test(evidenceUrl)) {
    return {
      ok: false,
      message: "Enter a valid http:// or https:// link for your proof or recording.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: "Please sign in first." };
  }

  const { data: task, error: fetchError } = await supabase
    .from("vf_evidence_tasks")
    .select("id, assigned_to, status, expires_at")
    .eq("id", taskId)
    .maybeSingle();

  if (fetchError || !task) {
    return { ok: false, message: "Evidence assignment not found." };
  }

  if (task.assigned_to !== user.id) {
    return {
      ok: false,
      message: "You can only submit evidence for your own reservation.",
    };
  }

  if (task.status !== "reserved") {
    return {
      ok: false,
      message: `Cannot submit when status is ${task.status}.`,
    };
  }

  if (task.expires_at && new Date(task.expires_at).getTime() < Date.now()) {
    await supabase
      .from("vf_evidence_tasks")
      .update({ status: "expired" })
      .eq("id", taskId)
      .eq("assigned_to", user.id);

    revalidatePath("/dashboard/evidence-tasks");
    return {
      ok: false,
      message: "Your 1-hour reservation window has expired.",
    };
  }

  const { error: updateError } = await supabase
    .from("vf_evidence_tasks")
    .update({
      evidence_url: evidenceUrl,
      submission_notes: notes || null,
      status: "submitted",
      submitted_at: new Date().toISOString(),
    })
    .eq("id", taskId)
    .eq("assigned_to", user.id);

  if (updateError) {
    return {
      ok: false,
      message: updateError.message || "Could not submit evidence.",
    };
  }

  revalidatePath("/dashboard/evidence-tasks");
  revalidatePath("/dashboard");
  revalidatePath("/admin");

  return {
    ok: true,
    message: "Evidence submitted for admin review.",
  };
}