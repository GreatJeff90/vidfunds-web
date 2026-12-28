import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAnyStaff, normalizeRole } from "@/lib/auth/roles";
import {
  createImpersonationCaseAction,
  reviewEvidenceAction,
  updateCaseStatusAction,
} from "./actions";

export const instant = false;

export default async function AdminImpersonationPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: me } = await supabase
    .from("vf_profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!isAnyStaff(normalizeRole(me?.role))) {
    redirect("/dashboard");
  }

  const [{ data: cases }, { data: evidence }, { data: profiles }] =
    await Promise.all([
      supabase
        .from("vf_impersonation_cases")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("vf_impersonation_evidence")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase.from("vf_profiles").select("id, full_name, username, member_id"),
    ]);

  const profileMap = new Map((profiles ?? []).map((p) => [String(p.id), p]));
  const evidenceByCase = new Map<string, typeof evidence>();

  for (const ev of evidence ?? []) {
    const key = String(ev.case_id);
    const list = evidenceByCase.get(key) ?? [];
    list.push(ev);
    evidenceByCase.set(key, list);
  }

  const rows = cases ?? [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white">
          Impersonation Case Management
        </h1>
        <p className="text-xs text-purple-200/80">
          Create evidence-gathering cases with side-by-side profile screenshots
          and review submitted recordings or proof.
        </p>
      </div>

      {/* Create Case Form */}
      <form
        action={createImpersonationCaseAction}
        className="space-y-4 rounded-3xl border border-purple-500/25 bg-[#110524] p-6"
      >
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-purple-300">
          Create New Impersonation Case
        </h2>

        <div className="grid gap-3 md:grid-cols-2">
          <input
            type="text"
            name="title"
            required
            placeholder="Case title"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          />
          <select
            name="platform"
            defaultValue="tiktok"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          >
            <option value="tiktok">TikTok</option>
            <option value="instagram">Instagram</option>
            <option value="youtube">YouTube</option>
            <option value="facebook">Facebook</option>
            <option value="x">X (Twitter)</option>
          </select>
          <input
            type="url"
            name="genuineUrl"
            required
            placeholder="Genuine / Original Account URL"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          />
          <input
            type="url"
            name="suspectedUrl"
            required
            placeholder="Suspected Impersonating Account URL"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          />
          <input
            type="url"
            name="genuineScreenshotUrl"
            placeholder="Screenshot 1 URL (Genuine Profile — optional)"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          />
          <input
            type="url"
            name="suspectedScreenshotUrl"
            placeholder="Screenshot 2 URL (Suspected Profile — optional)"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-xs text-purple-200/80">
            <span>Participant Slots</span>
            <input
              type="number"
              name="participantSlots"
              min={1}
              defaultValue={10}
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
            />
          </label>
          <label className="space-y-1 text-xs text-purple-200/80">
            <span>Reward (VFP)</span>
            <input
              type="number"
              name="rewardVfp"
              min={0}
              step="0.1"
              defaultValue={1}
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
            />
          </label>
          <label className="space-y-1 text-xs text-purple-200/80">
            <span>Deadline (Minutes)</span>
            <input
              type="number"
              name="deadlineMinutes"
              min={10}
              defaultValue={60}
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
            />
          </label>
        </div>

        <textarea
          name="instructions"
          rows={3}
          required
          placeholder="Evidence collection instructions for participants..."
          className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
        />

        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-2.5 text-xs font-extrabold text-white hover:brightness-110"
        >
          Create Case
        </button>
      </form>

      {/* Active & Past Cases */}
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-purple-500/25 bg-[#110524] p-6 text-sm text-zinc-400">
          No impersonation cases created yet.
        </div>
      ) : (
        <div className="space-y-5">
          {rows.map((c) => {
            const caseEvidence = evidenceByCase.get(String(c.id)) ?? [];

            return (
              <div
                key={c.id}
                className="space-y-4 rounded-2xl border border-purple-500/25 bg-[#110524] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 text-xs">
                    <p className="text-base font-extrabold text-white">
                      {c.title}
                    </p>
                    <p className="text-zinc-300">
                      Platform:{" "}
                      <span className="uppercase text-fuchsia-300">
                        {c.platform}
                      </span>{" "}
                      • Slots: {c.participant_slots} • Reward:{" "}
                      <span className="font-bold text-emerald-300">
                        {Number(c.reward_vfp)} VFP
                      </span>{" "}
                      • Deadline: {Math.round(c.deadline_seconds / 60)} mins
                    </p>
                    <div className="flex flex-wrap gap-3 pt-1">
                      <a
                        href={c.genuine_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-emerald-300 underline"
                      >
                        Open Genuine Profile ↗
                      </a>
                      <a
                        href={c.suspected_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-rose-300 underline"
                      >
                        Open Suspected Profile ↗
                      </a>
                    </div>
                  </div>

                  <span className="rounded-lg bg-purple-950 px-2.5 py-1 text-[11px] font-bold uppercase text-purple-200">
                    {c.status}
                  </span>
                </div>

                {/* Side-by-side Screenshots */}
                {(c.genuine_screenshot_url || c.suspected_screenshot_url) && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1 rounded-xl border border-emerald-500/25 bg-[#090214] p-2">
                      <p className="text-[10px] font-bold uppercase text-emerald-300">
                        Screenshot 1 — Genuine Account
                      </p>
                      {c.genuine_screenshot_url ? (
                        <img
                          src={c.genuine_screenshot_url}
                          alt="Genuine account"
                          className="max-h-52 w-full rounded-lg object-cover"
                        />
                      ) : (
                        <p className="py-6 text-center text-[11px] text-zinc-500">
                          Not provided
                        </p>
                      )}
                    </div>
                    <div className="space-y-1 rounded-xl border border-rose-500/25 bg-[#090214] p-2">
                      <p className="text-[10px] font-bold uppercase text-rose-300">
                        Screenshot 2 — Suspected Account
                      </p>
                      {c.suspected_screenshot_url ? (
                        <img
                          src={c.suspected_screenshot_url}
                          alt="Suspected account"
                          className="max-h-52 w-full rounded-lg object-cover"
                        />
                      ) : (
                        <p className="py-6 text-center text-[11px] text-zinc-500">
                          Not provided
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <p className="text-xs text-zinc-300">{c.instructions}</p>

                {/* Status Controls */}
                <form
                  action={updateCaseStatusAction}
                  className="flex flex-wrap gap-2 border-t border-purple-500/15 pt-3"
                >
                  <input type="hidden" name="caseId" value={c.id} />
                  {(["open", "investigating", "resolved", "archived"] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="submit"
                        name="status"
                        value={st}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase ${
                          c.status === st
                            ? "bg-fuchsia-600 text-white"
                            : "border border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </form>

                {/* Evidence Review List */}
                <div className="space-y-2 border-t border-purple-500/15 pt-3">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-purple-300">
                    Submitted Evidence ({caseEvidence.length})
                  </p>
                  {caseEvidence.length === 0 ? (
                    <p className="text-xs text-zinc-500">
                      No evidence submitted for this case yet.
                    </p>
                  ) : (
                    caseEvidence.map((ev) => {
                      const submitter = profileMap.get(String(ev.user_id));
                      return (
                        <div
                          key={ev.id}
                          className="space-y-2 rounded-xl border border-zinc-800 bg-[#090214] p-3 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-bold text-white">
                                {submitter?.full_name || "Creator"}
                              </span>{" "}
                              <span className="text-purple-300">
                                @{submitter?.username || "user"}
                              </span>
                              {ev.evidence_url && (
                                <a
                                  href={ev.evidence_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="ml-3 font-semibold text-fuchsia-300 underline"
                                >
                                  Open Evidence ↗
                                </a>
                              )}
                            </div>
                            <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-bold uppercase text-purple-200">
                              {ev.status}
                            </span>
                          </div>
                          {ev.notes && (
                            <p className="text-zinc-400">{ev.notes}</p>
                          )}
                          <form
                            action={reviewEvidenceAction}
                            className="flex flex-wrap gap-2"
                          >
                            <input
                              type="hidden"
                              name="evidenceId"
                              value={ev.id}
                            />
                            <input
                              type="text"
                              name="reviewNotes"
                              defaultValue={ev.review_notes ?? ""}
                              placeholder="Review note..."
                              className="min-w-[180px] flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-white"
                            />
                            <button
                              type="submit"
                              name="decision"
                              value="approved"
                              className="rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-extrabold text-zinc-950"
                            >
                              Approve
                            </button>
                            <button
                              type="submit"
                              name="decision"
                              value="clarification_needed"
                              className="rounded-lg border border-amber-400/50 bg-amber-950/40 px-2.5 py-1.5 text-[11px] font-bold text-amber-200"
                            >
                              Clarify
                            </button>
                            <button
                              type="submit"
                              name="decision"
                              value="rejected"
                              className="rounded-lg bg-rose-600/85 px-2.5 py-1.5 text-[11px] font-bold text-white"
                            >
                              Reject
                            </button>
                          </form>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}