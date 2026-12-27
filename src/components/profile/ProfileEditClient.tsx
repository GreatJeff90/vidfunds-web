"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Film,
  Loader2,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  User,
  XCircle,
} from "lucide-react";
import { updateProfileAction } from "@/app/dashboard/profile/actions";
import { getLevelProgress } from "@/lib/levels";

export interface ProfileEditData {
  memberId: string;
  email: string;
  fullName: string;
  username: string;
  countryOfOrigin: string;
  stateOfOrigin: string;
  countryOfResidence: string;
  stateOfResidence: string;
  whatsappNumber: string;
  whatsappVerified: boolean;
  socialVerified: boolean;
  accountStatus: string;
  level: number;
  approvedVideosCount: number;
}

export default function ProfileEditClient({
  profile,
}: {
  profile: ProfileEditData;
}) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [username, setUsername] = useState(profile.username);
  const [countryOfOrigin, setCountryOfOrigin] = useState(profile.countryOfOrigin);
  const [stateOfOrigin, setStateOfOrigin] = useState(profile.stateOfOrigin);
  const [countryOfResidence, setCountryOfResidence] = useState(
    profile.countryOfResidence
  );
  const [stateOfResidence, setStateOfResidence] = useState(
    profile.stateOfResidence
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const progress = getLevelProgress(profile.approvedVideosCount);

  const initials =
    fullName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "VF";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);
    try {
      const res = await updateProfileAction({
        fullName,
        username,
        countryOfOrigin,
        stateOfOrigin,
        countryOfResidence,
        stateOfResidence,
      });
      if (!res.ok) {
        setFeedback({ type: "err", text: res.message || "Update failed." });
        return;
      }
      setUsername(username.trim().replace(/^@+/, "").toLowerCase());
      setFeedback({ type: "ok", text: res.message || "Profile saved." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 text-white">
      <header className="flex flex-col justify-between gap-4 border-b border-purple-500/20 pb-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-sm font-extrabold text-white shadow-lg shadow-purple-600/25">
            {initials}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              My Profile
            </h1>
            <p className="text-xs text-purple-200/75">
              @{profile.username} • Member ID:{" "}
              <span className="font-mono text-purple-300">
                {profile.memberId}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-fuchsia-400/30 bg-fuchsia-950/60 px-3 py-1 text-[11px] font-bold uppercase text-fuchsia-200">
            <Award className="h-3.5 w-3.5" />
            Level {progress.level}
          </span>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-950/70 px-3 py-1 text-[11px] font-bold uppercase text-purple-200">
            <ShieldCheck className="h-3.5 w-3.5 text-purple-300" />
            {profile.accountStatus}
          </span>
        </div>
      </header>

      {/* Creator Level Progress Bar */}
      <div className="rounded-3xl border border-purple-500/25 bg-[#110524] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-2 font-bold text-white">
            <Film className="h-4 w-4 text-purple-300" />
            Creator Level Progress
          </span>
          <span className="font-semibold text-purple-200">
            {progress.current.toLocaleString()} /{" "}
            {progress.nextThreshold.toLocaleString()} approved videos
          </span>
        </div>

        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-zinc-900">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-500 via-violet-500 to-fuchsia-500 transition-all duration-500"
            style={{ width: `${progress.percent}%` }}
          />
        </div>

        <p className="mt-2 text-[11px] text-purple-200/70">
          {progress.level >= 6
            ? "You've reached the maximum tier (Level 6 — Master Creator)."
            : `${(progress.nextThreshold - progress.current).toLocaleString()} more approved videos to reach Level ${progress.level + 1}.`}
        </p>
      </div>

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

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Editable Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-purple-500/25 bg-[#110524] p-6 lg:col-span-7"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <User className="h-4 w-4 text-purple-300" />
            <span>Editable Details</span>
          </div>

          <div>
            <label
              htmlFor="full-name"
              className="mb-1.5 block text-xs font-semibold text-purple-100"
            >
              Full Name
            </label>
            <input
              id="full-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-4 py-2.5 text-sm text-white focus:border-purple-400 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="username"
              className="mb-1.5 block text-xs font-semibold text-purple-100"
            >
              Username (used for login)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-purple-300/60">
                @
              </span>
              <input
                id="username"
                type="text"
                required
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value.replace(/^@+/, "").toLowerCase())
                }
                className="w-full rounded-xl border border-purple-500/30 bg-[#090214] py-2.5 pl-8 pr-4 text-sm text-white focus:border-purple-400 focus:outline-none"
              />
            </div>
            <p className="mt-1 text-[11px] text-purple-200/60">
              3–24 characters: lowercase letters, numbers, and underscores only.
            </p>
          </div>

          <div className="border-t border-purple-500/20 pt-3">
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-300">
              <MapPin className="h-3.5 w-3.5" />
              <span>Origin &amp; Residence</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="country-origin"
                  className="mb-1.5 block text-xs font-semibold text-purple-100"
                >
                  Country of Origin
                </label>
                <input
                  id="country-origin"
                  type="text"
                  required
                  value={countryOfOrigin}
                  onChange={(e) => setCountryOfOrigin(e.target.value)}
                  placeholder="e.g. Nigeria"
                  className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-sm text-white focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="state-origin"
                  className="mb-1.5 block text-xs font-semibold text-purple-100"
                >
                  State of Origin
                </label>
                <input
                  id="state-origin"
                  type="text"
                  required
                  value={stateOfOrigin}
                  onChange={(e) => setStateOfOrigin(e.target.value)}
                  placeholder="e.g. Lagos"
                  className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-sm text-white focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="country-residence"
                  className="mb-1.5 block text-xs font-semibold text-purple-100"
                >
                  Country of Residence
                </label>
                <input
                  id="country-residence"
                  type="text"
                  required
                  value={countryOfResidence}
                  onChange={(e) => setCountryOfResidence(e.target.value)}
                  placeholder="e.g. Nigeria"
                  className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-sm text-white focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="state-residence"
                  className="mb-1.5 block text-xs font-semibold text-purple-100"
                >
                  State of Residence
                </label>
                <input
                  id="state-residence"
                  type="text"
                  required
                  value={stateOfResidence}
                  onChange={(e) => setStateOfResidence(e.target.value)}
                  placeholder="e.g. Abuja (FCT)"
                  className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-sm text-white focus:border-purple-400 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-purple-900/50 transition hover:brightness-110 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{saving ? "Saving Changes..." : "Save Profile"}</span>
          </button>
        </form>

        {/* Read-only Security & Verification Card */}
        <aside className="space-y-4 rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6 lg:col-span-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Lock className="h-4 w-4 text-purple-300" />
            <span>Account &amp; Verification</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-3.5">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                <Mail className="h-3 w-3" /> Email Address
              </p>
              <p className="mt-1 truncate font-medium text-zinc-200">
                {profile.email}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                WhatsApp Number
              </p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="font-mono text-zinc-200">
                  {profile.whatsappNumber || "Not linked"}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    profile.whatsappVerified
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {profile.whatsappVerified ? "Verified" : "Pending"}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Social Platforms
              </p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="text-zinc-300">
                  {profile.socialVerified
                    ? "Verified account linked"
                    : "Not verified yet"}
                </span>
                <Link
                  href="/dashboard/platforms"
                  className="font-semibold text-purple-400 hover:text-purple-300"
                >
                  Manage
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}