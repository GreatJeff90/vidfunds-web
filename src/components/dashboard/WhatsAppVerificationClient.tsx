"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageSquareCheck,
  ShieldAlert,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type VerificationRecord = {
  id: string;
  whatsapp_number: string;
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

const DUMMY_WHATSAPP_NUMBER = "+2348000000000";

function normalizeWhatsAppLink(rawInput: string): {
  phone: string;
  link: string;
} {
  const trimmed = rawInput.trim();
  const digitsOnly = trimmed.replace(/[^\d]/g, "");

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return {
      phone: digitsOnly ? `+${digitsOnly}` : trimmed,
      link: trimmed,
    };
  }

  const normalizedPhone = digitsOnly ? `+${digitsOnly}` : trimmed;
  return {
    phone: normalizedPhone,
    link: digitsOnly ? `https://wa.me/${digitsOnly}` : "",
  };
}

export default function WhatsAppVerificationClient({
  memberId,
  initialVerified,
  initialLatest,
}: Props) {
  const [inputValue, setInputValue] = useState(DUMMY_WHATSAPP_NUMBER);
  const [verified, setVerified] = useState(initialVerified);
  const [latest, setLatest] = useState<VerificationRecord | null>(initialLatest);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const normalizedPreview = normalizeWhatsAppLink(inputValue);
  const currentStatus = verified
    ? "verified"
    : latest?.status === "rejected"
      ? "rejected"
      : latest?.status === "pending"
        ? "pending"
        : "unsubmitted";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    const digits = inputValue.replace(/[^\d]/g, "");
    if (digits.length < 7 && !inputValue.includes("wa.me/")) {
      setError("Enter a valid WhatsApp phone number or wa.me link.");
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

      const storedNumber =
        normalizedPreview.phone || inputValue.trim() || DUMMY_WHATSAPP_NUMBER;

      const { data: inserted, error: insertError } = await supabase
        .from("vf_whatsapp_verifications")
        .insert({
          user_id: user.id,
          whatsapp_number: storedNumber,
          status: "pending",
        })
        .select(
          "id, whatsapp_number, status, reviewed_at, reviewed_by, created_at"
        )
        .single();

      if (insertError) {
        setError(insertError.message || "Could not submit WhatsApp link.");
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
        "Submitted for admin review. Status is now pending until cross-checked."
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
            Submit your WhatsApp link or number. An admin will cross-check and
            approve it manually.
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
                  ? "Pending"
                  : "Not Submitted"}
            </>
          )}
        </span>
      </header>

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
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-purple-500/25 bg-[#110524] p-6 lg:col-span-7"
        >
          <div>
            <label
              htmlFor="whatsapp-link"
              className="block text-xs font-semibold uppercase tracking-wider text-purple-300/80"
            >
              WhatsApp Link or Number
            </label>
            <input
              id="whatsapp-link"
              type="text"
              required
              disabled={verified || loading}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="https://wa.me/2348000000000 or +2348000000000"
              className="mt-2 w-full rounded-xl border border-purple-500/30 bg-[#090214] px-4 py-3 text-sm text-white placeholder:text-purple-300/40 focus:border-fuchsia-500/60 focus:outline-none disabled:opacity-60"
            />
            {normalizedPreview.link && (
              <a
                href={normalizedPreview.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-xs text-fuchsia-300 transition hover:text-fuchsia-200"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Preview link: {normalizedPreview.link}</span>
              </a>
            )}
          </div>

          <div className="rounded-xl border border-purple-500/20 bg-[#090214] p-4 text-xs text-purple-200/80">
            <p className="font-semibold text-white">Manual Review Flow</p>
            <p className="mt-1 leading-relaxed">
              No verification code is required. Once you submit, your status
              stays <span className="font-medium text-fuchsia-200">pending</span>{" "}
              until staff review and approve it in Verifications.
            </p>
            <p className="mt-2 font-mono text-[11px] text-purple-300/60">
              Member ID: {memberId}
            </p>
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
                  ? "Submitting..."
                  : latest?.status === "rejected"
                    ? "Update & Resubmit Link"
                    : "Submit for Review"}
              </span>
            </button>
          )}
        </form>

        <aside className="space-y-4 rounded-2xl border border-purple-500/25 bg-[#110524] p-6 lg:col-span-5">
          <h2 className="text-sm font-bold text-white">Next Step</h2>
          <p className="text-xs leading-relaxed text-purple-200/80">
            WhatsApp verification is separate from your publishing channels. You
            can connect and submit your social platforms next.
          </p>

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