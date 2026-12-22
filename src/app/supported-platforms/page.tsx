import Link from "next/link";
import { CheckCircle2, Lock, ShieldAlert } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const platforms = [
  {
    id: "tiktok",
    name: "TikTok",
    formats: "Short-form original topic videos & creator reaction videos",
    notes: "Must be verified independently in My Platforms before reserving TikTok-only campaigns.",
  },
  {
    id: "instagram",
    name: "Instagram",
    formats: "Reels, topic spotlights & commentary reactions",
    notes: "Changing a verified account triggers reverification before accepting new tasks.",
  },
  {
    id: "youtube",
    name: "YouTube",
    formats: "Shorts and long-form reaction/breakdown campaigns",
    notes: "Campaigns may allow YouTube alone or combine it with other supported networks.",
  },
  {
    id: "facebook",
    name: "Facebook",
    formats: "Reels, video posts & audience reaction campaigns",
    notes: "Submitted URLs must match an allowed platform for that campaign.",
  },
  {
    id: "x",
    name: "X",
    formats: "Video posts, commentary clips & reaction threads",
    notes: "Backend validates both platform eligibility and verified account status on submission.",
  },
];

export default function SupportedPlatformsPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <main className="relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-24 h-[380px] w-[700px] -translate-x-1/2 rounded-full bg-purple-600/15 blur-[150px]" />

        <section className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-xs font-semibold text-purple-300">
              5 Supported Channels
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Supported Social{" "}
              <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
                Platforms
              </span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Connect and verify each social account separately after WhatsApp
              verification. VidFunds never asks for your social media passwords.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {platforms.map((platform) => (
              <article
                key={platform.id}
                id={platform.id}
                className="scroll-mt-28 rounded-3xl border border-zinc-800/90 bg-zinc-950 p-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-white">
                    {platform.name}
                  </h2>
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                </div>
                <p className="mt-3 text-sm text-zinc-300">{platform.formats}</p>
                <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
                  {platform.notes}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-10 grid gap-4 rounded-3xl border border-zinc-800/90 bg-zinc-950 p-6 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-purple-400" />
              <div>
                <h3 className="text-sm font-bold text-white">
                  Verification States
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Not Connected, Pending, Verified, Rejected, Suspended, and
                  Reverification Required.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-purple-400" />
              <div>
                <h3 className="text-sm font-bold text-white">
                  WhatsApp Policy Note
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  WhatsApp is used for verification, support, and permitted
                  notices—not as a paid video publishing platform.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/signup"
              className="inline-flex rounded-full bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 px-7 py-3.5 text-sm font-semibold text-white"
            >
              Create Account &amp; Verify Channels
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}