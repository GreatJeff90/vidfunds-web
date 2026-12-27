import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasMinRole, normalizeRole } from "@/lib/auth/roles";
import SuperAdminDeckClient, {
  type SuperAdminUserRow,
} from "./SuperAdminDeckClient";
import CampaignBuilderClient, {
  type ReservationHistoryRow,
} from "./CampaignBuilderClient";
import type { CreatorRecord } from "@/lib/campaigns/targeting";

export const instant = false;

const LOCATION_CATALOG: Record<string, string[]> = {
  Nigeria: [
    "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue",
    "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu",
    "FCT - Abuja", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina",
    "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo",
    "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
  ],
  Ghana: [
    "Ahafo", "Ashanti", "Bono", "Bono East", "Central", "Eastern",
    "Greater Accra", "North East", "Northern", "Oti", "Savannah",
    "Upper East", "Upper West", "Volta", "Western", "Western North",
  ],
  Kenya: ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Kiambu", "Uasin Gishu"],
  "South Africa": [
    "Eastern Cape", "Free State", "Gauteng", "KwaZulu-Natal", "Limpopo",
    "Mpumalanga", "Northern Cape", "North West", "Western Cape",
  ],
  "United Kingdom": ["England", "Northern Ireland", "Scotland", "Wales"],
  "United States": ["California", "Florida", "Georgia", "New York", "Texas"],
};

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: selfProfile } = await supabase
    .from("vf_profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const actorRole = normalizeRole(selfProfile?.role);
  if (!hasMinRole(actorRole, "moderator")) {
    redirect("/dashboard");
  }

  const [{ data: users }, { data: campaigns }, { data: reservations }] =
    await Promise.all([
      supabase
        .from("vf_profiles")
        .select(
          "id, member_id, username, full_name, role, account_status, level, approved_videos_count, country_of_origin, state_of_origin, country_of_residence, state_of_residence"
        )
        .order("created_at", { ascending: false })
        .limit(500),
      supabase.from("vf_campaigns").select("id, title"),
      supabase
        .from("vf_task_reservations")
        .select(
          "id, campaign_id, user_id, status, duration_seconds, reserved_at, expires_at, submitted_at, expired_at"
        )
        .order("reserved_at", { ascending: false })
        .limit(100),
    ]);

  const userList = users ?? [];
  const campaignList = campaigns ?? [];

  const userById = new Map(userList.map((u) => [String(u.id), u]));
  const campaignById = new Map(campaignList.map((c) => [String(c.id), c]));

  const superAdminUsers: SuperAdminUserRow[] = userList.map((u) => {
    const status =
      u.account_status === "pending" || u.account_status === "suspended"
        ? u.account_status
        : "active";

    return {
      id: String(u.id),
      memberId:
        u.member_id ||
        `VF-${String(u.id).replace(/-/g, "").slice(0, 8).toUpperCase()}`,
      fullName: u.full_name ?? "",
      username: u.username ?? "",
      role: normalizeRole(u.role),
      accountStatus: status,
      level: Number(u.level ?? 1),
      approvedVideosCount: Number(u.approved_videos_count ?? 0),
      countryOfOrigin: u.country_of_origin ?? "",
      stateOfOrigin: u.state_of_origin ?? "",
      countryOfResidence: u.country_of_residence ?? "",
      stateOfResidence: u.state_of_residence ?? "",
    };
  });

  const creators: CreatorRecord[] = userList.map((u) => ({
    id: String(u.id),
    memberId:
      u.member_id ||
      `VF-${String(u.id).replace(/-/g, "").slice(0, 8).toUpperCase()}`,
    fullName: u.full_name ?? "",
    username: u.username ?? "",
    countryOfOrigin: u.country_of_origin ?? "",
    stateOfOrigin: u.state_of_origin ?? "",
    countryOfResidence: u.country_of_residence ?? "",
    stateOfResidence: u.state_of_residence ?? "",
    level: Number(u.level ?? 1),
    accountStatus: u.account_status ?? "active",
  }));

  const reservationHistory: ReservationHistoryRow[] = (reservations ?? []).map(
    (r) => {
      const creator = userById.get(String(r.user_id));
      const camp = campaignById.get(String(r.campaign_id));
      return {
        id: String(r.id),
        creatorName: creator?.full_name || creator?.username || "Creator",
        memberId:
          creator?.member_id ||
          `VF-${String(r.user_id).replace(/-/g, "").slice(0, 8).toUpperCase()}`,
        campaignTitle: camp?.title || "Campaign",
        reservedAt: r.reserved_at
          ? new Date(r.reserved_at).toLocaleString()
          : "—",
        durationSeconds: Number(r.duration_seconds ?? 7200),
        expiresAt: r.expires_at ? new Date(r.expires_at).toLocaleString() : "—",
        submittedAt: r.submitted_at
          ? new Date(r.submitted_at).toLocaleString()
          : null,
        expiredAt: r.expired_at
          ? new Date(r.expired_at).toLocaleString()
          : null,
        status: r.status as ReservationHistoryRow["status"],
      };
    }
  );

  return (
    <main className="min-h-screen bg-[#07020f] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <SuperAdminDeckClient actorRole={actorRole} users={superAdminUsers} />

        <CampaignBuilderClient
          creators={creators}
          locationCatalog={LOCATION_CATALOG}
          reservationHistory={reservationHistory}
        />
      </div>
    </main>
  );
}