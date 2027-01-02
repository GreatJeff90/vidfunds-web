"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  canAccessSectionWithCustomRole,
  loadUserCustomRole,
  normalizeRole,
  normalizeRoles,
} from "@/lib/auth/roles";

async function requireVerifier() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in required." as const };

  const [{ data: profile }, customRole] = await Promise.all([
    supabase
      .from("vf_profiles")
      .select("role, roles")
      .eq("id", user.id)
      .maybeSingle(),
    loadUserCustomRole(supabase, user.id),
  ]);

  const role = normalizeRole(profile?.role);
  const roles = normalizeRoles(profile?.roles, profile?.role);
  if (
    !canAccessSectionWithCustomRole(role, "verifications", customRole, roles)
  ) {
    return { error: "Insufficient permissions." as const };
  }
  return { supabase, userId: user.id };
}

export async function approveCreatorVerificationAction(params: {
  userId: string;
  socialAccountId?: string | null;
  approveWhatsapp: boolean;
  approveSocial: boolean;
}) {
  const auth = await requireVerifier();
  if ("error" in auth) return { ok: false, message: auth.error };
  const { supabase, userId: actorId } = auth;

  const { data: target } = await supabase
    .from("vf_profiles")
    .select("whatsapp_verified, social_verified")
    .eq("id", params.userId)
    .maybeSingle();

  const nextWhatsapp = params.approveWhatsapp
    ? true
    : Boolean(target?.whatsapp_verified);
  const nextSocial = params.approveSocial
    ? true
    : Boolean(target?.social_verified);

  const nowIso = new Date().toISOString();

  const { error: profileErr } = await supabase
    .from("vf_profiles")
    .update({
      whatsapp_verified: nextWhatsapp,
      whatsapp_verified_at: params.approveWhatsapp ? nowIso : undefined,
      whatsapp_verified_by: params.approveWhatsapp ? actorId : undefined,
      social_verified: nextSocial,
      social_verified_at: params.approveSocial ? nowIso : undefined,
      social_verified_by: params.approveSocial ? actorId : undefined,
      account_verified: nextWhatsapp && nextSocial,
    })
    .eq("id", params.userId);

  if (profileErr) return { ok: false, message: profileErr.message };

  if (params.approveWhatsapp) {
    const { data: latestWa } = await supabase
      .from("vf_whatsapp_verifications")
      .select("id")
      .eq("user_id", params.userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (params.approveSocial && params.socialAccountId) {
    const { error: socialErr } = await supabase
      .from("vf_social_accounts")
      .update({
        status: "verified",
        verified_at: nowIso,
        updated_at: nowIso,
        rejection_reason: null,
      })
      .eq("id", params.socialAccountId);

    if (socialErr) return { ok: false, message: socialErr.message };
  }
  }

  if (params.approveSocial && params.socialAccountId) {
    const { error: socialErr } = await supabase
      .from("vf_social_accounts")
      .update({
        status: "verified",
        verified_at: nowIso,
        updated_at: nowIso,
        rejection_reason: null,
      })
      .eq("id", params.socialAccountId);

    if (socialErr) return { ok: false, message: socialErr.message };
  }

  revalidatePath("/admin/verifications");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/verify-whatsapp");
  revalidatePath("/dashboard/tasks");
  return { ok: true, message: "Verification updated." };
}