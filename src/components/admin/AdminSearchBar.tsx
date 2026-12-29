"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";

export default function AdminSearchBar({
  placeholder = "Search @username, Member ID, or User ID...",
  initialValue = "",
}: {
  placeholder?: string;
  initialValue?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(initialValue);

  function applyQuery(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    const trimmed = next.trim();
    if (trimmed) {
      params.set("q", trimmed);
    } else {
      params.delete("q");
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    applyQuery(value);
  }

  function handleClear() {
    setValue("");
    applyQuery("");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-[240px] flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-purple-500/30 bg-[#090214] py-2.5 pl-9 pr-8 text-xs text-white placeholder:text-zinc-500 focus:border-fuchsia-500/60 focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      <button
        type="submit"
        className="rounded-xl bg-fuchsia-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-fuchsia-500"
      >
        Search
      </button>
    </form>
  );
}