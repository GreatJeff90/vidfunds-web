"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Copy,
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
  verificationCode: string;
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
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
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

      setAccountsByPlatform((prev) => ({
        ...prev,
        [platform]: {
          id: prev[platform]?.id ?? platform,
          platform,
          handle: `@${draft.handle.trim().replace(/^@+/, "")}`,
          profileUrl: draft.profileUrl.trim(),
          verificationCode: res.verificationCode || "",
          status: "pending",
          rejectionReason: null,
        },
      }));
      setFeedback({ type: "ok", text: res.message || "Submitted for review." });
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
      setFeedback({ type: "ok", text: "Account removed." });
    } finally {
      setBusyPlatform(null);
    }
  }

  async function handleCopy(code: string) {
    await navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  }

  return (
    <div className="space-y-6 text-white">
      <header className="border-b border-purple-500/20 pb-5">
        <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-950/70 px-3 py-1 text-[11px] font-semibold text-purple-200">
          <ShieldCheck className="h-3.5 w-3.5 text-purple-300" />
          <span>Social Account Verification</span>
        </div>
        <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Connect &amp; Verify Platforms
        </h1>
        <p className="mt-1 text-xs text-purple-200/75 sm:text-sm">
          Submit your handle and profile URL, add the generated verification code to your
          bio, and our team will approve it to unlock paid tasks on that platform.
        </p>
      </header>

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium sm:text-sm ${
            feedback.type === "ok"
              ? "border-emerald-400/40 bg-emerald-950/35 text-emerald-200"
              : "border-rose-400/40 bg-rose-950/35 text-rose-200"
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
              className="flex flex-col justify-between rounded-3xl border border-purple-500/25 bg-[#110524] p-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-white">
                    {meta.label}
                  </h2>

                  {account ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        account.status === "verified"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : account.status === "rejected"
                            ? "bg-rose-500/20 text-rose-300"
                            : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {account.status === "verified" && (
                        <CheckCircle2 className="h-3 w-3" />
                      )}
                      {account.status === "pending" && <Clock className="h-3 w-3" />}
                      {account.status === "rejected" && (
                        <XCircle className="h-3 w-3" />
                      )}
                      {account.status}
                    </span>
                  ) : (
                    <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-400">
                      Not connected
                    </span>
                  )}
                </div>

                {account?.status === "rejected" && account.rejectionReason && (
                  <p className="rounded-xl border border-rose-400/30 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
                    Reason: {account.rejectionReason}
                  </p>
                )}

                {account?.verificationCode && account.status !== "verified" && (
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-purple-400/35 bg-[#1c0a38] px-3.5 py-2.5">
                    <div className="text-xs">
                      <p className="text-[10px] text-purple-200/75">
                        Add this code to your {meta.label} bio:
                      </p>
                      <p className="font-mono text-sm font-extrabold tracking-wider text-amber-300">
                        {account.verificationCode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(account.verificationCode)}
                      className="inline-flex items-center gap-1 rounded-lg bg-purple-600/30 px-2.5 py-1.5 text-[11px] font-semibold text-purple-100 hover:bg-purple-600/50"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {copiedCode === account.verificationCode ? "Copied" : "Copy"}
                    </button>
                  </div>
                )}

                <div className="space-y-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-purple-200/80">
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
                      className="w-full rounded-xl border border-purple-500/25 bg-[#090214] px-3.5 py-2.5 text-xs text-white placeholder:text-purple-300/40 focus:border-purple-400 focus:outline-none disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-purple-200/80">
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
                      className="w-full rounded-xl border border-purple-500/25 bg-[#090214] px-3.5 py-2.5 text-xs text-white placeholder:text-purple-300/40 focus:border-purple-400 focus:outline-none disabled:opacity-60"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-purple-500/20 pt-4">
                {account?.status === "verified" ? (
                  <a
                    href={account.profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-300 hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View verified profile
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleSubmit(meta.id)}
                    className="rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-2 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-50"
                  >
                    {isBusy
                      ? "Saving..."
                      : account
                        ? "Update & Resubmit"
                        : "Submit for Verification"}
                  </button>
                )}

                {account && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleRemove(meta.id)}
                    aria-label={`Remove ${meta.label}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-zinc-800 px-3 py-2 text-xs font-semibold text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-300"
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