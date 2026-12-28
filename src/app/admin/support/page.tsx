import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { canAccessSection, normalizeRole } from "@/lib/auth/roles";
import { replyToTicketAction, updateTicketStatusAction } from "./actions";

export const instant = false;

export default async function AdminSupportPage() {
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

  if (!canAccessSection(normalizeRole(me?.role), "support")) {
    redirect("/admin");
  }

  const [{ data: tickets }, { data: messages }, { data: profiles }] =
    await Promise.all([
      supabase
        .from("vf_support_tickets")
        .select(
          "id, user_id, subject, category, status, assigned_to, created_at, updated_at"
        )
        .order("updated_at", { ascending: false })
        .limit(100),
      supabase
        .from("vf_support_messages")
        .select("id, ticket_id, sender_id, sender_role, body, created_at")
        .order("created_at", { ascending: true })
        .limit(500),
      supabase.from("vf_profiles").select("id, full_name, username, member_id"),
    ]);

  const profileMap = new Map((profiles ?? []).map((p) => [String(p.id), p]));
  const messagesByTicket = new Map<string, typeof messages>();

  for (const m of messages ?? []) {
    const key = String(m.ticket_id);
    const list = messagesByTicket.get(key) ?? [];
    list.push(m);
    messagesByTicket.set(key, list);
  }

  const rows = tickets ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Support Desk</h1>
        <p className="text-xs text-purple-200/80">
          Review creator inquiries, reply inside the ticket thread, and update
          resolution statuses.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-purple-500/25 bg-[#110524] p-6 text-sm text-zinc-400">
          No support tickets in the queue yet.
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((t) => {
            const creator = profileMap.get(String(t.user_id));
            const thread = messagesByTicket.get(String(t.id)) ?? [];

            return (
              <div
                key={t.id}
                className="space-y-4 rounded-2xl border border-purple-500/25 bg-[#110524] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 text-xs">
                    <p className="text-sm font-bold text-white">{t.subject}</p>
                    <p className="text-zinc-300">
                      {creator?.full_name || "Creator"}{" "}
                      <span className="text-purple-300">
                        @{creator?.username || "user"}
                      </span>{" "}
                      <span className="font-mono text-zinc-400">
                        (
                        {creator?.member_id ||
                          `VF-${String(t.user_id).replace(/-/g, "").slice(0, 8).toUpperCase()}`}
                        )
                      </span>{" "}
                      • Category:{" "}
                      <span className="uppercase text-fuchsia-300">
                        {t.category}
                      </span>
                    </p>
                    <p className="text-zinc-500">
                      Updated:{" "}
                      {t.updated_at
                        ? new Date(t.updated_at).toLocaleString()
                        : "—"}
                    </p>
                  </div>

                  <span
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase ${
                      t.status === "resolved" || t.status === "closed"
                        ? "bg-emerald-950 text-emerald-300"
                        : t.status === "pending_user"
                          ? "bg-amber-950 text-amber-300"
                          : "bg-purple-950 text-purple-200"
                    }`}
                  >
                    {String(t.status).replace("_", " ")}
                  </span>
                </div>

                {/* Message Thread */}
                <div className="max-h-60 space-y-2 overflow-y-auto rounded-xl border border-zinc-800 bg-[#090214] p-3">
                  {thread.length === 0 ? (
                    <p className="text-xs text-zinc-500">No messages yet.</p>
                  ) : (
                    thread.map((m) => {
                      const isStaff = m.sender_role !== "creator" && m.sender_role !== "user";
                      return (
                        <div
                          key={m.id}
                          className={`rounded-xl px-3 py-2 text-xs ${
                            isStaff
                              ? "ml-6 border border-fuchsia-500/30 bg-fuchsia-950/30 text-fuchsia-100"
                              : "mr-6 border border-zinc-800 bg-zinc-900 text-zinc-200"
                          }`}
                        >
                          <div className="mb-1 flex items-center justify-between gap-2 text-[10px] text-zinc-400">
                            <span className="font-bold uppercase">
                              {isStaff ? m.sender_role.replace("_", " ") : "Creator"}
                            </span>
                            <span>
                              {m.created_at
                                ? new Date(m.created_at).toLocaleString()
                                : ""}
                            </span>
                          </div>
                          <p className="whitespace-pre-wrap">{m.body}</p>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Reply Form */}
                <form
                  action={replyToTicketAction}
                  className="space-y-2.5 border-t border-purple-500/15 pt-3"
                >
                  <input type="hidden" name="ticketId" value={t.id} />
                  <textarea
                    name="body"
                    rows={2}
                    required
                    placeholder="Write a helpful reply to the creator..."
                    className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white placeholder:text-zinc-500"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <select
                      name="nextStatus"
                      defaultValue="pending_user"
                      className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
                    >
                      <option value="pending_user">Set Pending User</option>
                      <option value="open">Keep Open</option>
                      <option value="resolved">Mark Resolved</option>
                      <option value="closed">Close Ticket</option>
                    </select>
                    <button
                      type="submit"
                      className="rounded-xl bg-fuchsia-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-fuchsia-500"
                    >
                      Send Reply
                    </button>
                  </div>
                </form>

                {/* Quick Status Buttons */}
                <form
                  action={updateTicketStatusAction}
                  className="flex flex-wrap gap-2"
                >
                  <input type="hidden" name="ticketId" value={t.id} />
                  {t.status !== "resolved" && (
                    <button
                      type="submit"
                      name="status"
                      value="resolved"
                      className="rounded-lg border border-emerald-400/40 bg-emerald-950/30 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-900/40"
                    >
                      Quick Resolve
                    </button>
                  )}
                  {t.status !== "closed" && (
                    <button
                      type="submit"
                      name="status"
                      value="closed"
                      className="rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-bold text-zinc-300 hover:bg-zinc-800"
                    >
                      Close
                    </button>
                  )}
                  {(t.status === "resolved" || t.status === "closed") && (
                    <button
                      type="submit"
                      name="status"
                      value="open"
                      className="rounded-lg border border-purple-400/40 bg-purple-950/30 px-2.5 py-1 text-[11px] font-bold text-purple-200 hover:bg-purple-900/40"
                    >
                      Reopen
                    </button>
                  )}
                </form>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}