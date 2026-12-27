import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clapperboard,
  Coins,
  Crown,
  MessageSquare,
  Play,
  ShieldCheck,
  UserPlus,
  Video,
} from "lucide-react";

const steps = [
  {
    title: "1. Register & Verify",
    description:
      "Create your account and complete WhatsApp and social media verification.",
    icon: UserPlus,
  },
  {
    title: "2. Find Campaigns",
    description:
      "Browse original and reaction video tasks that fit you.",
    icon: Play,
  },
  {
    title: "3. Create & Submit",
    description:
      "Make your video, publish on an approved platform and submit the link.",
    icon: Video,
  },
  {
    title: "4. Earn VFP",
    description:
      "Get VidFunds Points after review and approval.",
    icon: Coins,
  },
];

const creatorLevels = [
  { level: "Lv.1", videos: "0–999 videos", highlight: false },
  { level: "Lv.2", videos: "1,000–1,999", highlight: false },
  { level: "Lv.3", videos: "2,000–2,999", highlight: false },
  { level: "Lv.4", videos: "3,000–3,999", highlight: false },
  { level: "Lv.5", videos: "4,000–4,999", highlight: false },
  { level: "Lv.6", videos: "5,000–6,000+", highlight: true },
];

const trustItems = [
  "WhatsApp verification (required)",
  "Social media account verification",
  "Manual & automated video review",
  "Secure wallet and withdrawals",
  "Report impersonation & fake accounts",
];

function LevelBadgeIcon({ highlight }: { highlight: boolean }) {
  if (highlight) {
    return <Crown className="h-4 w-4 text-amber-300" />;
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 text-purple-200" aria-hidden="true">
      <path d="M3 18h18v2H3v-2Zm0-11 5.2 4.5L12 5l3.8 6.5L21 7l-1.5 9h-15L3 7Z" />
    </svg>
  );
}

export default function WorkflowAndTestimonials() {
  return (
    <section
      id="how-it-works"
      className="bg-[#07020f] py-8 text-white sm:py-10"
    >
      <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
        {/* 1. HOW IT WORKS — 4 STEPS */}
        <div className="rounded-[26px] border border-purple-500/25 bg-gradient-to-b from-[#16072f] via-[#0d031d] to-[#090214] p-5 shadow-[0_0_60px_rgba(124,58,237,0.12)] sm:p-7">
          <div className="text-center">
            <span className="inline-flex items-center rounded-full border border-purple-400/35 bg-purple-950/80 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-purple-200">
              How It Works
            </span>
            <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Start Earning in 4 Easy Steps
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ title, description, icon: Icon }, index) => (
              <div key={title} className="relative flex items-stretch">
                <div className="flex w-full flex-col rounded-2xl border border-purple-400/25 bg-gradient-to-b from-[#230c49] to-[#120526] p-5 transition hover:border-purple-400/55">
                  <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-xl border border-purple-300/25 bg-purple-600/30 text-purple-100 shadow-inner">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-bold text-white">{title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-purple-100/75">
                    {description}
                  </p>
                </div>

                {index < steps.length - 1 && (
                  <ArrowRight
                    className="pointer-events-none absolute -right-3.5 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-purple-400 lg:block"
                    aria-hidden="true"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 2. VIDEO OPPORTUNITIES + VIDFUNDS POINTS (VFP) */}
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Video Opportunities */}
          <div className="rounded-[26px] border border-purple-500/25 bg-[#110524] p-5 sm:p-6 lg:col-span-8">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-600/30 text-purple-200 ring-1 ring-purple-400/30">
                <Play className="h-3.5 w-3.5 fill-current" />
              </span>
              <h2 className="text-base font-bold text-white">
                Video Opportunities
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* Card 1: Create Original Video (/man.png) */}
              <div className="group relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-2xl border border-purple-400/30 bg-[#1a0836] p-5">
                <Image
                  src="/man.png"
                  alt="Male creator filming an original video on camera"
                  fill
                  sizes="(max-width: 768px) 100vw, 35vw"
                  className="object-cover object-top opacity-55 transition duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#14052b]/95 via-[#1c093b]/75 to-transparent" />

                <div className="relative z-10 max-w-[72%] space-y-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-purple-600/80 text-white ring-1 ring-purple-300/30">
                    <Clapperboard className="h-4 w-4" />
                  </span>
                  <h3 className="text-base font-extrabold text-white">
                    Create Original Video
                  </h3>
                  <p className="text-xs leading-relaxed text-purple-100/85">
                    Produce new and creative videos based on campaign topics and
                    instructions.
                  </p>
                </div>

                <div className="relative z-10 mt-4 flex justify-end">
                  <Link
                    href="/creator-opportunities"
                    aria-label="Browse Create Original Video tasks"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-600 text-white shadow-lg shadow-purple-900/60 transition hover:bg-purple-500"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Card 2: Create Reaction Video (/woman.png) */}
              <div className="group relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-2xl border border-purple-400/30 bg-[#1a0836] p-5">
                <Image
                  src="/woman.png"
                  alt="Female creator recording a reaction video with commentary"
                  fill
                  sizes="(max-width: 768px) 100vw, 35vw"
                  className="object-cover object-top opacity-55 transition duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#14052b]/95 via-[#1c093b]/75 to-transparent" />

                <div className="relative z-10 max-w-[72%] space-y-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-fuchsia-600/80 text-white ring-1 ring-fuchsia-300/30">
                    <MessageSquare className="h-4 w-4" />
                  </span>
                  <h3 className="text-base font-extrabold text-white">
                    Create Reaction Video
                  </h3>
                  <p className="text-xs leading-relaxed text-purple-100/85">
                    Watch a specified video and create your own reaction with
                    meaningful commentary.
                  </p>
                </div>

                <div className="relative z-10 mt-4 flex justify-end">
                  <Link
                    href="/creator-opportunities"
                    aria-label="Browse Create Reaction Video tasks"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-600 text-white shadow-lg shadow-purple-900/60 transition hover:bg-purple-500"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* VidFunds Points (VFP) */}
          <div className="flex flex-col justify-between rounded-[26px] border border-purple-500/25 bg-[#110524] p-5 sm:p-6 lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-600/30 text-purple-200 ring-1 ring-purple-400/30">
                <Coins className="h-4 w-4" />
              </span>
              <h2 className="text-base font-bold text-white">
                VidFunds Points (VFP)
              </h2>
            </div>

            <div className="my-4 rounded-2xl border border-purple-400/35 bg-[#1e0a3d] px-4 py-5 text-center shadow-inner">
              <p className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                1 VFP = ₦50
              </p>
            </div>

            <div className="space-y-3 text-center">
              <div className="text-xs text-purple-200/80">
                <span>Minimum Withdrawal</span>
                <p className="mt-0.5 text-sm font-extrabold text-white">
                  300 VFP = ₦15,000
                </p>
              </div>

              <Link
                href="/vidfunds-points"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 via-violet-600 to-fuchsia-600 px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-purple-900/40 transition hover:brightness-110"
              >
                <span>View Withdrawal Options</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* 3. CREATOR LEVELS + ACCOUNT SECURITY & TRUST */}
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Creator Levels */}
          <div className="flex flex-col justify-between rounded-[26px] border border-purple-500/25 bg-[#110524] p-5 sm:p-6 lg:col-span-7">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-600/30 text-purple-200 ring-1 ring-purple-400/30">
                  <BarChart3 className="h-4 w-4" />
                </span>
                <h2 className="text-base font-bold text-white">
                  Creator Levels
                </h2>
              </div>
              <p className="mt-1 text-xs text-purple-200/75">
                Levels are based on total approved videos completed — not your
                VFP balance.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 sm:flex-nowrap">
                {creatorLevels.map(({ level, videos, highlight }, idx) => (
                  <div key={level} className="flex items-center gap-1.5 sm:gap-2">
                    <div
                      className={`flex w-[86px] flex-col items-center rounded-2xl border px-2 py-3 text-center transition sm:w-auto sm:min-w-[82px] ${
                        highlight
                          ? "border-amber-400/70 bg-gradient-to-b from-amber-500/30 via-purple-900/60 to-[#180730] shadow-[0_0_24px_rgba(251,191,36,0.2)]"
                          : "border-purple-400/25 bg-[#1b0936]"
                      }`}
                    >
                      <span
                        className={`mb-1.5 flex h-8 w-8 items-center justify-center rounded-xl ${
                          highlight
                            ? "bg-amber-400/20 ring-1 ring-amber-300/40"
                            : "bg-purple-500/25 ring-1 ring-purple-300/20"
                        }`}
                      >
                        <LevelBadgeIcon highlight={highlight} />
                      </span>
                      <span className="text-xs font-extrabold text-white">
                        {level}
                      </span>
                      <span className="mt-0.5 whitespace-nowrap text-[10px] font-medium text-purple-200/80">
                        {videos}
                      </span>
                    </div>

                    {idx < creatorLevels.length - 1 && (
                      <ArrowRight
                        className="hidden h-3.5 w-3.5 shrink-0 text-purple-400/75 md:block"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 flex justify-center">
              <Link
                href="/creator-opportunities"
                className="inline-flex items-center gap-2 rounded-xl border border-purple-400/35 bg-[#1d0a3b] px-5 py-2.5 text-xs font-semibold text-purple-100 transition hover:border-purple-300/60 hover:bg-purple-900/50"
              >
                <span>Learn About Creator Levels</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Account Security & Trust */}
          <div className="rounded-[26px] border border-purple-500/25 bg-[#110524] p-5 sm:p-6 lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-600/30 text-purple-200 ring-1 ring-purple-400/30">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <h2 className="text-base font-bold text-white">
                Account Security &amp; Trust
              </h2>
            </div>

            <ul className="mt-5 space-y-3 text-xs font-medium text-purple-100/90">
              {trustItems.map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-purple-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}