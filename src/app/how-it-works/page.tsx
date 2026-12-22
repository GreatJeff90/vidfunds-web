import Link from "next/link";
import {
  ArrowUpRight,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Coins,
  Film,
  Link2,
  MessageSquareQuote,
  Search,
  Send,
  ShieldCheck,
  Upload,
  UserPlus,
  Video,
  Wallet,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const pipelineSteps = [
  {
    step: "01",
    title: "Register",
    description:
      "Create your account with your full name, username, email, country, state/region, WhatsApp number, and legal acceptances.",
    icon: UserPlus,
  },
  {
    step: "02",
    title: "Verify Account",
    description:
      "Confirm your email and complete WhatsApp verification so your profile is ready for creator onboarding.",
    icon: ShieldCheck,
  },
  {
    step: "03",
    title: "Connect Social Media",
    description:
      "Link and verify TikTok, Instagram, YouTube, Facebook, and X separately—without ever sharing passwords.",
    icon: Link2,
  },
  {
    step: "04",
    title: "Find Video Tasks",
    description:
      "Browse administrator-funded campaigns filtered by your verified platforms, country/region eligibility, and creator level.",
    icon: Search,
  },
  {
    step: "05",
    title: "Grab Task",
    description:
      "Reserve an available slot within the 5-slot rolling reservation limit, starting a server-synced 2-hour default timer.",
    icon: BookmarkCheck,
  },
  {
    step: "06",
    title: "Create Video",
    description:
      "Record an original topic video or reaction video following the campaign's written instructions and reference media.",
    icon: Video,
  },
  {
    step: "07",
    title: "Publish Video",
    description:
      "Publish the video publicly on an eligible, verified social account matching the campaign's allowed channels.",
    icon: Upload,
  },
  {
    step: "08",
    title: "Submit Link",
    description:
      "Submit your published video URL before the 2-hour reservation deadline to immediately free that reservation slot.",
    icon: Send,
  },
  {
    step: "09",
    title: "Receive Approval",
    description:
      "Authorized reviewers inspect your submission for authenticity, compliance, and platform rules before approving.",
    icon: CheckCircle2,
  },
  {
    step: "10",
    title: "Earn VFP",
    description:
      "Approved tasks credit VidFunds Points (1 VFP = ₦50 reference value) to your auditable wallet ledger and count toward level progression.",
    icon: Coins,
  },
  {
    step: "11",
    title: "Withdraw",
    description:
      "Request payouts 24/7 using approved fixed VFP tiers (300 to 30,000 VFP) in supported currencies via verified methods.",
    icon: Wallet,
  },
];

const rulesSummary = [
  {
    title: "5-Slot Rolling Reservations",
    detail:
      "Hold up to 5 active reservations at once. Submitting a link frees a slot immediately; expired slots reopen automatically.",
  },
  {
    title: "6 Creator Levels",
    detail:
      "Start at Level 1 (0 VFP). Progression tracks approved qualifying videos at your current level, scaling up to Level 6.",
  },
  {
    title: "Internal VFP Accounting",
    detail:
      "1 VFP = ₦50 reference value. VFP is an internal reward unit—not cryptocurrency, a token, or an investment asset.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <main className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-24 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-purple-600/15 blur-[150px]"
        />

        {/* Hero Header */}
        <section className="relative z-10 mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6 lg:px-8 lg:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-xs font-semibold text-purple-300">
              <Clock className="h-3.5 w-3.5" />
              11-Step Creator Workflow • 2h Default Slot Timer
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
              How{" "}
              <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
                VidFunds Works
              </span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              From registration and WhatsApp verification to approved VFP
              redemptions, every task follows a transparent, server-enforced
              lifecycle.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-600/30 transition-all hover:brightness-110 sm:w-auto"
              >
                Start Registration
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/creator-opportunities"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-zinc-800 bg-zinc-950 px-6 py-3.5 text-sm font-medium text-zinc-200 transition-all hover:border-purple-500/50 hover:text-white sm:w-auto"
              >
                Browse Opportunities
              </Link>
            </div>
          </div>
        </section>

        {/* 11-Step Pipeline */}
        <section className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pipelineSteps.map(({ step, title, description, icon: Icon }) => (
              <article
                key={step}
                className="flex flex-col justify-between rounded-3xl border border-zinc-800/90 bg-zinc-950/90 p-6 transition-all hover:border-purple-500/40"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white shadow-lg shadow-purple-500/25">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-300">
                      Step {step}
                    </span>
                  </div>
                  <h2 className="mt-5 text-lg font-bold text-white">{title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                    {description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Campaign Types (Original First, Reaction Second) */}
        <section className="relative z-10 mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-zinc-800/90 bg-zinc-950 p-7">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300">
                  <Film className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-white">
                  1. Create Original Video
                </h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Film a fresh video around an admin-published prompt using
                written instructions, optional voice or video guides, and
                platform-approved disclosures.
              </p>
            </div>

            <div className="rounded-3xl border border-zinc-800/90 bg-zinc-950 p-7">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300">
                  <MessageSquareQuote className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-white">
                  2. Create Reaction Video
                </h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Watch the campaign&apos;s source video link and publish genuine
                commentary, breakdown, or critique before submitting the live
                post URL.
              </p>
            </div>
          </div>
        </section>

        {/* Key Guardrails */}
        <section className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-2 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-zinc-800/90 bg-zinc-950 p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold tracking-tight">
              Core Rules &amp; Guardrails
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {rulesSummary.map((rule) => (
                <div
                  key={rule.title}
                  className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5"
                >
                  <h3 className="text-sm font-bold text-white">{rule.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    {rule.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}