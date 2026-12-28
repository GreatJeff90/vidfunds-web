"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isAnyStaff, normalizeRole } from "@/lib/auth/roles";

export type AnnouncementStatus = "draft" | "published" | "archived";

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

export async function createAnnouncementAction(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const audienceScope = String(formData.get("audienceScope") ?? "all").trim();
  const priority = String(formData.get("priority") ?? "normal").trim();
  const status = String(
    formData.get("status") ?? "published"
  ).trim() as AnnouncementStatus;

  if (!title || !body) return;

  const auth = await requireStaff();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  const { data: inserted } = await supabase
    .from("vf_announcements")
    .insert({
      title,
      body,
      audience_scope: audienceScope,
      priority,
      status:
        status === "draft" || status === "published" || status === "archived"
          ? status
          : "published",
      created_by: actorId,
    })
    .select("id")
    .maybeSingle();

  if (inserted?.id) {
    await supabase.from("vf_audit_logs").insert({
      actor_id: actorId,
      entity_type: "announcement",
      entity_id: inserted.id,
      action: "announcement_created",
      metadata: { title, audience_scope: audienceScope, status },
    });
  }

  revalidatePath("/admin/announcements");
  revalidatePath("/dashboard/notifications");
}

export async function updateAnnouncementStatusAction(formData: FormData) {
  const id = String(formData.get("id") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim() as AnnouncementStatus;
  if (!id) return;
  if (status !== "draft" && status !== "published" && status !== "archived") {
    return;
  }

  const auth = await requireStaff();
  if ("error" in auth) return;
  const { supabase, actorId } = auth;

  await supabase
    .from("vf_announcements")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);

  await supabase.from("vf_audit_logs").insert({
    actor_id: actorId,
    entity_type: "announcement",
    entity_id: id,
    action: `announcement_${status}`,
    metadata: {},
  });

  revalidatePath("/admin/announcements");
  revalidatePath("/dashboard/notifications");
}