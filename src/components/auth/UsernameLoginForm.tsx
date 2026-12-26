"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock, User } from "lucide-react";
import { loginWithIdentifierAction } from "@/app/login/actions";

export default function UsernameLoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await loginWithIdentifierAction({ identifier, password });
      if (!res.ok) {
        setError(res.message || "Sign in failed.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md space-y-5 rounded-3xl border border-purple-500/25 bg-[#110524] p-6 text-white shadow-2xl sm:p-8"
    >
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight">Welcome back</h1>
        <p className="text-xs text-purple-200/75 sm:text-sm">
          Sign in with your VidFunds username or email address.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/35 bg-rose-950/40 px-4 py-3 text-xs font-medium text-rose-200"
        >
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label
            htmlFor="identifier"
            className="mb-1.5 block text-xs font-semibold text-purple-100"
          >
            Username or Email
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-purple-300/65" />
            <input
              id="identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="@creatorname or you@example.com"
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] py-3 pl-10 pr-4 text-sm text-white placeholder:text-purple-300/40 focus:border-purple-400 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-xs font-semibold text-purple-100"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-purple-300 hover:text-white"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-purple-300/65" />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] py-3 pl-10 pr-11 text-sm text-white placeholder:text-purple-300/40 focus:border-purple-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-300/70 hover:text-white"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-purple-900/50 transition hover:brightness-110 disabled:opacity-60"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{submitting ? "Signing in..." : "Sign In"}</span>
      </button>

      <p className="text-center text-xs text-purple-200/75">
        New to VidFunds?{" "}
        <Link
          href="/signup"
          className="font-semibold text-purple-300 underline-offset-4 hover:text-white hover:underline"
        >
          Create a free account
        </Link>
      </p>
    </form>
  );
}