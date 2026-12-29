import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ASSIGNABLE_STAFF_ROLES,
  canAccessSectionWithCustomRole,
  formatRoleLabel,
  getPrimaryRole,
  loadUserCustomRole,
  normalizeRole,
  normalizeRoles,
  type AdminRole,
} from "@/lib/auth/roles";
import AdminSearchBar from "@/components/admin/AdminSearchBar";

async function assignRolesAction(formData: FormData) {
  "use server";
  const targetUserId = String(formData.get("userId") ?? "").trim();
  const rawRoles = formData
    .getAll("roles")
    .map((v) => String(v).trim())
    .filter(Boolean);

  if (!targetUserId) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const [{ data: me }, myCustomRole] = await Promise.all([
    supabase
      .from("vf_profiles")
      .select("role, roles")
      .eq("id", user.id)
      .maybeSingle(),
    loadUserCustomRole(supabase, user.id),
  ]);

  const myRoles = normalizeRoles(me?.roles, me?.role);
  const isSuper =
    normalizeRole(me?.role) === "super_admin" ||
    myRoles.includes("super_admin");
  if (!isSuper) return;

  const nextRoles: AdminRole[] = rawRoles.includes("super_admin")
    ? ["super_admin"]
    : normalizeRoles(rawRoles, null);

  const primaryRole = getPrimaryRole(nextRoles);

  const { error } = await supabase
    .from("vf_profiles")
    .update({
      role: primaryRole,
      roles: nextRoles,
    })
    .eq("id", targetUserId);

  if (error) {
    throw new Error(`Failed to update roles: ${error.message}`);
  }

  revalidatePath("/admin/team");
  revalidatePath("/admin");
}

export default async function AdminTeamPage({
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

  const [{ data: me }, myCustomRole] = await Promise.all([
    supabase
      .from("vf_profiles")
      .select("role, roles")
      .eq("id", user.id)
      .maybeSingle(),
    loadUserCustomRole(supabase, user.id),
  ]);

  const meRole = normalizeRole(me?.role);
  const meRoles = normalizeRoles(me?.roles, me?.role);

  if (!canAccessSectionWithCustomRole(meRole, "team", myCustomRole, meRoles)) {
    redirect("/admin");
  }

  const { data: members } = await supabase
    .from("vf_profiles")
    .select("id, full_name, username, role, roles")
    .order("role", { ascending: false })
    .limit(200);

  const staffCheckboxes = ASSIGNABLE_STAFF_ROLES.filter(
    (r) => r.value !== "user"
  );

  const filteredMembers = (members ?? []).filter((m) => {
    if (!query) return true;
    const memberRoles = normalizeRoles(m.roles, m.role);
    const hay = [
      m.id,
      m.full_name,
      m.username,
      m.role,
      ...memberRoles,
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
          Staff &amp; Role Assignment
        </h1>
        <p className="mt-1 text-xs text-purple-200/80">
          Tick multiple roles per account (e.g. Campaign Manager + Payout Agent
          + Verification Officer). Checking Super Admin automatically grants
          access to every console section.
        </p>
      </div>

      <AdminSearchBar
        initialValue={q}
        placeholder="Search @username, name, User ID, or role..."
      />

      {filteredMembers.length === 0 ? (
        <div className="rounded-2xl border border-purple-500/25 bg-[#110524] p-6 text-sm text-zinc-400">
          No members match {query ? `"${q}"` : "your team list"}.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMembers.map((m) => {
            const memberRole = normalizeRole(m.role);
            const memberRoles = normalizeRoles(m.roles, m.role);
            const isSuper = memberRoles.includes("super_admin");

            return (
              <form
                key={m.id}
                action={assignRolesAction}
                className="space-y-4 rounded-2xl border border-purple-500/25 bg-[#110524] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs">
                    <p className="text-sm font-bold text-white">
                      {m.full_name || "User"}{" "}
                      <span className="text-purple-300">
                        @{m.username || "member"}
                      </span>
                    </p>
                    <p className="font-mono text-[11px] text-zinc-400">
                      {m.id}
                    </p>
                  </div>

                  <span className="rounded-lg border border-fuchsia-500/30 bg-[#090214] px-3 py-1 text-[11px] font-semibold text-fuchsia-200">
                    {formatRoleLabel(memberRole, null, memberRoles)}
                  </span>
                </div>

                <input type="hidden" name="userId" value={m.id} />

                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {staffCheckboxes.map((r) => {
                    const checked = memberRoles.includes(r.value);
                    const isSuperOption = r.value === "super_admin";

                    return (
                      <label
                        key={r.value}
                        className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                          checked
                            ? "border-fuchsia-500/60 bg-fuchsia-950/40 text-white"
                            : "border-purple-500/20 bg-[#090214] text-purple-200/80 hover:border-purple-500/40"
                        }`}
                      >
                        <input
                          type="checkbox"
                          name="roles"
                          value={r.value}
                          defaultChecked={checked}
                          className="h-4 w-4 rounded accent-fuchsia-500"
                        />
                        <span className="font-medium">
                          {r.label}
                          {isSuperOption ? " (All Access)" : ""}
                        </span>
                      </label>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-purple-500/15 pt-3">
                  <p className="text-[11px] text-purple-300/70">
                    {isSuper
                      ? "Super Admin active — full platform access enabled."
                      : "Leave all unchecked to keep Creator-only access."}
                  </p>
                  <button
                    type="submit"
                    className="rounded-xl bg-fuchsia-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-fuchsia-500"
                  >
                    Save Roles
                  </button>
                </div>
              </form>
            );
          })}
        </div>
      )}
    </div>
  );
}