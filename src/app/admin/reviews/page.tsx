import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  canAccessSectionWithCustomRole,
  loadUserCustomRole,
  normalizeRole,
  normalizeRoles,
} from "@/lib/auth/roles";
import AdminSearchBar from "@/components/admin/AdminSearchBar";
import { reviewSubmissionAction } from "./actions";

export const instant = false;

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim().toLowerCase();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [{ data: me }, customRole] = await Promise.all([
    supabase
      .from("vf_profiles")
      .select("role, roles")
      .eq("id", user.id)
      .maybeSingle(),
    loadUserCustomRole(supabase, user.id),
  ]);

  const meRole = normalizeRole(me?.role);
  const meRoles = normalizeRoles(me?.roles, me?.role);
  if (!canAccessSectionWithCustomRole(meRole, "reviews", customRole, meRoles)) {
    redirect("/admin");
  }

  const [{ data: submissions }, { data: campaigns }, { data: profiles }] =
    await Promise.all([
      supabase
        .from("vf_submissions")
        .select(
          "id, user_id, campaign_id, platform, video_url, reward_vfp, review_status, review_notes, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(200),
      supabase.from("vf_campaigns").select("id, title, task_type"),
      supabase
        .from("vf_profiles")
        .select(
          "id, full_name, username, member_id, level, country_of_origin, state_of_origin, country_of_residence, state_of_residence"
        ),
    ]);

  const campMap = new Map((campaigns ?? []).map((c) => [String(c.id), c]));
  const profileMap = new Map((profiles ?? []).map((p) => [String(p.id), p]));

  const rows = (submissions ?? []).filter((s) => {
    if (!query) return true;
    const creator = profileMap.get(String(s.user_id));
    const campaign = campMap.get(String(s.campaign_id));
    const memberId =
      creator?.member_id ||
      `VF-${String(s.user_id).replace(/-/g, "").slice(0, 8).toUpperCase()}`;
    const hay = [
      s.user_id,
      memberId,
      creator?.full_name,
      creator?.username,
      campaign?.title,
      s.platform,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(query);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">
          Video Submission Reviews
        </h1>
        <p className="text-xs text-purple-200/80">
          Verify published video links before approving rewards. Already
          approved submissions cannot be approved twice.
        </p>
      </div>

      <AdminSearchBar
        initialValue={q}
        placeholder="Search @username, Member ID, User ID, or campaign..."
      />

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-purple-500/25 bg-[#110524] p-6 text-sm text-zinc-400">
          No video submissions match {query ? `"${q}"` : "the queue yet"}.
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((s) => {
            const creator = profileMap.get(String(s.user_id));
            const campaign = campMap.get(String(s.campaign_id));
            const isApproved = s.review_status === "approved";

            return (
              <div
                key={s.id}
                className="space-y-4 rounded-2xl border border-purple-500/25 bg-[#110524] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 text-xs">
                    <p className="text-sm font-bold text-white">
                      {creator?.full_name || "Creator"}{" "}
                      <span className="text-purple-300">
                        @{creator?.username || "user"}
                      </span>{" "}
                      <span className="font-mono text-zinc-400">
                        (
                        {creator?.member_id ||
                          `VF-${String(s.user_id).replace(/-/g, "").slice(0, 8).toUpperCase()}`}
                        )
                      </span>
                    </p>
                    <p className="text-zinc-300">
                      Campaign:{" "}
                      <span className="font-semibold text-white">
                        {campaign?.title || "Campaign"}
                      </span>{" "}
                      - {campaign?.task_type || "video"} • Platform:{" "}
                      <span className="uppercase text-fuchsia-300">
                        {s.platform || "—"}
                      </span>
                    </p>
                    <p className="text-zinc-400">
                      Level {creator?.level ?? 1} • Reward:{" "}
                      <span className="font-bold text-emerald-300">
                        {Number(s.reward_vfp ?? 0)} VFP
                      </span>{" "}
                      - Origin: {creator?.state_of_origin || "—"},{" "}
                      {creator?.country_of_origin || "—"} • Residence:{" "}
                      {creator?.state_of_residence || "—"},{" "}
                      {creator?.country_of_residence || "—"}
                    </p>
                    {s.video_url && (
                      <p className="pt-1">
                        <a
                          href={s.video_url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-fuchsia-300 underline hover:text-fuchsia-200"
                        >
                          Open Submitted Video ↗
                        </a>
                      </p>
                    )}
                  </div>

                  <span
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase ${
                      s.review_status === "approved"
                        ? "bg-emerald-950 text-emerald-300"
                        : s.review_status === "rejected"
                          ? "bg-rose-950 text-rose-300"
                          : s.review_status === "flagged"
                            ? "bg-amber-950 text-amber-300"
                            : "bg-purple-950 text-purple-200"
                    }`}
                  >
                    {s.review_status || "pending"}
                  </span>
                </div>

                {!isApproved && (
                  <form
                    action={reviewSubmissionAction}
                    className="space-y-3 border-t border-purple-500/15 pt-3"
                  >
                    <input type="hidden" name="submissionId" value={s.id} />
                    <input
                      type="text"
                      name="reviewNotes"
                      defaultValue={s.review_notes ?? ""}
                      placeholder="Optional note or rejection reason..."
                      className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white placeholder:text-zinc-500"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="submit"
                        name="decision"
                        value="approved"
                        className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-zinc-950 hover:bg-emerald-400"
                      >
                        Approve
                      </button>
                      <button
                        type="submit"
                        name="decision"
                        value="changes_requested"
                        className="rounded-xl border border-purple-400/50 bg-purple-950/60 px-3.5 py-2 text-xs font-bold text-purple-100 hover:bg-purple-900/60"
                      >
                        Request Corrections
                      </button>
                      <button
                        type="submit"
                        name="decision"
                        value="rejected"
                        className="rounded-xl bg-rose-600/85 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-500"
                      >
                        Reject
                      </button>
                      <button
                        type="submit"
                        name="decision"
                        value="flagged"
                        className="rounded-xl border border-amber-400/50 bg-amber-950/40 px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-amber-900/50"
                      >
                        Flag Suspicious
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}