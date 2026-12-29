"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Coins,
  Film,
  Lock,
  MessageSquare,
  Search,
  ShieldAlert,
  Users,
  Video,
} from "lucide-react";

export type SocialPlatform =
  | "tiktok"
  | "instagram"
  | "youtube"
  | "facebook"
  | "x";
export type TaskType = "reaction" | "topic";
export type CampaignStatus = "open" | "paused" | "closed";
export type TargetGender = "male" | "female";

export interface MarketplaceCampaign {
  id: string;
  title: string;
  platform: SocialPlatform;
  taskType: TaskType;
  description: string;
  audioInstructionUrl?: string | null;
  videoInstructionUrl?: string | null;
  rewardVfp: number;
  creatorLimit: number;
  approvedCount: number;
  pendingCount: number;
  activeReservationsCount: number;
  reservationMinutes: number;
  deadlineLabel: string;
  status: CampaignStatus;
  alreadyParticipated?: boolean;
  targetGenders?: TargetGender[];
}

export interface CreatorEligibility {
  whatsappVerified: boolean;
  verifiedPlatforms: SocialPlatform[];
  accountStatus: "active" | "suspended" | "pending";
}

interface TaskMarketplaceProps {
  campaigns: MarketplaceCampaign[];
  eligibility: CreatorEligibility;
  ngnPerVfp: number;
  onGrabTask?: (
    campaignId: string
  ) => Promise<{ ok: boolean; message?: string }>;
}

const PLATFORMS: { id: "all" | SocialPlatform; label: string; short: string }[] =
  [
    { id: "all", label: "All Platforms", short: "ALL" },
    { id: "tiktok", label: "TikTok", short: "TT" },
    { id: "instagram", label: "Instagram", short: "IG" },
    { id: "youtube", label: "YouTube", short: "YT" },
    { id: "facebook", label: "Facebook", short: "FB" },
    { id: "x", label: "X", short: "X" },
  ];

function getAvailableSlots(c: MarketplaceCampaign) {
  return Math.max(
    0,
    c.creatorLimit - c.approvedCount - c.pendingCount - c.activeReservationsCount
  );
}

function formatVfp(vfp: number) {
  return Number.isInteger(vfp) ? `${vfp}` : vfp.toFixed(2);
}

function formatNaira(vfp: number, ngnPerVfp: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(vfp * ngnPerVfp);
}

function formatGenderLabel(targetGenders?: TargetGender[]): string {
  if (!targetGenders || targetGenders.length === 0) return "Male & Female";
  if (targetGenders.includes("male") && targetGenders.includes("female")) {
    return "Male & Female";
  }
  return targetGenders.includes("male") ? "Male Only" : "Female Only";
}

export default function TaskMarketplace({
  campaigns,
  eligibility,
  ngnPerVfp,
  onGrabTask,
}: TaskMarketplaceProps) {
  const [platformFilter, setPlatformFilter] = useState<"all" | SocialPlatform>(
    "all"
  );
  const [typeFilter, setTypeFilter] = useState<"all" | TaskType>("all");
  const [genderFilter, setGenderFilter] = useState<"all" | TargetGender>("all");
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [query, setQuery] = useState("");
  const [grabbingId, setGrabbingId] = useState<string | null>(null);
  const [reservedIds, setReservedIds] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return campaigns.filter((c) => {
      if (platformFilter !== "all" && c.platform !== platformFilter)
        return false;
      if (typeFilter !== "all" && c.taskType !== typeFilter) return false;
      if (genderFilter !== "all") {
        const tg = c.targetGenders ?? [];
        if (tg.length > 0 && !tg.includes(genderFilter)) return false;
      }
      const slots = getAvailableSlots(c);
      if (onlyAvailable && (c.status !== "open" || slots <= 0)) return false;
      if (q) {
        const hay = `${c.title} ${c.description} ${c.platform}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [campaigns, platformFilter, typeFilter, genderFilter, onlyAvailable, query]);

  const fullyVerified =
    eligibility.accountStatus === "active" &&
    eligibility.whatsappVerified &&
    eligibility.verifiedPlatforms.length > 0;

  async function handleGrab(campaign: MarketplaceCampaign) {
    setFeedback(null);

    if (eligibility.accountStatus !== "active") {
      setFeedback({
        type: "err",
        text: "Your account is not active for paid tasks.",
      });
      return;
    }
    if (!eligibility.whatsappVerified) {
      setFeedback({
        type: "err",
        text: "Verify your WhatsApp number before grabbing paid tasks.",
      });
      return;
    }
    if (!eligibility.verifiedPlatforms.includes(campaign.platform)) {
      setFeedback({
        type: "err",
        text: `Connect and verify your ${campaign.platform.toUpperCase()} account first.`,
      });
      return;
    }

    setGrabbingId(campaign.id);
    try {
      if (onGrabTask) {
        const res = await onGrabTask(campaign.id);
        if (!res.ok) {
          setFeedback({
            type: "err",
            text: res.message || "Could not reserve this task slot.",
          });
          return;
        }
      }
      setReservedIds((prev) => ({ ...prev, [campaign.id]: true }));
      setFeedback({
        type: "ok",
        text: `Slot reserved for "${campaign.title}". Countdown started (${campaign.reservationMinutes} mins).`,
      });
    } finally {
      setGrabbingId(null);
    }
  }

  return (
    <div className="space-y-6 text-purple-50">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 border-b border-purple-500/20 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-fuchsia-300">
            1 VFP = ₦{ngnPerVfp} Reference
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Task Marketplace
          </h1>
          <p className="mt-1 text-xs text-purple-200/80 sm:text-sm">
            Reserve funded original or reaction video campaigns, publish from a
            verified account, and submit before the countdown ends.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/platforms"
            className="rounded-xl border border-purple-500/35 bg-[#110524] px-4 py-2 text-xs font-semibold text-purple-100 transition hover:border-fuchsia-500/50 hover:bg-purple-950/60"
          >
            My Platforms ({eligibility.verifiedPlatforms.length} verified)
          </Link>
        </div>
      </header>

      {/* Verification Gate Banner */}
      {!fullyVerified && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-purple-500/30 bg-[#110524] p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-fuchsia-300" />
            <div className="text-xs sm:text-sm">
              <p className="font-semibold text-white">
                Verification required to grab paid tasks
              </p>
              <p className="mt-0.5 text-purple-200/80">
                {!eligibility.whatsappVerified
                  ? "Step 1: Verify your WhatsApp number. "
                  : "Step 1: WhatsApp verified. "}
                {eligibility.verifiedPlatforms.length === 0
                  ? "Step 2: Connect at least one supported social platform."
                  : `Verified on: ${eligibility.verifiedPlatforms.join(", ").toUpperCase()}.`}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            {!eligibility.whatsappVerified && (
              <Link
                href="/dashboard/verify-whatsapp"
                className="rounded-xl bg-fuchsia-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-fuchsia-500"
              >
                Verify WhatsApp
              </Link>
            )}
            <Link
              href="/dashboard/platforms"
              className="rounded-xl border border-purple-500/35 bg-[#090214] px-3.5 py-2 text-xs font-semibold text-purple-100 transition hover:border-fuchsia-500/50 hover:bg-purple-950/60"
            >
              Connect Socials
            </Link>
          </div>
        </div>
      )}

      {/* Feedback Toast */}
      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium sm:text-sm ${
            feedback.type === "ok"
              ? "border-emerald-700/60 bg-emerald-950/50 text-emerald-200"
              : "border-rose-700/60 bg-rose-950/50 text-rose-200"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Platform Tabs */}
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Filter by platform"
      >
        {PLATFORMS.map((p) => {
          const active = platformFilter === p.id;
          return (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setPlatformFilter(p.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-medium transition ${
                active
                  ? "border-fuchsia-500/70 bg-fuchsia-950/55 text-white shadow-sm shadow-purple-900/40"
                  : "border-purple-500/20 bg-[#110524] text-purple-200/75 hover:border-purple-500/40 hover:text-white"
              }`}
            >
              <span
                className={`font-mono text-[10px] ${
                  active ? "text-fuchsia-300" : "text-purple-400/70"
                }`}
              >
                {p.short}
              </span>
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search & Secondary Filters */}
      <div className="grid gap-3 rounded-2xl border border-purple-500/25 bg-[#110524] p-3.5 sm:grid-cols-12 sm:items-center">
        <div className="relative sm:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-purple-300/60" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search campaigns, topics, or platforms..."
            className="w-full rounded-xl border border-purple-500/25 bg-[#090214] py-2 pl-10 pr-4 text-xs text-white placeholder:text-purple-300/40 focus:border-fuchsia-500/60 focus:outline-none sm:text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:col-span-7 sm:justify-end">
          <select
            aria-label="Filter by task type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as "all" | TaskType)}
            className="rounded-xl border border-purple-500/25 bg-[#090214] px-3 py-2 text-xs text-purple-100 focus:border-fuchsia-500/60 focus:outline-none"
          >
            <option value="all">All Types</option>
            <option value="topic">Original Video</option>
            <option value="reaction">Reaction Video</option>
          </select>

          <select
            aria-label="Filter by gender"
            value={genderFilter}
            onChange={(e) =>
              setGenderFilter(e.target.value as "all" | TargetGender)
            }
            className="rounded-xl border border-purple-500/25 bg-[#090214] px-3 py-2 text-xs text-purple-100 focus:border-fuchsia-500/60 focus:outline-none"
          >
            <option value="all">All Genders</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-purple-500/25 bg-[#090214] px-3 py-2 text-xs text-purple-100">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-fuchsia-500"
            />
            <span>Available slots only</span>
          </label>
        </div>
      </div>

      {/* Campaign Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-purple-500/25 bg-[#110524] p-10 text-center">
          <Film className="mx-auto h-8 w-8 text-purple-400/70" />
          <h2 className="mt-3 text-base font-semibold text-white">
            No matching campaigns right now
          </h2>
          <p className="mt-1 text-xs text-purple-200/75">
            Try clearing your search, switching platforms, or unchecking
            “Available slots only”.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((campaign) => {
            const slotsLeft = getAvailableSlots(campaign);
            const platformVerified = eligibility.verifiedPlatforms.includes(
              campaign.platform
            );
            const isReserved = Boolean(reservedIds[campaign.id]);
            const isGrabbing = grabbingId === campaign.id;
            const isClosed = campaign.status !== "open" || slotsLeft <= 0;

            return (
              <article
                key={campaign.id}
                className="flex flex-col justify-between rounded-2xl border border-purple-500/25 bg-[#110524] p-5 transition hover:border-fuchsia-500/50"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-lg border border-fuchsia-500/35 bg-fuchsia-950/40 px-2 py-0.5 text-[10px] font-semibold uppercase text-fuchsia-200">
                        {campaign.platform}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg border border-purple-500/25 bg-[#090214] px-2 py-0.5 text-[10px] text-purple-200">
                        {campaign.taskType === "reaction" ? (
                          <MessageSquare className="h-3 w-3 text-purple-400" />
                        ) : (
                          <Video className="h-3 w-3 text-purple-400" />
                        )}
                        {campaign.taskType === "reaction"
                          ? "Reaction Video"
                          : "Original Topic"}
                      </span>
                      <span className="rounded-lg border border-purple-500/20 bg-[#090214] px-2 py-0.5 text-[10px] text-purple-300/80">
                        {formatGenderLabel(campaign.targetGenders)}
                      </span>
                    </div>

                    <span
                      className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        campaign.status === "open" && slotsLeft > 0
                          ? "border-emerald-700/60 bg-emerald-950/50 text-emerald-300"
                          : "border-purple-500/20 bg-[#090214] text-purple-300/50"
                      }`}
                    >
                      {campaign.status === "open" && slotsLeft > 0
                        ? "Open"
                        : campaign.status}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-white">
                      {campaign.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-purple-200/75">
                      {campaign.description}
                    </p>
                  </div>

                  {(campaign.audioInstructionUrl ||
                    campaign.videoInstructionUrl) && (
                    <div className="space-y-2 rounded-xl border border-purple-500/20 bg-[#090214] p-2.5">
                      {campaign.audioInstructionUrl && (
                        <audio
                          controls
                          src={campaign.audioInstructionUrl}
                          className="h-8 w-full"
                        />
                      )}
                      {campaign.videoInstructionUrl && (
                        <video
                          controls
                          src={campaign.videoInstructionUrl}
                          className="max-h-36 w-full rounded-lg bg-black"
                        />
                      )}
                    </div>
                  )}

                  {/* Reward Row */}
                  <div className="flex items-center justify-between rounded-xl border border-purple-500/25 bg-[#090214] px-3.5 py-2.5">
                    <div className="flex items-center gap-2">
                      <Coins className="h-4 w-4 text-fuchsia-300" />
                      <span className="text-sm font-bold text-white">
                        {formatVfp(campaign.rewardVfp)} VFP
                      </span>
                    </div>
                    <span className="text-xs font-medium text-purple-200/80">
                      ≈ {formatNaira(campaign.rewardVfp, ngnPerVfp)}
                    </span>
                  </div>

                  {/* Slots & Window Meta */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-purple-200/80">
                    <div className="flex items-center gap-1.5 rounded-lg border border-purple-500/20 bg-[#090214] px-2.5 py-1.5">
                      <Users className="h-3.5 w-3.5 text-purple-400" />
                      <span>
                        <strong className="text-white">{slotsLeft}</strong> /{" "}
                        {campaign.creatorLimit} slots
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 rounded-lg border border-purple-500/20 bg-[#090214] px-2.5 py-1.5">
                      <Clock className="h-3.5 w-3.5 text-purple-400" />
                      <span>{campaign.reservationMinutes}m window</span>
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="mt-5 space-y-2 border-t border-purple-500/15 pt-4">
                  <div className="flex items-center justify-between text-[11px] text-purple-300/70">
                    <span>{campaign.deadlineLabel}</span>
                    {!platformVerified && eligibility.whatsappVerified && (
                      <span className="text-fuchsia-200">
                        Needs {campaign.platform.toUpperCase()} verify
                      </span>
                    )}
                  </div>

                  {isReserved || campaign.alreadyParticipated ? (
                    <button
                      type="button"
                      disabled
                      className="flex w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-purple-500/20 bg-[#090214] px-4 py-2 text-xs font-medium text-purple-300/70"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      {isReserved ? "Slot Reserved Above" : "Already Reserved"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isClosed || isGrabbing}
                      onClick={() => handleGrab(campaign)}
                      className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                        isClosed
                          ? "cursor-not-allowed border border-purple-500/20 bg-[#090214] text-purple-300/50"
                          : !fullyVerified || !platformVerified
                            ? "border border-purple-500/35 bg-purple-950/60 text-purple-100 hover:bg-purple-900/60"
                            : "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-md shadow-purple-900/40 hover:from-purple-500 hover:to-fuchsia-500"
                      }`}
                    >
                      {!fullyVerified || !platformVerified ? (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          <span>Verify to Grab Task</span>
                        </>
                      ) : isGrabbing ? (
                        <span>Reserving Slot...</span>
                      ) : (
                        <span>Grab Task</span>
                      )}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}