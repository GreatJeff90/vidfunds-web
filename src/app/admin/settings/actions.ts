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

export async function saveSystemSettingsAction(formData: FormData) {
  const auth = await requireSuperAdmin();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  const whatsappVerificationMode =
    String(formData.get("whatsappVerificationMode") ?? "manual") === "automatic"
      ? "automatic"
      : "manual";

  const officialWhatsappNumber = String(
    formData.get("officialWhatsappNumber") ?? ""
  ).trim();

  const locationChangePolicy =
    String(formData.get("locationChangePolicy") ?? "approval_required") ===
    "direct_edit"
      ? "direct_edit"
      : "approval_required";

  const vfpNgnRate = Math.max(1, Number(formData.get("vfpNgnRate") ?? 50));
  const maxActiveReservations = Math.max(
    1,
    Math.min(20, Number(formData.get("maxActiveReservations") ?? 5))
  );
  const defaultVideoDeadlineMinutes = Math.max(
    15,
    Number(formData.get("defaultVideoDeadlineMinutes") ?? 120)
  );
  const defaultEvidenceDeadlineMinutes = Math.max(
    15,
    Number(formData.get("defaultEvidenceDeadlineMinutes") ?? 60)
  );

  const allowNewRegistrations =
    String(formData.get("allowNewRegistrations") ?? "true") === "true";
  const allowWithdrawals =
    String(formData.get("allowWithdrawals") ?? "true") === "true";
  const maintenanceMode =
    String(formData.get("maintenanceMode") ?? "false") === "true";

  const nowIso = new Date().toISOString();

  const updates = [
    { key: "whatsapp_verification_mode", value: whatsappVerificationMode },
    { key: "official_whatsapp_number", value: officialWhatsappNumber },
    { key: "location_change_policy", value: locationChangePolicy },
    { key: "vfp_ngn_rate", value: vfpNgnRate },
    { key: "max_active_reservations", value: maxActiveReservations },
    {
      key: "default_video_deadline_minutes",
      value: defaultVideoDeadlineMinutes,
    },
    {
      key: "default_evidence_deadline_minutes",
      value: defaultEvidenceDeadlineMinutes,
    },
    { key: "allow_new_registrations", value: allowNewRegistrations },
    { key: "allow_withdrawals", value: allowWithdrawals },
    { key: "maintenance_mode", value: maintenanceMode },
  ].map((row) => ({
    key: row.key,
    value: row.value,
    updated_by: actorId,
    updated_at: nowIso,
  }));

  await supabase.from("vf_system_settings").upsert(updates, { onConflict: "key" });

  await supabase.from("vf_audit_logs").insert({
    actor_id: actorId,
    entity_type: "system_settings",
    entity_id: "global",
    action: "settings_updated",
    metadata: {
      whatsapp_verification_mode: whatsappVerificationMode,
      location_change_policy: locationChangePolicy,
      vfp_ngn_rate: vfpNgnRate,
      max_active_reservations: maxActiveReservations,
      allow_new_registrations: allowNewRegistrations,
      allow_withdrawals: allowWithdrawals,
      maintenance_mode: maintenanceMode,
    },
  });

  revalidatePath("/admin/settings");
  revalidatePath("/admin");
}