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

export async function createDepartmentAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!name) return;

  const auth = await requireSuperAdmin();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  const { data: inserted } = await supabase
    .from("vf_departments")
    .insert({
      name,
      description: description || null,
      is_active: true,
      created_by: actorId,
    })
    .select("id")
    .maybeSingle();

  if (inserted?.id) {
    await supabase.from("vf_audit_logs").insert({
      actor_id: actorId,
      entity_type: "department",
      entity_id: inserted.id,
      action: "department_created",
      metadata: { name },
    });
  }

  revalidatePath("/admin/departments");
}

export async function toggleDepartmentAction(formData: FormData) {
  const id = String(formData.get("id") ?? "").trim();
  const nextActive = String(formData.get("nextActive") ?? "") === "true";
  if (!id) return;

  const auth = await requireSuperAdmin();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  await supabase
    .from("vf_departments")
    .update({ is_active: nextActive, updated_at: new Date().toISOString() })
    .eq("id", id);

  await supabase.from("vf_audit_logs").insert({
    actor_id: actorId,
    entity_type: "department",
    entity_id: id,
    action: nextActive ? "department_activated" : "department_deactivated",
    metadata: {},
  });

  revalidatePath("/admin/departments");
}

export async function createCustomRoleAction(formData: FormData) {
  const departmentId = String(formData.get("departmentId") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const regionScope = String(formData.get("regionScope") ?? "").trim();
  const allowedSections = formData
    .getAll("allowedSections")
    .map((v) => String(v).trim())
    .filter(Boolean);
  const allowedActions = formData
    .getAll("allowedActions")
    .map((v) => String(v).trim())
    .filter(Boolean);

  if (!departmentId || !name) return;

  const auth = await requireSuperAdmin();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  const { data: inserted } = await supabase
    .from("vf_custom_roles")
    .insert({
      department_id: departmentId,
      name,
      description: description || null,
      allowed_sections: allowedSections,
      allowed_actions: allowedActions,
      region_scope: regionScope || null,
      is_active: true,
      created_by: actorId,
    })
    .select("id")
    .maybeSingle();

  if (inserted?.id) {
    await supabase.from("vf_audit_logs").insert({
      actor_id: actorId,
      entity_type: "custom_role",
      entity_id: inserted.id,
      action: "custom_role_created",
      metadata: { department_id: departmentId, name, allowed_sections: allowedSections },
    });
  }

  revalidatePath("/admin/departments");
}

export async function toggleCustomRoleAction(formData: FormData) {
  const id = String(formData.get("id") ?? "").trim();
  const nextActive = String(formData.get("nextActive") ?? "") === "true";
  if (!id) return;

  const auth = await requireSuperAdmin();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  await supabase
    .from("vf_custom_roles")
    .update({ is_active: nextActive })
    .eq("id", id);

  await supabase.from("vf_audit_logs").insert({
    actor_id: actorId,
    entity_type: "custom_role",
    entity_id: id,
    action: nextActive ? "custom_role_activated" : "custom_role_deactivated",
    metadata: {},
  });

  revalidatePath("/admin/departments");
}