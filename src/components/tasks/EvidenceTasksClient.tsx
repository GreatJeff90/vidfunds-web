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
    <div className="space-y-6 text-purple-50">
      <header className="flex flex-col justify-between gap-3 border-b border-purple-500/20 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            Evidence Tasks (1-Hr)
          </h1>
          <p className="text-xs text-purple-200/80">
            Impersonation evidence assignments with a 1-hour reservation window.
            Submit links to public proof posts or screen recordings after review.
          </p>
        </div>

        <Link
          href="/dashboard/report-impersonation"
          className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-purple-500/35 bg-[#110524] px-4 py-2 text-xs font-semibold text-purple-100 transition hover:border-fuchsia-500/50 hover:bg-purple-950/60"
        >
          <ShieldAlert className="h-3.5 w-3.5 text-fuchsia-300" />
          <span>Report Impersonation</span>
        </Link>
      </header>

      <div className="rounded-xl border border-purple-500/25 bg-[#110524] p-4 text-xs leading-relaxed text-purple-200/85">
        Evidence assignments reward legitimate links, documentation, and screen
        recordings after review—never coordinated mass reporting.
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-emerald-700/60 bg-emerald-950/50 text-emerald-200"
              : "border-rose-700/60 bg-rose-950/50 text-rose-200"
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
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold uppercase transition ${
                active
                  ? "border-fuchsia-500/70 bg-fuchsia-950/55 text-white shadow-sm shadow-purple-900/40"
                  : "border-purple-500/20 bg-[#110524] text-purple-200/75 hover:border-purple-500/40 hover:text-white"
              }`}
            >
              {p === "all" ? "All Platforms" : p}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-purple-500/25 bg-[#110524] p-10 text-center">
          <FileSearch className="mx-auto h-8 w-8 text-purple-400/70" />
          <h2 className="mt-3 text-sm font-bold text-white">
            No active evidence assignments
          </h2>
          <p className="mt-1 text-xs text-purple-200/75">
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
                className="flex flex-col justify-between gap-4 rounded-2xl border border-purple-500/25 bg-[#110524] p-5 transition hover:border-fuchsia-500/50"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-fuchsia-200">
                      <FileSearch className="h-3.5 w-3.5 text-purple-400" />
                      {task.platform}
                    </span>
                    <span className="rounded-lg border border-purple-500/25 bg-[#090214] px-2 py-0.5 text-[10px] font-semibold uppercase text-purple-200">
                      {task.status}
                    </span>
                  </div>

                  <h2 className="text-sm font-bold text-white">
                    {task.title}
                  </h2>

                  {task.suspectedUrl && (
                    <a
                      href={task.suspectedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 break-all text-xs text-purple-300 hover:text-white"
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
                        className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white placeholder:text-purple-300/40 focus:border-fuchsia-500/60 focus:outline-none"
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
                        className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-xs text-white placeholder:text-purple-300/40 focus:border-fuchsia-500/60 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={isBusy}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-fuchsia-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-fuchsia-500 disabled:opacity-50"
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
                    <p className="break-all text-[11px] text-purple-300/75">
                      Submitted:{" "}
                      <a
                        href={task.evidenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-fuchsia-200 underline"
                      >
                        {task.evidenceUrl}
                      </a>
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-purple-500/15 pt-3.5 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                    <Coins className="h-3.5 w-3.5 text-fuchsia-300" />
                    {task.rewardVfp.toFixed(2)} VFP
                  </span>

                  {canGrab ? (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleGrab(task.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-3 py-1.5 text-[11px] font-bold text-white shadow-sm shadow-purple-900/40 transition hover:from-purple-500 hover:to-fuchsia-500 disabled:opacity-50"
                    >
                      <Clock className="h-3 w-3" />
                      <span>{isBusy ? "Grabbing..." : "Grab Assignment"}</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-purple-300/60">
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