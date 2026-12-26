"use client";

import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Coins,
  Film,
  Loader2,
  Shield,
  Users,
  XCircle,
} from "lucide-react";
import {
  createCampaignAction,
  reviewSocialAccountAction,
  updateCampaignStatusAction,
  updateUserAccessAction,
  updateVfpRateAction,
} from "@/app/admin/actions";
import { formatRoleLabel, hasMinRole, type AdminRole } from "@/lib/auth/roles";

export interface AdminSocialItem {
  id: string;
  userId: string;
  platform: string;
  handle: string;
  profileUrl: string;
  verificationCode: string;
  status: string;
}

export interface AdminCampaignItem {
  id: string;
  title: string;
  platform: string;
  taskType: string;
  rewardVfp: number;
  creatorLimit: number;
  status: string;
}

export interface AdminUserItem {
  id: string;
  username: string;
  fullName: string;
  role: AdminRole;
  accountStatus: string;
  level: number;
}

export default function AdminConsoleClient({
  actorRole,
  initialRate,
  socialQueue,
  campaigns,
  users,
}: {
  actorRole: AdminRole;
  initialRate: number;
  socialQueue: AdminSocialItem[];
  campaigns: AdminCampaignItem[];
  users: AdminUserItem[];
}) {
  const canModerate = hasMinRole(actorRole, "moderator");
  const canFinance = hasMinRole(actorRole, "finance_admin");
  const canManageUsers = hasMinRole(actorRole, "super_admin");

  const [rate, setRate] = useState(String(initialRate));
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState<
    "tiktok" | "instagram" | "youtube" | "facebook" | "x"
  >("tiktok");
  const [taskType, setTaskType] = useState<"topic" | "reaction">("topic");
  const [description, setDescription] = useState("");
  const [rewardVfp, setRewardVfp] = useState("10");
  const [creatorLimit, setCreatorLimit] = useState("25");
  const [reservationMinutes, setReservationMinutes] = useState("120");
  const [endsAt, setEndsAt] = useState("");
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  async function runAction(key: string, fn: () => Promise<{ ok: boolean; message?: string }>) {
    setFeedback(null);
    setBusyKey(key);
    try {
      const res = await fn();
      setFeedback({
        type: res.ok ? "ok" : "err",
        text: res.message || (res.ok ? "Done." : "Action failed."),
      });
    } finally {
      setBusyKey(null);
    }
  }

  async function handleCreateCampaign(e: FormEvent) {
    e.preventDefault();
    await runAction("create-campaign", () =>
      createCampaignAction({
        title,
        platform,
        taskType,
        description,
        rewardVfp: Number(rewardVfp),
        creatorLimit: Number(creatorLimit),
        reservationMinutes: Number(reservationMinutes),
        endsAt: endsAt || undefined,
      })
    );
    setTitle("");
    setDescription("");
  }

  return (
    <div className="space-y-8 text-white">
      <header className="flex flex-col justify-between gap-4 border-b border-purple-500/20 pb-5 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-950/70 px-3 py-1 text-[11px] font-semibold text-purple-200">
            <Shield className="h-3.5 w-3.5 text-fuchsia-300" />
            <span>Role: {formatRoleLabel(actorRole)}</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Admin Control Panel
          </h1>
        </div>
      </header>

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium sm:text-sm ${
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

      {/* Finance Settings */}
      {canFinance && (
        <section className="rounded-3xl border border-purple-500/25 bg-[#110524] p-6">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold">
            <Coins className="h-4 w-4 text-amber-300" />
            <span>Platform Economy Settings</span>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label
                htmlFor="vfp-rate"
                className="mb-1 block text-xs text-purple-200/80"
              >
                1 VFP in NGN (₦)
              </label>
              <input
                id="vfp-rate"
                type="number"
                min="1"
                step="0.5"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="w-40 rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-sm text-white focus:border-purple-400 focus:outline-none"
              />
            </div>
            <button
              type="button"
              disabled={busyKey === "rate"}
              onClick={() =>
                runAction("rate", () => updateVfpRateAction(Number(rate)))
              }
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-2.5 text-xs font-bold text-white hover:brightness-110 disabled:opacity-50"
            >
              {busyKey === "rate" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Rate
            </button>
          </div>
        </section>
      )}

      {/* Social Verification Queue */}
      {canModerate && (
        <section className="space-y-4 rounded-3xl border border-purple-500/25 bg-[#110524] p-6">
          <h2 className="text-base font-extrabold">
            Pending Social Verifications ({socialQueue.length})
          </h2>
          {socialQueue.length === 0 ? (
            <p className="text-xs text-purple-200/65">
              No pending social accounts to review.
            </p>
          ) : (
            <div className="space-y-3">
              {socialQueue.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4 lg:flex-row lg:items-center"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-purple-500/20 px-2.5 py-0.5 font-bold uppercase text-purple-200">
                        {item.platform}
                      </span>
                      <span className="font-bold text-white">{item.handle}</span>
                      <span className="font-mono text-amber-300">
                        Code: {item.verificationCode}
                      </span>
                    </div>
                    <a
                      href={item.profileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block text-purple-300 underline"
                    >
                      {item.profileUrl}
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      placeholder="Rejection reason (optional)"
                      value={reasons[item.id] ?? ""}
                      onChange={(e) =>
                        setReasons((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      disabled={busyKey === item.id}
                      onClick={() =>
                        runAction(item.id, () =>
                          reviewSocialAccountAction({
                            accountId: item.id,
                            userId: item.userId,
                            decision: "verified",
                          })
                        )
                      }
                      className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busyKey === item.id}
                      onClick={() =>
                        runAction(item.id, () =>
                          reviewSocialAccountAction({
                            accountId: item.id,
                            userId: item.userId,
                            decision: "rejected",
                            rejectionReason: reasons[item.id],
                          })
                        )
                      }
                      className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2 text-xs font-bold text-rose-200 hover:bg-rose-900/50"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Campaign Builder & List */}
      {canModerate && (
        <section className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateCampaign}
            className="space-y-3.5 rounded-3xl border border-purple-500/25 bg-[#110524] p-6 lg:col-span-5"
          >
            <div className="flex items-center gap-2 text-sm font-bold">
              <Film className="h-4 w-4 text-purple-300" />
              <span>Create Campaign</span>
            </div>

            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Campaign title"
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-xs text-white"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={platform}
                onChange={(e) =>
                  setPlatform(
                    e.target.value as
                      | "tiktok"
                      | "instagram"
                      | "youtube"
                      | "facebook"
                      | "x"
                  )
                }
                className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2.5 text-xs text-white"
              >
                <option value="tiktok">TikTok</option>
                <option value="instagram">Instagram</option>
                <option value="youtube">YouTube</option>
                <option value="facebook">Facebook</option>
                <option value="x">X</option>
              </select>

              <select
                value={taskType}
                onChange={(e) =>
                  setTaskType(e.target.value as "topic" | "reaction")
                }
                className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2.5 text-xs text-white"
              >
                <option value="topic">Original Topic</option>
                <option value="reaction">Reaction Video</option>
              </select>
            </div>

            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief instructions for creators..."
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-xs text-white"
            />

            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min="1"
                value={rewardVfp}
                onChange={(e) => setRewardVfp(e.target.value)}
                placeholder="VFP"
                className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
              />
              <input
                type="number"
                min="1"
                value={creatorLimit}
                onChange={(e) => setCreatorLimit(e.target.value)}
                placeholder="Slots"
                className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
              />
              <input
                type="number"
                min="15"
                value={reservationMinutes}
                onChange={(e) => setReservationMinutes(e.target.value)}
                placeholder="Mins"
                className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
              />
            </div>

            <input
              type="datetime-local"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2 text-xs text-white"
            />

            <button
              type="submit"
              disabled={busyKey === "create-campaign"}
              className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-2.5 text-xs font-bold text-white hover:brightness-110"
            >
              Publish Campaign
            </button>
          </form>

          <div className="space-y-3 rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6 lg:col-span-7">
            <h2 className="text-sm font-bold">Campaigns ({campaigns.length})</h2>
            {campaigns.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-bold text-white">{c.title}</p>
                  <p className="text-zinc-400">
                    {c.platform.toUpperCase()} • {c.rewardVfp} VFP • {c.creatorLimit}{" "}
                    slots • {c.status}
                  </p>
                </div>
                <div className="flex gap-2">
                  {(["open", "paused", "closed"] as const).map((nextStatus) => (
                    <button
                      key={nextStatus}
                      type="button"
                      disabled={c.status === nextStatus}
                      onClick={() =>
                        runAction(`${c.id}-${nextStatus}`, () =>
                          updateCampaignStatusAction(c.id, nextStatus)
                        )
                      }
                      className="rounded-lg border border-zinc-700 px-2.5 py-1 text-[11px] font-semibold uppercase text-zinc-200 hover:border-purple-400 disabled:opacity-40"
                    >
                      {nextStatus}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Super Admin User & Role Directory */}
      {canManageUsers && (
        <section className="space-y-3 rounded-3xl border border-purple-500/25 bg-[#110524] p-6">
          <div className="flex items-center gap-2 text-base font-extrabold">
            <Users className="h-4 w-4 text-fuchsia-300" />
            <span>Users &amp; Role Assignment</span>
          </div>
          <div className="space-y-2.5">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-xs sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-bold text-white">
                    {u.fullName || "Creator"}{" "}
                    <span className="text-purple-300">@{u.username || "user"}</span>
                  </p>
                  <p className="text-zinc-500">
                    Level {u.level} • Status: {u.accountStatus}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    defaultValue={u.role}
                    aria-label={`Role for ${u.username}`}
                    onChange={(e) =>
                      runAction(`role-${u.id}`, () =>
                        updateUserAccessAction({
                          targetUserId: u.id,
                          role: e.target.value as AdminRole,
                          accountStatus:
                            u.accountStatus === "suspended" ||
                            u.accountStatus === "pending"
                              ? u.accountStatus
                              : "active",
                        })
                      )
                    }
                    className="rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="user">user</option>
                    <option value="moderator">moderator</option>
                    <option value="finance_admin">finance_admin</option>
                    <option value="super_admin">super_admin</option>
                  </select>

                  <select
                    defaultValue={u.accountStatus}
                    aria-label={`Status for ${u.username}`}
                    onChange={(e) =>
                      runAction(`status-${u.id}`, () =>
                        updateUserAccessAction({
                          targetUserId: u.id,
                          role: u.role,
                          accountStatus: e.target.value as
                            | "active"
                            | "suspended"
                            | "pending",
                        })
                      )
                    }
                    className="rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="active">active</option>
                    <option value="pending">pending</option>
                    <option value="suspended">suspended</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}