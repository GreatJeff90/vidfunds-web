import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ASSIGNABLE_STAFF_ROLES,
  canAccessSection,
  normalizeRole,
  type AdminRole,
} from "@/lib/auth/roles";

async function assignRoleAction(formData: FormData) {
  "use server";
  const targetUserId = String(formData.get("userId") ?? "").trim();
  const nextRole = normalizeRole(String(formData.get("role") ?? "user"));

  if (!targetUserId) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: me } = await supabase
    .from("vf_profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (normalizeRole(me?.role) !== "super_admin") return;

  const { error } = await supabase
    .from("vf_profiles")
    .update({ role: nextRole as AdminRole })
    .eq("id", targetUserId);

  if (error) {
    throw new Error(`Failed to update role: ${error.message}`);
  }

  revalidatePath("/admin/team");
  revalidatePath("/admin");
}

export default async function AdminTeamPage() {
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

  if (!canAccessSection(normalizeRole(me?.role), "team")) {
    redirect("/admin");
  }

  const { data: members } = await supabase
    .from("vf_profiles")
    .select("id, full_name, username, role")
    .order("role", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Staff &amp; Role Assignment</h1>
      <p className="text-xs text-purple-200/80">
        Only Super Admin can assign logins to Campaign Managers, Verifiers,
        Video Reviewers, Payout Agents, and Support Agents.
      </p>

      <div className="space-y-2">
        {(members ?? []).map((m) => (
          <form
            key={m.id}
            action={assignRoleAction}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-500/25 bg-[#110524] p-4"
          >
            <div className="text-xs">
              <p className="text-sm font-bold text-white">
                {m.full_name || "User"}{" "}
                <span className="text-purple-300">@{m.username || "member"}</span>
              </p>
              <p className="font-mono text-[11px] text-zinc-400">{m.id}</p>
            </div>

            <div className="flex items-center gap-2">
              <input type="hidden" name="userId" value={m.id} />
              <select
                name="role"
                defaultValue={normalizeRole(m.role)}
                className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
              >
                {ASSIGNABLE_STAFF_ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="rounded-xl bg-fuchsia-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-fuchsia-500"
              >
                Save Role
              </button>
            </div>
          </form>
        ))}
      </div>
    </div>
  );
}