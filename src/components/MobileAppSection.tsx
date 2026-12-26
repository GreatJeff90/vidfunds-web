"use client";

import Image from "next/image";

function GooglePlayBadge() {
  return (
    <button
      type="button"
      onClick={() => {}}
      aria-label="Get it on Google Play - Coming Soon"
      className="group inline-flex h-12 items-center gap-3 rounded-xl border border-white/25 bg-black/95 px-4 text-left text-white shadow-lg transition hover:border-purple-300/60 hover:bg-zinc-950"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path
          fill="#34A853"
          d="M3.6 2.3 14.3 13 3.6 21.7c-.4-.3-.6-.8-.6-1.4V3.7c0-.6.2-1.1.6-1.4Z"
        />
        <path
          fill="#FBBC05"
          d="M17.8 9.5 14.3 13l3.5 3.5 3.9-2.2c.8-.5.8-1.6 0-2.1l-3.9-2.7Z"
        />
        <path
          fill="#4285F4"
          d="M3.6 21.7 14.3 13l3.5 3.5-13.2 5.6c-.4.2-.8.1-1-.4Z"
        />
        <path
          fill="#EA4335"
          d="M3.6 2.3c.2-.5.6-.6 1-.4l13.2 5.6-3.5 5.5L3.6 2.3Z"
        />
      </svg>
      <span className="leading-tight">
        <span className="block text-[10px] font-medium text-zinc-300">
          Get it on
        </span>
        <span className="block text-sm font-bold tracking-tight text-white">
          Google Play
        </span>
      </span>
    </button>
  );
}

function AppStoreBadge() {
  return (
    <button
      type="button"
      onClick={() => {}}
      aria-label="Download on the App Store - Coming Soon"
      className="group inline-flex h-12 items-center gap-3 rounded-xl border border-white/25 bg-black/95 px-4 text-left text-white shadow-lg transition hover:border-purple-300/60 hover:bg-zinc-950"
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-6 w-6 shrink-0 text-white"
        aria-hidden="true"
      >
        <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
      </svg>
      <span className="leading-tight">
        <span className="block text-[10px] font-medium text-zinc-300">
          Download on the
        </span>
        <span className="block text-sm font-bold tracking-tight text-white">
          App Store
        </span>
      </span>
    </button>
  );
}

export default function MobileAppSection() {
  return (
    <section
      aria-label="VidFunds Mobile App Coming Soon"
      className="bg-[#07020f] py-6 text-white sm:py-8"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-visible rounded-[26px] border border-purple-400/35 bg-gradient-to-r from-[#23074a] via-[#4b108c] to-[#26064f] px-6 py-7 shadow-[0_0_70px_rgba(147,51,234,0.28)] sm:px-10 sm:py-8">
          {/* Decorative flowing purple ribbons */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[26px]">
            <div className="absolute -left-16 top-1/2 h-48 w-96 -translate-y-1/2 rounded-full bg-fuchsia-500/25 blur-3xl" />
            <div className="absolute -bottom-16 -right-24 h-52 w-[28rem] rounded-full bg-purple-400/25 blur-3xl" />
            <svg
              viewBox="0 0 1200 220"
              fill="none"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full opacity-55"
              aria-hidden="true"
            >
              <path
                d="M-40 190C240 110 460 225 780 125C985 60 1110 95 1240 45"
                stroke="url(#vfWave1)"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M-40 215C290 155 540 235 860 155C1030 112 1135 140 1240 105"
                stroke="url(#vfWave2)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient
                  id="vfWave1"
                  x1="0"
                  y1="0"
                  x2="1200"
                  y2="0"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#a855f7" stopOpacity="0.1" />
                  <stop offset="0.5" stopColor="#e879f9" stopOpacity="0.85" />
                  <stop offset="1" stopColor="#c084fc" stopOpacity="0.2" />
                </linearGradient>
                <linearGradient
                  id="vfWave2"
                  x1="0"
                  y1="0"
                  x2="1200"
                  y2="0"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#7e22ce" stopOpacity="0.1" />
                  <stop offset="0.65" stopColor="#f0abfc" stopOpacity="0.65" />
                  <stop offset="1" stopColor="#9333ea" stopOpacity="0.1" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-6 md:flex-row md:items-center md:gap-10">
            {/* Left Phone Image (/mobile.png) */}
            <div className="relative -mt-12 shrink-0 md:-my-12 md:ml-2">
              <Image
                src="/mobile.png"
                alt="VidFunds mobile app preview"
                width={220}
                height={320}
                className="h-auto w-[165px] object-contain drop-shadow-[0_22px_45px_rgba(0,0,0,0.75)] transition-transform duration-300 hover:scale-105 sm:w-[190px]"
              />
            </div>

            {/* Right Copy & Store Buttons */}
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                VidFunds App – Coming Soon!
              </h2>
              <p className="mt-1.5 text-sm text-purple-100/85">
                A faster, smoother experience on your phone.
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                <GooglePlayBadge />
                <AppStoreBadge />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}