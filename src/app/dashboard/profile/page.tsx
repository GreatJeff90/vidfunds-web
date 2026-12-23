import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Globe,
  Lock,
  Mail,
  MessageSquareCheck,
  ShieldCheck,
  User,
} from "lucide-react";

export const instant = false;

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 border-b border-zinc-900 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            My Profile
          </h1>
          <p className="text-xs text-zinc-400">
            Manage your creator details and view your private account information.
          </p>
        </div>
        <Link
          href="/dashboard/settings"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:border-purple-500/50"
        >
          Edit in Settings
        </Link>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-5 rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-6 lg:col-span-8">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-xl font-extrabold text-white shadow-lg shadow-purple-600/25">
              VF
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Creator Name</h2>
              <p className="text-xs text-zinc-400">@username • Nigeria</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                  <Clock className="h-3 w-3" /> WhatsApp Pending
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-2.5 py-0.5 text-[10px] font-bold text-zinc-300">
                  <ShieldCheck className="h-3 w-3" /> Socials Not Verified
                </span>
              </div>
            </div>
          </div>

          <div className="grid gap-3 border-t border-zinc-800/80 pt-5 sm:grid-cols-2">
            {[
              { label: "Full Name", value: "Populates from vf_profiles", icon: User },
              { label: "Email Address", value: "Private to account owner", icon: Mail },
              { label: "Country / Region", value: "Nigeria", icon: Globe },
              { label: "WhatsApp Number", value: "Pending verification", icon: MessageSquareCheck },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4"
                >
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    <Icon className="h-3.5 w-3.5 text-purple-400" />
                    <span>{item.label}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-zinc-200">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <aside className="space-y-4 rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-6 lg:col-span-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-white">Private Member ID</h2>
              <p className="text-[11px] text-zinc-400">
                Visible only to you &amp; authorized staff
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 font-mono text-sm font-bold text-purple-300">
            VF-00000000
          </div>

          <div className="space-y-2 border-t border-zinc-800/80 pt-4 text-xs text-zinc-400">
            <div className="flex items-center justify-between">
              <span>Approved Tasks</span>
              <span className="font-bold text-white">0</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Lifetime Earned</span>
              <span className="font-bold text-purple-300">0.00 VFP</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Account Status</span>
              <span className="inline-flex items-center gap-1 font-bold text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" /> Active
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}