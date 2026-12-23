import Link from "next/link";
import { ArrowRight, Clock, Play } from "lucide-react";

export const instant = false;

export default function ActiveTasksPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 border-b border-zinc-900 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            My Active Tasks
          </h1>
          <p className="text-xs text-zinc-400">
            Track your active 2-hour video reservations, server countdowns, and link submissions.
          </p>
        </div>

        <Link
          href="/dashboard/tasks"
          className="inline-flex w-fit items-center gap-1.5 rounded-full bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 px-4 py-2 text-xs font-bold text-white"
        >
          <span>Find Tasks</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Active Reservations", value: "0", note: "2-hr default window" },
          { label: "Pending Review", value: "0", note: "Slot held until reviewed" },
          { label: "Expired / Released", value: "0", note: "Retained in history" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-5"
          >
            <p className="text-xs font-semibold text-zinc-400">{stat.label}</p>
            <p className="mt-2 text-2xl font-extrabold text-white">{stat.value}</p>
            <p className="mt-1 text-[11px] text-zinc-500">{stat.note}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-800 bg-zinc-900/40 px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-400">
          <Play className="h-5 w-5" />
        </span>
        <h2 className="mt-4 text-sm font-bold text-white">No active reservations</h2>
        <p className="mt-1 max-w-sm text-xs text-zinc-400">
          Once you grab a video task, its live countdown and submission form will appear here.
        </p>
        <div className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-zinc-500">
          <Clock className="h-3.5 w-3.5 text-purple-400" />
          <span>Deadlines use server time</span>
        </div>
      </div>
    </div>
  );
}