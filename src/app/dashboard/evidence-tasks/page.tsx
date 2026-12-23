import Link from "next/link";
import { Clock, Coins, FileSearch, Lock, ShieldAlert } from "lucide-react";

export const instant = false;

const evidencePlatforms = ["TikTok", "Instagram", "YouTube", "Facebook", "X"];

export default function EvidenceTasksPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 border-b border-zinc-900 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Evidence Tasks (1-Hr)
          </h1>
          <p className="text-xs text-zinc-400">
            Separate impersonation evidence-gathering assignments with a default 1-hour reservation window.
          </p>
        </div>

        <Link
          href="/dashboard/report-impersonation"
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:border-purple-500/50"
        >
          <ShieldAlert className="h-3.5 w-3.5 text-purple-400" />
          <span>Report Impersonation</span>
        </Link>
      </header>

      <div className="rounded-2xl border border-purple-500/25 bg-purple-500/10 p-4 text-xs leading-relaxed text-purple-100">
        Evidence assignments reward legitimate documentation and screen recordings after review—never coordinated mass reporting.
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {evidencePlatforms.map((platform) => (
          <div
            key={platform}
            className="flex flex-col justify-between gap-4 rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-6"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-300">
                  <FileSearch className="h-3.5 w-3.5" />
                  {platform}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                  <Clock className="h-3 w-3 text-indigo-400" /> 1-hr
                </span>
              </div>
              <h2 className="text-sm font-bold text-white">
                {platform} Impersonation Evidence Review
              </h2>
              <p className="text-xs text-zinc-400">
                No active cases assigned yet.
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-zinc-800/80 pt-3.5 text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-zinc-300">
                <Coins className="h-3.5 w-3.5 text-purple-400" /> 0.00 VFP
              </span>
              <button
                type="button"
                disabled
                className="inline-flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-[11px] font-bold text-zinc-500"
              >
                <Lock className="h-3 w-3" /> Grab Assignment
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}