"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const USERNAME_RE = /^[a-z0-9_]{3,24}$/;

export interface UpdateProfileResult {
  ok: boolean;
  message?: string;
}

export async function updateProfileAction(input: {
  fullName: string;
  username: string;
  countryOfOrigin: string;
  stateOfOrigin: string;
  countryOfResidence: string;
  stateOfResidence: string;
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
        "Please fill in your country and state for both origin and residence.",
    };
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

  const { error } = await supabase
    .from("vf_profiles")
    .update({
      full_name: fullName,
      username,
      country: countryOfResidence,
      country_of_origin: countryOfOrigin,
      state_of_origin: stateOfOrigin,
      country_of_residence: countryOfResidence,
      state_of_residence: stateOfResidence,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    if (error.code === "23505") {
      return { ok: false, message: `Username @${username} is already taken.` };
    }
    return { ok: false, message: error.message || "Could not update profile." };
  }

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard");

  return { ok: true, message: "Profile updated successfully." };
}