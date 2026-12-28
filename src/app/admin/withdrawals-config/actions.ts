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

export async function addWithdrawalTierAction(formData: FormData) {
  const vfpAmount = Math.max(1, Number(formData.get("vfpAmount") ?? 0));
  const ngnValue = Math.max(1, Number(formData.get("ngnValue") ?? vfpAmount * 50));
  const feePct = Math.min(100, Math.max(0, Number(formData.get("feePct") ?? 0)));

  if (!vfpAmount) return;

  const auth = await requireSuperAdmin();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  const { data: inserted } = await supabase
    .from("vf_withdrawal_tiers")
    .insert({
      vfp_amount: vfpAmount,
      ngn_value: ngnValue,
      fee_pct: feePct,
      is_active: true,
      sort_order: Math.round(vfpAmount),
    })
    .select("id")
    .maybeSingle();

  if (inserted?.id) {
    await supabase.from("vf_audit_logs").insert({
      actor_id: actorId,
      entity_type: "withdrawal_tier",
      entity_id: inserted.id,
      action: "tier_added",
      metadata: { vfp_amount: vfpAmount, ngn_value: ngnValue, fee_pct: feePct },
    });
  }

  revalidatePath("/admin/withdrawals-config");
}

export async function toggleWithdrawalTierAction(formData: FormData) {
  const tierId = String(formData.get("tierId") ?? "").trim();
  const nextActive = String(formData.get("nextActive") ?? "") === "true";
  if (!tierId) return;

  const auth = await requireSuperAdmin();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  await supabase
    .from("vf_withdrawal_tiers")
    .update({ is_active: nextActive, updated_at: new Date().toISOString() })
    .eq("id", tierId);

  await supabase.from("vf_audit_logs").insert({
    actor_id: actorId,
    entity_type: "withdrawal_tier",
    entity_id: tierId,
    action: nextActive ? "tier_activated" : "tier_deactivated",
    metadata: {},
  });

  revalidatePath("/admin/withdrawals-config");
}

export async function togglePaymentMethodAction(formData: FormData) {
  const methodId = String(formData.get("methodId") ?? "").trim();
  const nextActive = String(formData.get("nextActive") ?? "") === "true";
  if (!methodId) return;

  const auth = await requireSuperAdmin();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  await supabase
    .from("vf_payment_methods")
    .update({ is_active: nextActive, updated_at: new Date().toISOString() })
    .eq("id", methodId);

  await supabase.from("vf_audit_logs").insert({
    actor_id: actorId,
    entity_type: "payment_method",
    entity_id: methodId,
    action: nextActive ? "payment_method_enabled" : "payment_method_disabled",
    metadata: {},
  });

  revalidatePath("/admin/withdrawals-config");
}