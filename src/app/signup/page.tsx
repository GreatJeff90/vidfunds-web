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

interface CountryOption {
  name: string;
  code: string;
  dial: string;
  regions: string[];
}

type GenderOption = "" | "male" | "female";

const countries: CountryOption[] = [
  {
    name: "Nigeria",
    code: "NG",
    dial: "+234",
    regions: [
      "Abia",
      "Adamawa",
      "Akwa Ibom",
      "Anambra",
      "Bauchi",
      "Bayelsa",
      "Benue",
      "Borno",
      "Cross River",
      "Delta",
      "Ebonyi",
      "Edo",
      "Ekiti",
      "Enugu",
      "FCT - Abuja",
      "Gombe",
      "Imo",
      "Jigawa",
      "Kaduna",
      "Kano",
      "Katsina",
      "Kebbi",
      "Kogi",
      "Kwara",
      "Lagos",
      "Nasarawa",
      "Niger",
      "Ogun",
      "Ondo",
      "Osun",
      "Oyo",
      "Plateau",
      "Rivers",
      "Sokoto",
      "Taraba",
      "Yobe",
      "Zamfara",
    ],
  },
  {
    name: "Ghana",
    code: "GH",
    dial: "+233",
    regions: [
      "Ahafo",
      "Ashanti",
      "Bono",
      "Bono East",
      "Central",
      "Eastern",
      "Greater Accra",
      "North East",
      "Northern",
      "Oti",
      "Savannah",
      "Upper East",
      "Upper West",
      "Volta",
      "Western",
      "Western North",
    ],
  },
  {
    name: "Kenya",
    code: "KE",
    dial: "+254",
    regions: ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Kiambu", "Uasin Gishu"],
  },
  {
    name: "South Africa",
    code: "ZA",
    dial: "+27",
    regions: [
      "Eastern Cape",
      "Free State",
      "Gauteng",
      "KwaZulu-Natal",
      "Limpopo",
      "Mpumalanga",
      "Northern Cape",
      "North West",
      "Western Cape",
    ],
  },
  {
    name: "United Kingdom",
    code: "GB",
    dial: "+44",
    regions: ["England", "Northern Ireland", "Scotland", "Wales"],
  },
  {
    name: "United States",
    code: "US",
    dial: "+1",
    regions: ["California", "Florida", "Georgia", "New York", "Texas"],
  },
];

export default function SignUpPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState<GenderOption>("");

  // Origin (country & state)
  const [countryOfOrigin, setCountryOfOrigin] = useState("Nigeria");
  const [stateOfOrigin, setStateOfOrigin] = useState("Anambra");

  // Residence (country & state)
  const [countryOfResidence, setCountryOfResidence] = useState("Nigeria");
  const [stateOfResidence, setStateOfResidence] = useState("Anambra");

  const [whatsappNumber, setWhatsappNumber] = useState("+234 ");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const originCountryObj =
    countries.find((c) => c.name === countryOfOrigin) ?? countries[0];
  const residenceCountryObj =
    countries.find((c) => c.name === countryOfResidence) ?? countries[0];

  const handleOriginCountryChange = (selectedCountry: string) => {
    setCountryOfOrigin(selectedCountry);
    const match = countries.find((c) => c.name === selectedCountry);
    if (match) {
      setStateOfOrigin(match.regions[0] ?? "");
    }
  };

  const handleResidenceCountryChange = (selectedCountry: string) => {
    setCountryOfResidence(selectedCountry);
    const match = countries.find((c) => c.name === selectedCountry);
    if (match) {
      setStateOfResidence(match.regions[0] ?? "");
      const stripped = whatsappNumber.trim();
      if (!stripped || stripped.startsWith("+")) {
        setWhatsappNumber(`${match.dial} `);
      }
    }
  };

  const handleSignUp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanFullName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim().toLowerCase().replace(/^@/, "");
    const cleanWhatsapp = whatsappNumber.trim();

    if (cleanFullName.length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }

    if (!/^[a-z0-9_]{3,24}$/.test(cleanUsername)) {
      setErrorMsg(
        "Username must be 3–24 characters using lowercase letters, numbers, or underscores."
      );
      return;
    }

    if (gender !== "male" && gender !== "female") {
      setErrorMsg("Please select your gender (Male or Female).");
      return;
    }

    if (!countryOfOrigin.trim() || !stateOfOrigin.trim()) {
      setErrorMsg("Please select your Country of Origin and State of Origin.");
      return;
    }

    if (!countryOfResidence.trim() || !stateOfResidence.trim()) {
      setErrorMsg(
        "Please select your Country of Residence and State of Residence."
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

    if (!/^\+\d{1,4}[\s-]?\d{6,14}$/.test(cleanWhatsapp)) {
      setErrorMsg(
        "Please enter a valid WhatsApp number with international country code (e.g., +234 801 234 5678)."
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
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
          data: {
            app: "vidfunds",
            full_name: cleanFullName,
            username: cleanUsername,
            gender,
            // Legacy/compat aliases
            country: countryOfResidence,
            region: stateOfResidence,
            // Canonical location fields
            country_of_origin: countryOfOrigin,
            state_of_origin: stateOfOrigin,
            country_of_residence: countryOfResidence,
            state_of_residence: stateOfResidence,
            whatsapp_number: cleanWhatsapp,
            accepted_terms: acceptedTerms,
            accepted_privacy: acceptedPrivacy,
          },
        },
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (data.session && data.user) {
        const { error: profileError } = await supabase
          .from("vf_profiles")
          .upsert(
            {
              id: data.user.id,
              email: cleanEmail,
              full_name: cleanFullName,
              username: cleanUsername,
              gender,
              country: countryOfResidence,
              country_of_origin: countryOfOrigin,
              state_of_origin: stateOfOrigin,
              country_of_residence: countryOfResidence,
              state_of_residence: stateOfResidence,
              whatsapp_number: cleanWhatsapp,
            },
            { onConflict: "id" }
          );

        if (profileError) {
          console.error("Profile sync warning:", profileError.message);
        }

        router.push("/dashboard");
        router.refresh();
      } else {
        setSuccessMsg(
          "Account created! Check your email inbox to confirm your address, then sign in to complete WhatsApp and social verification."
        );
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to connect to Supabase. Check your .env.local credentials and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-black px-4 py-14 text-white sm:px-6 lg:px-8">
      {/* Ambient Corner Radial Glows */}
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
        className="relative z-10 w-full max-w-[460px]"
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

        {/* Headline */}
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

        {/* Alerts */}
        {errorMsg && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs font-medium text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-300"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSignUp} noValidate className="mt-7 space-y-3">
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
                autoComplete="name"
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
                autoComplete="username"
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

          {/* Gender */}
          <div className="space-y-1.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-purple-300">
              Gender
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { value: "male", label: "Male" },
                  { value: "female", label: "Female" },
                ] as const
              ).map((option) => {
                const isSelected = gender === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setGender(option.value)}
                    aria-pressed={isSelected}
                    className={`rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${
                      isSelected
                        ? "border-purple-500 bg-purple-500/15 text-white ring-2 ring-purple-500/20"
                        : "border-zinc-800/90 bg-zinc-900/85 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Origin */}
          <div className="space-y-2 rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-purple-300">
              Origin
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="space-y-1">
                <label
                  htmlFor="countryOfOrigin"
                  className="block text-[11px] font-medium text-zinc-400"
                >
                  Country of Origin
                </label>
                <select
                  id="countryOfOrigin"
                  name="countryOfOrigin"
                  value={countryOfOrigin}
                  onChange={(e) => handleOriginCountryChange(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800/90 bg-zinc-900/85 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20"
                >
                  {countries.map((c) => (
                    <option
                      key={`origin-${c.code}`}
                      value={c.name}
                      className="bg-zinc-900 text-white"
                    >
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="stateOfOrigin"
                  className="block text-[11px] font-medium text-zinc-400"
                >
                  State of Origin
                </label>
                <select
                  id="stateOfOrigin"
                  name="stateOfOrigin"
                  value={stateOfOrigin}
                  onChange={(e) => setStateOfOrigin(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800/90 bg-zinc-900/85 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20"
                >
                  {originCountryObj.regions.map((r) => (
                    <option
                      key={`origin-region-${r}`}
                      value={r}
                      className="bg-zinc-900 text-white"
                    >
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Residence */}
          <div className="space-y-2 rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-purple-300">
              Residence
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="space-y-1">
                <label
                  htmlFor="countryOfResidence"
                  className="block text-[11px] font-medium text-zinc-400"
                >
                  Country of Residence
                </label>
                <select
                  id="countryOfResidence"
                  name="countryOfResidence"
                  value={countryOfResidence}
                  onChange={(e) => handleResidenceCountryChange(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800/90 bg-zinc-900/85 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20"
                >
                  {countries.map((c) => (
                    <option
                      key={`residence-${c.code}`}
                      value={c.name}
                      className="bg-zinc-900 text-white"
                    >
                      {c.name} ({c.dial})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="stateOfResidence"
                  className="block text-[11px] font-medium text-zinc-400"
                >
                  State of Residence
                </label>
                <select
                  id="stateOfResidence"
                  name="stateOfResidence"
                  value={stateOfResidence}
                  onChange={(e) => setStateOfResidence(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800/90 bg-zinc-900/85 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20"
                >
                  {residenceCountryObj.regions.map((r) => (
                    <option
                      key={`residence-region-${r}`}
                      value={r}
                      className="bg-zinc-900 text-white"
                    >
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* WhatsApp Phone Number */}
          <div>
            <label htmlFor="whatsappNumber" className="sr-only">
              WhatsApp Number with International Country Code
            </label>
            <input
              id="whatsappNumber"
              name="whatsappNumber"
              type="tel"
              required
              autoComplete="tel"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="WhatsApp number (+234 801 234 5678)"
              className="w-full rounded-xl border border-zinc-800/90 bg-zinc-900/75 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none backdrop-blur-xs transition focus:border-purple-500/60 focus:bg-zinc-900 focus:ring-2 focus:ring-purple-500/20"
            />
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
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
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
            <label
              htmlFor="acceptedTerms"
              className="flex items-start gap-2.5 text-xs text-zinc-400"
            >
              <input
                id="acceptedTerms"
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

            <label
              htmlFor="acceptedPrivacy"
              className="flex items-start gap-2.5 text-xs text-zinc-400"
            >
              <input
                id="acceptedPrivacy"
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

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="mt-1 flex w-full items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-black shadow-lg shadow-white/5 transition-all hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-zinc-800/80" />
          <span className="text-[11px] font-medium text-zinc-500">or</span>
          <span className="h-px flex-1 bg-zinc-800/80" />
        </div>

        <Link
          href="/login"
          className="flex w-full items-center justify-center rounded-xl border border-zinc-800/90 bg-zinc-900/60 px-6 py-3 text-xs font-semibold text-zinc-200 transition-all hover:border-purple-500/40 hover:bg-zinc-900 hover:text-white sm:text-sm"
        >
          Sign in to existing account
        </Link>

        <p className="mt-6 text-center text-[11px] leading-relaxed text-zinc-500">
          Registration creates your private Member ID and VidFunds Points (VFP)
          balance. WhatsApp &amp; social verification follow before paid tasks
          unlock.
        </p>
      </motion.div>
    </div>
  );
}