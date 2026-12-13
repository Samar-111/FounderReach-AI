"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AnimatedBackground } from "@/components/background";
import { Reveal } from "@/components/motion";

const INDUSTRIES = [
  "AI & Machine Learning",
  "SaaS",
  "Fintech",
  "Healthtech",
  "Developer Tools",
  "B2B Technology",
  "Edtech",
  "Consumer Tech",
  "Climate Tech",
];

export function StartupMarquee() {
  const reduced = useReducedMotion();
  const track = [...INDUSTRIES, ...INDUSTRIES];

  return (
    <section className="relative overflow-hidden border-y border-indigo-100/80 py-11">
      <AnimatedBackground variant="discovery" />
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-8">
        <Reveal y={10}>
          <p className="text-center text-xs font-semibold uppercase tracking-widest text-indigo-900/70">
            Built for people who want to build with India&apos;s next generation of startups.
          </p>
        </Reveal>
      </div>

      <div className="relative z-10 mt-6 overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#eef4ff] to-transparent sm:w-28" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#f0faff] to-transparent sm:w-28" />

        {reduced ? (
          <div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-3 px-4">
            {INDUSTRIES.map((label) => (
              <span
                key={label}
                className="rounded-full border border-indigo-200/70 bg-white/90 px-4 py-1.5 text-xs font-medium text-zinc-800 shadow-2xs"
              >
                {label}
              </span>
            ))}
          </div>
        ) : (
          <motion.div
            className="flex w-max gap-4"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
          >
            {track.map((label, idx) => (
              <span
                key={`${label}-${idx}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-indigo-200/70 bg-white/90 px-5 py-2 text-xs font-medium tracking-tight text-zinc-800 shadow-2xs backdrop-blur-xs"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                {label}
              </span>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
