import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { normalizeRole } from "@/lib/auth/roles";
import {
  manualCreatorLevelUpdateAction,
  updateRewardLevelAction,
} from "./actions";

export const instant = false;

const VFP_RATE_NGN = 50;

export default async function AdminRewardsPage() {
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

  if (normalizeRole(me?.role) !== "super_admin") {
    redirect("/admin");
  }

  const [{ data: levels }, { data: creators }, { data: history }] =
    await Promise.all([
      supabase
        .from("vf_reward_levels")
        .select("*")
        .order("level", { ascending: true }),
      supabase
        .from("vf_profiles")
        .select(
          "id, full_name, username, member_id, level, level_eligibility_active"
        )
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("vf_level_history")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(25),
    ]);

  const creatorMap = new Map((creators ?? []).map((c) => [String(c.id), c]));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white">
          Reward Levels &amp; Commissions
        </h1>
        <p className="text-xs text-purple-200/80">
          Manage the six default creator levels (1 VFP = ₦50) and manually
          promote or pause individual creators without affecting others.
        </p>
      </div>

      {/* 6 Default Levels Table */}
      <section className="space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-purple-300">
          Default Creator Levels &amp; Commission Settings
        </h2>
        <div className="space-y-3">
          {(levels ?? []).map((lvl) => {
            const gross = Number(lvl.gross_ngn);
            const commPct = Number(lvl.commission_pct);
            const commAmt = (gross * commPct) / 100;
            const netAmt = gross - commAmt;
            const vfpReward = netAmt / VFP_RATE_NGN;

            return (
              <form
                key={lvl.level}
                action={updateRewardLevelAction}
                className="space-y-3 rounded-2xl border border-purple-500/25 bg-[#110524] p-4"
              >
                <input type="hidden" name="level" value={lvl.level} />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <p className="text-sm font-extrabold text-white">
                    {lvl.name} —{" "}
                    <span className="text-emerald-300">
                      Creator gets ₦{netAmt.toFixed(0)} ({vfpReward.toFixed(2)}{" "}
                      VFP)
                    </span>{" "}
                    •{" "}
                    <span className="text-fuchsia-300">
                      VidFunds gets ₦{commAmt.toFixed(0)}
                    </span>
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-5">
                  <label className="space-y-1 text-[11px] text-purple-200/80">
                    <span>Level Name</span>
                    <input
                      type="text"
                      name="name"
                      defaultValue={lvl.name}
                      className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
                    />
                  </label>
                  <label className="space-y-1 text-[11px] text-purple-200/80">
                    <span>Gross Value (₦)</span>
                    <input
                      type="number"
                      name="grossNgn"
                      min={0}
                      step="1"
                      defaultValue={gross}
                      className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
                    />
                  </label>
                  <label className="space-y-1 text-[11px] text-purple-200/80">
                    <span>Commission (%)</span>
                    <input
                      type="number"
                      name="commissionPct"
                      min={0}
                      max={100}
                      step="0.5"
                      defaultValue={commPct}
                      className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
                    />
                  </label>
                  <label className="space-y-1 text-[11px] text-purple-200/80">
                    <span>Videos to Next</span>
                    <input
                      type="number"
                      name="requiredVideos"
                      min={0}
                      defaultValue={lvl.required_videos_for_next}
                      className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
                    />
                  </label>
                  <label className="space-y-1 text-[11px] text-purple-200/80">
                    <span>Status</span>
                    <select
                      name="isActive"
                      defaultValue={lvl.is_active ? "true" : "false"}
                      className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
                    >
                      <option value="true">Active</option>
                      <option value="false">Inactive</option>
                    </select>
                  </label>
                </div>

                <button
                  type="submit"
                  className="rounded-xl bg-fuchsia-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-fuchsia-500"
                >
                  Save Level {lvl.level}
                </button>
              </form>
            );
          })}
        </div>
      </section>

      {/* Manual Creator Level Management */}
      <section className="space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-purple-300">
          Manage Selected Creator Levels
        </h2>
        <div className="space-y-2">
          {(creators ?? []).map((c) => (
            <form
              key={c.id}
              action={manualCreatorLevelUpdateAction}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-500/25 bg-[#110524] p-4 text-xs"
            >
              <input type="hidden" name="userId" value={c.id} />
              <div>
                <p className="text-sm font-bold text-white">
                  {c.full_name || "Creator"}{" "}
                  <span className="text-purple-300">
                    @{c.username || "user"}
                  </span>{" "}
                  <span className="font-mono text-[11px] text-zinc-400">
                    (
                    {c.member_id ||
                      `VF-${String(c.id).replace(/-/g, "").slice(0, 8).toUpperCase()}`}
                    )
                  </span>
                </p>
                <p className="text-zinc-400">
                  Current: Level {c.level ?? 1} • Eligibility:{" "}
                  <span
                    className={
                      c.level_eligibility_active !== false
                        ? "text-emerald-300"
                        : "text-rose-300"
                    }
                  >
                    {c.level_eligibility_active !== false
                      ? "Active"
                      : "Deactivated"}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  name="newLevel"
                  defaultValue={String(c.level ?? 1)}
                  className="rounded-xl border border-purple-500/30 bg-[#090214] px-2.5 py-1.5 text-xs text-white"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      Level {n}
                    </option>
                  ))}
                </select>
                <select
                  name="eligibilityActive"
                  defaultValue={
                    c.level_eligibility_active !== false ? "true" : "false"
                  }
                  className="rounded-xl border border-purple-500/30 bg-[#090214] px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="true">Eligible</option>
                  <option value="false">Paused</option>
                </select>
                <input
                  type="text"
                  name="reason"
                  placeholder="Reason (e.g. Special Promotion)"
                  className="rounded-xl border border-purple-500/30 bg-[#090214] px-2.5 py-1.5 text-xs text-white"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-extrabold text-zinc-950 hover:bg-emerald-400"
                >
                  Apply
                </button>
              </div>
            </form>
          ))}
        </div>
      </section>

      {/* Recent Manual Level Change History */}
      {(history ?? []).length > 0 && (
        <section className="space-y-3 rounded-3xl border border-zinc-800 bg-zinc-900/60 p-5">
          <h2 className="text-sm font-extrabold text-white">
            Recent Level Change History
          </h2>
          <div className="space-y-1.5 text-xs">
            {(history ?? []).map((h) => {
              const target = creatorMap.get(String(h.user_id));
              return (
                <div
                  key={h.id}
                  className="flex flex-wrap justify-between gap-2 border-b border-zinc-800 pb-1.5 text-zinc-300"
                >
                  <span>
                    <strong className="text-white">
                      {target?.full_name || h.user_id}
                    </strong>{" "}
                    Level {h.previous_level} → Level {h.new_level} (
                    {h.new_eligibility ? "Eligible" : "Paused"}) — {h.reason}
                  </span>
                  <span className="text-zinc-500">
                    {h.created_at
                      ? new Date(h.created_at).toLocaleString()
                      : ""}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}