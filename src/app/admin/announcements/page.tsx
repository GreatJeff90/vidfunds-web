import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAnyStaff, normalizeRole } from "@/lib/auth/roles";
import {
  createAnnouncementAction,
  updateAnnouncementStatusAction,
} from "./actions";

export const instant = false;

export default async function AdminAnnouncementsPage() {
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

  const { data: announcements } = await supabase
    .from("vf_announcements")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  const rows = announcements ?? [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white">
          Announcements &amp; Communications
        </h1>
        <p className="text-xs text-purple-200/80">
          Broadcast updates to all creators, verified accounts only, or specific
          creator levels.
        </p>
      </div>

      {/* Create Announcement Form */}
      <form
        action={createAnnouncementAction}
        className="space-y-4 rounded-3xl border border-purple-500/25 bg-[#110524] p-6"
      >
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-purple-300">
          New Announcement
        </h2>

        <input
          type="text"
          name="title"
          required
          placeholder="Announcement title"
          className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
        />

        <textarea
          name="body"
          rows={3}
          required
          placeholder="Write your message for creators..."
          className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <select
            name="audienceScope"
            defaultValue="all"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          >
            <option value="all">All Users</option>
            <option value="verified_only">Verified Creators Only</option>
            <option value="level_1">Level 1 Only</option>
            <option value="level_2">Level 2 Only</option>
            <option value="level_3">Level 3 Only</option>
            <option value="level_4">Level 4 Only</option>
            <option value="level_5">Level 5 Only</option>
            <option value="level_6">Level 6 Only</option>
          </select>

          <select
            name="priority"
            defaultValue="normal"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          >
            <option value="low">Low Priority</option>
            <option value="normal">Normal Priority</option>
            <option value="high">High Priority</option>
            <option value="urgent">Urgent</option>
          </select>

          <select
            name="status"
            defaultValue="published"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
          >
            <option value="published">Publish Immediately</option>
            <option value="draft">Save as Draft</option>
          </select>
        </div>

        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-2.5 text-xs font-extrabold text-white hover:brightness-110"
        >
          Post Announcement
        </button>
      </form>

      {/* Announcements List */}
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-purple-500/25 bg-[#110524] p-6 text-sm text-zinc-400">
          No announcements posted yet.
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((a) => (
            <div
              key={a.id}
              className="space-y-3 rounded-2xl border border-purple-500/25 bg-[#110524] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1 text-xs">
                  <p className="text-base font-extrabold text-white">
                    {a.title}
                  </p>
                  <p className="text-zinc-400">
                    Audience:{" "}
                    <span className="uppercase text-purple-300">
                      {String(a.audience_scope).replace("_", " ")}
                    </span>{" "}
                    • Priority:{" "}
                    <span className="uppercase text-fuchsia-300">
                      {a.priority}
                    </span>
                  </p>
                </div>
                <span
                  className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase ${
                    a.status === "published"
                      ? "bg-emerald-950 text-emerald-300"
                      : a.status === "draft"
                        ? "bg-amber-950 text-amber-300"
                        : "bg-zinc-900 text-zinc-400"
                  }`}
                >
                  {a.status}
                </span>
              </div>

              <p className="whitespace-pre-wrap text-xs text-zinc-200">
                {a.body}
              </p>

              <form
                action={updateAnnouncementStatusAction}
                className="flex flex-wrap gap-2 border-t border-purple-500/15 pt-3"
              >
                <input type="hidden" name="id" value={a.id} />
                {(["published", "draft", "archived"] as const).map((st) => (
                  <button
                    key={st}
                    type="submit"
                    name="status"
                    value={st}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase ${
                      a.status === st
                        ? "bg-fuchsia-600 text-white"
                        : "border border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}