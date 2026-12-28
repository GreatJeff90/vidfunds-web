import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { normalizeRole } from "@/lib/auth/roles";
import {
  createCustomRoleAction,
  createDepartmentAction,
  toggleCustomRoleAction,
  toggleDepartmentAction,
} from "./actions";

export const instant = false;

const SECTION_OPTIONS = [
  "overview",
  "verifications",
  "campaigns",
  "reviews",
  "payouts",
  "support",
  "impersonation",
  "locations",
  "location-requests",
  "rewards",
  "withdrawals-config",
  "announcements",
  "audit-logs",
  "team",
  "settings",
];

const ACTION_OPTIONS = [
  "view",
  "create",
  "edit",
  "submit_for_approval",
  "approve",
  "reject",
  "publish",
  "pause",
  "assign",
  "claim",
  "release",
  "process",
  "export",
  "manage_staff",
];

export default async function AdminDepartmentsPage() {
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

  const [{ data: departments }, { data: roles }] = await Promise.all([
    supabase
      .from("vf_departments")
      .select("*")
      .order("name", { ascending: true }),
    supabase
      .from("vf_custom_roles")
      .select("*")
      .order("name", { ascending: true }),
  ]);

  const deptList = departments ?? [];
  const rolesByDept = new Map<string, typeof roles>();
  for (const r of roles ?? []) {
    const key = String(r.department_id);
    const list = rolesByDept.get(key) ?? [];
    list.push(r);
    rolesByDept.set(key, list);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white">
          Staff Departments &amp; Custom Roles
        </h1>
        <p className="text-xs text-purple-200/80">
          Create unlimited departments and custom staff roles with granular
          section and action permissions.
        </p>
      </div>

      {/* Add Department */}
      <form
        action={createDepartmentAction}
        className="space-y-3 rounded-3xl border border-purple-500/25 bg-[#110524] p-6"
      >
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-purple-300">
          Create Department
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          <input
            type="text"
            name="name"
            required
            placeholder="Department name (e.g. Regional Growth)"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            name="description"
            placeholder="Short description..."
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-2 text-xs font-extrabold text-white hover:brightness-110"
        >
          Add Department
        </button>
      </form>

      {/* Add Custom Role */}
      <form
        action={createCustomRoleAction}
        className="space-y-4 rounded-3xl border border-purple-500/25 bg-[#110524] p-6"
      >
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-purple-300">
          Create Custom Role
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          <select
            name="departmentId"
            required
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          >
            <option value="">Select department...</option>
            {deptList.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            name="name"
            required
            placeholder="Role name (e.g. Payout Supervisor)"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            name="regionScope"
            placeholder="Country/Region scope (optional)"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          />
        </div>

        <input
          type="text"
          name="description"
          placeholder="Role description (optional)"
          className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
        />

        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase text-purple-200/80">
            Allowed Dashboard Sections
          </p>
          <div className="flex flex-wrap gap-2">
            {SECTION_OPTIONS.map((sec) => (
              <label
                key={sec}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#090214] px-2.5 py-1 text-[11px] text-zinc-200"
              >
                <input
                  type="checkbox"
                  name="allowedSections"
                  value={sec}
                  className="accent-fuchsia-500"
                />
                <span>{sec}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase text-purple-200/80">
            Allowed Actions
          </p>
          <div className="flex flex-wrap gap-2">
            {ACTION_OPTIONS.map((act) => (
              <label
                key={act}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#090214] px-2.5 py-1 text-[11px] text-zinc-200"
              >
                <input
                  type="checkbox"
                  name="allowedActions"
                  value={act}
                  className="accent-emerald-500"
                />
                <span>{act.replaceAll("_", " ")}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="rounded-xl bg-fuchsia-600 px-5 py-2 text-xs font-extrabold text-white hover:bg-fuchsia-500"
        >
          Create Custom Role
        </button>
      </form>

      {/* Department Cards */}
      <div className="space-y-4">
        {deptList.map((d) => {
          const deptRoles = rolesByDept.get(String(d.id)) ?? [];

          return (
            <div
              key={d.id}
              className="space-y-3 rounded-2xl border border-purple-500/25 bg-[#110524] p-5 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-base font-extrabold text-white">
                    {d.name}
                  </p>
                  {d.description && (
                    <p className="text-zinc-400">{d.description}</p>
                  )}
                </div>
                <form action={toggleDepartmentAction}>
                  <input type="hidden" name="id" value={d.id} />
                  <input
                    type="hidden"
                    name="nextActive"
                    value={d.is_active ? "false" : "true"}
                  />
                  <button
                    type="submit"
                    className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase ${
                      d.is_active
                        ? "border border-emerald-500/40 bg-emerald-950 text-emerald-300"
                        : "border border-zinc-800 bg-zinc-900 text-zinc-500"
                    }`}
                  >
                    {d.is_active ? "Active" : "Inactive"}
                  </button>
                </form>
              </div>

              {deptRoles.length > 0 && (
                <div className="grid gap-2 border-t border-purple-500/15 pt-3 sm:grid-cols-2">
                  {deptRoles.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-start justify-between gap-2 rounded-xl border border-zinc-800 bg-[#090214] p-3"
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-white">
                          {r.name}
                          {r.region_scope && (
                            <span className="ml-2 text-[10px] font-normal text-purple-300">
                              ({r.region_scope})
                            </span>
                          )}
                        </p>
                        {r.description && (
                          <p className="text-[11px] text-zinc-400">
                            {r.description}
                          </p>
                        )}
                        <p className="text-[10px] text-zinc-500">
                          Sections:{" "}
                          {(r.allowed_sections ?? []).join(", ") || "none"}
                        </p>
                        <p className="text-[10px] text-zinc-500">
                          Actions:{" "}
                          {(r.allowed_actions ?? []).join(", ") || "none"}
                        </p>
                      </div>
                      <form action={toggleCustomRoleAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <input
                          type="hidden"
                          name="nextActive"
                          value={r.is_active ? "false" : "true"}
                        />
                        <button
                          type="submit"
                          className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                            r.is_active
                              ? "bg-emerald-950 text-emerald-300"
                              : "bg-zinc-900 text-zinc-500"
                          }`}
                        >
                          {r.is_active ? "On" : "Off"}
                        </button>
                      </form>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}