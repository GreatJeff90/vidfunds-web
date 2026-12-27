"use client";

import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Coins,
  Film,
  Loader2,
  MapPin,
  Plus,
  Search,
  Send,
  Shield,
  Tag,
  Users,
  XCircle,
} from "lucide-react";
import {
  assignFeatureToUserAction,
  assignTaskToUserAction,
  createCampaignAction,
  createFeatureAction,
  reviewSocialAccountAction,
  searchUsersByLocationAction,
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
  targetCountry?: string | null;
  targetState?: string | null;
  minLevel?: number;
}

export interface AdminFeatureItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface AdminUserItem {
  id: string;
  username: string;
  fullName: string;
  role: AdminRole;
  accountStatus: string;
  level: number;
  approvedVideosCount: number;
  countryOfOrigin: string;
  stateOfOrigin: string;
  countryOfResidence: string;
  stateOfResidence: string;
}

export default function AdminConsoleClient({
  actorRole,
  initialRate,
  socialQueue,
  campaigns,
  features,
  users: initialUsers,
}: {
  actorRole: AdminRole;
  initialRate: number;
  socialQueue: AdminSocialItem[];
  campaigns: AdminCampaignItem[];
  features: AdminFeatureItem[];
  users: AdminUserItem[];
}) {
  const canModerate = hasMinRole(actorRole, "moderator");
  const canFinance = hasMinRole(actorRole, "finance_admin");
  const canManageUsers = hasMinRole(actorRole, "super_admin");

  const [rate, setRate] = useState(String(initialRate));
  const [featureName, setFeatureName] = useState("");
  const [featureDesc, setFeatureDesc] = useState("");

  // Campaign form state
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
  const [targetFeatureId, setTargetFeatureId] = useState("");
  const [targetUserId, setTargetUserId] = useState("");
  const [targetCountry, setTargetCountry] = useState("");
  const [targetState, setTargetState] = useState("");
  const [targetRegionType, setTargetRegionType] = useState<
    "residence" | "origin" | "either"
  >("residence");
  const [minLevel, setMinLevel] = useState("1");

  // User search & direct assignment
  const [users, setUsers] = useState<AdminUserItem[]>(initialUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [originCountry, setOriginCountry] = useState("");
  const [originState, setOriginState] = useState("");
  const [resCountry, setResCountry] = useState("");
  const [resState, setResState] = useState("");
  const [selectedCampaignForUser, setSelectedCampaignForUser] = useState<
    Record<string, string>
  >({});
  const [selectedFeatureForUser, setSelectedFeatureForUser] = useState<
    Record<string, string>
  >({});

  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  async function runAction(
    key: string,
    fn: () => Promise<{ ok: boolean; message?: string }>
  ) {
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

  async function handleCreateFeature(e: FormEvent) {
    e.preventDefault();
    await runAction("create-feature", () =>
      createFeatureAction({ name: featureName, description: featureDesc })
    );
    setFeatureName("");
    setFeatureDesc("");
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
        targetFeatureId: targetFeatureId || undefined,
        targetUserId: targetUserId || undefined,
        targetCountry: targetCountry || undefined,
        targetState: targetState || undefined,
        targetRegionType,
        minLevel: Number(minLevel),
      })
    );
    setTitle("");
    setDescription("");
  }

  async function handleLocationSearch(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setBusyKey("location-search");
    try {
      const res = await searchUsersByLocationAction({
        query: searchQuery,
        countryOfOrigin: originCountry,
        stateOfOrigin: originState,
        countryOfResidence: resCountry,
        stateOfResidence: resState,
      });
      if (!res.ok) {
        setFeedback({ type: "err", text: res.message || "Search failed." });
        return;
      }
      setUsers(
        res.users.map((u) => ({
          id: String(u.id),
          username: u.username ?? "",
          fullName: u.full_name ?? "",
          role: (u.role as AdminRole) ?? "user",
          accountStatus: u.account_status ?? "active",
          level: Number(u.level ?? 1),
          approvedVideosCount: Number(u.approved_videos_count ?? 0),
          countryOfOrigin: u.country_of_origin ?? "",
          stateOfOrigin: u.state_of_origin ?? "",
          countryOfResidence: u.country_of_residence ?? "",
          stateOfResidence: u.state_of_residence ?? "",
        }))
      );
    } finally {
      setBusyKey(null);
    }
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
                className="w-40 rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <button
              type="button"
              disabled={busyKey === "rate"}
              onClick={() =>
                runAction("rate", () => updateVfpRateAction(Number(rate)))
              }
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-2.5 text-xs font-bold text-white"
            >
              {busyKey === "rate" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Rate
            </button>
          </div>
        </section>
      )}

      {/* Features Builder */}
      {canModerate && (
        <section className="grid gap-6 rounded-3xl border border-purple-500/25 bg-[#110524] p-6 lg:grid-cols-12">
          <form onSubmit={handleCreateFeature} className="space-y-3 lg:col-span-5">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Tag className="h-4 w-4 text-fuchsia-300" />
              <span>Add Feature / Group</span>
            </div>
            <input
              type="text"
              required
              value={featureName}
              onChange={(e) => setFeatureName(e.target.value)}
              placeholder="e.g. Lagos Verified Creators"
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-xs text-white"
            />
            <input
              type="text"
              value={featureDesc}
              onChange={(e) => setFeatureDesc(e.target.value)}
              placeholder="Short description (optional)"
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-xs text-white"
            />
            <button
              type="submit"
              disabled={busyKey === "create-feature"}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-2.5 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Feature
            </button>
          </form>

          <div className="space-y-2 lg:col-span-7">
            <h3 className="text-xs font-bold uppercase tracking-wider text-purple-200/75">
              Active Features ({features.length})
            </h3>
            {features.length === 0 ? (
              <p className="text-xs text-purple-200/60">No features created yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {features.map((f) => (
                  <span
                    key={f.id}
                    className="rounded-xl border border-purple-400/30 bg-purple-950/60 px-3 py-1.5 text-xs font-semibold text-purple-100"
                    title={f.description ?? f.slug}
                  >
                    {f.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Targeted Campaign Builder & List */}
      {canModerate && (
        <section className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateCampaign}
            className="space-y-3 rounded-3xl border border-purple-500/25 bg-[#110524] p-6 lg:col-span-5"
          >
            <div className="flex items-center gap-2 text-sm font-bold">
              <Film className="h-4 w-4 text-purple-300" />
              <span>Create Targeted Campaign</span>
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
              rows={2}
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

            {/* Targeting Options */}
            <div className="space-y-2 border-t border-purple-500/20 pt-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
                Targeting (Optional)
              </p>

              <select
                value={targetFeatureId}
                onChange={(e) => setTargetFeatureId(e.target.value)}
                className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
              >
                <option value="">Any Feature / All Creators</option>
                {features.map((f) => (
                  <option key={f.id} value={f.id}>
                    Feature: {f.name}
                  </option>
                ))}
              </select>

              <select
                value={targetUserId}
                onChange={(e) => setTargetUserId(e.target.value)}
                className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
              >
                <option value="">Not restricted to one user</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    @{u.username} — {u.fullName}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={targetCountry}
                  onChange={(e) => setTargetCountry(e.target.value)}
                  placeholder="Target Country"
                  className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={targetState}
                  onChange={(e) => setTargetState(e.target.value)}
                  placeholder="Target State"
                  className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={targetRegionType}
                  onChange={(e) =>
                    setTargetRegionType(
                      e.target.value as "residence" | "origin" | "either"
                    )
                  }
                  className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
                >
                  <option value="residence">Match Residence</option>
                  <option value="origin">Match Origin</option>
                  <option value="either">Match Either</option>
                </select>
                <select
                  value={minLevel}
                  onChange={(e) => setMinLevel(e.target.value)}
                  className="rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white"
                >
                  {[1, 2, 3, 4, 5, 6].map((lvl) => (
                    <option key={lvl} value={String(lvl)}>
                      Min Level {lvl}
                    </option>
                  ))}
                </select>
              </div>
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
                    {c.minLevel && c.minLevel > 1 ? ` • Lv.${c.minLevel}+` : ""}
                    {c.targetCountry ? ` • ${c.targetCountry}` : ""}
                    {c.targetState ? ` (${c.targetState})` : ""}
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

      {/* Location Search + Direct Task & Feature Assignment */}
      {canModerate && (
        <section className="space-y-4 rounded-3xl border border-purple-500/25 bg-[#110524] p-6">
          <div className="flex items-center gap-2 text-base font-extrabold">
            <Users className="h-4 w-4 text-fuchsia-300" />
            <span>Creator Directory, Location Search &amp; Direct Assignment</span>
          </div>

          <form
            onSubmit={handleLocationSearch}
            className="grid gap-2.5 rounded-2xl border border-purple-500/20 bg-[#090214] p-4 sm:grid-cols-2 lg:grid-cols-6"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Name or @username"
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={originCountry}
              onChange={(e) => setOriginCountry(e.target.value)}
              placeholder="Origin Country"
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={originState}
              onChange={(e) => setOriginState(e.target.value)}
              placeholder="Origin State"
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={resCountry}
              onChange={(e) => setResCountry(e.target.value)}
              placeholder="Residence Country"
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={resState}
              onChange={(e) => setResState(e.target.value)}
              placeholder="Residence State"
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white"
            />
            <button
              type="submit"
              disabled={busyKey === "location-search"}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-3 py-2 text-xs font-bold text-white"
            >
              <Search className="h-3.5 w-3.5" />
              Search
            </button>
          </form>

          <div className="space-y-2.5">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-xs xl:flex-row xl:items-center"
              >
                <div className="space-y-0.5">
                  <p className="font-bold text-white">
                    {u.fullName || "Creator"}{" "}
                    <span className="text-purple-300">@{u.username || "user"}</span>{" "}
                    <span className="ml-1 rounded-full bg-fuchsia-950 px-2 py-0.5 text-[10px] font-bold text-fuchsia-200">
                      Lv.{u.level} ({u.approvedVideosCount})
                    </span>
                  </p>
                  <p className="flex flex-wrap items-center gap-x-3 text-[11px] text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-purple-400" />
                      Origin: {u.stateOfOrigin || "—"}, {u.countryOfOrigin || "—"}
                    </span>
                    <span>
                      Residence: {u.stateOfResidence || "—"},{" "}
                      {u.countryOfResidence || "—"}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Direct Feature Assignment */}
                  {features.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <select
                        value={selectedFeatureForUser[u.id] ?? features[0].id}
                        onChange={(e) =>
                          setSelectedFeatureForUser((prev) => ({
                            ...prev,
                            [u.id]: e.target.value,
                          }))
                        }
                        className="rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-[11px] text-white"
                      >
                        {features.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(`feat-${u.id}`, () =>
                            assignFeatureToUserAction({
                              userId: u.id,
                              featureId:
                                selectedFeatureForUser[u.id] ?? features[0].id,
                            })
                          )
                        }
                        className="rounded-lg border border-fuchsia-500/40 bg-fuchsia-950/40 px-2.5 py-1.5 text-[11px] font-bold text-fuchsia-200 hover:bg-fuchsia-900/50"
                      >
                        Add Feature
                      </button>
                    </div>
                  )}

                  {/* Direct Task Assignment */}
                  {campaigns.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <select
                        value={selectedCampaignForUser[u.id] ?? campaigns[0].id}
                        onChange={(e) =>
                          setSelectedCampaignForUser((prev) => ({
                            ...prev,
                            [u.id]: e.target.value,
                          }))
                        }
                        className="max-w-[160px] rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-[11px] text-white"
                      >
                        {campaigns.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.title}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(`task-${u.id}`, () =>
                            assignTaskToUserAction({
                              campaignId:
                                selectedCampaignForUser[u.id] ?? campaigns[0].id,
                              userId: u.id,
                            })
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-bold text-zinc-950 hover:bg-emerald-400"
                      >
                        <Send className="h-3 w-3" />
                        Assign Task
                      </button>
                    </div>
                  )}

                  {/* Super Admin Role & Status Controls */}
                  {canManageUsers && (
                    <>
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
                        className="rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-[11px] text-white"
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
                        className="rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-[11px] text-white"
                      >
                        <option value="active">active</option>
                        <option value="pending">pending</option>
                        <option value="suspended">suspended</option>
                      </select>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}