import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  canAccessSectionWithCustomRole,
  loadUserCustomRole,
  normalizeRole,
  normalizeRoles,
} from "@/lib/auth/roles";
import AdminSearchBar from "@/components/admin/AdminSearchBar";
import {
  claimWithdrawalAction,
  completeWithdrawalAction,
  markWithdrawalProcessingAction,
  releaseWithdrawalAction,
} from "./actions";

export const instant = false;

export default async function AdminPayoutsPage({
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
  if (!canAccessSectionWithCustomRole(meRole, "payouts", customRole, meRoles)) {
    redirect("/admin");
  }

  const [{ data: withdrawals }, { data: profiles }] = await Promise.all([
    supabase
      .from("vf_withdrawals")
      .select(
        "id, user_id, vfp_amount, ngn_value, payout_method, destination_details, currency, status, claimed_by, release_reason, payment_reference, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(200),
    supabase.from("vf_profiles").select("id, full_name, username, member_id"),
  ]);

  const profileMap = new Map((profiles ?? []).map((p) => [String(p.id), p]));

  const rows = (withdrawals ?? []).filter((w) => {
    if (!query) return true;
    const creator = profileMap.get(String(w.user_id));
    const memberId =
      creator?.member_id ||
      `VF-${String(w.user_id).replace(/-/g, "").slice(0, 8).toUpperCase()}`;
    const hay = [
      w.user_id,
      memberId,
      creator?.full_name,
      creator?.username,
      w.destination_details,
      w.payment_reference,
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
          Payout Agent Console
        </h1>
        <p className="text-xs text-purple-200/80">
          Claim an available withdrawal order to process it. Only one agent can
          hold an order at a time, and completed orders cannot be released.
        </p>
      </div>

      <AdminSearchBar
        initialValue={q}
        placeholder="Search @username, Member ID, User ID, account, or TXN ref..."
      />

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-purple-500/25 bg-[#110524] p-6 text-sm text-zinc-400">
          No withdrawal orders match {query ? `"${q}"` : "the queue yet"}.
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((w) => {
            const creator = profileMap.get(String(w.user_id));
            const isClaimedByMe = w.claimed_by === user.id;
            const isAvailable =
              w.status === "available" || w.status === "released";

            return (
              <div
                key={w.id}
                className="space-y-3 rounded-2xl border border-purple-500/25 bg-[#110524] p-5"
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
                          `VF-${String(w.user_id).replace(/-/g, "").slice(0, 8).toUpperCase()}`}
                        )
                      </span>
                    </p>
                    <p className="text-zinc-200">
                      <span className="font-bold text-emerald-300">
                        {Number(w.vfp_amount)} VFP
                      </span>{" "}
                      - ₦{Number(w.ngn_value).toLocaleString()} ({w.currency}) •{" "}
                      <span className="uppercase text-fuchsia-300">
                        {String(w.payout_method).replace("_", " ")}
                      </span>
                    </p>
                    <p className="text-zinc-400">
                      Destination:{" "}
                      <span className="font-mono text-zinc-200">
                        {w.destination_details}
                      </span>
                    </p>
                    {w.payment_reference && (
                      <p className="text-emerald-300">
                        Ref: {w.payment_reference}
                      </p>
                    )}
                    {w.release_reason && isAvailable && (
                      <p className="text-amber-300">
                        Last released: {w.release_reason}
                      </p>
                    )}
                  </div>

                  <span
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase ${
                      w.status === "completed"
                        ? "bg-emerald-950 text-emerald-300"
                        : w.status === "processing" || w.status === "claimed"
                          ? "bg-amber-950 text-amber-300"
                          : "bg-purple-950 text-purple-200"
                    }`}
                  >
                    {w.status}
                  </span>
                </div>

                {isAvailable && (
                  <form
                    action={claimWithdrawalAction}
                    className="border-t border-purple-500/15 pt-3"
                  >
                    <input type="hidden" name="withdrawalId" value={w.id} />
                    <button
                      type="submit"
                      className="rounded-xl bg-fuchsia-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-fuchsia-500"
                    >
                      Claim Order
                    </button>
                  </form>
                )}

                {isClaimedByMe &&
                  (w.status === "claimed" || w.status === "processing") && (
                    <div className="space-y-3 border-t border-purple-500/15 pt-3">
                      <div className="flex flex-wrap gap-2">
                        {w.status === "claimed" && (
                          <form action={markWithdrawalProcessingAction}>
                            <input
                              type="hidden"
                              name="withdrawalId"
                              value={w.id}
                            />
                            <button
                              type="submit"
                              className="rounded-xl border border-amber-400/50 bg-amber-950/40 px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-amber-900/50"
                            >
                              Mark Processing
                            </button>
                          </form>
                        )}
                      </div>

                      <form
                        action={completeWithdrawalAction}
                        className="flex flex-wrap gap-2"
                      >
                        <input type="hidden" name="withdrawalId" value={w.id} />
                        <input
                          type="text"
                          name="paymentReference"
                          required
                          placeholder="Bank / TXN reference..."
                          className="min-w-[200px] flex-1 rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-zinc-950 hover:bg-emerald-400"
                        >
                          Mark Completed
                        </button>
                      </form>

                      <form
                        action={releaseWithdrawalAction}
                        className="flex flex-wrap gap-2"
                      >
                        <input type="hidden" name="withdrawalId" value={w.id} />
                        <input
                          type="text"
                          name="releaseReason"
                          placeholder="Reason for releasing (optional)..."
                          className="min-w-[200px] flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-white"
                        />
                        <button
                          type="submit"
                          className="rounded-xl border border-rose-400/40 bg-rose-950/40 px-3.5 py-2 text-xs font-bold text-rose-200 hover:bg-rose-900/50"
                        >
                          Release Order
                        </button>
                      </form>
                    </div>
                  )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}