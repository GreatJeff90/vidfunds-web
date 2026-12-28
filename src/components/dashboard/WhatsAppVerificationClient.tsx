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
  initialPhone,
  initialVerified,
  initialLatest,
}: Props) {
  const [inputValue, setInputValue] = useState(
    initialLatest?.whatsapp_number || initialPhone
  );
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

      const storedNumber = normalizedPreview.phone || inputValue.trim();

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
    <div className="space-y-6 text-zinc-100">
      <header className="flex flex-col justify-between gap-3 border-b border-zinc-800 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            WhatsApp Verification
          </h1>
          <p className="text-xs text-zinc-400">
            Submit your WhatsApp link or number. An admin will cross-check and
            approve it manually.
          </p>
        </div>

        <span
          className={`inline-flex w-fit items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-medium uppercase ${
            currentStatus === "verified"
              ? "border-emerald-800 bg-emerald-950/60 text-emerald-300"
              : currentStatus === "rejected"
                ? "border-rose-800 bg-rose-950/60 text-rose-300"
                : currentStatus === "pending"
                  ? "border-zinc-700 bg-zinc-800 text-zinc-200"
                  : "border-zinc-800 bg-zinc-900 text-zinc-400"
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
        <div className="flex items-start gap-2.5 rounded-lg border border-rose-800 bg-rose-950/50 p-4 text-xs text-rose-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-4 text-xs text-zinc-100">
          {feedback}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 lg:col-span-7"
        >
          <div>
            <label
              htmlFor="whatsapp-link"
              className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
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
              placeholder="https://wa.me/2348012345678 or +2348012345678"
              className="mt-2 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-600 focus:outline-none disabled:opacity-60"
            />
            {normalizedPreview.link && (
              <a
                href={normalizedPreview.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Preview link: {normalizedPreview.link}</span>
              </a>
            )}
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-400">
            <p className="font-medium text-zinc-200">Manual Review Flow</p>
            <p className="mt-1 leading-relaxed">
              No verification code is required. Once you submit, your status
              stays <span className="text-zinc-200">pending</span> until staff
              review and approve it in Verifications.
            </p>
            <p className="mt-2 font-mono text-[11px] text-zinc-500">
              Member ID: {memberId}
            </p>
          </div>

          {!verified && (
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-5 py-3 text-xs font-semibold text-zinc-950 transition hover:bg-white disabled:opacity-50"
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

        <aside className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 lg:col-span-5">
          <h2 className="text-sm font-semibold text-white">Next Step</h2>
          <p className="text-xs leading-relaxed text-zinc-400">
            WhatsApp verification is separate from your publishing channels. You
            can connect and submit your social platforms next.
          </p>

          <Link
            href="/dashboard/platforms"
            className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-xs font-medium text-zinc-200 transition hover:border-zinc-700 hover:text-white"
          >
            <span>Continue to Platforms</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </div>
  );
}