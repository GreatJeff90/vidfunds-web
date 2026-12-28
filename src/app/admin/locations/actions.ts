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

export async function addCountryAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const isoCode = String(formData.get("isoCode") ?? "").trim().toUpperCase();
  const phoneCode = String(formData.get("phoneCode") ?? "").trim();
  const currencyCode = String(formData.get("currencyCode") ?? "NGN")
    .trim()
    .toUpperCase();

  if (!name || !isoCode || !phoneCode) return;

  const auth = await requireSuperAdmin();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  const { data: inserted } = await supabase
    .from("vf_countries")
    .insert({
      name,
      iso_code: isoCode,
      phone_code: phoneCode,
      currency_code: currencyCode,
      is_active: true,
      allow_origin: true,
      allow_residence: true,
      allow_registration: true,
      allow_campaigns: true,
      allow_withdrawals: true,
    })
    .select("id")
    .maybeSingle();

  if (inserted?.id) {
    await supabase.from("vf_audit_logs").insert({
      actor_id: actorId,
      entity_type: "country",
      entity_id: inserted.id,
      action: "country_added",
      metadata: { name, iso_code: isoCode, currency_code: currencyCode },
    });
  }

  revalidatePath("/admin/locations");
}

export async function toggleCountryFlagAction(formData: FormData) {
  const countryId = String(formData.get("countryId") ?? "").trim();
  const field = String(formData.get("field") ?? "").trim();
  const nextValue = String(formData.get("nextValue") ?? "") === "true";

  const allowedFields = [
    "is_active",
    "allow_origin",
    "allow_residence",
    "allow_registration",
    "allow_campaigns",
    "allow_withdrawals",
  ];

  if (!countryId || !allowedFields.includes(field)) return;

  const auth = await requireSuperAdmin();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  await supabase
    .from("vf_countries")
    .update({ [field]: nextValue, updated_at: new Date().toISOString() })
    .eq("id", countryId);

  await supabase.from("vf_audit_logs").insert({
    actor_id: actorId,
    entity_type: "country",
    entity_id: countryId,
    action: `country_toggle_${field}`,
    metadata: { value: nextValue },
  });

  revalidatePath("/admin/locations");
}

export async function addRegionAction(formData: FormData) {
  const countryId = String(formData.get("countryId") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();

  if (!countryId || !name) return;

  const auth = await requireSuperAdmin();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  const { data: inserted } = await supabase
    .from("vf_regions")
    .insert({
      country_id: countryId,
      name,
      is_active: true,
      allow_origin: true,
      allow_residence: true,
    })
    .select("id")
    .maybeSingle();

  if (inserted?.id) {
    await supabase.from("vf_audit_logs").insert({
      actor_id: actorId,
      entity_type: "region",
      entity_id: inserted.id,
      action: "region_added",
      metadata: { country_id: countryId, name },
    });
  }

  revalidatePath("/admin/locations");
}

export async function toggleRegionFlagAction(formData: FormData) {
  const regionId = String(formData.get("regionId") ?? "").trim();
  const field = String(formData.get("field") ?? "").trim();
  const nextValue = String(formData.get("nextValue") ?? "") === "true";

  if (
    !regionId ||
    (field !== "is_active" &&
      field !== "allow_origin" &&
      field !== "allow_residence")
  ) {
    return;
  }

  const auth = await requireSuperAdmin();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  await supabase
    .from("vf_regions")
    .update({ [field]: nextValue })
    .eq("id", regionId);

  await supabase.from("vf_audit_logs").insert({
    actor_id: actorId,
    entity_type: "region",
    entity_id: regionId,
    action: `region_toggle_${field}`,
    metadata: { value: nextValue },
  });

  revalidatePath("/admin/locations");
}