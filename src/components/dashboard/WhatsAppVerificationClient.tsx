"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  MessageSquareCheck,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";

type VerificationRecord = {
  id: string;
  whatsapp_number: string;
  verification_code: string;
  status: "pending" | "verified" | "rejected" | "expired";
  expires_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  created_at: string;
};

interface Props {
  memberId: string;
  initialPhone: string;
  initialVerified: boolean;
  officialWhatsAppNumber: string;
  initialLatest: VerificationRecord | null;
}

export default function WhatsAppVerificationClient({
  memberId,
  initialPhone,
  initialVerified,
  officialWhatsAppNumber,
  initialLatest,
}: Props) {
  const [phoneNumber, setPhoneNumber] = useState(initialPhone);
  const [verified, setVerified] = useState(initialVerified);
  const [latest, setLatest] = useState<VerificationRecord | null>(initialLatest);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cleanOfficialDigits = officialWhatsAppNumber.replace(/[^\d]/g, "");

  const prefilledMessage = useMemo(() => {
    const code = latest?.verification_code ?? "------";
    return [
      "Hello VidFunds,",
      "I want to verify my account.",
      `Member ID: ${memberId}`,
      `Verification Code: ${code}`,
    ].join("\n");
  }, [latest?.verification_code, memberId]);

  const whatsAppHref = useMemo(() => {
    if (!cleanOfficialDigits) return "#";
    return `https://wa.me/${cleanOfficialDigits}?text=${encodeURIComponent(prefilledMessage)}`;
  }, [cleanOfficialDigits, prefilledMessage]);

  const isExpired = latest
    ? new Date(latest.expires_at).getTime() < Date.now() &&
      latest.status === "pending"
    : false;

  const generateCode = async () => {
    setLoading(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/verification/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate", phoneNumber }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not generate verification code.");
        return;
      }
      setLatest(data.latest);
      setFeedback("Temporary code generated. Save the official number and send the prefilled WhatsApp message.");
    } finally {
      setLoading(false);
    }
  };

  const confirmSent = async () => {
    if (!latest) return;
    setLoading(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/verification/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "confirm_sent",
          verificationId: latest.id,
          phoneNumber,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not check verification status.");
        return;
      }
      if (data.status === "verified") {
        setVerified(true);
      }
      setFeedback(data.message);
    } finally {
      setLoading(false);
    }
  };

  const copyMessage = async () => {
    await navigator.clipboard.writeText(prefilledMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 border-b border-zinc-900 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            WhatsApp Verification
          </h1>
          <p className="text-xs text-zinc-400">
            Verify your WhatsApp number after signup to unlock social linking and paid VFP tasks.
          </p>
        </div>

        <span
          className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
            verified
              ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
              : "border border-amber-500/30 bg-amber-500/10 text-amber-300"
          }`}
        >
          {verified ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" /> Verified
            </>
          ) : (
            <>
              <Clock className="h-3.5 w-3.5" /> Pending Verification
            </>
          )}
        </span>
      </header>

      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="rounded-2xl border border-purple-500/30 bg-purple-500/10 p-4 text-xs text-purple-100">
          {feedback}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-5 rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-6 lg:col-span-7">
          <div>
            <label
              htmlFor="whatsapp-phone"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-400"
            >
              Registered WhatsApp Number
            </label>
            <input
              id="whatsapp-phone"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+2348012345678"
              className="mt-2 w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none transition focus:border-purple-500"
            />
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Official VidFunds WhatsApp Business Contact
            </p>
            <p className="mt-1 font-mono text-sm font-bold text-purple-300">
              {officialWhatsAppNumber || "Set NEXT_PUBLIC_VIDFUNDS_WHATSAPP_NUMBER"}
            </p>
            <p className="mt-1.5 text-xs text-zinc-400">
              Save this number in your contacts first. Delivery and contact-saving cannot be confirmed automatically in the browser.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={generateCode}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-purple-600/25 transition hover:brightness-110 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>{latest ? "Generate New Code" : "Generate Verification Code"}</span>
            </button>

            {latest && (
              <a
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border border-purple-500/40 bg-purple-500/15 px-5 py-3 text-xs font-bold text-purple-200 transition hover:bg-purple-500/25"
              >
                <MessageSquareCheck className="h-3.5 w-3.5" />
                <span>Verify Through WhatsApp</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          {latest && (
            <div className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-950/90 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">
                  Code:{" "}
                  <span className="font-mono text-sm text-purple-300">
                    {latest.verification_code}
                  </span>
                </span>
                <span className="text-[11px] text-zinc-400">
                  {isExpired
                    ? "Expired"
                    : `Expires ${new Date(latest.expires_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}`}
                </span>
              </div>

              <pre className="whitespace-pre-wrap rounded-xl border border-zinc-900 bg-black p-3 font-mono text-xs text-zinc-300">
                {prefilledMessage}
              </pre>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={copyMessage}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-300 hover:text-purple-200"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{copied ? "Copied message" : "Copy message"}</span>
                </button>

                <button
                  type="button"
                  onClick={confirmSent}
                  disabled={loading || isExpired}
                  className="rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-bold text-white transition hover:border-purple-500/50 disabled:opacity-50"
                >
                  I Have Sent the Message
                </button>
              </div>
            </div>
          )}
        </section>

        <aside className="space-y-4 rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-6 lg:col-span-5">
          <h2 className="text-sm font-bold text-white">Next Step</h2>
          <p className="text-xs leading-relaxed text-zinc-400">
            WhatsApp is used for verification, support, and notifications—not as one of the five paid video publishing platforms[cite: 24].
          </p>

          <Link
            href="/dashboard/socials"
            className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-xs font-bold text-purple-300 transition hover:border-purple-500/40"
          >
            <span>Continue to My Platforms (5)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </div>
  );
}