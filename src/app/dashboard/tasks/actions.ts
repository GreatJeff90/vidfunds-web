"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function grabTaskAction(campaignId: string) {
  const cleanId = campaignId.trim();
  if (!cleanId) {
    return { ok: false, message: "Invalid campaign ID." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: "Please sign in first." };
  }

  const { data, error } = await supabase.rpc("reserve_campaign_slot", {
    p_campaign_id: cleanId,
  });

  if (error) {
    return {
      ok: false,
      message: error.message || "Could not reserve a task slot.",
    };
  }

  revalidatePath("/dashboard/tasks");
  revalidatePath("/dashboard");
  revalidatePath("/admin");

  return {
    ok: true,
    message: "Task slot reserved. Complete and submit before the countdown ends.",
    reservation: data,
  };
}

export async function submitTaskReservationAction(input: {
  reservationId: string;
  submissionUrl: string;
}) {
  const url = input.submissionUrl.trim();
  if (!/^https?:\/\/.+/i.test(url)) {
    return {
      ok: false,
      message: "Enter a valid video URL starting with http:// or https://.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: "Please sign in first." };
  }

  const { data, error } = await supabase.rpc("submit_task_reservation", {
    p_reservation_id: input.reservationId,
    p_submission_url: url,
  });

  if (error) {
    return {
      ok: false,
      message: error.message || "Could not submit reservation.",
    };
  }

  revalidatePath("/dashboard/tasks");
  revalidatePath("/dashboard");
  revalidatePath("/admin");

  return {
    ok: true,
    message: "Video submitted successfully before the deadline.",
    reservation: data,
  };
}