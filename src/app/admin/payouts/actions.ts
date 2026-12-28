"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { canAccessSection, normalizeRole } from "@/lib/auth/roles";

async function requirePayoutAgent() {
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
  if (!canAccessSection(role, "payouts")) {
    return { error: "Insufficient permissions for payout operations." as const };
  }

  return { supabase, agentId: user.id };
}

export async function claimWithdrawalAction(formData: FormData) {
  const withdrawalId = String(formData.get("withdrawalId") ?? "").trim();
  if (!withdrawalId) return;

  const auth = await requirePayoutAgent();
  if ("error" in auth) return;
  const { supabase, agentId } = auth;

  // Atomic conditional update: only succeeds if status is still available/released
  const { data: claimed } = await supabase
    .from("vf_withdrawals")
    .update({
      status: "claimed",
      claimed_by: agentId,
      claimed_at: new Date().toISOString(),
      release_reason: null,
    })
    .eq("id", withdrawalId)
    .in("status", ["available", "released"])
    .select("id")
    .maybeSingle();

  if (!claimed) return;

  await supabase.from("vf_audit_logs").insert({
    actor_id: agentId,
    entity_type: "withdrawal",
    entity_id: withdrawalId,
    action: "payout_claimed",
    metadata: {},
  });

  revalidatePath("/admin/payouts");
  revalidatePath("/admin");
}

export async function markWithdrawalProcessingAction(formData: FormData) {
  const withdrawalId = String(formData.get("withdrawalId") ?? "").trim();
  if (!withdrawalId) return;

  const auth = await requirePayoutAgent();
  if ("error" in auth) return;
  const { supabase, agentId } = auth;

  await supabase
    .from("vf_withdrawals")
    .update({ status: "processing" })
    .eq("id", withdrawalId)
    .eq("claimed_by", agentId)
    .eq("status", "claimed");

  await supabase.from("vf_audit_logs").insert({
    actor_id: agentId,
    entity_type: "withdrawal",
    entity_id: withdrawalId,
    action: "payout_processing",
    metadata: {},
  });

  revalidatePath("/admin/payouts");
}

export async function completeWithdrawalAction(formData: FormData) {
  const withdrawalId = String(formData.get("withdrawalId") ?? "").trim();
  const paymentReference = String(formData.get("paymentReference") ?? "").trim();
  if (!withdrawalId) return;

  const auth = await requirePayoutAgent();
  if ("error" in auth) return;
  const { supabase, agentId } = auth;

  const { data: completed } = await supabase
    .from("vf_withdrawals")
    .update({
      status: "completed",
      payment_reference: paymentReference || null,
      completed_at: new Date().toISOString(),
    })
    .eq("id", withdrawalId)
    .eq("claimed_by", agentId)
    .in("status", ["claimed", "processing"])
    .select("id")
    .maybeSingle();

  if (!completed) return;

  await supabase.from("vf_audit_logs").insert({
    actor_id: agentId,
    entity_type: "withdrawal",
    entity_id: withdrawalId,
    action: "payout_completed",
    metadata: { payment_reference: paymentReference || null },
  });

  revalidatePath("/admin/payouts");
  revalidatePath("/admin");
}

export async function releaseWithdrawalAction(formData: FormData) {
  const withdrawalId = String(formData.get("withdrawalId") ?? "").trim();
  const releaseReason = String(formData.get("releaseReason") ?? "").trim();
  if (!withdrawalId) return;

  const auth = await requirePayoutAgent();
  if ("error" in auth) return;
  const { supabase, agentId } = auth;

  // Never allow releasing a completed order
  const { data: released } = await supabase
    .from("vf_withdrawals")
    .update({
      status: "released",
      claimed_by: null,
      claimed_at: null,
      release_reason: releaseReason || "Released by payout agent",
    })
    .eq("id", withdrawalId)
    .eq("claimed_by", agentId)
    .in("status", ["claimed", "processing"])
    .select("id")
    .maybeSingle();

  if (!released) return;

  await supabase.from("vf_audit_logs").insert({
    actor_id: agentId,
    entity_type: "withdrawal",
    entity_id: withdrawalId,
    action: "payout_released",
    metadata: { reason: releaseReason || "Released by payout agent" },
  });

  revalidatePath("/admin/payouts");
  revalidatePath("/admin");
}