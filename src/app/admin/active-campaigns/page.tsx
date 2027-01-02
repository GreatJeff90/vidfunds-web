import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  canAccessSectionWithCustomRole,
  loadUserCustomRole,
  normalizeRole,
  normalizeRoles,
} from "@/lib/auth/roles";
import AdminCampaignsClient, {
  type AdminCampaignRow,
} from "@/components/admin/AdminCampaignsClient";
import type { CampaignStatus } from "@/app/admin/campaigns/actions";

export default async function AdminActiveCampaignsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: me }, customRole] = await Promise.all([
    supabase
      .from("vf_profiles")
      .select("role, roles")
      .eq("id", user.id)
      .maybeSingle(),
    loadUserCustomRole(supabase, user.id),
  ]);

  const meRole = normalizeRole(me?.role);
  const meRoles = normalizeRoles(me?.roles, me?.role);
  if (
    !canAccessSectionWithCustomRole(meRole, "campaigns", customRole, meRoles)
  ) {
    redirect("/admin");
  }

  const { data } = await supabase
    .from("vf_campaigns")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  const initialCampaigns: AdminCampaignRow[] = (data ?? []).map((row) => ({
    id: String(row.id),
    title: row.title || "Untitled Campaign",
    description: row.description || "",
    platform: row.platform || "",
    rewardVfp: Number(row.reward_vfp ?? 0),
    maxParticipants: row.max_participants ?? null,
    status: (row.status as CampaignStatus) || "active",
    targetCountry: row.target_country || "",
    targetState: row.target_state || "",
    assignedUserId: row.assigned_user_id || "",
    createdAt: row.created_at || new Date().toISOString(),
  }));

  return <AdminCampaignsClient initialCampaigns={initialCampaigns} />;
}