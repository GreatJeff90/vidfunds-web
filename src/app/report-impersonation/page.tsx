"use client";

import { useState, type FormEvent } from "react";
import { AlertTriangle, CheckCircle2, Shield } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const PLATFORMS = ["TikTok", "Instagram", "YouTube", "Facebook", "X"] as const;

export default function ReportImpersonationPage() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [platform, setPlatform] = useState<string>("TikTok");
  const [complainantName, setComplainantName] = useState("");
  const [contactDetails, setContactDetails] = useState("");
  const [genuineUrl, setGenuineUrl] = useState("");
  const [suspectedUrl, setSuspectedUrl] = useState("");
  const [description, setDescription] = useState("");
  const [evidenceRef, setEvidenceRef] = useState("");
  const [ownershipProof, setOwnershipProof] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (
      !complainantName.trim() ||
      !contactDetails.trim() ||
      !genuineUrl.trim() ||
      !suspectedUrl.trim() ||
      !description.trim()
    ) {
      setError("Please complete all required complaint fields.");
      return;
    }

    // Wire this to your backend POST /api/impersonation-complaints route
    // once database persistence and file uploads are connected.
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <main className="relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-24 h-[380px] w-[700px] -translate-x-1/2 rounded-full bg-purple-600/15 blur-[150px]" />

        <section className="relative z-10 mx-auto max-w-4xl px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pt-20">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-xs font-semibold text-purple-300">
              <Shield className="h-3.5 w-3.5" />
              Impersonation Complaint Service
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Report{" "}
              <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
                Impersonation
              </span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Submit suspected impersonation accounts across TikTok, Instagram,
              YouTube, Facebook, or X for authorized staff review. Suspected
              accounts are not automatically labeled fraudulent before review.
            </p>
          </div>

          <div className="mt-10 rounded-3xl border border-zinc-800/90 bg-zinc-950 p-6 sm:p-8">
            {submitted ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
                <h2 className="mt-4 text-2xl font-bold text-white">
                  Complaint Prepared for Review
                </h2>
                <p className="mx-auto mt-2 max-w-lg text-sm text-zinc-400">
                  Connect this form to your backend complaint intake API to
                  persist records, store supporting evidence securely, and route
                  cases to the Impersonation Case Management queue.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-6 rounded-full border border-zinc-700 bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white hover:border-purple-500"
                >
                  Submit Another Report
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="flex items-center gap-2 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                      Complainant Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={complainantName}
                      onChange={(e) => setComplainantName(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
                      placeholder="Full name"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                      Contact Details *
                    </label>
                    <input
                      type="text"
                      required
                      value={contactDetails}
                      onChange={(e) => setContactDetails(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
                      placeholder="Email or WhatsApp contact"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    Social Media Platform *
                  </label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                      Genuine Account URL *
                    </label>
                    <input
                      type="url"
                      required
                      value={genuineUrl}
                      onChange={(e) => setGenuineUrl(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
                      placeholder="https://..."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                      Suspected Impersonating Account URL *
                    </label>
                    <input
                      type="url"
                      required
                      value={suspectedUrl}
                      onChange={(e) => setSuspectedUrl(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    Complaint Description *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
                    placeholder="Describe how the account is impersonating the genuine profile."
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                      Supporting Evidence (Files / Notes)
                    </label>
                    <input
                      type="file"
                      multiple
                      onChange={(e) =>
                        setEvidenceRef(
                          Array.from(e.target.files ?? [])
                            .map((f) => f.name)
                            .join(", ")
                        )
                      }
                      className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-purple-500/20 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-purple-200"
                    />
                    {evidenceRef && (
                      <p className="mt-1 text-xs text-zinc-500">
                        Selected: {evidenceRef}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                      Ownership or Authorization Proof
                    </label>
                    <input
                      type="text"
                      value={ownershipProof}
                      onChange={(e) => setOwnershipProof(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
                      placeholder="Authorization reference (where required)"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-600/30 transition-all hover:brightness-110 sm:w-auto"
                >
                  Submit Impersonation Report
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}