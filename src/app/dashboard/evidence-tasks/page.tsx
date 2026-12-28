import Link from "next/link";
import { Clock, Coins, FileSearch, Lock, ShieldAlert } from "lucide-react";

export const instant = false;

const evidencePlatforms = ["TikTok", "Instagram", "YouTube", "Facebook", "X"];

export default function EvidenceTasksPage() {
  return (
    <div className="space-y-6 text-zinc-100">
      <header className="flex flex-col justify-between gap-3 border-b border-zinc-800 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Evidence Tasks (1-Hr)
          </h1>
          <p className="text-xs text-zinc-400">
            Impersonation evidence assignments with a 1-hour reservation window.
            Submit links to the reported profile or proof posts after review.
          </p>
        </div>

        <Link
          href="/dashboard/report-impersonation"
          className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-100 transition hover:bg-zinc-800"
        >
          <ShieldAlert className="h-3.5 w-3.5 text-zinc-400" />
          <span>Report Impersonation</span>
        </Link>
      </header>

      <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 text-xs leading-relaxed text-zinc-300">
        Evidence assignments reward legitimate links, documentation, and screen
        recordings after review—never coordinated mass reporting.
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {evidencePlatforms.map((platform) => (
          <div
            key={platform}
            className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-6"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-200">
                  <FileSearch className="h-3.5 w-3.5 text-zinc-400" />
                  {platform}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                  <Clock className="h-3 w-3 text-zinc-500" /> 1-hr
                </span>
              </div>
              <h2 className="text-sm font-semibold text-white">
                {platform} Impersonation Evidence Review
              </h2>
              <p className="text-xs text-zinc-400">
                No active cases assigned yet.
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-zinc-800 pt-3.5 text-xs">
              <span className="inline-flex items-center gap-1 font-medium text-zinc-300">
                <Coins className="h-3.5 w-3.5 text-zinc-400" /> 0.00 VFP
              </span>
              <button
                type="button"
                disabled
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-[11px] font-medium text-zinc-500"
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