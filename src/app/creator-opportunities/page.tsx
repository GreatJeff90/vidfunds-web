"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Coins,
  Film,
  Layers,
  Lock,
  MessageSquareQuote,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type Platform = "TikTok" | "Instagram" | "YouTube" | "Facebook" | "X";
type CategoryFilter = "All" | "Original Video" | "Reaction Video";

interface OpportunityPreview {
  id: string;
  title: string;
  category: "Original Video" | "Reaction Video";
  summary: string;
  platforms: Platform[];
  levelEligibility: string;
  vfpReward: string;
  ngnReference: string;
  slotsAvailable: string;
  deadline: string;
  audience: string;
}

const PLATFORMS: Platform[] = [
  "TikTok",
  "Instagram",
  "YouTube",
  "Facebook",
  "X",
];

const CREATOR_LEVELS = [
  { level: "Level 1", gross: "₦50", commission: "10%", net: "₦45", vfp: "0.90 VFP", req: "Free (Default start)" },
  { level: "Level 2", gross: "₦100", commission: "10%", net: "₦90", vfp: "1.80 VFP", req: "1,000 approved videos" },
  { level: "Level 3", gross: "₦200", commission: "15%", net: "₦170", vfp: "3.40 VFP", req: "2,000 approved videos" },
  { level: "Level 4", gross: "₦300", commission: "17%", net: "₦249", vfp: "4.98 VFP", req: "3,000 approved videos" },
  { level: "Level 5", gross: "₦500", commission: "20%", net: "₦400", vfp: "8.00 VFP", req: "4,000 approved videos" },
  { level: "Level 6", gross: "₦1,000", commission: "20%", net: "₦800", vfp: "16.00 VFP", req: "5,000 approved videos" },
];

const SAMPLE_OPPORTUNITIES: OpportunityPreview[] = [
  {
    id: "orig-1",
    title: "Product Walkthrough & First Impressions",
    category: "Original Video",
    summary:
      "Record a fresh topic video following mandatory written instructions, optional voice/video guides, and allowed platform rules.",
    platforms: ["TikTok", "Instagram", "YouTube"],
    levelEligibility: "Levels 1–3",
    vfpReward: "1.80 VFP",
    ngnReference: "₦90 net ref",
    slotsAvailable: "Slots controlled live",
    deadline: "Set per campaign",
    audience: "Origin / Residence Targeted",
  },
  {
    id: "react-1",
    title: "Creator Commentary & Reaction Breakdown",
    category: "Reaction Video",
    summary:
      "Watch the source video link provided by the administrator and publish genuine commentary, explanation, or critique.",
    platforms: ["TikTok", "YouTube", "Facebook", "X"],
    levelEligibility: "Levels 2–6",
    vfpReward: "8.00 VFP",
    ngnReference: "₦400 net ref",
    slotsAvailable: "Slots controlled live",
    deadline: "Set per campaign",
    audience: "Targeted / Worldwide",
  },
  {
    id: "orig-2",
    title: "Multi-Platform Campaign Spotlight",
    category: "Original Video",
    summary:
      "Deliver a high-retention original video across all five supported channels for level-eligible verified creators.",
    platforms: ["TikTok", "Instagram", "YouTube", "Facebook", "X"],
    levelEligibility: "Level 6 Only",
    vfpReward: "16.00 VFP",
    ngnReference: "₦800 net ref",
    slotsAvailable: "Slots controlled live",
    deadline: "Set per campaign",
    audience: "All Eligible Creators",
  },
];

export default function CreatorOpportunitiesPage() {
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [platformFilter, setPlatformFilter] = useState<Platform | "All">("All");

  const filteredOpportunities = useMemo(() => {
    return SAMPLE_OPPORTUNITIES.filter((item) => {
      const matchesCategory = category === "All" || item.category === category;
      const matchesPlatform =
        platformFilter === "All" || item.platforms.includes(platformFilter);
      return matchesCategory && matchesPlatform;
    });
  }, [category, platformFilter]);

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <main className="relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-24 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-purple-600/15 blur-[150px]" />

        {/* Header */}
        <section className="relative z-10 mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6 lg:px-8 lg:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-xs font-semibold text-purple-300">
              <Sparkles className="h-3.5 w-3.5" />
              Public Overview • Verified Accounts Required to Reserve
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Creator{" "}
              <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
                Opportunities
              </span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Browse how VidFunds structures funded video campaigns across
              TikTok, Instagram, YouTube, Facebook, and X. Rewards are issued in
              VidFunds Points (1 VFP = ₦50 reference value) after approval.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-600/30 transition-all hover:brightness-110 sm:w-auto"
              >
                Create Free Account
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-zinc-800 bg-zinc-950 px-6 py-3.5 text-sm font-medium text-zinc-200 transition-all hover:border-purple-500/50 hover:text-white sm:w-auto"
              >
                Login to Dashboard
              </Link>
            </div>
          </div>

          {/* 1. Create Original Video vs 2. Create Reaction Video */}
          <div className="mt-14 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-zinc-800/90 bg-zinc-950/90 p-7">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
                  <Film className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs font-semibold text-purple-300">
                  Category 01
                </span>
              </div>
              <h2 className="mt-5 text-xl font-bold text-white">
                Create Original Video
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                Produce a brand-new video around an administrator-published
                topic. Includes mandatory written instructions and optional
                voice recordings, uploaded instructional videos, or external
                reference links.
              </p>
            </div>

            <div className="rounded-3xl border border-zinc-800/90 bg-zinc-950/90 p-7">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
                  <MessageSquareQuote className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs font-semibold text-purple-300">
                  Category 02
                </span>
              </div>
              <h2 className="mt-5 text-xl font-bold text-white">
                Create Reaction Video
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                Watch the required original source video URL and publish genuine
                commentary, explanation, or critique. Source links remain
                separate from instructional media and your submitted URL.
              </p>
            </div>
          </div>
        </section>

        {/* Reservation & Eligibility Rules */}
        <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex items-start gap-3.5 rounded-2xl border border-zinc-800/80 bg-zinc-950 p-5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-purple-400" />
              <div>
                <h3 className="text-sm font-bold text-white">
                  Verification Required
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Complete WhatsApp verification and verify the target social
                  platform (no passwords requested) before reserving paid tasks.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-zinc-800/80 bg-zinc-950 p-5">
              <Layers className="mt-0.5 h-5 w-5 shrink-0 text-purple-400" />
              <div>
                <h3 className="text-sm font-bold text-white">
                  5-Slot Rolling Reservations
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Hold up to 5 different active campaigns at once. Submitting a
                  task frees one reservation slot immediately.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-zinc-800/80 bg-zinc-950 p-5">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-purple-400" />
              <div>
                <h3 className="text-sm font-bold text-white">
                  Server-Synced Deadlines
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Each campaign sets its own reservation duration with a
                  server-authoritative countdown. Expired slots reopen for other
                  eligible creators automatically.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Marketplace Preview */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Campaign Format Preview
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Live slot counts, direct reservation, and eligibility enforcement
                unlock inside your authenticated creator dashboard.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(["All", "Original Video", "Reaction Video"] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setCategory(tab)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                      category === tab
                        ? "bg-purple-500/20 text-purple-200 ring-1 ring-purple-500/50"
                        : "border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Platform Filter Pills */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPlatformFilter("All")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                platformFilter === "All"
                  ? "bg-white text-black"
                  : "bg-zinc-900 text-zinc-400 hover:text-white"
              }`}
            >
              All Platforms
            </button>
            {PLATFORMS.map((platform) => (
              <button
                key={platform}
                type="button"
                onClick={() => setPlatformFilter(platform)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                  platformFilter === platform
                    ? "bg-white text-black"
                    : "bg-zinc-900 text-zinc-400 hover:text-white"
                }`}
              >
                {platform}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {filteredOpportunities.map((opp) => (
              <article
                key={opp.id}
                className="flex flex-col justify-between rounded-3xl border border-zinc-800/90 bg-zinc-950 p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-[11px] font-semibold text-purple-300">
                      {opp.category}
                    </span>
                    <span className="text-xs font-semibold text-zinc-400">
                      {opp.levelEligibility}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-white">
                    {opp.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                    {opp.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {opp.platforms.map((platform) => (
                      <span
                        key={platform}
                        className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300"
                      >
                        {platform}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 border-t border-zinc-800/80 pt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold text-purple-300">
                      <Coins className="h-3.5 w-3.5" />
                      {opp.vfpReward}
                    </span>
                    <span className="text-zinc-400">{opp.ngnReference}</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-zinc-500">
                    <span>{opp.audience}</span>
                    <span>{opp.deadline}</span>
                  </div>

                  <Link
                    href="/signup"
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:border-purple-500 hover:bg-purple-500/15"
                  >
                    <Lock className="h-3.5 w-3.5 text-purple-400" />
                    Verify &amp; Grab Tasks
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Six Creator Levels Reference Table */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-zinc-800/90 bg-zinc-950 p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">
                  Six Default Creator Levels
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  New creators start at Level 1 (Free). Upgrades are based on
                  total approved videos completed—or manual Super Admin upgrade.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />1 VFP = ₦50 Reference
              </span>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-400">
                    <th className="py-3 pr-4">Level</th>
                    <th className="py-3 px-4">Gross Value</th>
                    <th className="py-3 px-4">Commission</th>
                    <th className="py-3 px-4">Creator Net</th>
                    <th className="py-3 px-4">VFP Reward</th>
                    <th className="py-3 pl-4">Videos to Upgrade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {CREATOR_LEVELS.map((row) => (
                    <tr key={row.level} className="text-zinc-200">
                      <td className="py-3.5 pr-4 font-bold text-white">
                        {row.level}
                      </td>
                      <td className="py-3.5 px-4">{row.gross}</td>
                      <td className="py-3.5 px-4 text-zinc-400">
                        {row.commission}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-emerald-400">
                        {row.net}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-purple-300">
                        {row.vfp}
                      </td>
                      <td className="py-3.5 pl-4 text-zinc-400">{row.req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}