"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type SocialPlatform = "tiktok" | "instagram" | "youtube" | "facebook" | "x";

const ALLOWED_PLATFORMS: SocialPlatform[] = [
  "tiktok",
  "instagram",
  "youtube",
  "facebook",
  "x",
];

function generateVerificationCode() {
  return `VF-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function submitSocialAccountAction(input: {
  platform: SocialPlatform;
  handle: string;
  profileUrl: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: "Please sign in first." };
  }

  if (!ALLOWED_PLATFORMS.includes(input.platform)) {
    return { ok: false, message: "Unsupported platform." };
  }

  const handle = input.handle.trim().replace(/^@+/, "");
  const profileUrl = input.profileUrl.trim();

  if (!handle) {
    return { ok: false, message: "Enter your username or handle." };
  }

  try {
    const parsed = new URL(profileUrl);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return { ok: false, message: "Profile URL must start with https://" };
    }
  } catch {
    return { ok: false, message: "Enter a valid profile URL (https://...)." };
  }

  const { data: existing } = await supabase
    .from("vf_social_accounts")
    .select("id, status, verification_code")
    .eq("user_id", user.id)
    .eq("platform", input.platform)
    .maybeSingle();

  if (existing?.status === "verified") {
    return { ok: false, message: "This platform is already verified." };
  }

  const verificationCode =
    existing?.verification_code || generateVerificationCode();

  const { error } = await supabase.from("vf_social_accounts").upsert(
    {
      user_id: user.id,
      platform: input.platform,
      handle: `@${handle}`,
      profile_url: profileUrl,
      verification_code: verificationCode,
      status: "pending",
      rejection_reason: null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,platform" }
  );

  if (error) {
    return { ok: false, message: error.message || "Could not save account." };
  }

  revalidatePath("/dashboard/platforms");
  revalidatePath("/dashboard/tasks");

  return {
    ok: true,
    verificationCode,
    message: `Submitted! Add ${verificationCode} to your bio so an admin can verify it.`,
  };
}

export async function removeSocialAccountAction(platform: SocialPlatform) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: "Please sign in first." };
  }

  const { error } = await supabase
    .from("vf_social_accounts")
    .delete()
    .eq("user_id", user.id)
    .eq("platform", platform);

  if (error) {
    return { ok: false, message: error.message || "Could not remove account." };
  }

  revalidatePath("/dashboard/platforms");
  revalidatePath("/dashboard/tasks");

  return { ok: true, message: "Account removed." };
}