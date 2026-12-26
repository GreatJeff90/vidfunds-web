import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasMinRole, normalizeRole } from "@/lib/auth/roles";
import AdminConsoleClient from "@/components/admin/AdminConsoleClient";

export const instant = false;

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

  const [
    { data: rateSetting },
    { data: socialQueue },
    { data: campaigns },
    { data: users },
  ] = await Promise.all([
    supabase
      .from("vf_platform_settings")
      .select("value_numeric")
      .eq("key", "vfp_to_ngn_rate")
      .maybeSingle(),
    supabase
      .from("vf_social_accounts")
      .select(
        "id, user_id, platform, handle, profile_url, verification_code, status"
      )
      .eq("status", "pending")
      .order("created_at", { ascending: true }),
    supabase
      .from("vf_campaigns")
      .select(
        "id, title, platform, task_type, reward_vfp, creator_limit, status"
      )
      .order("created_at", { ascending: false }),
    hasMinRole(actorRole, "super_admin")
      ? supabase
          .from("vf_profiles")
          .select("id, username, full_name, role, account_status, level")
          .order("created_at", { ascending: false })
          .limit(100)
      : Promise.resolve({ data: [] }),
  ]);

  return (
    <main className="min-h-screen bg-[#07020f] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <AdminConsoleClient
          actorRole={actorRole}
          initialRate={Number(rateSetting?.value_numeric ?? 50)}
          socialQueue={(socialQueue ?? []).map((s) => ({
            id: String(s.id),
            userId: String(s.user_id),
            platform: s.platform,
            handle: s.handle,
            profileUrl: s.profile_url,
            verificationCode: s.verification_code,
            status: s.status,
          }))}
          campaigns={(campaigns ?? []).map((c) => ({
            id: String(c.id),
            title: c.title,
            platform: c.platform,
            taskType: c.task_type,
            rewardVfp: Number(c.reward_vfp ?? 0),
            creatorLimit: Number(c.creator_limit ?? 0),
            status: c.status,
          }))}
          users={(users ?? []).map((u) => ({
            id: String(u.id),
            username: u.username ?? "",
            fullName: u.full_name ?? "",
            role: normalizeRole(u.role),
            accountStatus: u.account_status ?? "active",
            level: Number(u.level ?? 1),
          }))}
        />
      </div>
    </main>
  );
}