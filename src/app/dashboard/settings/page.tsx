import { Bell, Globe, Lock, Shield, User, Wallet } from "lucide-react";

export const instant = false;

const sections = [
  {
    title: "Profile & Identity",
    description: "Full name, username, profile photo, country/region, and reverification rules.",
    icon: User,
  },
  {
    title: "Payout & Currency Preferences",
    description: "Default payout currency, payment destination details, and FX display settings.",
    icon: Wallet,
  },
  {
    title: "Notifications",
    description: "In-app alerts, verification updates, task reminders, and announcements.",
    icon: Bell,
  },
  {
    title: "Security & Sessions",
    description: "Password updates, two-factor options, active sessions, and sign-out controls.",
    icon: Lock,
  },
  {
    title: "Privacy & Data",
    description: "Member ID privacy controls, consent records, and account deletion requests.",
    icon: Shield,
  },
  {
    title: "Regional Eligibility",
    description: "Country-specific task availability and supported payout disclosures.",
    icon: Globe,
  },
];

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <header className="border-b border-zinc-900 pb-5">
        <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
          Account Settings
        </h1>
        <p className="text-xs text-zinc-400">
          Manage your profile preferences, payout details, notifications, and account security.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <div
              key={section.title}
              className="flex flex-col justify-between gap-4 rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-6"
            >
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-400">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-white">
                    {section.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {section.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled
                className="w-fit rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-zinc-500"
              >
                Configure (Coming Soon)
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}