"use client";

import React from "react";
import { motion } from "framer-motion";
import { FileText, Sparkles, Database, UserCheck, Mail, Kanban } from "lucide-react";
import { GradientSectionBackground } from "@/components/background";
import { HoverCard, Reveal, StaggerContainer, StaggerItem } from "@/components/motion";

export function FeatureShowcase() {
  return (
    <section id="features" className="scroll-mt-20 border-t border-stone-200/80">
      <GradientSectionBackground
        variant="minimal"
        decorativeAbstractShapes
        className="px-4 py-20 sm:px-8 sm:py-28"
      >
        <div className="mx-auto max-w-6xl">
        <Reveal y={14}>
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-700">
              Platform capabilities
            </span>
            <h2 className="font-editorial mt-3 text-3xl font-medium text-zinc-900 sm:text-4xl">
              Everything you need to make the first move.
            </h2>
          </div>
        </Reveal>

        <StaggerContainer
          inView
          stagger={0.06}
          className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          <StaggerItem>
            <HoverCard className="flex h-full flex-col justify-between rounded-2xl border border-indigo-100/80 bg-white/88 p-6 shadow-xs backdrop-blur-xs transition-shadow hover:border-indigo-200 hover:shadow-md">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                  <FileText className="h-4 w-4 text-indigo-700" />
                  Resume intelligence
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
                  Extract experience, skills, education, and interests locally from PDF or DOCX
                  files.
                </p>
              </div>
              <div className="mt-5 rounded-xl border border-stone-200/80 bg-white p-3.5 text-[11px] space-y-2">
                <div className="flex items-center justify-between text-zinc-500">
                  <span>Extracted Entities</span>
                  <span className="font-mono text-emerald-700">Local PDF</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {["Python", "Next.js", "FastAPI", "RAG"].map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </HoverCard>
          </StaggerItem>

          <StaggerItem>
            <HoverCard className="flex h-full flex-col justify-between rounded-2xl border border-indigo-100/80 bg-white/88 p-6 shadow-xs backdrop-blur-xs transition-shadow hover:border-indigo-200 hover:shadow-md">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                  <Sparkles className="h-4 w-4 text-indigo-700" />
                  Smart founder matching
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
                  Explainable compatibility ranking across skills, domain, projects, role, and
                  location.
                </p>
              </div>
              <div className="mt-5 rounded-xl border border-stone-200/80 bg-white p-3.5 text-[11px] space-y-2">
                {[
                  { label: "Skills (30%)", w: "90%" },
                  { label: "Domain (25%)", w: "86%" },
                  { label: "Projects (20%)", w: "82%" },
                ].map((bar) => (
                  <div key={bar.label}>
                    <div className="flex justify-between text-[10px] text-zinc-500">
                      <span>{bar.label}</span>
                      <span>{bar.w}</span>
                    </div>
                    <div className="mt-1 h-1 w-full rounded-full bg-stone-100">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: bar.w }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="h-full rounded-full bg-indigo-600"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </HoverCard>
          </StaggerItem>

          <StaggerItem>
            <HoverCard className="flex h-full flex-col justify-between rounded-2xl border border-indigo-100/80 bg-white/88 p-6 shadow-xs backdrop-blur-xs transition-shadow hover:border-indigo-200 hover:shadow-md">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                  <Database className="h-4 w-4 text-indigo-700" />
                  Curated startup database
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
                  Discover Indian startups across AI/ML, SaaS, Fintech, DevTools, and Climate
                  Tech.
                </p>
              </div>
              <div className="mt-5 rounded-xl border border-stone-200/80 bg-white p-3 text-[11px] space-y-2">
                {[
                  { name: "AI & ML Startups", tag: "Bengaluru" },
                  { name: "B2B SaaS & DevTools", tag: "Gurugram" },
                  { name: "Fintech & Healthtech", tag: "Mumbai" },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center justify-between rounded-lg bg-[#FAF9F7] px-2.5 py-1.5"
                  >
                    <span className="font-medium text-zinc-800">{row.name}</span>
                    <span className="text-[10px] text-zinc-500">{row.tag}</span>
                  </div>
                ))}
              </div>
            </HoverCard>
          </StaggerItem>

          <StaggerItem>
            <HoverCard className="flex h-full flex-col justify-between rounded-2xl border border-indigo-100/80 bg-white/88 p-6 shadow-xs backdrop-blur-xs transition-shadow hover:border-indigo-200 hover:shadow-md">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                  <UserCheck className="h-4 w-4 text-indigo-700" />
                  Founder profiles
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
                  Understand professional backgrounds, company journeys, and transparent source
                  links.
                </p>
              </div>
              <div className="mt-5 rounded-xl border border-stone-200/80 bg-white p-3.5 text-[11px]">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-50 font-semibold text-indigo-700">
                    RK
                  </div>
                  <div>
                    <div className="font-semibold text-zinc-900">Co-Founder & CTO</div>
                    <div className="text-[10px] text-zinc-500">Public bio & LinkedIn sourced</div>
                  </div>
                </div>
                <div className="mt-2.5 flex gap-1.5">
                  <span className="rounded bg-sky-50 px-2 py-0.5 text-[10px] text-sky-700">
                    Publicly listed
                  </span>
                  <span className="rounded bg-stone-100 px-2 py-0.5 text-[10px] text-zinc-600">
                    MX Checked
                  </span>
                </div>
              </div>
            </HoverCard>
          </StaggerItem>

          <StaggerItem>
            <HoverCard className="flex h-full flex-col justify-between rounded-2xl border border-indigo-100/80 bg-white/88 p-6 shadow-xs backdrop-blur-xs transition-shadow hover:border-indigo-200 hover:shadow-md">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                  <Mail className="h-4 w-4 text-indigo-700" />
                  Personalized outreach
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
                  Draft thoughtful, 80–130 word introductions grounded strictly in real shared
                  facts.
                </p>
              </div>
              <div className="mt-5 rounded-xl border border-stone-200/80 bg-white p-3.5 text-[11px] space-y-2">
                <div className="font-medium text-zinc-800">Tone: Professional · Friendly · Direct</div>
                <div className="rounded-lg bg-indigo-50/80 px-2.5 py-1.5 text-[10px] text-indigo-900">
                  &ldquo;My work on an AI-powered web IDE aligns with your developer tooling...&rdquo;
                </div>
              </div>
            </HoverCard>
          </StaggerItem>

          <StaggerItem>
            <HoverCard className="flex h-full flex-col justify-between rounded-2xl border border-indigo-100/80 bg-white/88 p-6 shadow-xs backdrop-blur-xs transition-shadow hover:border-indigo-200 hover:shadow-md">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                  <Kanban className="h-4 w-4 text-indigo-700" />
                  Outreach tracking
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
                  Organize drafts, reviews, manual sends, replies, and follow-up dates in one
                  place.
                </p>
              </div>
              <div className="mt-5 rounded-xl border border-stone-200/80 bg-white p-3.5 text-[11px]">
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] text-zinc-700">
                    Draft
                  </span>
                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] text-indigo-700">
                    Reviewed
                  </span>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] text-blue-700">
                    Contacted
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] text-emerald-700">
                    Replied
                  </span>
                </div>
              </div>
            </HoverCard>
          </StaggerItem>
        </StaggerContainer>
        </div>
      </GradientSectionBackground>
    </section>
  );
}
