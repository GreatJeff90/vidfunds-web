"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpCircle,
  CheckCircle2,
  Crown,
  Loader2,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import {
  setUserAccountStatusAction,
  setUserLevelAction,
  setUserRoleAction,
} from "@/app/admin/super-admin-actions";
import { formatRoleLabel, type AdminRole } from "@/lib/auth/roles";

export interface SuperAdminUserRow {
  id: string;
  memberId: string;
  fullName: string;
  username: string;
  role: AdminRole;
  accountStatus: "active" | "pending" | "suspended";
  level: number;
  approvedVideosCount: number;
  countryOfOrigin: string;
  stateOfOrigin: string;
  countryOfResidence: string;
  stateOfResidence: string;
}

export default function SuperAdminDeckClient({
  actorRole,
  users,
}: {
  actorRole: AdminRole;
  users: SuperAdminUserRow[];
}) {
  const [query, setQuery] = useState("");
  const [roleDrafts, setRoleDrafts] = useState<Record<string, AdminRole>>(
    () => Object.fromEntries(users.map((u) => [u.id, u.role]))
  );
  const [levelDrafts, setLevelDrafts] = useState<Record<string, number>>(
    () => Object.fromEntries(users.map((u) => [u.id, u.level]))
  );
  const [statusDrafts, setStatusDrafts] = useState<
    Record<string, "active" | "pending" | "suspended">
  >(() => Object.fromEntries(users.map((u) => [u.id, u.accountStatus])));

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const isSuperAdmin = actorRole === "super_admin";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [
        u.fullName,
        u.username,
        u.memberId,
        u.role,
        u.countryOfOrigin,
        u.stateOfOrigin,
        u.countryOfResidence,
        u.stateOfResidence,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [users, query]);

  async function run(
    key: string,
    fn: () => Promise<{ ok: boolean; message?: string }>
  ) {
    setFeedback(null);
    setBusyKey(key);
    try {
      const res = await fn();
      setFeedback({
        type: res.ok ? "ok" : "err",
        text: res.message || (res.ok ? "Updated." : "Action failed."),
      });
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <section className="space-y-4 rounded-3xl border border-amber-400/30 bg-[#110524] p-6 text-white shadow-[0_0_50px_rgba(168,85,247,0.12)]">
      <div className="flex flex-col justify-between gap-3 border-b border-purple-500/20 pb-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-950/50 px-3 py-1 text-[11px] font-bold text-amber-200">
            <Crown className="h-3.5 w-3.5" />
            <span>Super Admin Authority</span>
          </div>
          <h2 className="mt-2 text-xl font-extrabold tracking-tight">
            Roles, Creator Level Upgrades &amp; Account Control
          </h2>
          <p className="text-xs text-purple-200/75">
            Assign admin roles and manually upgrade any user&apos;s Creator Level
            (1–6).
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search user, @handle, Member ID, role..."
            className="w-full rounded-xl border border-purple-500/30 bg-[#090214] py-2 pl-9 pr-3 text-xs text-white focus:border-purple-400 focus:outline-none"
          />
        </div>
      </div>

      {!isSuperAdmin && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-xs text-zinc-400">
          Viewing as <strong>{formatRoleLabel(actorRole)}</strong>. Role
          assignment and manual level upgrades are restricted to{" "}
          <strong>Super Admin</strong>.
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-emerald-400/40 bg-emerald-950/35 text-emerald-200"
              : "border-rose-400/40 bg-rose-950/35 text-rose-200"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map((u) => {
          const draftRole = roleDrafts[u.id] ?? u.role;
          const draftLevel = levelDrafts[u.id] ?? u.level;
          const draftStatus = statusDrafts[u.id] ?? u.accountStatus;

          return (
            <div
              key={u.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-950 p-4 xl:flex-row xl:items-center"
            >
              <div className="space-y-1 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-white">
                    {u.fullName || "Creator"}
                  </span>
                  <span className="text-purple-300">@{u.username || "user"}</span>
                  <span className="font-mono text-[11px] text-zinc-500">
                    {u.memberId}
                  </span>
                  <span className="rounded-full bg-fuchsia-950 px-2 py-0.5 text-[10px] font-bold text-fuchsia-200">
                    Lv.{u.level} ({u.approvedVideosCount} videos)
                  </span>
                  <span className="rounded-full bg-purple-950 px-2 py-0.5 text-[10px] font-bold uppercase text-purple-200">
                    {formatRoleLabel(u.role)}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400">
                  Origin: {u.stateOfOrigin || "—"}, {u.countryOfOrigin || "—"} •
                  Residence: {u.stateOfResidence || "—"},{" "}
                  {u.countryOfResidence || "—"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Role Assignment */}
                <select
                  disabled={!isSuperAdmin}
                  value={draftRole}
                  aria-label={`Role for ${u.username}`}
                  onChange={(e) =>
                    setRoleDrafts((prev) => ({
                      ...prev,
                      [u.id]: e.target.value as AdminRole,
                    }))
                  }
                  className="rounded-xl border border-zinc-700 bg-zinc-900 px-2.5 py-2 text-xs text-white disabled:opacity-50"
                >
                  <option value="user">user</option>
                  <option value="moderator">moderator</option>
                  <option value="finance_admin">finance_admin</option>
                  <option value="super_admin">super_admin</option>
                </select>
                <button
                  type="button"
                  disabled={!isSuperAdmin || busyKey === `role-${u.id}`}
                  onClick={() =>
                    run(`role-${u.id}`, () =>
                      setUserRoleAction({ targetUserId: u.id, role: draftRole })
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-purple-400/40 bg-purple-950/60 px-3 py-2 text-xs font-bold text-purple-100 hover:bg-purple-900/60 disabled:opacity-40"
                >
                  {busyKey === `role-${u.id}` ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ShieldCheck className="h-3.5 w-3.5" />
                  )}
                  Set Role
                </button>

                {/* Manual Creator Level Upgrade */}
                <select
                  disabled={!isSuperAdmin}
                  value={draftLevel}
                  aria-label={`Level for ${u.username}`}
                  onChange={(e) =>
                    setLevelDrafts((prev) => ({
                      ...prev,
                      [u.id]: Number(e.target.value),
                    }))
                  }
                  className="rounded-xl border border-zinc-700 bg-zinc-900 px-2.5 py-2 text-xs text-white disabled:opacity-50"
                >
                  {[1, 2, 3, 4, 5, 6].map((lvl) => (
                    <option key={lvl} value={lvl}>
                      Level {lvl}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!isSuperAdmin || busyKey === `lvl-${u.id}`}
                  onClick={() =>
                    run(`lvl-${u.id}`, () =>
                      setUserLevelAction({
                        targetUserId: u.id,
                        level: draftLevel,
                        currentApprovedVideos: u.approvedVideosCount,
                      })
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-2 text-xs font-bold text-zinc-950 hover:brightness-110 disabled:opacity-40"
                >
                  {busyKey === `lvl-${u.id}` ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ArrowUpCircle className="h-3.5 w-3.5" />
                  )}
                  Upgrade Level
                </button>

                {/* Account Status */}
                <select
                  disabled={!isSuperAdmin}
                  value={draftStatus}
                  aria-label={`Status for ${u.username}`}
                  onChange={(e) => {
                    const nextStatus = e.target.value as
                      | "active"
                      | "pending"
                      | "suspended";
                    setStatusDrafts((prev) => ({ ...prev, [u.id]: nextStatus }));
                    run(`st-${u.id}`, () =>
                      setUserAccountStatusAction({
                        targetUserId: u.id,
                        accountStatus: nextStatus,
                      })
                    );
                  }}
                  className="rounded-xl border border-zinc-700 bg-zinc-900 px-2.5 py-2 text-xs text-white disabled:opacity-50"
                >
                  <option value="active">active</option>
                  <option value="pending">pending</option>
                  <option value="suspended">suspended</option>
                </select>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}