"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  HelpCircle,
  Loader2,
  Send,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { submitSupportTicketAction } from "@/app/help/actions";

export interface SupportTicketItem {
  id: string;
  topic: string;
  subject: string;
  status: string;
  createdAt: string;
}

const SUPPORT_TOPICS = [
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

export default function HelpSupportClient({
  isSignedIn,
  tickets,
}: {
  isSignedIn: boolean;
  tickets: SupportTicketItem[];
}) {
  const router = useRouter();
  const [topic, setTopic] = useState(SUPPORT_TOPICS[0]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await submitSupportTicketAction({
        topic,
        subject,
        message,
      });
      setFeedback({
        type: res.ok ? "ok" : "err",
        text: res.message || (res.ok ? "Ticket submitted." : "Submission failed."),
      });
      if (res.ok) {
        setSubject("");
        setMessage("");
        router.refresh();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-6xl space-y-12 px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pt-20">
      {/* Header */}
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-300">
          <HelpCircle className="h-3.5 w-3.5 text-zinc-400" />
          Help and Support
        </span>
        <h1 className="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
          Creator &amp; Platform Support
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
          Guidance for onboarding, verification, rolling reservations, level
          progression, fixed-tier VFP withdrawals, disputes, and impersonation
          cases.
        </p>
      </div>

      {/* 15 Support Topics */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SUPPORT_TOPICS.map((item, idx) => {
          const isSelected = topic === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setTopic(item)}
              className={`rounded-xl border p-4 text-left transition ${
                isSelected
                  ? "border-zinc-500 bg-zinc-900 text-white"
                  : "border-zinc-800 bg-zinc-950 text-zinc-200 hover:border-zinc-700"
              }`}
            >
              <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                Topic {String(idx + 1).padStart(2, "0")}
              </span>
              <h2 className="mt-1 text-sm font-semibold text-white">{item}</h2>
            </button>
          );
        })}
      </div>

      {/* Ticket Form + Recent Tickets */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-950 p-6 lg:col-span-7"
        >
          <div>
            <h2 className="text-base font-semibold text-white">
              Submit a Support Ticket
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Select a topic above or choose one below to reach our support desk.
            </p>
          </div>

          {feedback && (
            <div
              role="status"
              className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium ${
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

          {!isSignedIn ? (
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 text-xs text-zinc-300">
              Please{" "}
              <Link href="/login" className="underline hover:text-white">
                sign in
              </Link>{" "}
              to open a support ticket and track replies.
            </div>
          ) : (
            <>
              <div>
                <label
                  htmlFor="ticket-topic"
                  className="mb-1.5 block text-xs font-medium text-zinc-400"
                >
                  Topic
                </label>
                <select
                  id="ticket-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white focus:border-zinc-600 focus:outline-none"
                >
                  {SUPPORT_TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ticket-subject"
                  className="mb-1.5 block text-xs font-medium text-zinc-400"
                >
                  Subject
                </label>
                <input
                  id="ticket-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary of the issue"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-600 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ticket-message"
                  className="mb-1.5 block text-xs font-medium text-zinc-400"
                >
                  Details
                </label>
                <textarea
                  id="ticket-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Include relevant links, task titles, or dates so our team can help faster."
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-100 px-5 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-white disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>{submitting ? "Submitting..." : "Submit Ticket"}</span>
              </button>
            </>
          )}
        </form>

        <aside className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-950 p-6 lg:col-span-5">
          <h2 className="text-base font-semibold text-white">Your Tickets</h2>

          {!isSignedIn ? (
            <p className="text-xs text-zinc-500">
              Sign in to view your submitted support tickets.
            </p>
          ) : tickets.length === 0 ? (
            <p className="text-xs text-zinc-500">
              You have not submitted any support tickets yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white">
                      {t.subject}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-medium uppercase ${
                        t.status === "resolved" || t.status === "closed"
                          ? "border-emerald-800 bg-emerald-950/50 text-emerald-300"
                          : "border-zinc-700 bg-zinc-800 text-zinc-300"
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-400">
                    {t.topic} • {t.createdAt}
                  </p>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>

      {/* Impersonation CTA */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950 p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-zinc-400" />
          <div>
            <h2 className="text-base font-semibold text-white">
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
          className="shrink-0 rounded-lg bg-zinc-100 px-5 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-white sm:text-sm"
        >
          Report Impersonation
        </Link>
      </div>
    </section>
  );
}