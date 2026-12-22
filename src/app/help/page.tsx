import Link from "next/link";
import { HelpCircle, ShieldAlert } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const supportTopics = [
  "Registration",
  "Account Recovery",
  "WhatsApp Verification",
  "Social Media Verification",
  "Original Video Tasks",
  "Reaction Video Tasks",
  "Task Reservations",
  "Video Submissions",
  "Creator Levels",
  "Level Upgrade Problems",
  "VFP Rewards",
  "Withdrawal Requests",
  "Payment Disputes",
  "Impersonation Complaints",
  "Evidence Uploads",
];

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <main className="relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-24 h-[380px] w-[700px] -translate-x-1/2 rounded-full bg-purple-600/15 blur-[150px]" />

        <section className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-xs font-semibold text-purple-300">
              <HelpCircle className="h-3.5 w-3.5" />
              Help and Support
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Creator &amp; Platform{" "}
              <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
                Support
              </span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Guidance for onboarding, verification, rolling reservations,
              level progression, fixed-tier VFP withdrawals, disputes, and
              impersonation cases.
            </p>
          </div>

          <div className="mt-12 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {supportTopics.map((topic, idx) => (
              <div
                key={topic}
                className="rounded-2xl border border-zinc-800/90 bg-zinc-950 p-5"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
                  Topic {String(idx + 1).padStart(2, "0")}
                </span>
                <h2 className="mt-1.5 text-base font-bold text-white">
                  {topic}
                </h2>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-3xl border border-zinc-800/90 bg-zinc-950 p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-purple-400" />
              <div>
                <h2 className="text-base font-bold text-white">
                  Need to report a fake profile?
                </h2>
                <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                  Use the dedicated Impersonation Complaint Service with both
                  genuine and suspected account URLs.
                </p>
              </div>
            </div>
            <Link
              href="/report-impersonation"
              className="rounded-full bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 px-5 py-2.5 text-xs font-semibold text-white sm:text-sm"
            >
              Report Impersonation
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}