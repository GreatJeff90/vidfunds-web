"use client";

import { useState } from "react";
import {
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  ImagePlus,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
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
  profileScreenshotUrl?: string | null;
  selfieUrl?: string | null;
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

async function uploadProofImage(
  file: File,
  kind: "screenshot" | "selfie",
  platform: SocialPlatform
): Promise<string> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in before uploading verification photos.");

  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = `${user.id}/${platform}/${kind}-${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from("verification-screenshots")
    .upload(path, file, {
      contentType: file.type || "image/jpeg",
      upsert: false,
    });

  if (error) {
    throw new Error(`Failed to upload ${kind}: ${error.message}`);
  }

  const { data } = supabase.storage
    .from("verification-screenshots")
    .getPublicUrl(path);

  return data.publicUrl;
}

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
    Record<
      string,
      {
        handle: string;
        profileUrl: string;
        screenshotFile: File | null;
        selfieFile: File | null;
        screenshotUrl: string;
        selfieUrl: string;
      }
    >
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
        screenshotFile: null,
        selfieFile: null,
        screenshotUrl: existing?.profileScreenshotUrl ?? "",
        selfieUrl: existing?.selfieUrl ?? "",
      }
    );
  }

  async function handleSubmit(platform: SocialPlatform) {
    setFeedback(null);
    const draft = getDraft(platform);
    setBusyPlatform(platform);

    try {
      let screenshotUrl = draft.screenshotUrl;
      let selfieUrl = draft.selfieUrl;

      if (draft.screenshotFile) {
        screenshotUrl = await uploadProofImage(
          draft.screenshotFile,
          "screenshot",
          platform
        );
      }

      if (draft.selfieFile) {
        selfieUrl = await uploadProofImage(
          draft.selfieFile,
          "selfie",
          platform
        );
      }

      if (!screenshotUrl) {
        setFeedback({
          type: "err",
          text: "Please upload a screenshot of your full profile page.",
        });
        return;
      }

      if (!selfieUrl) {
        setFeedback({
          type: "err",
          text: "Please take or upload a live selfie of yourself.",
        });
        return;
      }

      const res = await submitSocialAccountAction({
        platform,
        handle: draft.handle,
        profileUrl: draft.profileUrl,
        profileScreenshotUrl: screenshotUrl,
        selfieUrl,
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
          profileScreenshotUrl: screenshotUrl,
          selfieUrl,
          status: "pending",
          rejectionReason: null,
        },
      }));
      setDrafts((prev) => ({
        ...prev,
        [platform]: {
          ...draft,
          screenshotFile: null,
          selfieFile: null,
          screenshotUrl,
          selfieUrl,
        },
      }));
      setFeedback({
        type: "ok",
        text: res.message || "Submitted for admin review.",
      });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Upload failed.",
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
    <div className="space-y-6 text-purple-50">
      <header className="border-b border-purple-500/20 pb-5">
        <div className="inline-flex items-center gap-2 rounded-lg border border-fuchsia-500/35 bg-fuchsia-950/40 px-3 py-1 text-[11px] font-semibold text-fuchsia-200">
          <ShieldCheck className="h-3.5 w-3.5 text-fuchsia-300" />
          <span>Social Account Verification</span>
        </div>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Connect &amp; Verify Platforms
        </h1>
        <p className="mt-1 text-xs text-purple-200/80 sm:text-sm">
          Submit your handle, profile URL, a full screenshot of your profile
          page (not just avatar), and a live picture/selfie of yourself.
        </p>
      </header>

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium sm:text-sm ${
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

      <div className="grid gap-4 md:grid-cols-2">
        {PLATFORM_META.map((meta) => {
          const account = accountsByPlatform[meta.id];
          const draft = getDraft(meta.id);
          const isBusy = busyPlatform === meta.id;
          const locked = account?.status === "verified" || isBusy;

          return (
            <article
              key={meta.id}
              className="flex flex-col justify-between rounded-2xl border border-purple-500/25 bg-[#110524] p-5 transition hover:border-fuchsia-500/45"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-white">
                    {meta.label}
                  </h2>

                  {account ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                        account.status === "verified"
                          ? "border-emerald-700/60 bg-emerald-950/50 text-emerald-300"
                          : account.status === "rejected"
                            ? "border-rose-700/60 bg-rose-950/50 text-rose-300"
                            : "border-fuchsia-500/35 bg-fuchsia-950/40 text-fuchsia-200"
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
                    <span className="rounded-lg border border-purple-500/20 bg-[#090214] px-2.5 py-0.5 text-[10px] font-medium uppercase text-purple-300/60">
                      Not connected
                    </span>
                  )}
                </div>

                {account?.status === "rejected" && account.rejectionReason && (
                  <p className="rounded-xl border border-rose-700/60 bg-rose-950/40 px-3 py-2 text-xs text-rose-200">
                    Reason: {account.rejectionReason}
                  </p>
                )}

                <div className="space-y-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-purple-300/80">
                      {meta.label} Handle / Username
                    </label>
                    <input
                      type="text"
                      disabled={locked}
                      value={draft.handle}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [meta.id]: { ...draft, handle: e.target.value },
                        }))
                      }
                      placeholder={meta.placeholderHandle}
                      className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-xs text-white placeholder:text-purple-300/40 focus:border-fuchsia-500/60 focus:outline-none disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-purple-300/80">
                      {meta.label} Profile URL
                    </label>
                    <input
                      type="url"
                      disabled={locked}
                      value={draft.profileUrl}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [meta.id]: { ...draft, profileUrl: e.target.value },
                        }))
                      }
                      placeholder={meta.placeholderUrl}
                      className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-xs text-white placeholder:text-purple-300/40 focus:border-fuchsia-500/60 focus:outline-none disabled:opacity-60"
                    />
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <label className="flex cursor-pointer flex-col gap-1 rounded-xl border border-purple-500/25 bg-[#090214] p-3 text-[11px] transition hover:border-fuchsia-500/50">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-purple-100">
                        <ImagePlus className="h-3.5 w-3.5 text-fuchsia-300" />
                        Profile Page Screenshot
                      </span>
                      <span className="truncate text-purple-300/65">
                        {draft.screenshotFile?.name ||
                          (draft.screenshotUrl ? "Uploaded ✓" : "Upload image")}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={locked}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0] ?? null;
                          setDrafts((prev) => ({
                            ...prev,
                            [meta.id]: { ...draft, screenshotFile: file },
                          }));
                        }}
                      />
                    </label>

                    <label className="flex cursor-pointer flex-col gap-1 rounded-xl border border-purple-500/25 bg-[#090214] p-3 text-[11px] transition hover:border-fuchsia-500/50">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-purple-100">
                        <Camera className="h-3.5 w-3.5 text-fuchsia-300" />
                        Live Selfie / Photo
                      </span>
                      <span className="truncate text-purple-300/65">
                        {draft.selfieFile?.name ||
                          (draft.selfieUrl ? "Captured ✓" : "Take or upload")}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="user"
                        disabled={locked}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0] ?? null;
                          setDrafts((prev) => ({
                            ...prev,
                            [meta.id]: { ...draft, selfieFile: file },
                          }));
                        }}
                      />
                    </label>
                  </div>

                  {(draft.screenshotUrl || draft.selfieUrl) && (
                    <div className="flex flex-wrap gap-3 text-[11px]">
                      {draft.screenshotUrl && (
                        <a
                          href={draft.screenshotUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-fuchsia-300 underline hover:text-fuchsia-200"
                        >
                          Preview screenshot ↗
                        </a>
                      )}
                      {draft.selfieUrl && (
                        <a
                          href={draft.selfieUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-emerald-300 underline hover:text-emerald-200"
                        >
                          Preview selfie ↗
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-purple-500/15 pt-4">
                {account?.status === "verified" ? (
                  <a
                    href={account.profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-fuchsia-300 hover:text-fuchsia-200"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View verified profile
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleSubmit(meta.id)}
                    className="rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-purple-900/40 transition hover:from-purple-500 hover:to-fuchsia-500 disabled:opacity-50"
                  >
                    {isBusy
                      ? "Uploading & Saving..."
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
                    className="inline-flex items-center gap-1 rounded-xl border border-purple-500/25 bg-[#090214] px-3 py-2 text-xs font-medium text-purple-200/75 transition hover:border-rose-700/60 hover:bg-rose-950/40 hover:text-rose-200"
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