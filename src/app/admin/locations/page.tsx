import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { normalizeRole } from "@/lib/auth/roles";
import {
  addCountryAction,
  addRegionAction,
  toggleCountryFlagAction,
  toggleRegionFlagAction,
} from "./actions";

export const instant = false;

const COUNTRY_FLAGS: { key: string; label: string }[] = [
  { key: "is_active", label: "Active" },
  { key: "allow_origin", label: "Origin" },
  { key: "allow_residence", label: "Residence" },
  { key: "allow_registration", label: "Register" },
  { key: "allow_campaigns", label: "Campaigns" },
  { key: "allow_withdrawals", label: "Withdraw" },
];

export default async function AdminLocationsPage() {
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

  const [{ data: countries }, { data: regions }] = await Promise.all([
    supabase
      .from("vf_countries")
      .select("*")
      .order("name", { ascending: true }),
    supabase
      .from("vf_regions")
      .select("*")
      .order("name", { ascending: true }),
  ]);

  const regionsByCountry = new Map<string, typeof regions>();
  for (const r of regions ?? []) {
    const key = String(r.country_id);
    const list = regionsByCountry.get(key) ?? [];
    list.push(r);
    regionsByCountry.set(key, list);
  }

  const countryList = countries ?? [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white">
          Countries &amp; States Management
        </h1>
        <p className="text-xs text-purple-200/80">
          Configure international expansion with independent Origin and Residence
          controls. Deactivating a location preserves all existing user and
          financial records.
        </p>
      </div>

      {/* Add Country Form */}
      <form
        action={addCountryAction}
        className="space-y-4 rounded-3xl border border-purple-500/25 bg-[#110524] p-6"
      >
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-purple-300">
          Add Country
        </h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            name="name"
            required
            placeholder="Country name (e.g. Nigeria)"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            name="isoCode"
            required
            maxLength={3}
            placeholder="ISO Code (e.g. NG)"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs uppercase text-white"
          />
          <input
            type="text"
            name="phoneCode"
            required
            placeholder="Phone Code (e.g. +234)"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            name="currencyCode"
            defaultValue="NGN"
            placeholder="Currency (e.g. NGN)"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs uppercase text-white"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-2.5 text-xs font-extrabold text-white hover:brightness-110"
        >
          Add Country
        </button>
      </form>

      {/* Country Cards */}
      {countryList.length === 0 ? (
        <div className="rounded-2xl border border-purple-500/25 bg-[#110524] p-6 text-sm text-zinc-400">
          No countries configured yet. Add your first country above.
        </div>
      ) : (
        <div className="space-y-5">
          {countryList.map((c) => {
            const cRegions = regionsByCountry.get(String(c.id)) ?? [];

            return (
              <div
                key={c.id}
                className="space-y-4 rounded-2xl border border-purple-500/25 bg-[#110524] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-extrabold text-white">
                      {c.name}{" "}
                      <span className="font-mono text-xs text-purple-300">
                        ({c.iso_code}) • {c.phone_code} • {c.currency_code}
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {COUNTRY_FLAGS.map((flag) => {
                      const active = Boolean(c[flag.key as keyof typeof c]);
                      return (
                        <form key={flag.key} action={toggleCountryFlagAction}>
                          <input type="hidden" name="countryId" value={c.id} />
                          <input type="hidden" name="field" value={flag.key} />
                          <input
                            type="hidden"
                            name="nextValue"
                            value={active ? "false" : "true"}
                          />
                          <button
                            type="submit"
                            className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase ${
                              active
                                ? "bg-emerald-950 text-emerald-300 border border-emerald-500/40"
                                : "bg-zinc-900 text-zinc-500 border border-zinc-800"
                            }`}
                          >
                            {flag.label}: {active ? "ON" : "OFF"}
                          </button>
                        </form>
                      );
                    })}
                  </div>
                </div>

                {/* Add State/Region */}
                <form
                  action={addRegionAction}
                  className="flex flex-wrap gap-2 border-t border-purple-500/15 pt-3"
                >
                  <input type="hidden" name="countryId" value={c.id} />
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder={`Add state/region in ${c.name}...`}
                    className="min-w-[200px] flex-1 rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-fuchsia-600 px-4 py-2 text-xs font-bold text-white hover:bg-fuchsia-500"
                  >
                    Add Region
                  </button>
                </form>

                {/* Regions Grid */}
                {cRegions.length > 0 && (
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {cRegions.map((r) => (
                      <div
                        key={r.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-[#090214] px-3 py-2 text-xs"
                      >
                        <span className="font-semibold text-white">
                          {r.name}
                        </span>
                        <div className="flex gap-1">
                          {(
                            [
                              ["is_active", "Act"],
                              ["allow_origin", "Org"],
                              ["allow_residence", "Res"],
                            ] as const
                          ).map(([key, short]) => {
                            const on = Boolean(r[key]);
                            return (
                              <form key={key} action={toggleRegionFlagAction}>
                                <input
                                  type="hidden"
                                  name="regionId"
                                  value={r.id}
                                />
                                <input type="hidden" name="field" value={key} />
                                <input
                                  type="hidden"
                                  name="nextValue"
                                  value={on ? "false" : "true"}
                                />
                                <button
                                  type="submit"
                                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                    on
                                      ? "bg-purple-950 text-purple-200"
                                      : "bg-zinc-900 text-zinc-600"
                                  }`}
                                >
                                  {short}
                                </button>
                              </form>
                            );
                          })}
                        </div>
                      </div>
                    ))}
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