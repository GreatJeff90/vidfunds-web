"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  Coins,
  Link2,
  Search,
  Send,
  ShieldCheck,
  Upload,
  UserPlus,
  Video,
  Wallet,
} from "lucide-react";

const workflowSteps = [
  { step: "01", title: "Register", icon: UserPlus },
  { step: "02", title: "Verify Account", icon: ShieldCheck },
  { step: "03", title: "Connect Socials", icon: Link2 },
  { step: "04", title: "Find & Grab Task", icon: Search },
  { step: "05", title: "Create & Publish", icon: Video },
  { step: "06", title: "Submit Link", icon: Send },
  { step: "07", title: "Get Approved", icon: CheckCircle2 },
  { step: "08", title: "Earn & Redeem VFP", icon: Wallet },
];

const testimonials = [
  {
    quote:
      "VidFunds has made organizing my short-form reaction videos straightforward. Having a clear 1 VFP = ₦50 reference rate and seeing approved tasks move into my wallet gives me real clarity.",
    name: "Chidinma Okafor",
    username: "@chidinmacreates",
    role: "TikTok & Instagram Creator • Nigeria",
  },
  {
    quote:
      "The 2-hour reservation timer keeps task slots fair so active campaigns don't sit locked up. Once my YouTube and X profiles were verified, grabbing assignments and tracking reviews fit right into my workflow.",
    name: "David Mensah",
    username: "@davidmensah_yt",
    role: "YouTube & X Creator • Approved Market",
  },
  {
    quote:
      "I appreciate that VidFunds never asks for social media passwords and keeps every point in an auditable ledger. Knowing the task requirements upfront helps me plan my content.",
    name: "Amina Bello",
    username: "@aminabello_ng",
    role: "Original Video Creator • Nigeria",
  },
];

export default function WorkflowAndTestimonials() {
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? testimonials.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === testimonials.length - 1 ? 0 : prev + 1
    );
  };

  const current = testimonials[activeIndex];

  return (
    <section
      aria-label="Creator workflow and stories"
      className="relative overflow-hidden bg-black py-20 lg:py-28"
    >
      {/* Subtle Ambient Purple Glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[480px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/10 blur-[160px]" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* TOP BLOCK: Workflow Grid */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45 }}
          className="text-center"
        >
          <h2 className="mx-auto max-w-xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
            From sign-up to{" "}
            <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
              VidFunds
            </span>{" "}
            rewards
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-xs leading-relaxed text-zinc-400 sm:text-sm">
            Register → Verify Account → Connect Social Media → Find Video Tasks →
            Grab Task → Create &amp; Publish Video → Submit Link → Receive
            Approval → Earn VFP → Withdraw.
          </p>

          <div className="mt-12 grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-4">
            {workflowSteps.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="group flex items-center justify-center gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-950/90 px-4 py-6 transition-all hover:border-purple-500/40 hover:bg-zinc-900/80"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500/15 to-indigo-600/15 text-purple-400 transition-all group-hover:from-purple-500 group-hover:via-violet-600 group-hover:to-indigo-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-purple-500/25">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="text-left">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-purple-400">
                      Step {item.step}
                    </span>
                    <span className="text-sm font-bold text-zinc-200 group-hover:text-white">
                      {item.title}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* BOTTOM BLOCK: Creator Testimonial Split Card */}
        <div className="mt-24 lg:mt-32">
          {/* Headline aligned above right content on desktop */}
          <div className="grid lg:grid-cols-12">
            <div className="lg:col-span-5" />
            <div className="lg:col-span-7">
              <h2 className="max-w-lg text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
                Join creators turning videos into{" "}
                <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
                  verified rewards
                </span>
              </h2>
            </div>
          </div>

          {/* Card with Overlapping verified.png Phone Mockup on Left + Quote & Controls on Right */}
          <div className="relative mt-8 rounded-3xl border border-zinc-800/80 bg-zinc-950/90 p-6 sm:p-10 lg:mt-6 lg:py-10 lg:pl-10 lg:pr-12">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              {/* Left Visual: /verified.png */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.5 }}
                className="relative flex justify-center lg:col-span-5 lg:justify-start"
              >
                <div className="pointer-events-none absolute inset-0 m-auto h-56 w-56 rounded-full bg-purple-600/20 blur-3xl" />
                <Image
                  src="/verified.png"
                  alt="Verified VidFunds creator profile showing VFP balance and approved video tasks"
                  width={480}
                  height={720}
                  className="relative z-10 h-auto w-60 select-none object-contain drop-shadow-[0_24px_48px_rgba(139,92,246,0.28)] sm:w-68 lg:-my-20 lg:w-72"
                />
              </motion.div>

              {/* Right Quote + Author + Prev/Next Buttons */}
              <div className="flex flex-col justify-between lg:col-span-7" aria-live="polite">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.username}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                  >
                    <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                      &ldquo;{current.quote}&rdquo;
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-base font-extrabold text-white">
                            {current.name}
                          </p>
                          <span className="text-xs font-medium text-purple-400">
                            {current.username}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-zinc-400">
                          {current.role}
                        </p>
                      </div>

                      {/* Circular Prev / Next Arrow Buttons + Step Indicator */}
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-medium text-zinc-500">
                          {activeIndex + 1} / {testimonials.length}
                        </span>
                        <button
                          type="button"
                          onClick={handlePrev}
                          aria-label="Previous creator story"
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-zinc-300 transition-all hover:border-purple-500/50 hover:bg-zinc-800 hover:text-white"
                        >
                          <ArrowLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={handleNext}
                          aria-label="Next creator story"
                          className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30 transition-all hover:brightness-110"
                        >
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}