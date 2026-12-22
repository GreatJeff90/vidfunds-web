import Link from "next/link";
import { ArrowUpRight, Globe, Layers, ShieldCheck, Video } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const pillars = [
  {
    title: "Original & Reaction Campaigns",
    description:
      "Authorized administrators publish funded video campaigns with clear instructions, platform rules, and VFP rewards.",
    icon: Video,
  },
  {
    title: "Auditable Internal Rewards",
    description:
      "VidFunds Points (VFP) track approved work at a 1 VFP = ₦50 reference value. VFP is not cryptocurrency, a token, or an investment asset.",
    icon: ShieldCheck,
  },
  {
    title: "Structured Progression",
    description:
      "Creators start at Level 1 with a 0 VFP balance, advance through six levels via approved qualifying videos, and hold up to 5 active reservations.",
    icon: Layers,
  },
  {
    title: "Nigeria First, Global Ready",
    description:
      "Launching in Nigeria with administrator-controlled country, region, currency, and withdrawal eligibility across approved markets.",
    icon: Globe,
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <main className="relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-24 h-[380px] w-[700px] -translate-x-1/2 rounded-full bg-purple-600/15 blur-[150px]" />

        <section className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-xs font-semibold text-purple-300">
              About VidFunds
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Create Videos.{" "}
              <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
                Earn Money.
              </span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              VidFunds is an international video creator task and rewards
              platform where verified creators produce original and reaction
              videos for funded campaigns and redeem eligible VFP through
              approved payout methods.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2">
            {pillars.map(({ title, description, icon: Icon }) => (
              <div
                key={title}
                className="rounded-3xl border border-zinc-800/90 bg-zinc-950 p-7"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="mt-5 text-xl font-bold text-white">{title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                  {description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/creator-opportunities"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white"
            >
              Explore Opportunities
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/how-it-works"
              className="rounded-full border border-zinc-800 bg-zinc-950 px-6 py-3 text-sm font-semibold text-zinc-200 hover:border-purple-500/50"
            >
              How It Works
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}