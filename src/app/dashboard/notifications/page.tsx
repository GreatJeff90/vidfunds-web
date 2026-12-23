import { Bell, CheckCheck } from "lucide-react";

export const instant = false;

export default function NotificationsPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 border-b border-zinc-900 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Notifications
          </h1>
          <p className="text-xs text-zinc-400">
            Updates on verification, task reservations, approvals, VFP credits, and announcements.
          </p>
        </div>
        <button
          type="button"
          disabled
          className="inline-flex w-fit items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-400 opacity-70"
        >
          <CheckCheck className="h-3.5 w-3.5" />
          <span>Mark all as read</span>
        </button>
      </header>

      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-800 bg-zinc-900/40 px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-400">
          <Bell className="h-5 w-5" />
        </span>
        <h2 className="mt-4 text-sm font-bold text-white">No notifications yet</h2>
        <p className="mt-1 max-w-sm text-xs text-zinc-400">
          You&apos;ll see WhatsApp verification decisions, new tasks, submission reviews, and payout updates here.
        </p>
      </div>
    </div>
  );
}