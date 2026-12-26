"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Coins,
  Film,
  Flame,
  Lock,
  MessageSquare,
  Search,
  ShieldAlert,
  Sparkles,
  Users,
  Video,
} from "lucide-react";

export type SocialPlatform = "tiktok" | "instagram" | "youtube" | "facebook" | "x";
export type TaskType = "reaction" | "topic";
export type CampaignStatus = "open" | "paused" | "closed";

export interface MarketplaceCampaign {
  id: string;
  title: string;
  platform: SocialPlatform;
  taskType: TaskType;
  description: string;
  rewardVfp: number;
  creatorLimit: number;
  approvedCount: number;
  pendingCount: number;
  activeReservationsCount: number;
  reservationMinutes: number;
  deadlineLabel: string;
  status: CampaignStatus;
  alreadyParticipated?: boolean;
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
  onGrabTask?: (campaignId: string) => Promise<{ ok: boolean; message?: string }>;
}

const PLATFORMS: { id: "all" | SocialPlatform; label: string; short: string }[] = [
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

export default function TaskMarketplace({
  campaigns,
  eligibility,
  ngnPerVfp,
  onGrabTask,
}: TaskMarketplaceProps) {
  const [platformFilter, setPlatformFilter] = useState<"all" | SocialPlatform>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | TaskType>("all");
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [query, setQuery] = useState("");
  const [grabbingId, setGrabbingId] = useState<string | null>(null);
  const [reservedIds, setReservedIds] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return campaigns.filter((c) => {
      if (platformFilter !== "all" && c.platform !== platformFilter) return false;
      if (typeFilter !== "all" && c.taskType !== typeFilter) return false;
      const slots = getAvailableSlots(c);
      if (onlyAvailable && (c.status !== "open" || slots <= 0)) return false;
      if (q) {
        const hay = `${c.title} ${c.description} ${c.platform}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [campaigns, platformFilter, typeFilter, onlyAvailable, query]);

  const fullyVerified =
    eligibility.accountStatus === "active" &&
    eligibility.whatsappVerified &&
    eligibility.verifiedPlatforms.length > 0;

  async function handleGrab(campaign: MarketplaceCampaign) {
    setFeedback(null);

    if (eligibility.accountStatus !== "active") {
      setFeedback({ type: "err", text: "Your account is not active for paid tasks." });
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
    <div className="space-y-6 text-white">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 border-b border-purple-500/20 pb-5 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-950/70 px-3 py-1 text-[11px] font-semibold text-purple-200">
            <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
            <span>1 VFP = ₦{ngnPerVfp} Reference</span>
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Task Marketplace
          </h1>
          <p className="mt-1 text-xs text-purple-200/75 sm:text-sm">
            Grab funded original or reaction video campaigns, publish from a verified
            account, and submit before the countdown ends.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/dashboard/active-tasks"
            className="rounded-xl border border-purple-400/35 bg-[#190833] px-4 py-2.5 text-xs font-semibold text-purple-100 transition hover:border-purple-300/60"
          >
            My Active Tasks
          </Link>
          <Link
            href="/dashboard/platforms"
            className="rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-purple-900/40 transition hover:brightness-110"
          >
            My Platforms ({eligibility.verifiedPlatforms.length} verified)
          </Link>
        </div>
      </header>

      {/* Verification Gate Banner */}
      {!fullyVerified && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-400/35 bg-amber-950/25 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <div className="text-xs sm:text-sm">
              <p className="font-bold text-amber-200">
                Verification required to grab paid tasks
              </p>
              <p className="mt-0.5 text-amber-100/80">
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
                className="rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-300"
              >
                Verify WhatsApp
              </Link>
            )}
            <Link
              href="/dashboard/platforms"
              className="rounded-xl border border-amber-300/40 bg-zinc-950/70 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-zinc-900"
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
          className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium sm:text-sm ${
            feedback.type === "ok"
              ? "border-emerald-400/40 bg-emerald-950/35 text-emerald-200"
              : "border-rose-400/40 bg-rose-950/35 text-rose-200"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Platform Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by platform">
        {PLATFORMS.map((p) => {
          const active = platformFilter === p.id;
          return (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setPlatformFilter(p.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-md shadow-purple-900/50"
                  : "border border-purple-500/25 bg-[#120624] text-purple-200/80 hover:border-purple-400/50 hover:text-white"
              }`}
            >
              <span className="rounded bg-black/35 px-1.5 py-0.5 text-[10px] font-bold">
                {p.short}
              </span>
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search & Secondary Filters */}
      <div className="grid gap-3 rounded-2xl border border-purple-500/20 bg-[#110524] p-3.5 sm:grid-cols-12 sm:items-center">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-purple-300/70" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search campaigns, topics, or creators..."
            className="w-full rounded-xl border border-purple-500/25 bg-[#090214] py-2.5 pl-10 pr-4 text-xs text-white placeholder:text-purple-300/45 focus:border-purple-400 focus:outline-none sm:text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:col-span-6 sm:justify-end">
          <select
            aria-label="Filter by task type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as "all" | TaskType)}
            className="rounded-xl border border-purple-500/25 bg-[#090214] px-3 py-2.5 text-xs font-medium text-purple-100 focus:border-purple-400 focus:outline-none"
          >
            <option value="all">All Types</option>
            <option value="topic">Original Video</option>
            <option value="reaction">Reaction Video</option>
          </select>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-purple-500/25 bg-[#090214] px-3 py-2.5 text-xs font-medium text-purple-100">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-purple-500"
            />
            <span>Available slots only</span>
          </label>
        </div>
      </div>

      {/* Campaign Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-purple-500/20 bg-[#110524] p-10 text-center">
          <Film className="mx-auto h-8 w-8 text-purple-400" />
          <h2 className="mt-3 text-base font-bold text-white">
            No matching campaigns right now
          </h2>
          <p className="mt-1 text-xs text-purple-200/70">
            Try clearing your search, switching platforms, or unchecking “Available
            slots only”.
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
                className="flex flex-col justify-between rounded-3xl border border-purple-500/25 bg-gradient-to-b from-[#190835] to-[#0d031d] p-5 shadow-lg transition hover:border-purple-400/50"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full border border-purple-400/35 bg-purple-950/80 px-2.5 py-0.5 text-[10px] font-bold uppercase text-purple-200">
                        {campaign.platform}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-purple-100">
                        {campaign.taskType === "reaction" ? (
                          <MessageSquare className="h-3 w-3 text-fuchsia-300" />
                        ) : (
                          <Video className="h-3 w-3 text-purple-300" />
                        )}
                        {campaign.taskType === "reaction"
                          ? "Reaction Video"
                          : "Original Topic"}
                      </span>
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        campaign.status === "open" && slotsLeft > 0
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-zinc-800 text-zinc-400"
                      }`}
                    >
                      {campaign.status === "open" && slotsLeft > 0
                        ? "Open"
                        : campaign.status}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-base font-extrabold text-white">
                      {campaign.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-purple-100/75">
                      {campaign.description}
                    </p>
                  </div>

                  {/* Reward Pill */}
                  <div className="flex items-center justify-between rounded-2xl border border-purple-400/25 bg-[#0a0216]/80 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Coins className="h-4 w-4 text-amber-300" />
                      <span className="text-sm font-extrabold text-white">
                        {formatVfp(campaign.rewardVfp)} VFP
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-purple-200/80">
                      ≈ {formatNaira(campaign.rewardVfp, ngnPerVfp)}
                    </span>
                  </div>

                  {/* Slots & Countdown Meta */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-purple-200/80">
                    <div className="flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-2">
                      <Users className="h-3.5 w-3.5 text-purple-300" />
                      <span>
                        <strong className="text-white">{slotsLeft}</strong> /{" "}
                        {campaign.creatorLimit} slots
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-2">
                      <Clock className="h-3.5 w-3.5 text-fuchsia-300" />
                      <span>{campaign.reservationMinutes}m window</span>
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="mt-5 space-y-2 border-t border-purple-500/20 pt-4">
                  <div className="flex items-center justify-between text-[11px] text-purple-300/75">
                    <span className="inline-flex items-center gap-1">
                      <Flame className="h-3 w-3 text-amber-300" />
                      Ends {campaign.deadlineLabel}
                    </span>
                    {!platformVerified && eligibility.whatsappVerified && (
                      <span className="font-semibold text-amber-300">
                        Needs {campaign.platform.toUpperCase()} verify
                      </span>
                    )}
                  </div>

                  {isReserved ? (
                    <Link
                      href="/dashboard/active-tasks"
                      className="flex w-full items-center justify-center rounded-xl bg-emerald-500/20 px-4 py-2.5 text-xs font-bold text-emerald-200 ring-1 ring-emerald-400/40 transition hover:bg-emerald-500/30"
                    >
                      Reserved — Open Active Tasks
                    </Link>
                  ) : campaign.alreadyParticipated ? (
                    <button
                      type="button"
                      disabled
                      className="flex w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-400"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Already Submitted
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isClosed || isGrabbing}
                      onClick={() => handleGrab(campaign)}
                      className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                        isClosed
                          ? "cursor-not-allowed bg-zinc-900 text-zinc-500"
                          : !fullyVerified || !platformVerified
                            ? "bg-purple-950 text-purple-200 ring-1 ring-purple-400/35 hover:bg-purple-900"
                            : "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-md shadow-purple-900/50 hover:brightness-110"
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