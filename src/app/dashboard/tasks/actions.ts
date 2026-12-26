"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface GrabTaskResult {
  ok: boolean;
  message?: string;
  expiresAt?: string;
}

export async function grabTaskAction(campaignId: string): Promise<GrabTaskResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: "Please sign in to grab a task." };
  }

  const { data, error } = await supabase.rpc("grab_vidfunds_task", {
    p_campaign_id: campaignId,
  });

  if (error) {
    return { ok: false, message: error.message || "Could not reserve slot." };
  }

  revalidatePath("/dashboard/tasks");
  revalidatePath("/dashboard/active-tasks");

  const payload = (data ?? {}) as {
    ok?: boolean;
    message?: string;
    expiresAt?: string;
  };

  return {
    ok: Boolean(payload.ok),
    message: payload.message,
    expiresAt: payload.expiresAt,
  };
}