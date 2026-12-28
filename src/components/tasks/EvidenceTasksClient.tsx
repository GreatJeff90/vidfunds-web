"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Coins,
  ExternalLink,
  FileSearch,
  Loader2,
  Send,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import ReservationCountdown from "@/components/tasks/ReservationCountdown";
import {
  grabEvidenceTaskAction,
  submitEvidenceProofAction,
} from "@/app/dashboard/evidence-tasks/actions";

export interface EvidenceTaskItem {
  id: string;
  platform: string;
  title: string;
  suspectedUrl: string | null;
  rewardVfp: number;
  status: "open" | "reserved" | "submitted" | "approved" | "rejected" | "expired";
  assignedToMe: boolean;
  expiresAt: string | null;
  evidenceUrl: string | null;
  submissionNotes: string | null;
}

const PLATFORMS = ["all", "tiktok", "instagram", "youtube", "facebook", "x"];

export default function EvidenceTasksClient({
  tasks,
  serverNowIso,
}: {
  tasks: EvidenceTaskItem[];
  serverNowIso: string;
}) {
  const router = useRouter();
  const [platformFilter, setPlatformFilter] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const filtered =
    platformFilter === "all"
      ? tasks
      : tasks.filter((t) => t.platform.toLowerCase() === platformFilter);

  async function handleGrab(taskId: string) {
    setFeedback(null);
    setBusyId(taskId);
    try {
      const res = await grabEvidenceTaskAction(taskId);
      setFeedback({
        type: res.ok ? "ok" : "err",
        text: res.message || (res.ok ? "Reserved." : "Could not reserve."),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleSubmit(e: FormEvent, taskId: string) {
    e.preventDefault();
    setFeedback(null);
    setBusyId(taskId);
    try {
      const res = await submitEvidenceProofAction({
        taskId,
        evidenceUrl: urls[taskId] ?? "",
        notes: notes[taskId] ?? "",
      });
      setFeedback({
        type: res.ok ? "ok" : "err",
        text: res.message || (res.ok ? "Submitted." : "Submission failed."),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6 text-zinc-100">
      <header className="flex flex-col justify-between gap-3 border-b border-zinc-800 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Evidence Tasks (1-Hr)
          </h1>
          <p className="text-xs text-zinc-400">
            Impersonation evidence assignments with a 1-hour reservation window.
            Submit links to public proof posts or screen recordings after review.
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

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-emerald-800 bg-emerald-950/50 text-emerald-200"
              : "border-rose-800 bg-rose-950/50 text-rose-200"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {PLATFORMS.map((p) => {
          const active = platformFilter === p;
          return (
            <button
              key={p}
              type="button"
              onClick={() => setPlatformFilter(p)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium uppercase transition ${
                active
                  ? "border-zinc-500 bg-zinc-800 text-white"
                  : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {p === "all" ? "All Platforms" : p}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-10 text-center">
          <FileSearch className="mx-auto h-8 w-8 text-zinc-500" />
          <h2 className="mt-3 text-sm font-semibold text-white">
            No active evidence assignments
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Check back later or report a suspected impersonation account directly.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((task) => {
            const isBusy = busyId === task.id;
            const canGrab = task.status === "open" && !task.assignedToMe;
            const canSubmit = task.status === "reserved" && task.assignedToMe;

            return (
              <article
                key={task.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase text-zinc-200">
                      <FileSearch className="h-3.5 w-3.5 text-zinc-400" />
                      {task.platform}
                    </span>
                    <span className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[10px] font-medium uppercase text-zinc-300">
                      {task.status}
                    </span>
                  </div>

                  <h2 className="text-sm font-semibold text-white">
                    {task.title}
                  </h2>

                  {task.suspectedUrl && (
                    <a
                      href={task.suspectedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 break-all text-xs text-zinc-400 hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      <span>Reported profile link</span>
                    </a>
                  )}

                  {canSubmit && task.expiresAt && (
                    <ReservationCountdown
                      expiresAtIso={task.expiresAt}
                      serverNowIso={serverNowIso}
                      onExpire={() => router.refresh()}
                    />
                  )}

                  {canSubmit && (
                    <form
                      onSubmit={(e) => handleSubmit(e, task.id)}
                      className="space-y-2 pt-1"
                    >
                      <input
                        type="url"
                        required
                        value={urls[task.id] ?? ""}
                        onChange={(e) =>
                          setUrls((prev) => ({
                            ...prev,
                            [task.id]: e.target.value,
                          }))
                        }
                        placeholder="https://... (proof post or recording URL)"
                        className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-zinc-600 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={notes[task.id] ?? ""}
                        onChange={(e) =>
                          setNotes((prev) => ({
                            ...prev,
                            [task.id]: e.target.value,
                          }))
                        }
                        placeholder="Optional context or timestamps"
                        className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-zinc-600 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={isBusy}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-zinc-100 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-white disabled:opacity-50"
                      >
                        {isBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        <span>{isBusy ? "Submitting..." : "Submit Proof"}</span>
                      </button>
                    </form>
                  )}

                  {task.evidenceUrl && (
                    <p className="break-all text-[11px] text-zinc-400">
                      Submitted:{" "}
                      <a
                        href={task.evidenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-zinc-200 underline"
                      >
                        {task.evidenceUrl}
                      </a>
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-zinc-800 pt-3.5 text-xs">
                  <span className="inline-flex items-center gap-1 font-medium text-zinc-300">
                    <Coins className="h-3.5 w-3.5 text-zinc-400" />
                    {task.rewardVfp.toFixed(2)} VFP
                  </span>

                  {canGrab ? (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleGrab(task.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-3 py-1.5 text-[11px] font-semibold text-zinc-950 hover:bg-white disabled:opacity-50"
                    >
                      <Clock className="h-3 w-3" />
                      <span>{isBusy ? "Grabbing..." : "Grab Assignment"}</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-zinc-500">
                      {task.assignedToMe ? "Assigned to you" : "Unavailable"}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}