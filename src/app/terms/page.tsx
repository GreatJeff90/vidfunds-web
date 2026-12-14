import Link from "next/link";
import { ArrowLeft, FileText, ShieldAlert } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const termsSections = [
  {
    id: "eligibility-and-accounts",
    title: "1. Eligibility, Registration & Member IDs",
    body: "VidFunds is a video creator earning platform open to registered members in supported countries where the platform legally operates. When you register, you must provide accurate details including your full name, unique username, valid email address, country of residence, and WhatsApp number with country code. Each account receives a permanent Member ID (such as VF-00001245) and an initial zero-balance VidFunds Coin (VFC) wallet.",
  },
  {
    id: "verification",
    title: "2. Account & Social Media Verification",
    body: "Paid task access remains locked until required verification steps are completed. You must verify your WhatsApp contact and connect/verify eligible social media accounts (TikTok, Facebook, Instagram, or YouTube) independently. VidFunds will never ask for your social media passwords. You are responsible for keeping your login credentials and account details accurate and up to date.",
  },
  {
    id: "tasks-and-reservations",
    title: "3. Tasks, Reservations & Content Rules",
    body: "Creators may accept funded campaigns for original reaction videos or topic-based original videos subject to available slots, eligibility rules, and completion deadlines. Default reservations run on a two-hour server-tracked countdown and expire automatically if work is not submitted on time, releasing the slot back into the pool. Submitted videos must be original or properly attributed/authorized work published from your verified account and must comply with applicable social platform rules, copyright, and sponsored-content disclosures.",
  },
  {
    id: "vfc-and-payouts",
    title: "4. VidFunds Coins (VFC) & Withdrawals",
    body: "VidFunds Coins (VFC) are internal virtual reward credits used within VidFunds—they are not cryptocurrency, securities, or an investment asset. The platform defines a reference value of 1 VFC = ₦50 (NGN), with local payout conversions in supported countries subject to applicable exchange rates, fees, minimum/maximum withdrawal rules, and payment provider availability. Only administrator-approved rewards are credited to your available balance; pending or rejected submissions do not qualify for payout.",
  },
  {
    id: "prohibited-conduct",
    title: "5. Anti-Fraud, Impersonation & Enforcement",
    body: "Duplicate or multi-accounting, fraudulent submissions, manipulated metrics, duplicate/reused links, abuse of the impersonation reporting system, or attempts to bypass slot reservations or wallet controls are strictly prohibited. Administrators may suspend or restrict accounts, reverse unauthorized credits, or reject non-compliant submissions in line with platform rules.",
  },
  {
    id: "changes-and-legal-review",
    title: "6. Updates & Legal Notice",
    body: "VidFunds may update platform rules, supported countries, payout settings, and these Terms as the service evolves. These specification-aligned terms are a working draft and should be reviewed with qualified legal counsel prior to full public launch.",
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <Link
          href="/signup"
          className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Sign Up</span>
        </Link>

        <div className="mt-6 rounded-3xl border border-slate-200/80 bg-slate-50/70 p-6 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-100/80 px-3.5 py-1 text-xs font-semibold text-blue-700">
            <FileText className="h-3.5 w-3.5" />
            <span>Legal Documentation • VidFunds v2.0</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Terms and Conditions
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Last updated: December 2026 • Effective for VidFunds web platform
            members and visitors.
          </p>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/90 p-4 text-xs leading-relaxed text-amber-900 sm:text-sm">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>
              <strong>Draft Notice:</strong> This page reflects the VidFunds v2.0
              development specification and should be formally reviewed by legal
              counsel before commercial launch.
            </p>
          </div>

          <div className="mt-8 space-y-7">
            {termsSections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="border-b border-slate-200/70 pb-7 last:border-b-0 last:pb-0"
              >
                <h2 className="text-lg font-bold text-slate-900">
                  {section.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-sm">
            <Link
              href="/privacy"
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Read Privacy Policy →
            </Link>
            <Link
              href="/help"
              className="font-medium text-slate-600 hover:text-slate-900"
            >
              Need help? Contact Support
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}