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
import type {
  CreatorRecord,
  PlatformId,
  TaskTypeId,
} from "@/lib/campaigns/targeting";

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

  const [{ data: campaignsData }, { data: profilesData }] = await Promise.all([
    supabase
      .from("vf_campaigns")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200),
    supabase
      .from("vf_profiles")
      .select(
        "id, full_name, username, member_id, country_of_origin, state_of_origin, country_of_residence, state_of_residence, level, gender, account_status"
      )
      .limit(500),
  ]);

  const locationCatalog: Record<string, string[]> = {};
  const creators: CreatorRecord[] = (profilesData ?? []).map((p) => {
    const cOrigin = p.country_of_origin || "";
    const sOrigin = p.state_of_origin || "";
    const cRes = p.country_of_residence || "";
    const sRes = p.state_of_residence || "";
    if (cOrigin) {
      locationCatalog[cOrigin] = Array.from(
        new Set([
          ...(locationCatalog[cOrigin] ?? []),
          ...(sOrigin ? [sOrigin] : []),
        ])
      );
    }
    if (cRes) {
      locationCatalog[cRes] = Array.from(
        new Set([...(locationCatalog[cRes] ?? []), ...(sRes ? [sRes] : [])])
      );
    }
    return {
      id: String(p.id),
      fullName: p.full_name || "Creator",
      username: p.username || "user",
      memberId: p.member_id || String(p.id).slice(0, 8).toUpperCase(),
      countryOfOrigin: cOrigin,
      stateOfOrigin: sOrigin,
      countryOfResidence: cRes,
      stateOfResidence: sRes,
      level: Number(p.level ?? 1),
      gender: p.gender || "",
      accountStatus: p.account_status || "active",
    };
  });

  const initialCampaigns: AdminCampaignRow[] = (campaignsData ?? []).map(
    (row) => {
      const allowedPlatforms: PlatformId[] = Array.isArray(row.allowed_platforms)
        ? (row.allowed_platforms as PlatformId[])
        : row.platform
          ? [row.platform as PlatformId]
          : ["tiktok"];
      const residenceCountries: string[] = Array.isArray(
        row.residence_countries
      )
        ? row.residence_countries
        : row.target_country
          ? [row.target_country]
          : [];
      const residenceStates: string[] = Array.isArray(row.residence_states)
        ? row.residence_states
        : row.target_state
          ? [row.target_state]
          : [];
      const creatorLimit = Number(row.max_participants ?? 50);

      return {
        id: String(row.id),
        title: row.title || "Untitled Campaign",
        taskType: (row.task_type as TaskTypeId) || "topic",
        platform: row.platform || allowedPlatforms[0] || "tiktok",
        allowedPlatforms,
        creatorLimit,
        maxParticipants: row.max_participants ?? creatorLimit,
        budgetVfp: Number(row.budget_vfp ?? 0),
        rewardVfp: Number(row.reward_vfp ?? 0),
        description: row.description || "",
        audioInstructionUrl: row.audio_instruction_url ?? null,
        videoInstructionUrl: row.video_instruction_url ?? null,
        reservationDurationSeconds: Number(
          row.reservation_duration_seconds ?? 7200
        ),
        audienceMode: row.audience_mode || "filters",
        combineRule: row.combine_rule || "must_match_filters",
        originCountries: Array.isArray(row.origin_countries)
          ? row.origin_countries
          : [],
        originStates: Array.isArray(row.origin_states) ? row.origin_states : [],
        residenceCountries,
        residenceStates,
        targetCountry: row.target_country || residenceCountries[0] || "",
        targetState: row.target_state || residenceStates[0] || "",
        targetLevels: Array.isArray(row.target_levels) ? row.target_levels : [],
        targetGenders: Array.isArray(row.target_genders)
          ? row.target_genders
          : [],
        includedUserIds: Array.isArray(row.included_user_ids)
          ? row.included_user_ids
          : [],
        excludedUserIds: Array.isArray(row.excluded_user_ids)
          ? row.excluded_user_ids
          : [],
        status: (row.status as CampaignStatus) || "active",
        assignedUserId: row.assigned_user_id || "",
        createdAt: row.created_at || new Date().toISOString(),
      };
    }
  );

  return (
    <AdminCampaignsClient
      initialCampaigns={initialCampaigns}
      creators={creators}
      locationCatalog={locationCatalog}
    />
  );
}