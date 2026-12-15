"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  Eye,
  EyeOff,
  Play,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const countries = [
  { name: "Nigeria", code: "NG", dial: "+234" },
  { name: "Ghana", code: "GH", dial: "+233" },
  { name: "Kenya", code: "KE", dial: "+254" },
  { name: "South Africa", code: "ZA", dial: "+27" },
  { name: "United Kingdom", code: "GB", dial: "+44" },
  { name: "United States", code: "US", dial: "+1" },
];

export default function SignUpPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("Nigeria");
  const [whatsappNumber, setWhatsappNumber] = useState("+234");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleCountryChange = (selectedCountry: string) => {
    setCountry(selectedCountry);
    const match = countries.find((c) => c.name === selectedCountry);
    if (
      match &&
      (!whatsappNumber ||
        whatsappNumber === "+234" ||
        whatsappNumber.startsWith("+"))
    ) {
      setWhatsappNumber(`${match.dial} `);
    }
  };

  const handleSignUp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanUsername = username.trim().toLowerCase().replace(/^@/, "");
    if (!/^[a-z0-9_]{3,24}$/.test(cleanUsername)) {
      setErrorMsg(
        "Username must be 3–24 characters using lowercase letters, numbers, or underscores."
      );
      return;
    }

    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Password and Confirm Password do not match.");
      return;
    }

    if (!whatsappNumber.trim().startsWith("+")) {
      setErrorMsg(
        "Please include a country code on your WhatsApp number (e.g., +234...)."
      );
      return;
    }

    if (!acceptedTerms || !acceptedPrivacy) {
      setErrorMsg(
        "Please accept both the Terms and Conditions and Privacy Policy to continue."
      );
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
          data: {
            app: "vidfunds",
            full_name: fullName.trim(),
            username: cleanUsername,
            country,
            whatsapp_number: whatsappNumber.trim(),
            accepted_terms: acceptedTerms,
            accepted_privacy: acceptedPrivacy,
          },
        },
      });

      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }

      if (data.session) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setSuccessMsg(
          "Account created! Check your email inbox to confirm your email address, then sign in to complete WhatsApp and social verification."
        );
      }
    } catch {
      setErrorMsg(
        "Unable to connect to Supabase. Check your .env.local credentials and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-black px-4 py-14 text-white sm:px-6 lg:px-8">
      {/* Ambient Corner Radial Glows (matches login page aesthetic) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-[440px] w-[440px] rounded-full bg-purple-600/20 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -left-36 h-[440px] w-[440px] rounded-full bg-indigo-500/15 blur-[140px]"
      />

      {/* Top-Left Back Pill Button */}
      <div className="absolute left-5 top-5 z-20 sm:left-8 sm:top-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800/90 bg-zinc-900/80 px-3.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md transition-colors hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </Link>
      </div>

      {/* Centered Cardless Auth Stack */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative z-10 w-full max-w-[440px]"
      >
        {/* Centered Rounded Square Brand Icon Badge */}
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

        {/* Centered Headline & Login Prompt */}
        <div className="mt-6 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-[11px] font-semibold text-purple-300">
            <ShieldCheck className="h-3.5 w-3.5 text-purple-400" />
            <span>Creator Registration • 1 VFP = ₦50 Reference</span>
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-[28px]">
            Create your VidFunds account
          </h1>
          <p className="mt-1.5 text-xs text-zinc-400 sm:text-sm">
            Already registered?{" "}
            <Link
              href="/login"
              className="font-semibold text-white transition-colors hover:text-purple-400"
            >
              Sign in here
            </Link>
          </p>
        </div>

        {/* Error & Success Alerts */}
        {errorMsg && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs font-medium text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-300">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Borderless Dark Stacked Form */}
        <form onSubmit={handleSignUp} className="mt-7 space-y-3">
          {/* Full Name & Username */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className="sr-only">
                Full Name
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name (e.g. John M. David)"
                className="w-full rounded-xl border border-zinc-800/90 bg-zinc-900/75 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none backdrop-blur-xs transition focus:border-purple-500/60 focus:bg-zinc-900 focus:ring-2 focus:ring-purple-500/20"
              />
            </div>

            <div>
              <label htmlFor="username" className="sr-only">
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username (e.g. johncreator)"
                className="w-full rounded-xl border border-zinc-800/90 bg-zinc-900/75 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none backdrop-blur-xs transition focus:border-purple-500/60 focus:bg-zinc-900 focus:ring-2 focus:ring-purple-500/20"
              />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label htmlFor="email" className="sr-only">
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full rounded-xl border border-zinc-800/90 bg-zinc-900/75 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none backdrop-blur-xs transition focus:border-purple-500/60 focus:bg-zinc-900 focus:ring-2 focus:ring-purple-500/20"
            />
          </div>

          {/* Country & WhatsApp Phone Number */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="country" className="sr-only">
                Country of Residence
              </label>
              <select
                id="country"
                name="country"
                value={country}
                onChange={(e) => handleCountryChange(e.target.value)}
                className="w-full rounded-xl border border-zinc-800/90 bg-zinc-900/75 px-4 py-3 text-sm text-white outline-none backdrop-blur-xs transition focus:border-purple-500/60 focus:bg-zinc-900 focus:ring-2 focus:ring-purple-500/20"
              >
                {countries.map((c) => (
                  <option
                    key={c.code}
                    value={c.name}
                    className="bg-zinc-900 text-white"
                  >
                    {c.name} ({c.dial})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="whatsappNumber" className="sr-only">
                WhatsApp Number (with Country Code)
              </label>
              <input
                id="whatsappNumber"
                name="whatsappNumber"
                type="tel"
                required
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="WhatsApp (+234 801 234 5678)"
                className="w-full rounded-xl border border-zinc-800/90 bg-zinc-900/75 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none backdrop-blur-xs transition focus:border-purple-500/60 focus:bg-zinc-900 focus:ring-2 focus:ring-purple-500/20"
              />
            </div>
          </div>

          {/* Password & Confirm Password */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="relative">
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min. 8 chars)"
                className="w-full rounded-xl border border-zinc-800/90 bg-zinc-900/75 px-4 py-3 pr-10 text-sm text-white placeholder-zinc-500 outline-none backdrop-blur-xs transition focus:border-purple-500/60 focus:bg-zinc-900 focus:ring-2 focus:ring-purple-500/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 transition-colors hover:text-zinc-300"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="sr-only">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                className="w-full rounded-xl border border-zinc-800/90 bg-zinc-900/75 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none backdrop-blur-xs transition focus:border-purple-500/60 focus:bg-zinc-900 focus:ring-2 focus:ring-purple-500/20"
              />
            </div>
          </div>

          {/* Legal Acceptances */}
          <div className="space-y-2.5 rounded-xl border border-zinc-800/90 bg-zinc-900/60 p-3.5 text-left">
            <label className="flex items-start gap-2.5 text-xs text-zinc-400">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-zinc-700 bg-zinc-950 text-purple-600 focus:ring-purple-500/40"
              />
              <span>
                I accept the{" "}
                <Link
                  href="/terms"
                  className="font-semibold text-zinc-200 underline decoration-zinc-600 underline-offset-2 hover:text-purple-400"
                >
                  Terms and Conditions
                </Link>
                .
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs text-zinc-400">
              <input
                type="checkbox"
                checked={acceptedPrivacy}
                onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-zinc-700 bg-zinc-950 text-purple-600 focus:ring-purple-500/40"
              />
              <span>
                I accept the{" "}
                <Link
                  href="/privacy"
                  className="font-semibold text-zinc-200 underline decoration-zinc-600 underline-offset-2 hover:text-purple-400"
                >
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
          </div>

          {/* High-Contrast White Submit Button (matches login page) */}
          <button
            type="submit"
            disabled={loading}
            className="mt-1 flex w-full items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-black shadow-lg shadow-white/5 transition-all hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        {/* Subtle Horizontal Divider ("or") */}
        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-zinc-800/80" />
          <span className="text-[11px] font-medium text-zinc-500">or</span>
          <span className="h-px flex-1 bg-zinc-800/80" />
        </div>

        {/* Secondary Sign In Action Button */}
        <Link
          href="/login"
          className="flex w-full items-center justify-center rounded-xl border border-zinc-800/90 bg-zinc-900/60 px-6 py-3 text-xs font-semibold text-zinc-200 transition-all hover:border-purple-500/40 hover:bg-zinc-900 hover:text-white sm:text-sm"
        >
          Sign in to existing account
        </Link>

        {/* Bottom Onboarding Note */}
        <p className="mt-6 text-center text-[11px] leading-relaxed text-zinc-500">
          Registration creates your private Member ID and VidFunds Points (VFP)
          balance. WhatsApp &amp; social verification follow before paid tasks
          unlock.
        </p>
      </motion.div>
    </div>
  );
}