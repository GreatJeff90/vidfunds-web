import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ProfileEditClient from "@/components/profile/ProfileEditClient";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: profile }, { count: verifiedSocialCount }] = await Promise.all([
    supabase
      .from("vf_profiles")
      .select(
        "member_id, full_name, username, avatar_url, country, country_of_origin, state_of_origin, country_of_residence, state_of_residence, whatsapp_number, whatsapp_verified, social_verified, account_status, level, approved_videos_count"
      )
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("vf_social_accounts")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "verified"),
  ]);

  const memberId =
    profile?.member_id ||
    `VF-${user.id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;

  return (
    <ProfileEditClient
      userId={user.id}
      profile={{
        memberId,
        email: user.email || "",
        fullName:
          profile?.full_name ||
          (user.user_metadata?.full_name as string | undefined) ||
          "",
        username:
          profile?.username ||
          (user.user_metadata?.username as string | undefined) ||
          user.email?.split("@")[0] ||
          "",
        avatarUrl: profile?.avatar_url || "",
        countryOfOrigin:
          profile?.country_of_origin ||
          (user.user_metadata?.country_of_origin as string | undefined) ||
          "",
        stateOfOrigin:
          profile?.state_of_origin ||
          (user.user_metadata?.state_of_origin as string | undefined) ||
          "",
        countryOfResidence:
          profile?.country_of_residence ||
          profile?.country ||
          (user.user_metadata?.country_of_residence as string | undefined) ||
          (user.user_metadata?.country as string | undefined) ||
          "",
        stateOfResidence:
          profile?.state_of_residence ||
          (user.user_metadata?.state_of_residence as string | undefined) ||
          (user.user_metadata?.region as string | undefined) ||
          "",
        whatsappNumber:
          profile?.whatsapp_number ||
          (user.user_metadata?.whatsapp_number as string | undefined) ||
          "",
        whatsappVerified: Boolean(profile?.whatsapp_verified),
        socialVerified:
          Boolean(profile?.social_verified) || (verifiedSocialCount ?? 0) > 0,
        accountStatus: profile?.account_status || "active",
        level: Number(profile?.level ?? 1),
        approvedVideosCount: Number(profile?.approved_videos_count ?? 0),
      }}
    />
  );
}