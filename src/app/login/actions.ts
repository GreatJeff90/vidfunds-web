"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function loginWithIdentifierAction(input: {
  identifier: string;
  password: string;
}) {
  const identifier = input.identifier.trim();
  const password = input.password;

  if (!identifier || !password) {
    return { ok: false, message: "Enter your username or email and password." };
  }

  const supabase = await createClient();

  let email = identifier;
  if (!identifier.includes("@")) {
    const { data: resolvedEmail, error: rpcError } = await supabase.rpc(
      "resolve_login_email",
      { p_identifier: identifier }
    );

    if (rpcError || !resolvedEmail) {
      return { ok: false, message: "Invalid username/email or password." };
    }
    email = String(resolvedEmail);
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { ok: false, message: "Invalid username/email or password." };
  }

  revalidatePath("/dashboard", "layout");
  return { ok: true };
}