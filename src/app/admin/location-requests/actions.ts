"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isAnyStaff, normalizeRole } from "@/lib/auth/roles";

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

  if (!isAnyStaff(normalizeRole(profile?.role))) {
    return { error: "Staff access required." as const };
  }

  return { supabase, actorId: user.id };
}

export async function decideLocationRequestAction(formData: FormData) {
  const requestId = String(formData.get("requestId") ?? "").trim();
  const decision = String(formData.get("decision") ?? "").trim();
  const decisionNotes = String(formData.get("decisionNotes") ?? "").trim();

  if (!requestId || (decision !== "approved" && decision !== "rejected")) {
    return;
  }

  const auth = await requireStaff();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  const { data: req } = await supabase
    .from("vf_location_change_requests")
    .select("*")
    .eq("id", requestId)
    .maybeSingle();

  if (!req || req.status !== "pending") return;

  const nowIso = new Date().toISOString();

  if (decision === "approved") {
    const profileUpdates: Record<string, string> = {};

    if (req.proposed_country_of_origin) {
      profileUpdates.country_of_origin = req.proposed_country_of_origin;
    }
    if (req.proposed_state_of_origin) {
      profileUpdates.state_of_origin = req.proposed_state_of_origin;
    }
    if (req.proposed_country_of_residence) {
      profileUpdates.country_of_residence = req.proposed_country_of_residence;
    }
    if (req.proposed_state_of_residence) {
      profileUpdates.state_of_residence = req.proposed_state_of_residence;
    }

    if (Object.keys(profileUpdates).length > 0) {
      await supabase
        .from("vf_profiles")
        .update(profileUpdates)
        .eq("id", req.user_id);
    }
  }

  await supabase
    .from("vf_location_change_requests")
    .update({
      status: decision,
      decision_notes: decisionNotes || null,
      reviewed_by: actorId,
      reviewed_at: nowIso,
    })
    .eq("id", requestId);

  await supabase.from("vf_audit_logs").insert({
    actor_id: actorId,
    entity_type: "location_change_request",
    entity_id: requestId,
    action: `location_request_${decision}`,
    metadata: {
      user_id: req.user_id,
      request_type: req.request_type,
      decision_notes: decisionNotes || null,
      proposed: {
        country_of_origin: req.proposed_country_of_origin,
        state_of_origin: req.proposed_state_of_origin,
        country_of_residence: req.proposed_country_of_residence,
        state_of_residence: req.proposed_state_of_residence,
      },
    },
  });

  revalidatePath("/admin/location-requests");
  revalidatePath("/admin");
}