import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import EvidenceTasksClient, {
  type EvidenceTaskItem,
} from "@/components/tasks/EvidenceTasksClient";

export const instant = false;

export default async function EvidenceTasksPage() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const serverNowIso = new Date().toISOString();

  const { data: rows } = await supabase
    .from("vf_evidence_tasks")
    .select(
      "id, platform, title, suspected_url, reward_vfp, status, assigned_to, expires_at, evidence_url, submission_notes"
    )
    .or(`status.eq.open,assigned_to.eq.${user.id}`)
    .order("created_at", { ascending: false })
    .limit(30);

  const tasks: EvidenceTaskItem[] = (rows ?? []).map((row) => ({
    id: String(row.id),
    platform: String(row.platform || "platform"),
    title: String(row.title || "Impersonation Evidence Review"),
    suspectedUrl: row.suspected_url ?? null,
    rewardVfp: Number(row.reward_vfp ?? 0),
    status: (row.status as EvidenceTaskItem["status"]) || "open",
    assignedToMe: row.assigned_to === user.id,
    expiresAt: row.expires_at ?? null,
    evidenceUrl: row.evidence_url ?? null,
    submissionNotes: row.submission_notes ?? null,
  }));

  return <EvidenceTasksClient tasks={tasks} serverNowIso={serverNowIso} />;
}