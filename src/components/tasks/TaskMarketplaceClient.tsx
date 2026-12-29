"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Send, XCircle } from "lucide-react";
import TaskMarketplace, {
  type CreatorEligibility,
  type MarketplaceCampaign,
} from "@/components/tasks/TaskMarketplace";
import ReservationCountdown from "@/components/tasks/ReservationCountdown";
import {
  grabTaskAction,
  submitTaskReservationAction,
} from "@/app/dashboard/tasks/actions";

export interface ActiveReservationItem {
  id: string;
  campaignId: string;
  status: "reserved" | "submitted";
  expiresAt: string;
  reservedAt: string;
  submissionUrl: string | null;
}

export default function TaskMarketplaceClient({
  campaigns,
  eligibility,
  ngnPerVfp,
  serverNowIso,
  activeReservations = [],
}: {
  campaigns: MarketplaceCampaign[];
  eligibility: CreatorEligibility;
  ngnPerVfp: number;
  serverNowIso: string;
  activeReservations?: ActiveReservationItem[];
}) {
  const router = useRouter();
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const campaignTitleById = new Map(campaigns.map((c) => [c.id, c.title]));

  async function handleSubmitReservation(
    e: FormEvent,
    reservationId: string
  ) {
    e.preventDefault();
    setFeedback(null);
    const submissionUrl = (urls[reservationId] ?? "").trim();
    setSubmittingId(reservationId);

    try {
      const res = await submitTaskReservationAction({
        reservationId,
        submissionUrl,
      });
      setFeedback({
        type: res.ok ? "ok" : "err",
        text: res.message || (res.ok ? "Submitted." : "Submission failed."),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {activeReservations.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-purple-500/25 bg-[#110524] p-5 text-purple-50">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold tracking-tight text-white">
              Your Active Reservations &amp; Submissions
            </h2>
            <span className="text-xs text-purple-300/75">
              Server-authoritative deadline tracking
            </span>
          </div>

          {feedback && (
            <div
              role="status"
              className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${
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

          <div className="space-y-3">
            {activeReservations.map((res) => {
              const title =
                campaignTitleById.get(res.campaignId) ?? "Reserved Campaign";
              const isSubmitted = res.status === "submitted";

              return (
                <div
                  key={res.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-purple-500/20 bg-[#090214] p-4 lg:flex-row lg:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-white">
                        {title}
                      </span>
                      <span
                        className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          isSubmitted
                            ? "border-emerald-700/60 bg-emerald-950/50 text-emerald-300"
                            : "border-fuchsia-500/35 bg-fuchsia-950/40 text-fuchsia-200"
                        }`}
                      >
                        {res.status}
                      </span>
                    </div>

                    {isSubmitted ? (
                      <p className="break-all text-xs text-purple-200/75">
                        Submitted URL:{" "}
                        <span className="text-white">
                          {res.submissionUrl || "Recorded"}
                        </span>
                      </p>
                    ) : (
                      <ReservationCountdown
                        expiresAtIso={res.expiresAt}
                        serverNowIso={serverNowIso}
                        onExpire={() => router.refresh()}
                      />
                    )}
                  </div>

                  {!isSubmitted && (
                    <form
                      onSubmit={(e) => handleSubmitReservation(e, res.id)}
                      className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto"
                    >
                      <input
                        type="url"
                        required
                        value={urls[res.id] ?? ""}
                        onChange={(e) =>
                          setUrls((prev) => ({
                            ...prev,
                            [res.id]: e.target.value,
                          }))
                        }
                        placeholder="https://www.tiktok.com/@you/video/..."
                        className="w-full rounded-xl border border-purple-500/30 bg-[#110524] px-3.5 py-2 text-xs text-white placeholder:text-purple-300/40 focus:border-fuchsia-500/60 focus:outline-none sm:w-72"
                      />
                      <button
                        type="submit"
                        disabled={submittingId === res.id}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-fuchsia-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-fuchsia-500 disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>
                          {submittingId === res.id
                            ? "Submitting..."
                            : "Submit Video"}
                        </span>
                      </button>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <TaskMarketplace
        campaigns={campaigns}
        eligibility={eligibility}
        ngnPerVfp={ngnPerVfp}
        onGrabTask={async (campaignId) => {
          const res = await grabTaskAction(campaignId);
          if (res?.ok) {
            router.refresh();
          }
          return res;
        }}
      />
    </div>
  );
}