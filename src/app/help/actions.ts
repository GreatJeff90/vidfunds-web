"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface SubmitTicketResult {
  ok: boolean;
  message?: string;
}

export async function submitSupportTicketAction(input: {
  topic: string;
  subject: string;
  message: string;
}): Promise<SubmitTicketResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: "Please sign in to submit a support ticket." };
  }

  const topic = input.topic.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (!topic || subject.length < 3 || message.length < 10) {
    return {
      ok: false,
      message:
        "Choose a topic, enter a short subject (3+ characters), and describe the issue (10+ characters).",
    };
  }

  const { error } = await supabase.from("vf_support_tickets").insert({
    user_id: user.id,
    topic,
    subject,
    message,
    status: "open",
  });

  if (error) {
    return {
      ok: false,
      message: error.message || "Could not submit support ticket.",
    };
  }

  revalidatePath("/help");
  revalidatePath("/admin/support");

  return {
    ok: true,
    message: "Support ticket submitted. Our team will review it shortly.",
  };
}