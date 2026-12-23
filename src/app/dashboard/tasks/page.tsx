import Link from "next/link";
import { Clock, Coins, Filter, Lock, Search, Users } from "lucide-react";

export const instant = false;

const platforms = ["All", "TikTok", "Instagram", "YouTube", "Facebook", "X"];

const sampleSlots = [
  {
    id: "preview-1",
    title: "Reaction Video Campaign",
    platform: "TikTok",
    taskType: "Original Reaction",
    rewardVfp: "1.00 VFP",
    windowLabel: "2-hr default",
    slotsText: "0 / 0 slots open",
    status: "Locked until verified",
  },
  {
    id: "preview-2",
    title: "Topic-Based Creator Brief",
    platform: "YouTube",
    taskType: "Topic Video",
    rewardVfp: "2.00 VFP",
    windowLabel: "2-hr default",
    slotsText: "0 / 0 slots open",
    status: "Locked until verified",
  },
];

export default function TasksMarketplacePage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 border-b border-zinc-900 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Find Tasks
          </h1>
          <p className="text-xs text-zinc-400">
            Browse paid 2-hour video creation assignments across TikTok, Instagram, YouTube, Facebook, and X.
          </p>
        </div>

        <Link
          href="/dashboard/active-tasks"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:border-purple-500/50"
        >
          <Clock className="h-3.5 w-3.5 text-purple-400" />
          <span>My Active Tasks</span>
        </Link>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {platforms.map((platform, idx) => (
            <span
              key={platform}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                idx === 0
                  ? "bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 text-white"
                  : "border border-zinc-800 bg-zinc-900/80 text-zinc-400"
              }`}
            >
              {platform}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-950 px-4 py-2 text-xs text-zinc-500">
          <Filter className="h-3.5 w-3.5 text-purple-400" />
          <span>Filters UI ready</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {sampleSlots.map((task) => (
          <div
            key={task.id}
            className="flex flex-col justify-between gap-5 rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-6"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-300">
                  {task.platform} • {task.taskType}
                </span>
                <span className="text-[11px] font-semibold text-amber-300">
                  {task.status}
                </span>
              </div>
              <h2 className="text-base font-bold text-white">{task.title}</h2>
              <p className="text-xs text-zinc-400">
                Publish from a verified account and submit your link before the server-tracked reservation expires.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800/80 pt-4 text-xs">
              <div className="flex items-center gap-4 text-zinc-300">
                <span className="inline-flex items-center gap-1 font-bold text-white">
                  <Coins className="h-3.5 w-3.5 text-purple-400" />
                  {task.rewardVfp}
                </span>
                <span className="inline-flex items-center gap-1 text-zinc-400">
                  <Clock className="h-3.5 w-3.5 text-indigo-400" />
                  {task.windowLabel}
                </span>
                <span className="inline-flex items-center gap-1 text-zinc-400">
                  <Users className="h-3.5 w-3.5 text-zinc-500" />
                  {task.slotsText}
                </span>
              </div>

              <button
                type="button"
                disabled
                className="inline-flex items-center gap-1.5 rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-2 text-xs font-bold text-zinc-500"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Grab Task</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-800 bg-zinc-900/40 px-6 py-10 text-center">
        <Search className="h-5 w-5 text-purple-400" />
        <p className="mt-2.5 text-sm font-bold text-white">
          Live campaign feed connects next
        </p>
        <p className="mt-1 max-w-md text-xs text-zinc-400">
          Complete{" "}
          <Link href="/dashboard/verify-whatsapp" className="text-purple-300 underline">
            WhatsApp verification
          </Link>{" "}
          and{" "}
          <Link href="/dashboard/socials" className="text-purple-300 underline">
            platform linking
          </Link>{" "}
          while we wire atomic slot reservations.
        </p>
      </div>
    </div>
  );
}