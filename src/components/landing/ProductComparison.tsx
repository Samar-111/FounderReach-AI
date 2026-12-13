"use client";

import React from "react";
import { X, Check } from "lucide-react";
import { GradientSectionBackground } from "@/components/background";
import { Reveal, StaggerContainer, StaggerItem } from "@/components/motion";

const TRADITIONAL = [
  "Randomly selected companies from generic lists",
  "Generic copy-pasted introductions",
  "Little research into the founder's background",
  "No explanation of why you are relevant",
  "Disorganized spreadsheets and forgotten follow-ups",
];

const FOUNDERREACH = [
  "Curated Indian startup & founder database with sources",
  "Relevant founder discovery matched to your skills",
  "Explainable 100-point compatibility breakdown",
  "Context-aware drafts grounded in real projects",
  "Organized outreach pipeline and follow-up reminders",
];

export function ProductComparison() {
  return (
    <section id="why-founderreach" className="scroll-mt-20 border-t border-indigo-100/70">
      <GradientSectionBackground
        variant="tracker"
        decorativeAbstractShapes
        className="px-4 py-20 sm:px-8 sm:py-28"
      >
        <div className="mx-auto max-w-5xl">
        <Reveal y={14}>
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-700">
              Why FounderReach
            </span>
            <h2 className="font-editorial mt-3 text-3xl font-medium text-zinc-900 sm:text-4xl">
              Not another generic email generator.
            </h2>
            <p className="mt-3 text-sm text-zinc-600">
              Built to help you do real research and write honest, relevant introductions—never
              automated spam.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          <Reveal y={16}>
            <div className="h-full rounded-2xl border border-stone-200/90 bg-white/90 p-7 shadow-xs backdrop-blur-xs">
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Traditional cold outreach
              </div>
              <StaggerContainer inView stagger={0.06} className="mt-5 space-y-3.5">
                {TRADITIONAL.map((item) => (
                  <StaggerItem key={item} y={8}>
                    <div className="flex items-start gap-3 text-sm text-zinc-600">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-stone-100 text-zinc-400">
                        <X className="h-3 w-3" />
                      </span>
                      <span>{item}</span>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </div>
          </Reveal>

          <Reveal delay={0.08} y={16}>
            <div className="h-full rounded-2xl border border-indigo-200/90 bg-white/92 p-7 shadow-[0_10px_32px_rgba(67,56,202,0.08)] backdrop-blur-xs">
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                FounderReach AI
              </div>
              <StaggerContainer inView stagger={0.06} className="mt-5 space-y-3.5">
                {FOUNDERREACH.map((item) => (
                  <StaggerItem key={item} y={8}>
                    <div className="flex items-start gap-3 text-sm font-medium text-zinc-900">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-700">
                        <Check className="h-3 w-3" />
                      </span>
                      <span>{item}</span>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </div>
          </Reveal>
        </div>
        </div>
      </GradientSectionBackground>
    </section>
  );
}
