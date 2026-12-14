"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Coins,
  Link2,
  Search,
  Send,
  ShieldCheck,
  UserPlus,
  Video,
  Wallet,
} from "lucide-react";

const workflowSteps = [
  { step: "01", title: "Register", icon: UserPlus },
  { step: "02", title: "Verify Account", icon: ShieldCheck },
  { step: "03", title: "Connect Socials", icon: Link2 },
  { step: "04", title: "Find Tasks", icon: Search },
  { step: "05", title: "Create Videos", icon: Video },
  { step: "06", title: "Submit Work", icon: Send },
  { step: "07", title: "Earn Coins", icon: Coins },
  { step: "08", title: "Withdraw", icon: Wallet },
];

const testimonials = [
  {
    quote:
      "Overall, VidFunds has made monetizing my short-form reaction videos straightforward. Having a clear 1 VFC = ₦50 reference rate and seeing my approved tasks move directly into my wallet gives me real confidence.",
    name: "Chidinma Okafor",
    role: "TikTok & Instagram Creator • Nigeria",
    memberId: "VF-00001892",
    accentBg: "from-blue-600 to-slate-900",
    initials: "CO",
  },
  {
    quote:
      "The 2-hour reservation timer keeps task slots fair so campaigns don't get hoarded. Once my YouTube and Facebook profiles were verified, grabbing assignments and tracking pending reviews became part of my daily routine.",
    name: "David Mensah",
    role: "YouTube & Facebook Creator • Ghana",
    memberId: "VF-00002410",
    accentBg: "from-slate-900 to-blue-800",
    initials: "DM",
  },
  {
    quote:
      "I appreciate that VidFunds never asks for social media passwords and tracks every coin in a transparent ledger. Knowing exactly what each video pays before I hit record helps me plan my content schedule.",
    name: "Amina Bello",
    role: "Original Video Creator • Nigeria",
    memberId: "VF-00003107",
    accentBg: "from-blue-700 to-slate-950",
    initials: "AB",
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
    <section className="bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* TOP BLOCK: 8-Step Workflow Grid (mirrors 4x2 logo grid in reference) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45 }}
          className="text-center"
        >
          <h2 className="mx-auto max-w-xl text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            8 simple steps from sign-up to{" "}
            <span className="text-blue-600">VidFunds</span> payout
          </h2>
          <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-slate-500 sm:text-sm">
            Create original or reaction videos across TikTok, Facebook,
            Instagram, and YouTube and earn VFC for approved work.
          </p>

          <div className="mt-12 grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-4">
            {workflowSteps.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="group flex items-center justify-center gap-3 rounded-2xl bg-slate-50/90 px-4 py-6 ring-1 ring-slate-100 transition-all hover:bg-blue-50/50 hover:ring-blue-200"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-xs transition-colors group-hover:bg-blue-600 group-hover:text-white">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="text-left">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-blue-600">
                      Step {item.step}
                    </span>
                    <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900">
                      {item.title}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* BOTTOM BLOCK: Creator Testimonial Split Card (mirrors reference bottom layout) */}
        <div className="mt-24 lg:mt-32">
          {/* Headline aligned above right content on desktop */}
          <div className="grid lg:grid-cols-12">
            <div className="lg:col-span-5" />
            <div className="lg:col-span-7">
              <h2 className="max-w-lg text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
                Join creators turning videos into{" "}
                <span className="text-blue-600">verified rewards</span>
              </h2>
            </div>
          </div>

          {/* Card with Overlapping Visual on Left + Quote & Controls on Right */}
          <div className="relative mt-8 rounded-3xl bg-slate-50/95 p-6 ring-1 ring-slate-200/70 sm:p-10 lg:mt-6 lg:py-10 lg:pl-10 lg:pr-12">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              {/* Left Visual / Creator Badge Card overlapping top edge on desktop */}
              <div className="flex justify-center lg:col-span-5 lg:justify-start">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.memberId}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.25 }}
                    className={`relative flex h-64 w-64 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br ${current.accentBg} p-6 text-white shadow-2xl shadow-slate-900/20 sm:h-72 sm:w-72 lg:-mt-28`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold backdrop-blur-xs">
                        Verified Creator
                      </span>
                      <CheckCircle2 className="h-5 w-5 text-blue-300" />
                    </div>

                    <div className="my-auto flex flex-col items-center text-center">
                      <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-white/30 bg-white/10 text-2xl font-extrabold tracking-tight">
                        {current.initials}
                      </div>
                      <p className="mt-3 font-mono text-xs text-blue-200">
                        {current.memberId}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/15 pt-3 text-[11px] text-slate-200">
                      <span>1 VFC = ₦50 Ref</span>
                      <span className="font-semibold text-emerald-300">
                        Active Wallet
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right Quote + Author + Prev/Next Buttons */}
              <div className="flex flex-col justify-between lg:col-span-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.memberId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                  >
                    <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                      &ldquo;{current.quote}&rdquo;
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-base font-extrabold text-slate-900">
                          {current.name}
                        </p>
                        <p className="text-xs font-medium text-slate-500">
                          {current.role}
                        </p>
                      </div>

                      {/* Circular Prev / Next Arrow Buttons (matching reference) */}
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={handlePrev}
                          aria-label="Previous creator story"
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-all hover:border-slate-300 hover:bg-slate-100"
                        >
                          <ArrowLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={handleNext}
                          aria-label="Next creator story"
                          className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white shadow-md shadow-blue-600/25 transition-all hover:bg-blue-700"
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