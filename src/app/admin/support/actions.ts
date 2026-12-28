"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { canAccessSection, normalizeRole } from "@/lib/auth/roles";

export type TicketStatus = "open" | "pending_user" | "resolved" | "closed";

async function requireSupportAgent() {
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
  if (!canAccessSection(role, "support")) {
    return { error: "Insufficient permissions for support desk." as const };
  }

  return { supabase, agentId: user.id, role };
}

export async function replyToTicketAction(formData: FormData) {
  const ticketId = String(formData.get("ticketId") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const nextStatusRaw = String(formData.get("nextStatus") ?? "pending_user").trim();

  if (!ticketId || !body) return;

  const nextStatus: TicketStatus =
    nextStatusRaw === "open" ||
    nextStatusRaw === "pending_user" ||
    nextStatusRaw === "resolved" ||
    nextStatusRaw === "closed"
      ? nextStatusRaw
      : "pending_user";

  const auth = await requireSupportAgent();
  if ("error" in auth) return;
  const { supabase, agentId, role } = auth;

  const { error: msgErr } = await supabase.from("vf_support_messages").insert({
    ticket_id: ticketId,
    sender_id: agentId,
    sender_role: role,
    body,
  });

  if (msgErr) return;

  await supabase
    .from("vf_support_tickets")
    .update({
      status: nextStatus,
      assigned_to: agentId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", ticketId);

  await supabase.from("vf_audit_logs").insert({
    actor_id: agentId,
    entity_type: "support_ticket",
    entity_id: ticketId,
    action: "support_replied",
    metadata: { next_status: nextStatus },
  });

  revalidatePath("/admin/support");
  revalidatePath("/admin");
}

export async function updateTicketStatusAction(formData: FormData) {
  const ticketId = String(formData.get("ticketId") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim() as TicketStatus;

  if (!ticketId) return;
  if (
    status !== "open" &&
    status !== "pending_user" &&
    status !== "resolved" &&
    status !== "closed"
  ) {
    return;
  }

  const auth = await requireSupportAgent();
  if ("error" in auth) return;
  const { supabase, agentId } = auth;

  await supabase
    .from("vf_support_tickets")
    .update({
      status,
      assigned_to: agentId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", ticketId);

  await supabase.from("vf_audit_logs").insert({
    actor_id: agentId,
    entity_type: "support_ticket",
    entity_id: ticketId,
    action: `support_status_${status}`,
    metadata: {},
  });

  revalidatePath("/admin/support");
  revalidatePath("/admin");
}