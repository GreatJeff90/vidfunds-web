import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { normalizeRole } from "@/lib/auth/roles";

export const instant = false;

export default async function AdminAuditLogsPage() {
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

  const [{ data: logs }, { data: profiles }] = await Promise.all([
    supabase
      .from("vf_audit_logs")
      .select("id, actor_id, entity_type, entity_id, action, metadata, created_at")
      .order("created_at", { ascending: false })
      .limit(200),
    supabase.from("vf_profiles").select("id, full_name, username, role"),
  ]);

  const profileMap = new Map((profiles ?? []).map((p) => [String(p.id), p]));
  const rows = logs ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Audit Logs</h1>
        <p className="text-xs text-purple-200/80">
          Read-only trail of staff actions across verifications, video reviews,
          payouts, support, impersonation cases, locations, and reward settings.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-purple-500/25 bg-[#110524] p-6 text-sm text-zinc-400">
          No audit log entries recorded yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-purple-500/25 bg-[#110524]">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-purple-500/20 text-[11px] uppercase tracking-wider text-purple-300">
              <tr>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {rows.map((log) => {
                const actor = log.actor_id
                  ? profileMap.get(String(log.actor_id))
                  : null;
                const metadataText =
                  log.metadata && Object.keys(log.metadata).length > 0
                    ? JSON.stringify(log.metadata)
                    : "—";

                return (
                  <tr key={log.id} className="hover:bg-purple-950/25">
                    <td className="whitespace-nowrap px-4 py-3 text-zinc-400">
                      {log.created_at
                        ? new Date(log.created_at).toLocaleString()
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-white">
                        {actor?.full_name || "Staff"}
                      </p>
                      <p className="text-[10px] uppercase text-purple-300">
                        {actor?.role ? String(actor.role).replace("_", " ") : log.actor_id || "system"}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="rounded-lg bg-purple-950 px-2 py-0.5 font-mono text-[11px] font-bold text-fuchsia-200">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      <span className="font-semibold text-white">
                        {log.entity_type}
                      </span>{" "}
                      <span className="font-mono text-[10px] text-zinc-500">
                        {String(log.entity_id).slice(0, 12)}
                      </span>
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 font-mono text-[11px] text-zinc-400">
                      {metadataText}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}