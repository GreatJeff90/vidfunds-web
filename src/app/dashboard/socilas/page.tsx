import Link from "next/link";
import { ArrowRight, Link2, ShieldAlert } from "lucide-react";

export const instant = false;

const platforms = [
  { name: "TikTok", handle: "Not connected", status: "Not Connected" },
  { name: "Instagram", handle: "Not connected", status: "Not Connected" },
  { name: "YouTube", handle: "Not connected", status: "Not Connected" },
  { name: "Facebook", handle: "Not connected", status: "Not Connected" },
  { name: "X (formerly Twitter)", handle: "Not connected", status: "Not Connected" },
];

export default function SocialsPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 border-b border-zinc-900 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            My Platforms (5)
          </h1>
          <p className="text-xs text-zinc-400">
            Connect and verify each social account independently. VidFunds never asks for your passwords.
          </p>
        </div>
        <Link
          href="/dashboard/verify-whatsapp"
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-500/20"
        >
          <span>Verify WhatsApp First</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </header>

      <div className="flex items-start gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 text-xs text-zinc-300">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-purple-400" />
        <p>
          You only need <strong>one verified platform</strong> to start accepting eligible video tasks on that platform. Each platform is verified separately.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {platforms.map((platform) => (
          <div
            key={platform.name}
            className="flex flex-col justify-between gap-5 rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-6 transition hover:border-purple-500/35"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white">{platform.name}</h2>
                <p className="mt-1 text-xs text-zinc-400">{platform.handle}</p>
              </div>
              <span className="rounded-full bg-zinc-800 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                {platform.status}
              </span>
            </div>

            <button
              type="button"
              disabled
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-xs font-bold text-zinc-400 opacity-75"
            >
              <Link2 className="h-3.5 w-3.5 text-purple-400" />
              <span>Connect {platform.name.split(" ")[0]}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}