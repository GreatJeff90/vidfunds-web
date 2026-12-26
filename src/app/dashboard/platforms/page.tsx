import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SocialVerificationClient, {
  type SocialAccountRow,
} from "@/components/platforms/SocialVerificationClient";
import type { SocialPlatform } from "@/app/dashboard/platforms/actions";

export default async function PlatformsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data } = await supabase
    .from("vf_social_accounts")
    .select(
      "id, platform, handle, profile_url, verification_code, status, rejection_reason"
    )
    .eq("user_id", user.id);

  const initialAccounts: SocialAccountRow[] = (data ?? []).map((row) => ({
    id: String(row.id),
    platform: row.platform as SocialPlatform,
    handle: row.handle,
    profileUrl: row.profile_url,
    verificationCode: row.verification_code,
    status: row.status as "pending" | "verified" | "rejected",
    rejectionReason: row.rejection_reason ?? null,
  }));

  return <SocialVerificationClient initialAccounts={initialAccounts} />;
}