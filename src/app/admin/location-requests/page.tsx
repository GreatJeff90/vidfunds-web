import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAnyStaff, normalizeRole } from "@/lib/auth/roles";
import { decideLocationRequestAction } from "./actions";

export const instant = false;

export default async function AdminLocationRequestsPage() {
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

  const [{ data: requests }, { data: profiles }] = await Promise.all([
    supabase
      .from("vf_location_change_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("vf_profiles").select("id, full_name, username, member_id"),
  ]);

  const profileMap = new Map((profiles ?? []).map((p) => [String(p.id), p]));
  const rows = requests ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">
          Location Change Requests
        </h1>
        <p className="text-xs text-purple-200/80">
          Approve or reject creator requests to update their private Country /
          State of Origin or Residence. All decisions are logged.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-purple-500/25 bg-[#110524] p-6 text-sm text-zinc-400">
          No location change requests submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((r) => {
            const creator = profileMap.get(String(r.user_id));
            const isPending = r.status === "pending";

            return (
              <div
                key={r.id}
                className="space-y-4 rounded-2xl border border-purple-500/25 bg-[#110524] p-5 text-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-white">
                      {creator?.full_name || "Creator"}{" "}
                      <span className="text-purple-300">
                        @{creator?.username || "user"}
                      </span>{" "}
                      <span className="font-mono text-[11px] text-zinc-400">
                        (
                        {creator?.member_id ||
                          `VF-${String(r.user_id).replace(/-/g, "").slice(0, 8).toUpperCase()}`}
                        )
                      </span>
                    </p>
                    <p className="mt-0.5 text-zinc-400">
                      Type:{" "}
                      <span className="font-semibold uppercase text-fuchsia-300">
                        {r.request_type}
                      </span>{" "}
                      • Submitted:{" "}
                      {r.created_at
                        ? new Date(r.created_at).toLocaleString()
                        : "—"}
                    </p>
                  </div>

                  <span
                    className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase ${
                      r.status === "approved"
                        ? "bg-emerald-950 text-emerald-300"
                        : r.status === "rejected"
                          ? "bg-rose-950 text-rose-300"
                          : "bg-amber-950 text-amber-300"
                    }`}
                  >
                    {r.status}
                  </span>
                </div>

                {/* Current vs Proposed */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-zinc-800 bg-[#090214] p-3">
                    <p className="mb-1 text-[10px] font-bold uppercase text-zinc-400">
                      Current
                    </p>
                    <p className="text-zinc-300">
                      Origin: {r.current_state_of_origin || "—"},{" "}
                      {r.current_country_of_origin || "—"}
                    </p>
                    <p className="text-zinc-300">
                      Residence: {r.current_state_of_residence || "—"},{" "}
                      {r.current_country_of_residence || "—"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-fuchsia-500/30 bg-[#090214] p-3">
                    <p className="mb-1 text-[10px] font-bold uppercase text-fuchsia-300">
                      Proposed
                    </p>
                    <p className="text-white">
                      Origin:{" "}
                      {r.proposed_state_of_origin ||
                        r.current_state_of_origin ||
                        "—"}
                      ,{" "}
                      {r.proposed_country_of_origin ||
                        r.current_country_of_origin ||
                        "—"}
                    </p>
                    <p className="text-white">
                      Residence:{" "}
                      {r.proposed_state_of_residence ||
                        r.current_state_of_residence ||
                        "—"}
                      ,{" "}
                      {r.proposed_country_of_residence ||
                        r.current_country_of_residence ||
                        "—"}
                    </p>
                  </div>
                </div>

                <p className="text-zinc-300">
                  <strong className="text-purple-200">Reason:</strong>{" "}
                  {r.reason}
                </p>

                {r.decision_notes && (
                  <p className="text-zinc-400">
                    <strong className="text-zinc-200">Admin Note:</strong>{" "}
                    {r.decision_notes}
                  </p>
                )}

                {isPending && (
                  <form
                    action={decideLocationRequestAction}
                    className="flex flex-wrap gap-2 border-t border-purple-500/15 pt-3"
                  >
                    <input type="hidden" name="requestId" value={r.id} />
                    <input
                      type="text"
                      name="decisionNotes"
                      placeholder="Optional note or rejection reason..."
                      className="min-w-[200px] flex-1 rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="submit"
                      name="decision"
                      value="approved"
                      className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-zinc-950 hover:bg-emerald-400"
                    >
                      Approve &amp; Update
                    </button>
                    <button
                      type="submit"
                      name="decision"
                      value="rejected"
                      className="rounded-xl bg-rose-600/85 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
                    >
                      Reject
                    </button>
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