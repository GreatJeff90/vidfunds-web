import Link from "next/link";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const privacySections = [
  {
    id: "information-we-collect",
    title: "1. Information We Collect",
    body: "When you register and use VidFunds, we collect account registration details (full name, username, email address, country of residence, and WhatsApp phone number), profile and verification records, connected social media profile links/handles and verification statuses, task reservations and submitted video URLs, VFC wallet and ledger activity, withdrawal/payout records, support tickets, and impersonation reports.",
  },
  {
    id: "how-we-use-data",
    title: "2. How We Use Your Information",
    body: "We use your information to create and manage your account and permanent Member ID, verify WhatsApp and social media ownership, enforce campaign eligibility and slot limits, review submitted work, record VFC credits and withdrawals, process payouts through authorized providers, prevent fraud or abuse, and send platform notifications or support responses.",
  },
  {
    id: "privacy-and-visibility",
    title: "3. Profile Privacy & Account Protection",
    body: "Sensitive account details such as your email address, phone number, and payout details are kept private rather than automatically exposed publicly. Full legal names are stored on your account and displayed on permitted private profile/dashboard views, while sensitive profile changes may trigger reverification or security checks.",
  },
  {
    id: "third-party-services",
    title: "4. Third-Party Providers & Infrastructure",
    body: "To operate VidFunds, data may be processed through infrastructure and service providers including hosting, database and authentication services, cloud storage (for profile photos or impersonation evidence), official WhatsApp Business messaging, foreign-exchange rate services, and approved payout providers. We do not sell your personal information.",
  },
  {
    id: "retention-and-rights",
    title: "5. Data Retention, Security & Your Choices",
    body: "We apply security controls such as HTTPS, hashed passwords, role-based access, and audit logging, while retaining financial ledger and audit records as needed for accounting, reconciliation, and compliance. You can update permitted settings in your account or request account deletion and support assistance through our support channels, subject to legal and financial record retention requirements.",
  },
];

export default function PrivacyPage() {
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
            <Lock className="h-3.5 w-3.5" />
            <span>Data Protection • VidFunds v2.0</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Last updated: December 2026 • How VidFunds handles creator and
            visitor information.
          </p>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-blue-200/80 bg-blue-50/70 p-4 text-xs leading-relaxed text-blue-950 sm:text-sm">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            <p>
              VidFunds keeps contact and payout information private and never
              asks for your social media account passwords during platform
              verification.
            </p>
          </div>

          <div className="mt-8 space-y-7">
            {privacySections.map((section) => (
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
              href="/terms"
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Read Terms and Conditions →
            </Link>
            <Link
              href="/help"
              className="font-medium text-slate-600 hover:text-slate-900"
            >
              Questions? Visit Help and Support
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}