import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { normalizeRole } from "@/lib/auth/roles";
import {
  addWithdrawalTierAction,
  togglePaymentMethodAction,
  toggleWithdrawalTierAction,
} from "./actions";

export const instant = false;

export default async function AdminWithdrawalsConfigPage() {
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

  const [{ data: tiers }, { data: methods }] = await Promise.all([
    supabase
      .from("vf_withdrawal_tiers")
      .select("*")
      .order("vfp_amount", { ascending: true }),
    supabase
      .from("vf_payment_methods")
      .select("*")
      .order("label", { ascending: true }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white">
          Withdrawal Tiers &amp; Payment Methods
        </h1>
        <p className="text-xs text-purple-200/80">
          Manage the 11 fixed withdrawal tiers (300–30,000 VFP) and enable or
          disable supported payout channels. Historical withdrawal orders stay
          unchanged.
        </p>
      </div>

      {/* Add Tier Form */}
      <form
        action={addWithdrawalTierAction}
        className="space-y-3 rounded-3xl border border-purple-500/25 bg-[#110524] p-5"
      >
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-purple-300">
          Add Fixed Withdrawal Tier
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="number"
            name="vfpAmount"
            required
            min={1}
            placeholder="VFP Amount (e.g. 1200)"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          />
          <input
            type="number"
            name="ngnValue"
            required
            min={1}
            placeholder="NGN Value (e.g. 60000)"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          />
          <input
            type="number"
            name="feePct"
            min={0}
            max={100}
            step="0.5"
            defaultValue={0}
            placeholder="Fee (%)"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-2 text-xs font-extrabold text-white hover:brightness-110"
        >
          Add Tier
        </button>
      </form>

      {/* Fixed Tiers List */}
      <section className="space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-purple-300">
          Configured Withdrawal Tiers ({(tiers ?? []).length})
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {(tiers ?? []).map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-purple-500/25 bg-[#110524] p-4 text-xs"
            >
              <div>
                <p className="text-sm font-extrabold text-white">
                  {Number(t.vfp_amount).toLocaleString()} VFP
                </p>
                <p className="text-emerald-300">
                  ₦{Number(t.ngn_value).toLocaleString()} • Fee:{" "}
                  {Number(t.fee_pct)}%
                </p>
              </div>
              <form action={toggleWithdrawalTierAction}>
                <input type="hidden" name="tierId" value={t.id} />
                <input
                  type="hidden"
                  name="nextActive"
                  value={t.is_active ? "false" : "true"}
                />
                <button
                  type="submit"
                  className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase ${
                    t.is_active
                      ? "border border-emerald-500/40 bg-emerald-950 text-emerald-300"
                      : "border border-zinc-800 bg-zinc-900 text-zinc-500"
                  }`}
                >
                  {t.is_active ? "Active" : "Off"}
                </button>
              </form>
            </div>
          ))}
        </div>
      </section>

      {/* Payment Methods */}
      <section className="space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-purple-300">
          Supported Payout Methods
        </h2>
        <div className="space-y-2.5">
          {(methods ?? []).map((m) => (
            <div
              key={m.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-500/25 bg-[#110524] p-4 text-xs"
            >
              <div>
                <p className="text-sm font-bold text-white">
                  {m.label}{" "}
                  <span className="font-mono text-[11px] text-purple-300">
                    ({m.code}) • {m.currency_scope}
                  </span>
                </p>
                {m.instructions && (
                  <p className="text-zinc-400">{m.instructions}</p>
                )}
              </div>
              <form action={togglePaymentMethodAction}>
                <input type="hidden" name="methodId" value={m.id} />
                <input
                  type="hidden"
                  name="nextActive"
                  value={m.is_active ? "false" : "true"}
                />
                <button
                  type="submit"
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                    m.is_active
                      ? "bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                      : "border border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                  }`}
                >
                  {m.is_active ? "Enabled" : "Disabled"}
                </button>
              </form>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}