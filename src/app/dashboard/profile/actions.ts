"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const USERNAME_RE = /^[a-z0-9_]{3,24}$/;

export interface UpdateProfileResult {
  ok: boolean;
  message?: string;
}

function isValidAvatarUrl(url: string | undefined): boolean {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function updateAvatarUrlAction(
  avatarUrl: string | null
): Promise<UpdateProfileResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: "Please sign in first." };
  }

  const normalizedUrl = avatarUrl?.trim() || null;
  if (normalizedUrl && !isValidAvatarUrl(normalizedUrl)) {
    return { ok: false, message: "Invalid avatar URL." };
  }

  const { error } = await supabase
    .from("vf_profiles")
    .update({
      avatar_url: normalizedUrl,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    return {
      ok: false,
      message: error.message || "Could not update profile picture.",
    };
  }

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard");

  return { ok: true, message: "Profile picture updated." };
}

export async function updateProfileAction(input: {
  fullName: string;
  username: string;
  countryOfOrigin: string;
  stateOfOrigin: string;
  countryOfResidence: string;
  stateOfResidence: string;
  avatarUrl?: string | null;
}): Promise<UpdateProfileResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: "Please sign in first." };
  }

  const fullName = input.fullName.trim();
  const username = input.username.trim().replace(/^@+/, "").toLowerCase();
  const countryOfOrigin = input.countryOfOrigin.trim();
  const stateOfOrigin = input.stateOfOrigin.trim();
  const countryOfResidence = input.countryOfResidence.trim();
  const stateOfResidence = input.stateOfResidence.trim();
  const avatarUrl =
    input.avatarUrl === undefined ? undefined : input.avatarUrl?.trim() || null;

  if (fullName.length < 2 || fullName.length > 80) {
    return {
      ok: false,
      message: "Full name must be between 2 and 80 characters.",
    };
  }

  if (!USERNAME_RE.test(username)) {
    return {
      ok: false,
      message:
        "Username must be 3–24 characters using only lowercase letters, numbers, or underscores.",
    };
  }

  if (
    !countryOfOrigin ||
    !stateOfOrigin ||
    !countryOfResidence ||
    !stateOfResidence
  ) {
    return {
      ok: false,
      message:
        "Please fill in your Country of Origin, State of Origin, Country of Residence, and State of Residence.",
    };
  }

  if (avatarUrl && !isValidAvatarUrl(avatarUrl)) {
    return { ok: false, message: "Invalid avatar URL." };
  }

  const { data: existing } = await supabase
    .from("vf_profiles")
    .select("id")
    .ilike("username", username)
    .neq("id", user.id)
    .maybeSingle();

  if (existing) {
    return { ok: false, message: `Username @${username} is already taken.` };
  }

  const payload: Record<string, string | null> = {
    full_name: fullName,
    username,
    country: countryOfResidence,
    country_of_origin: countryOfOrigin,
    state_of_origin: stateOfOrigin,
    country_of_residence: countryOfResidence,
    state_of_residence: stateOfResidence,
    updated_at: new Date().toISOString(),
  };

  if (avatarUrl !== undefined) {
    payload.avatar_url = avatarUrl;
  }

  const { error } = await supabase
    .from("vf_profiles")
    .update(payload)
    .eq("id", user.id);

  if (error) {
    if (error.code === "23505") {
      return { ok: false, message: `Username @${username} is already taken.` };
    }
    return { ok: false, message: error.message || "Could not update profile." };
  }

  await supabase.auth.updateUser({
    data: {
      full_name: fullName,
      username,
      country: countryOfResidence,
      region: stateOfResidence,
      country_of_origin: countryOfOrigin,
      state_of_origin: stateOfOrigin,
      country_of_residence: countryOfResidence,
      state_of_residence: stateOfResidence,
    },
  });

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard");

  return { ok: true, message: "Profile updated successfully." };
}