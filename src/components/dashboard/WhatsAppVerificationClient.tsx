"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Megaphone,
  MessageSquareCheck,
  Phone,
  ShieldAlert,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type VerificationRecord = {
  id: string;
  whatsapp_number: string;
  verification_code?: string | null;
  status: "pending" | "verified" | "rejected" | "expired";
  reviewed_at: string | null;
  reviewed_by: string | null;
  created_at: string;
};

interface Props {
  memberId: string;
  initialPhone: string;
  initialVerified: boolean;
  initialLatest: VerificationRecord | null;
}

const OFFICIAL_WA_DISPLAY = "07061914811";
const OFFICIAL_WA_INTL = "2347061914811";

function generateVerificationCode(): string {
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  return `VF-${hex}`;
}

function normalizeWhatsAppNumber(rawInput: string): string {
  const trimmed = rawInput.trim();
  const digitsOnly = trimmed.replace(/[^\d]/g, "");
  if (!digitsOnly) return trimmed;
  if (digitsOnly.startsWith("0") && digitsOnly.length === 11) {
    return `+234${digitsOnly.slice(1)}`;
  }
  return `+${digitsOnly}`;
}

export default function WhatsAppVerificationClient({
  memberId,
  initialPhone,
  initialVerified,
  initialLatest,
}: Props) {
  const [inputValue, setInputValue] = useState(
    initialLatest?.whatsapp_number || initialPhone || ""
  );
  const [verified, setVerified] = useState(initialVerified);
  const [latest, setLatest] = useState<VerificationRecord | null>(initialLatest);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<
    "number" | "code" | "msg" | null
  >(null);

  const normalizedPhone = normalizeWhatsAppNumber(inputValue);
  const activeCode = latest?.verification_code || null;

  const currentStatus = verified
    ? "verified"
    : latest?.status === "rejected"
      ? "rejected"
      : latest?.status === "pending"
        ? "pending"
        : "unsubmitted";

  const prefilledMessage = activeCode
    ? `Hello VidFunds Admin, I want to verify my WhatsApp account.\n\nMember ID: ${memberId}\nMy WhatsApp: ${latest?.whatsapp_number || normalizedPhone}\nVerification Code: ${activeCode}\n\nI have saved your official number (${OFFICIAL_WA_DISPLAY}) for announcements and verification updates.`
    : "";

  const officialWhatsAppUrl = activeCode
    ? `https://wa.me/${OFFICIAL_WA_INTL}?text=${encodeURIComponent(
        prefilledMessage
      )}`
    : `https://wa.me/${OFFICIAL_WA_INTL}`;

  async function copyText(
    text: string,
    field: "number" | "code" | "msg"
  ) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    const digits = inputValue.replace(/[^\d]/g, "");
    if (digits.length < 7) {
      setError("Enter a valid WhatsApp phone number (e.g. 08012345678).");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("Please sign in first.");
        return;
      }

      const storedNumber = normalizedPhone || inputValue.trim();
      const newCode =
        latest?.status === "pending" && latest.verification_code
          ? latest.verification_code
          : generateVerificationCode();
      const expiresAt = new Date(
        Date.now() + 24 * 60 * 60 * 1000
      ).toISOString();

      const { data: inserted, error: insertError } = await supabase
        .from("vf_whatsapp_verifications")
        .insert({
          user_id: user.id,
          whatsapp_number: storedNumber,
          verification_code: newCode,
          status: "pending",
          expires_at: expiresAt,
        })
        .select(
          "id, whatsapp_number, verification_code, status, reviewed_at, reviewed_by, created_at"
        )
        .single();

      if (insertError) {
        setError(
          insertError.message || "Could not generate verification code."
        );
        return;
      }

      await supabase
        .from("vf_profiles")
        .update({
          whatsapp_number: storedNumber,
          whatsapp_verified: false,
        })
        .eq("id", user.id);

      setLatest(inserted as VerificationRecord);
      setVerified(false);
      setFeedback(
        `Code ${newCode} generated! Save ${OFFICIAL_WA_DISPLAY} and click "Send Code on WhatsApp" below so an admin can verify you.`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-purple-50">
      <header className="flex flex-col justify-between gap-3 border-b border-purple-500/20 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            WhatsApp Verification
          </h1>
          <p className="text-xs text-purple-200/80">
            Save our official WhatsApp number, generate your unique code, and
            send it to us to verify your account and receive announcements.
          </p>
        </div>

        <span
          className={`inline-flex w-fit items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-semibold uppercase ${
            currentStatus === "verified"
              ? "border-emerald-700/60 bg-emerald-950/50 text-emerald-300"
              : currentStatus === "rejected"
                ? "border-rose-700/60 bg-rose-950/50 text-rose-300"
                : currentStatus === "pending"
                  ? "border-fuchsia-500/35 bg-fuchsia-950/40 text-fuchsia-200"
                  : "border-purple-500/25 bg-[#110524] text-purple-200/80"
          }`}
        >
          {currentStatus === "verified" ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" /> Verified
            </>
          ) : (
            <>
              <Clock className="h-3.5 w-3.5" />{" "}
              {currentStatus === "rejected"
                ? "Rejected"
                : currentStatus === "pending"
                  ? "Pending Review"
                  : "Not Verified"}
            </>
          )}
        </span>
      </header>

      {/* Official Number & Announcement Notice */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-fuchsia-500/30 bg-[#110524] p-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-fuchsia-600/20 text-fuchsia-300">
            <Megaphone className="h-4 w-4" />
          </span>
          <div className="text-xs">
            <p className="font-bold text-white">
              Step 1: Save Our Official WhatsApp Number ({OFFICIAL_WA_DISPLAY})
            </p>
            <p className="mt-0.5 leading-relaxed text-purple-200/80">
              We verify your WhatsApp number so you can receive{" "}
              <span className="font-medium text-white">
                official announcements, task updates, and account verification
                notices
              </span>
              . Please save our number before sending your code.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => copyText(OFFICIAL_WA_DISPLAY, "number")}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-purple-500/35 bg-[#090214] px-3.5 py-2 text-xs font-semibold text-purple-100 transition hover:border-fuchsia-500/50 hover:text-white"
        >
          {copiedField === "number" ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              Copied!
            </>
          ) : (
            <>
              <Phone className="h-3.5 w-3.5 text-fuchsia-300" />
              Copy {OFFICIAL_WA_DISPLAY}
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-700/60 bg-rose-950/50 p-4 text-xs text-rose-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="rounded-xl border border-emerald-700/60 bg-emerald-950/50 p-4 text-xs text-emerald-200">
          {feedback}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-purple-500/25 bg-[#110524] p-6 lg:col-span-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="whatsapp-number"
                className="block text-xs font-semibold uppercase tracking-wider text-purple-300/80"
              >
                Step 2: Enter Your WhatsApp Number
              </label>
              <input
                id="whatsapp-number"
                type="tel"
                required
                disabled={verified || loading}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="e.g. 08012345678 or +2348012345678"
                className="mt-2 w-full rounded-xl border border-purple-500/30 bg-[#090214] px-4 py-3 text-sm text-white placeholder:text-purple-300/40 focus:border-fuchsia-500/60 focus:outline-none disabled:opacity-60"
              />
              {normalizedPhone && inputValue.trim() && (
                <p className="mt-1.5 text-[11px] text-purple-300/70">
                  Saved format:{" "}
                  <span className="font-mono text-purple-100">
                    {normalizedPhone}
                  </span>{" "}
                  • Member ID:{" "}
                  <span className="font-mono text-purple-100">{memberId}</span>
                </p>
              )}
            </div>

            {!verified && (
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-3 text-xs font-bold text-white shadow-md shadow-purple-900/40 transition hover:from-purple-500 hover:to-fuchsia-500 disabled:opacity-50"
              >
                <MessageSquareCheck className="h-4 w-4" />
                <span>
                  {loading
                    ? "Generating Code..."
                    : activeCode && currentStatus === "pending"
                      ? "Regenerate / Update Number"
                      : "Generate Verification Code"}
                </span>
              </button>
            )}
          </form>

          {/* Generated Code & Send to Official WhatsApp */}
          {activeCode && !verified && (
            <div className="space-y-4 rounded-xl border border-fuchsia-500/35 bg-[#090214] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-purple-300/75">
                    Step 3: Your Verification Code
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tracking-widest text-fuchsia-300">
                    {activeCode}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => copyText(activeCode, "code")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/35 bg-[#110524] px-3 py-1.5 text-xs font-semibold text-purple-100 hover:border-fuchsia-500/50"
                >
                  {copiedField === "code" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Code
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <a
                  href={officialWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-500"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>
                    Send Code to Official WhatsApp ({OFFICIAL_WA_DISPLAY})
                  </span>
                </a>

                <button
                  type="button"
                  onClick={() => copyText(prefilledMessage, "msg")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-500/35 bg-[#110524] px-4 py-3 text-xs font-semibold text-purple-100 transition hover:border-fuchsia-500/50"
                >
                  {copiedField === "msg" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied Message
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Full Message
                    </>
                  )}
                </button>
              </div>

              <p className="text-[11px] leading-relaxed text-purple-200/70">
                Once you send this message to{" "}
                <span className="font-semibold text-white">
                  {OFFICIAL_WA_DISPLAY}
                </span>
                , our admin will match your code{" "}
                <span className="font-mono text-fuchsia-200">{activeCode}</span>{" "}
                and Member ID{" "}
                <span className="font-mono text-purple-100">{memberId}</span> to
                approve your account.
              </p>
            </div>
          )}
        </div>

        <aside className="space-y-4 rounded-2xl border border-purple-500/25 bg-[#110524] p-6 lg:col-span-5">
          <h2 className="text-sm font-bold text-white">How Verification Works</h2>
          <ol className="space-y-2.5 text-xs leading-relaxed text-purple-200/80">
            <li>
              <strong className="text-white">1. Save our number:</strong> Add{" "}
              <span className="font-mono text-fuchsia-200">
                {OFFICIAL_WA_DISPLAY}
              </span>{" "}
              to your phone contacts for announcements.
            </li>
            <li>
              <strong className="text-white">2. Generate your code:</strong>{" "}
              Enter your WhatsApp number and click generate.
            </li>
            <li>
              <strong className="text-white">3. Send &amp; get approved:</strong>{" "}
              Tap the green WhatsApp button to send your pre-filled code &amp;
              Member ID so admin can verify you.
            </li>
          </ol>

          <Link
            href="/dashboard/platforms"
            className="flex items-center justify-between rounded-xl border border-purple-500/25 bg-[#090214] px-4 py-3 text-xs font-semibold text-purple-100 transition hover:border-fuchsia-500/50 hover:bg-purple-950/60 hover:text-white"
          >
            <span>Continue to Platforms</span>
            <ArrowRight className="h-4 w-4 text-fuchsia-300" />
          </Link>
        </aside>
      </div>
    </div>
  );
}