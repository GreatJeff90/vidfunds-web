"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  Mail,
  Play,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const resolveEmailFromIdentifier = async (
    supabase: ReturnType<typeof createClient>,
    raw: string
  ): Promise<string | null> => {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (trimmed.includes("@")) {
      return trimmed.toLowerCase();
    }

    const cleanUsername = trimmed.toLowerCase().replace(/^@/, "");
    const { data, error } = await supabase.rpc("vf_get_email_by_username", {
      p_username: cleanUsername,
    });

    if (error || !data) {
      return null;
    }

    return String(data).toLowerCase();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!identifier.trim()) {
      setErrorMsg("Enter your registered email address or username.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const targetEmail = await resolveEmailFromIdentifier(
        supabase,
        identifier
      );

      if (targetEmail) {
        const { error } = await supabase.auth.resetPasswordForEmail(
          targetEmail,
          {
            redirectTo: `${window.location.origin}/reset-password`,
          }
        );

        if (error) {
          setErrorMsg(error.message);
          return;
        }
      }

      setInfoMsg(
        "If an account matches that email or username, password reset instructions have been sent."
      );
      setIdentifier("");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to send reset instructions right now.";
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-black px-4 py-12 text-white sm:px-6 lg:px-8">
      {/* Ambient Corner Radial Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full bg-purple-600/20 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -left-36 h-[420px] w-[420px] rounded-full bg-indigo-500/15 blur-[140px]"
      />

      {/* Top-Left Back Pill Button */}
      <div className="absolute left-5 top-5 z-20 sm:left-8 sm:top-8">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800/90 bg-zinc-900/80 px-3.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md transition-colors hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Back to login</span>
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative z-10 w-full max-w-[360px]"
      >
        {/* Brand Icon */}
        <div className="flex justify-center">
          <Link
            href="/"
            aria-label="VidFunds Home"
            className="flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/90 shadow-2xl shadow-purple-950/30 transition-transform hover:scale-105"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white shadow-md shadow-purple-500/30">
              <Play className="h-4 w-4 fill-current" />
            </span>
          </Link>
        </div>

        <div className="mt-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[26px]">
            Forgot password?
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-400 sm:text-sm">
            Enter your registered email address or username and we&apos;ll send
            you a link to reset your password.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs font-medium text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-300"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>{infoMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-3">
          <div className="relative">
            <label htmlFor="identifier" className="sr-only">
              Email or Username
            </label>
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              id="identifier"
              name="identifier"
              type="text"
              required
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Email or username"
              className="w-full rounded-xl border border-zinc-800/90 bg-zinc-900/75 py-3 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none backdrop-blur-xs transition focus:border-purple-500/60 focus:bg-zinc-900 focus:ring-2 focus:ring-purple-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-1 flex w-full items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-black shadow-lg shadow-white/5 transition-all hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Sending reset link..." : "Send reset link"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-zinc-800/80" />
          <span className="text-[11px] font-medium text-zinc-500">or</span>
          <span className="h-px flex-1 bg-zinc-800/80" />
        </div>

        <div className="flex flex-col gap-2.5 text-center">
          <Link
            href="/login"
            className="flex w-full items-center justify-center rounded-xl border border-zinc-800/90 bg-zinc-900/60 px-6 py-3 text-xs font-semibold text-zinc-200 transition-all hover:border-purple-500/40 hover:bg-zinc-900 hover:text-white sm:text-sm"
          >
            Return to sign in
          </Link>
          <p className="pt-2 text-xs text-zinc-500">
            Need help recovering your account?{" "}
            <Link
              href="/help"
              className="font-medium text-zinc-300 underline decoration-zinc-600 underline-offset-2 hover:text-purple-400"
            >
              Help and Support
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}