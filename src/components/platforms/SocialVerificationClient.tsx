"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import {
  removeSocialAccountAction,
  submitSocialAccountAction,
  type SocialPlatform,
} from "@/app/dashboard/platforms/actions";

export interface SocialAccountRow {
  id: string;
  platform: SocialPlatform;
  handle: string;
  profileUrl: string;
  status: "pending" | "verified" | "rejected";
  rejectionReason: string | null;
}

const PLATFORM_META: {
  id: SocialPlatform;
  label: string;
  placeholderHandle: string;
  placeholderUrl: string;
}[] = [
  {
    id: "tiktok",
    label: "TikTok",
    placeholderHandle: "@yourhandle",
    placeholderUrl: "https://www.tiktok.com/@yourhandle",
  },
  {
    id: "instagram",
    label: "Instagram",
    placeholderHandle: "@yourhandle",
    placeholderUrl: "https://www.instagram.com/yourhandle",
  },
  {
    id: "youtube",
    label: "YouTube",
    placeholderHandle: "@yourchannel",
    placeholderUrl: "https://www.youtube.com/@yourchannel",
  },
  {
    id: "facebook",
    label: "Facebook",
    placeholderHandle: "@yourpage",
    placeholderUrl: "https://www.facebook.com/yourpage",
  },
  {
    id: "x",
    label: "X (Twitter)",
    placeholderHandle: "@yourhandle",
    placeholderUrl: "https://x.com/yourhandle",
  },
];

export default function SocialVerificationClient({
  initialAccounts,
}: {
  initialAccounts: SocialAccountRow[];
}) {
  const [accountsByPlatform, setAccountsByPlatform] = useState<
    Record<string, SocialAccountRow>
  >(() => {
    const map: Record<string, SocialAccountRow> = {};
    for (const acc of initialAccounts) map[acc.platform] = acc;
    return map;
  });

  const [drafts, setDrafts] = useState<
    Record<string, { handle: string; profileUrl: string }>
  >({});
  const [busyPlatform, setBusyPlatform] = useState<SocialPlatform | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  function getDraft(platform: SocialPlatform) {
    const existing = accountsByPlatform[platform];
    return (
      drafts[platform] ?? {
        handle: existing?.handle ?? "",
        profileUrl: existing?.profileUrl ?? "",
      }
    );
  }

  async function handleSubmit(platform: SocialPlatform) {
    setFeedback(null);
    const draft = getDraft(platform);
    setBusyPlatform(platform);
    try {
      const res = await submitSocialAccountAction({
        platform,
        handle: draft.handle,
        profileUrl: draft.profileUrl,
      });
      if (!res.ok) {
        setFeedback({ type: "err", text: res.message || "Submission failed." });
        return;
      }

      const normalizedHandle = draft.handle.trim().replace(/^@+/, "");
      setAccountsByPlatform((prev) => ({
        ...prev,
        [platform]: {
          id: prev[platform]?.id ?? platform,
          platform,
          handle: normalizedHandle ? `@${normalizedHandle}` : "",
          profileUrl: draft.profileUrl.trim(),
          status: "pending",
          rejectionReason: null,
        },
      }));
      setFeedback({
        type: "ok",
        text: res.message || "Submitted for admin review.",
      });
    } finally {
      setBusyPlatform(null);
    }
  }

  async function handleRemove(platform: SocialPlatform) {
    setFeedback(null);
    setBusyPlatform(platform);
    try {
      const res = await removeSocialAccountAction(platform);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.message || "Removal failed." });
        return;
      }
      setAccountsByPlatform((prev) => {
        const next = { ...prev };
        delete next[platform];
        return next;
      });
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[platform];
        return next;
      });
      setFeedback({ type: "ok", text: "Account removed." });
    } finally {
      setBusyPlatform(null);
    }
  }

  return (
    <div className="space-y-6 text-zinc-100">
      <header className="border-b border-zinc-800 pb-5">
        <div className="inline-flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1 text-[11px] font-medium text-zinc-300">
          <ShieldCheck className="h-3.5 w-3.5 text-zinc-400" />
          <span>Social Account Verification</span>
        </div>
        <h1 className="mt-2.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Connect &amp; Verify Platforms
        </h1>
        <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
          Submit your handle and profile URL. It will show as pending until an
          admin cross-checks and approves it.
        </p>
      </header>

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2.5 rounded-lg border px-4 py-3 text-xs font-medium sm:text-sm ${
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

      <div className="grid gap-4 md:grid-cols-2">
        {PLATFORM_META.map((meta) => {
          const account = accountsByPlatform[meta.id];
          const draft = getDraft(meta.id);
          const isBusy = busyPlatform === meta.id;

          return (
            <article
              key={meta.id}
              className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/50 p-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-white">
                    {meta.label}
                  </h2>

                  {account ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-[10px] font-medium uppercase ${
                        account.status === "verified"
                          ? "border-emerald-800 bg-emerald-950/60 text-emerald-300"
                          : account.status === "rejected"
                            ? "border-rose-800 bg-rose-950/60 text-rose-300"
                            : "border-zinc-700 bg-zinc-800 text-zinc-200"
                      }`}
                    >
                      {account.status === "verified" && (
                        <CheckCircle2 className="h-3 w-3" />
                      )}
                      {account.status === "pending" && (
                        <Clock className="h-3 w-3" />
                      )}
                      {account.status === "rejected" && (
                        <XCircle className="h-3 w-3" />
                      )}
                      {account.status}
                    </span>
                  ) : (
                    <span className="rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-0.5 text-[10px] font-medium uppercase text-zinc-500">
                      Not connected
                    </span>
                  )}
                </div>

                {account?.status === "rejected" && account.rejectionReason && (
                  <p className="rounded-lg border border-rose-800/70 bg-rose-950/40 px-3 py-2 text-xs text-rose-200">
                    Reason: {account.rejectionReason}
                  </p>
                )}

                <div className="space-y-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-zinc-400">
                      Handle / Username
                    </label>
                    <input
                      type="text"
                      disabled={account?.status === "verified" || isBusy}
                      value={draft.handle}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [meta.id]: { ...draft, handle: e.target.value },
                        }))
                      }
                      placeholder={meta.placeholderHandle}
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:border-zinc-600 focus:outline-none disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-zinc-400">
                      Profile URL
                    </label>
                    <input
                      type="url"
                      disabled={account?.status === "verified" || isBusy}
                      value={draft.profileUrl}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [meta.id]: { ...draft, profileUrl: e.target.value },
                        }))
                      }
                      placeholder={meta.placeholderUrl}
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:border-zinc-600 focus:outline-none disabled:opacity-60"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-zinc-800 pt-4">
                {account?.status === "verified" ? (
                  <a
                    href={account.profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-200 hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View verified profile
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleSubmit(meta.id)}
                    className="rounded-lg bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-white disabled:opacity-50"
                  >
                    {isBusy
                      ? "Saving..."
                      : account
                        ? "Update & Resubmit"
                        : "Submit for Review"}
                  </button>
                )}

                {account && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleRemove(meta.id)}
                    aria-label={`Remove ${meta.label}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs font-medium text-zinc-400 transition hover:border-rose-800 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}