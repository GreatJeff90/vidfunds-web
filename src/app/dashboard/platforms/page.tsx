import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SocialVerificationClient, {
  type SocialAccountRow,
} from "@/components/platforms/SocialVerificationClient";
import type { SocialPlatform } from "@/app/dashboard/platforms/actions";

export const instant = false;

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
      "id, platform, handle, profile_url, profile_screenshot_url, selfie_url, status, rejection_reason"
    )
    .eq("user_id", user.id);

  const initialAccounts: SocialAccountRow[] = (data ?? []).map((row) => ({
    id: String(row.id),
    platform: row.platform as SocialPlatform,
    handle: row.handle,
    profileUrl: row.profile_url,
    profileScreenshotUrl: row.profile_screenshot_url ?? null,
    selfieUrl: row.selfie_url ?? null,
    status: row.status as "pending" | "verified" | "rejected",
    rejectionReason: row.rejection_reason ?? null,
  }));

  return <SocialVerificationClient initialAccounts={initialAccounts} />;
}