"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  Search,
  ShieldAlert,
  UserMinus,
  UserPlus,
  XCircle,
} from "lucide-react";
import {
  createTargetedCampaignAction,
  runReservationExpirationCronAction,
} from "@/app/admin/campaign-actions";
import {
  durationToSeconds,
  evaluateAudiencePreview,
  PLATFORMS,
  type AudienceMode,
  type CombineRule,
  type CreatorRecord,
  type PlatformId,
  type TaskTypeId,
} from "@/lib/campaigns/targeting";

export interface ReservationHistoryRow {
  id: string;
  creatorName: string;
  memberId: string;
  campaignTitle: string;
  reservedAt: string;
  durationSeconds: number;
  expiresAt: string;
  submittedAt: string | null;
  expiredAt: string | null;
  status:
    | "available"
    | "reserved"
    | "submitted"
    | "expired"
    | "released"
    | "cancelled";
}

const PRESET_DURATIONS = [
  { label: "30 mins", seconds: 30 * 60 },
  { label: "1 hour", seconds: 60 * 60 },
  { label: "2 hours", seconds: 2 * 60 * 60 },
  { label: "3 hours", seconds: 3 * 60 * 60 },
  { label: "6 hours", seconds: 6 * 60 * 60 },
  { label: "12 hours", seconds: 12 * 60 * 60 },
  { label: "24 hours", seconds: 24 * 60 * 60 },
];

function toggleString(list: string[], value: string): string[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

function toggleNumber(list: number[], value: number): number[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

export default function CampaignBuilderClient({
  creators,
  locationCatalog,
  reservationHistory,
}: {
  creators: CreatorRecord[];
  locationCatalog: Record<string, string[]>;
  reservationHistory: ReservationHistoryRow[];
}) {
  const allCountries = useMemo(
    () => Object.keys(locationCatalog).sort(),
    [locationCatalog]
  );

  // 1-5 Campaign basics
  const [title, setTitle] = useState("");
  const [taskType, setTaskType] = useState<TaskTypeId>("topic");
  const [allowedPlatforms, setAllowedPlatforms] = useState<PlatformId[]>([
    "tiktok",
  ]);
  const [creatorLimit, setCreatorLimit] = useState(50);
  const [budgetVfp, setBudgetVfp] = useState(500);
  const [rewardVfp, setRewardVfp] = useState(10);
  const [rewardLevel, setRewardLevel] = useState(1);
  const [description, setDescription] = useState("");

  // 6. Task reservation duration (separate from campaign closing time)
  const [useCustomDuration, setUseCustomDuration] = useState(false);
  const [presetSeconds, setPresetSeconds] = useState(2 * 3600);
  const [customValue, setCustomValue] = useState(4);
  const [customUnit, setCustomUnit] = useState<"minutes" | "hours" | "days">(
    "hours"
  );
  const [closesAt, setClosesAt] = useState("");

  // 7-8. Audience targeting
  const [audienceMode, setAudienceMode] = useState<AudienceMode>("all_users");
  const [combineRule, setCombineRule] = useState<CombineRule>(
    "must_match_filters"
  );
  const [originCountries, setOriginCountries] = useState<string[]>([]);
  const [originStates, setOriginStates] = useState<string[]>([]);
  const [residenceCountries, setResidenceCountries] = useState<string[]>([]);
  const [residenceStates, setResidenceStates] = useState<string[]>([]);
  const [targetLevels, setTargetLevels] = useState<number[]>([]);
  const [includedUserIds, setIncludedUserIds] = useState<string[]>([]);
  const [excludedUserIds, setExcludedUserIds] = useState<string[]>([]);

  // Manual search & confirmation
  const [userSearch, setUserSearch] = useState("");
  const [confirmedPreview, setConfirmedPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const originStateOptions = useMemo(() => {
    const source =
      originCountries.length > 0 ? originCountries : allCountries;
    return Array.from(
      new Set(source.flatMap((c) => locationCatalog[c] ?? []))
    ).sort();
  }, [originCountries, allCountries, locationCatalog]);

  const residenceStateOptions = useMemo(() => {
    const source =
      residenceCountries.length > 0 ? residenceCountries : allCountries;
    return Array.from(
      new Set(source.flatMap((c) => locationCatalog[c] ?? []))
    ).sort();
  }, [residenceCountries, allCountries, locationCatalog]);

  const reservationDurationSeconds = useCustomDuration
    ? durationToSeconds(customValue, customUnit)
    : presetSeconds;

  const preview = useMemo(
    () =>
      evaluateAudiencePreview(creators, {
        audienceMode,
        combineRule,
        originCountries,
        originStates,
        residenceCountries,
        residenceStates,
        targetLevels,
        includedUserIds,
        excludedUserIds,
      }),
    [
      creators,
      audienceMode,
      combineRule,
      originCountries,
      originStates,
      residenceCountries,
      residenceStates,
      targetLevels,
      includedUserIds,
      excludedUserIds,
    ]
  );

  const filteredDirectory = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return creators.slice(0, 25);
    return creators.filter((c) =>
      [
        c.fullName,
        c.username,
        c.memberId,
        c.countryOfOrigin,
        c.stateOfOrigin,
        c.countryOfResidence,
        c.stateOfResidence,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [creators, userSearch]);

  async function handlePublish(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!confirmedPreview) {
      setFeedback({
        type: "err",
        text: "Confirm the audience preview before publishing.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await createTargetedCampaignAction({
        title,
        taskType,
        allowedPlatforms,
        creatorLimit,
        budgetVfp,
        rewardVfp,
        rewardLevel,
        description,
        reservationDurationSeconds,
        closesAt: closesAt || null,
        audienceMode,
        combineRule: audienceMode === "combined" ? combineRule : null,
        originCountries,
        originStates,
        residenceCountries,
        residenceStates,
        targetLevels,
        includedUserIds,
        excludedUserIds,
      });

      setFeedback({
        type: res.ok ? "ok" : "err",
        text: res.message || (res.ok ? "Campaign published." : "Failed."),
      });
      if (res.ok) {
        setTitle("");
        setDescription("");
        setConfirmedPreview(false);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8 text-white">
      <form
        onSubmit={handlePublish}
        className="space-y-6 rounded-3xl border border-purple-500/25 bg-[#110524] p-6"
      >
        <h2 className="text-xl font-extrabold">
          Create Campaign &amp; Assign Audience
        </h2>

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

        {/* 1-5: Basics, Platforms, Budget & Slots */}
        <div className="grid gap-4 md:grid-cols-2">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Campaign title"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-4 py-2.5 text-sm"
          />
          <select
            value={taskType}
            onChange={(e) => setTaskType(e.target.value as TaskTypeId)}
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-4 py-2.5 text-sm"
          >
            <option value="topic">Create Original Video</option>
            <option value="reaction">Create Reaction Video</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map((p) => {
            const active = allowedPlatforms.includes(p);
            return (
              <button
                key={p}
                type="button"
                onClick={() =>
                  setAllowedPlatforms((prev) =>
                    prev.includes(p)
                      ? prev.length > 1
                        ? prev.filter((item) => item !== p)
                        : prev
                      : [...prev, p]
                  )
                }
                className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold uppercase ${
                  active
                    ? "border-fuchsia-400 bg-fuchsia-600/30 text-white"
                    : "border-zinc-800 bg-zinc-950 text-zinc-400"
                }`}
              >
                {p}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <label className="space-y-1 text-xs text-purple-200/80">
            <span>Creator Slots</span>
            <input
              type="number"
              min={1}
              value={creatorLimit}
              onChange={(e) => setCreatorLimit(Number(e.target.value))}
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="space-y-1 text-xs text-purple-200/80">
            <span>Budget (VFP)</span>
            <input
              type="number"
              min={0}
              value={budgetVfp}
              onChange={(e) => setBudgetVfp(Number(e.target.value))}
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="space-y-1 text-xs text-purple-200/80">
            <span>Reward (VFP)</span>
            <input
              type="number"
              min={1}
              value={rewardVfp}
              onChange={(e) => setRewardVfp(Number(e.target.value))}
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="space-y-1 text-xs text-purple-200/80">
            <span>Reward Level</span>
            <select
              value={rewardLevel}
              onChange={(e) => setRewardLevel(Number(e.target.value))}
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-sm text-white"
            >
              {[1, 2, 3, 4, 5, 6].map((lvl) => (
                <option key={lvl} value={lvl}>
                  Level {lvl}
                </option>
              ))}
            </select>
          </label>
        </div>

        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Task instructions & requirements..."
          className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-4 py-2.5 text-sm"
        />

        {/* 6. Task Reservation Duration vs Campaign Closing */}
        <div className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-300">
            <Clock className="h-4 w-4" />
            <span>Task Reservation Duration / Expiration Time</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESET_DURATIONS.map((d) => (
              <button
                key={d.label}
                type="button"
                onClick={() => {
                  setUseCustomDuration(false);
                  setPresetSeconds(d.seconds);
                }}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  !useCustomDuration && presetSeconds === d.seconds
                    ? "border-purple-400 bg-purple-600/30 text-white"
                    : "border-zinc-800 bg-zinc-900 text-zinc-400"
                }`}
              >
                {d.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setUseCustomDuration(true)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                useCustomDuration
                  ? "border-fuchsia-400 bg-fuchsia-600/30 text-white"
                  : "border-zinc-800 bg-zinc-900 text-zinc-400"
              }`}
            >
              Custom
            </button>
          </div>

          {useCustomDuration && (
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                value={customValue}
                onChange={(e) => setCustomValue(Number(e.target.value))}
                className="w-28 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs"
              />
              <select
                value={customUnit}
                onChange={(e) =>
                  setCustomUnit(
                    e.target.value as "minutes" | "hours" | "days"
                  )
                }
                className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs"
              >
                <option value="minutes">Minutes</option>
                <option value="hours">Hours</option>
                <option value="days">Days</option>
              </select>
            </div>
          )}

          <label className="block max-w-xs space-y-1 text-xs text-zinc-400">
            <span>Campaign Closing / Expiration (separate)</span>
            <input
              type="datetime-local"
              value={closesAt}
              onChange={(e) => setClosesAt(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white"
            />
          </label>
        </div>

        {/* 7. Who Should Receive This Campaign? */}
        <div className="space-y-4 rounded-2xl border border-purple-500/25 bg-[#090214] p-4">
          <h3 className="text-sm font-extrabold">
            Who Should Receive This Campaign?
          </h3>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ["all_users", "All Users"],
                ["filters", "Target Users by Filters"],
                ["specific_users", "Select Specific Users"],
                ["combined", "Combine Filters & Selected Users"],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setAudienceMode(mode)}
                className={`rounded-xl border px-3 py-2.5 text-left text-xs font-bold ${
                  audienceMode === mode
                    ? "border-fuchsia-400 bg-fuchsia-950/60 text-white"
                    : "border-zinc-800 bg-zinc-950 text-zinc-400"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {audienceMode === "combined" && (
            <div className="flex flex-wrap gap-3 rounded-xl border border-amber-400/30 bg-amber-950/20 p-3 text-xs">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="combineRule"
                  checked={combineRule === "include_either"}
                  onChange={() => setCombineRule("include_either")}
                />
                <span>Rule 1: Include Either Group (OR)</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="combineRule"
                  checked={combineRule === "must_match_filters"}
                  onChange={() => setCombineRule("must_match_filters")}
                />
                <span>Rule 2: Selected Users Must Also Match Filters (AND)</span>
              </label>
            </div>
          )}

          {/* Filters (independent Origin vs Residence) */}
          {(audienceMode === "filters" || audienceMode === "combined") && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <p className="text-xs font-bold text-purple-300">
                  Origin (Independent of Residence)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {allCountries.map((c) => (
                    <button
                      key={`oc-${c}`}
                      type="button"
                      onClick={() =>
                        setOriginCountries((prev) => toggleString(prev, c))
                      }
                      className={`rounded-lg px-2 py-1 text-[11px] ${
                        originCountries.includes(c)
                          ? "bg-purple-600 text-white"
                          : "bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {originStateOptions.slice(0, 20).map((s) => (
                    <button
                      key={`os-${s}`}
                      type="button"
                      onClick={() =>
                        setOriginStates((prev) => toggleString(prev, s))
                      }
                      className={`rounded-lg px-2 py-1 text-[11px] ${
                        originStates.includes(s)
                          ? "bg-fuchsia-600 text-white"
                          : "bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <p className="text-xs font-bold text-purple-300">
                  Residence (Independent of Origin)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {allCountries.map((c) => (
                    <button
                      key={`rc-${c}`}
                      type="button"
                      onClick={() =>
                        setResidenceCountries((prev) => toggleString(prev, c))
                      }
                      className={`rounded-lg px-2 py-1 text-[11px] ${
                        residenceCountries.includes(c)
                          ? "bg-purple-600 text-white"
                          : "bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {residenceStateOptions.slice(0, 20).map((s) => (
                    <button
                      key={`rs-${s}`}
                      type="button"
                      onClick={() =>
                        setResidenceStates((prev) => toggleString(prev, s))
                      }
                      className={`rounded-lg px-2 py-1 text-[11px] ${
                        residenceStates.includes(s)
                          ? "bg-fuchsia-600 text-white"
                          : "bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950 p-3 md:col-span-2">
                <p className="text-xs font-bold text-purple-300">
                  Creator Levels (empty = all levels)
                </p>
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5, 6].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() =>
                        setTargetLevels((prev) => toggleNumber(prev, lvl))
                      }
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                        targetLevels.includes(lvl)
                          ? "bg-purple-600 text-white"
                          : "bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      Level {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Manual User Selection */}
          {(audienceMode === "specific_users" ||
            audienceMode === "combined") && (
            <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-zinc-400" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name, @username, Member ID, origin, residence..."
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="max-h-56 space-y-1.5 overflow-y-auto">
                {filteredDirectory.map((c) => {
                  const isSelected = includedUserIds.includes(c.id);
                  return (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-zinc-900/80 px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-bold text-white">
                          {c.fullName}
                        </span>{" "}
                        <span className="text-purple-300">@{c.username}</span>{" "}
                        <span className="font-mono text-zinc-400">
                          ({c.memberId})
                        </span>
                        <span className="ml-2 text-zinc-500">
                          Origin: {c.stateOfOrigin}, {c.countryOfOrigin} • Res:{" "}
                          {c.stateOfResidence}, {c.countryOfResidence} • Lv.
                          {c.level}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setIncludedUserIds((prev) => toggleString(prev, c.id))
                        }
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                          isSelected
                            ? "bg-rose-950 text-rose-200"
                            : "bg-emerald-500 text-zinc-950"
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <UserMinus className="h-3 w-3" /> Remove
                          </>
                        ) : (
                          <>
                            <UserPlus className="h-3 w-3" /> Select
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 9. Audience Preview Before Publishing */}
        <div className="space-y-3 rounded-2xl border border-fuchsia-500/30 bg-zinc-950 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-extrabold">
              <Eye className="h-4 w-4 text-fuchsia-300" />
              <span>
                Audience Preview — {preview.estimatedCount} Eligible Creators
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  setIncludedUserIds(
                    preview.eligibleCreators.map((c) => c.id)
                  )
                }
                className="rounded-lg border border-zinc-700 px-2.5 py-1 text-[11px] font-semibold"
              >
                Select All Matching
              </button>
              {excludedUserIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setExcludedUserIds([])}
                  className="rounded-lg border border-zinc-700 px-2.5 py-1 text-[11px] font-semibold"
                >
                  Clear Exclusions ({excludedUserIds.length})
                </button>
              )}
            </div>
          </div>

          <div className="max-h-48 overflow-y-auto rounded-xl border border-zinc-800">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-zinc-900 text-zinc-400">
                <tr>
                  <th className="px-3 py-2">Creator</th>
                  <th className="px-3 py-2">Member ID</th>
                  <th className="px-3 py-2">Origin</th>
                  <th className="px-3 py-2">Residence</th>
                  <th className="px-3 py-2">Level</th>
                  <th className="px-3 py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {preview.eligibleCreators.map((c) => (
                  <tr key={c.id} className="border-t border-zinc-900">
                    <td className="px-3 py-2 font-semibold text-white">
                      {c.fullName}{" "}
                      <span className="text-purple-300">@{c.username}</span>
                    </td>
                    <td className="px-3 py-2 font-mono text-zinc-400">
                      {c.memberId}
                    </td>
                    <td className="px-3 py-2">
                      {c.stateOfOrigin}, {c.countryOfOrigin}
                    </td>
                    <td className="px-3 py-2">
                      {c.stateOfResidence}, {c.countryOfResidence}
                    </td>
                    <td className="px-3 py-2">Lv.{c.level}</td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExcludedUserIds((prev) =>
                            toggleString(prev, c.id)
                          )
                        }
                        className="text-rose-300 hover:underline"
                      >
                        Exclude
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-purple-100">
            <input
              type="checkbox"
              checked={confirmedPreview}
              onChange={(e) => setConfirmedPreview(e.target.checked)}
            />
            <span>
              I have reviewed the audience preview (mode: {audienceMode},{" "}
              {preview.estimatedCount} eligible, {preview.excludedCreators.length}{" "}
              excluded) and confirm publishing.
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-3 text-sm font-bold text-white hover:brightness-110 disabled:opacity-50"
        >
          {submitting ? "Publishing..." : "Publish Campaign"}
        </button>
      </form>

      {/* Task Expiration History */}
      <section className="space-y-3 rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-extrabold">
            <ShieldAlert className="h-4 w-4 text-amber-300" />
            <span>Task Reservation &amp; Expiration History</span>
          </div>
          <button
            type="button"
            onClick={() => runReservationExpirationCronAction()}
            className="rounded-xl border border-amber-400/40 bg-amber-950/40 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-900/50"
          >
            Run Expiration Sweep Now
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 text-zinc-400">
              <tr>
                <th className="py-2 pr-3">Creator</th>
                <th className="py-2 pr-3">Member ID</th>
                <th className="py-2 pr-3">Campaign</th>
                <th className="py-2 pr-3">Reserved</th>
                <th className="py-2 pr-3">Deadline</th>
                <th className="py-2 pr-3">Submitted / Expired</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {reservationHistory.map((r) => (
                <tr key={r.id} className="border-b border-zinc-900">
                  <td className="py-2.5 pr-3 font-semibold text-white">
                    {r.creatorName}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-zinc-400">
                    {r.memberId}
                  </td>
                  <td className="py-2.5 pr-3">{r.campaignTitle}</td>
                  <td className="py-2.5 pr-3">{r.reservedAt}</td>
                  <td className="py-2.5 pr-3">{r.expiresAt}</td>
                  <td className="py-2.5 pr-3">
                    {r.submittedAt
                      ? `Submitted ${r.submittedAt}`
                      : r.expiredAt
                        ? `Expired ${r.expiredAt}`
                        : "—"}
                  </td>
                  <td className="py-2.5 font-bold uppercase text-purple-200">
                    {r.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}