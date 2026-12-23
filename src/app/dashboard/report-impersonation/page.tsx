import { ShieldAlert, Upload } from "lucide-react";

export const instant = false;

export default function DashboardReportImpersonationPage() {
  return (
    <div className="space-y-6">
      <header className="border-b border-zinc-900 pb-5">
        <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
          Report Impersonation
        </h1>
        <p className="text-xs text-zinc-400">
          Submit a suspected fake-account complaint for legitimate review. This is separate from paid evidence tasks.
        </p>
      </header>

      <form className="space-y-5 rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Platform
            </label>
            <select
              defaultValue="TikTok"
              className="mt-2 w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
            >
              <option>TikTok</option>
              <option>Instagram</option>
              <option>YouTube</option>
              <option>Facebook</option>
              <option>X (formerly Twitter)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Contact Details
            </label>
            <input
              type="text"
              placeholder="Email or verified WhatsApp"
              className="mt-2 w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Original Account URL
            </label>
            <input
              type="url"
              placeholder="https://..."
              className="mt-2 w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Suspected Fake Account URL
            </label>
            <input
              type="url"
              placeholder="https://..."
              className="mt-2 w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
            Description &amp; Ownership Proof Notes
          </label>
          <textarea
            rows={4}
            placeholder="Describe how the account is impersonating the creator..."
            className="mt-2 w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
          />
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-dashed border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-400">
          <Upload className="h-4 w-4 text-purple-400" />
          <span>Evidence file upload will hook up to storage in the functionality phase.</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
            <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
            False complaints and coordinated mass reporting are prohibited.
          </span>

          <button
            type="button"
            disabled
            className="rounded-2xl bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 px-5 py-3 text-xs font-bold text-white opacity-70"
          >
            Submit Report (Coming Soon)
          </button>
        </div>
      </form>
    </div>
  );
}