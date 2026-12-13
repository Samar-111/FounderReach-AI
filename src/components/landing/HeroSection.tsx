"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles, MapPin, MousePointerClick, CheckCircle2 } from "lucide-react";
import {
  EASE_EDITORIAL,
  MotionButton,
  SPRING_GENTLE,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion";
import { FounderAvatar, MatchRing, StartupMonogram } from "@/components/ui";
import { AnimatedBackground } from "@/components/background";

const DEMO_MATCHES = [
  {
    id: "demo-1",
    name: "Rohan Kulkarni",
    role: "Co-Founder & CTO",
    company: "VectorFlow AI (Demo)",
    industry: "Artificial Intelligence",
    location: "Bengaluru, India",
    score: 94,
    connection: "AI Agents & TypeScript",
    reasons: [
      "Strong overlap in LLM tooling and RAG application projects",
      "Relevant full-stack TypeScript & FastAPI engineering background",
    ],
    emailSubject: "Quick note on VectorFlow's agent evaluation stack",
    emailSnippet:
      "I built an AI-powered web IDE in Next.js and FastAPI, and I'd love to learn how your team approaches agent latency...",
  },
  {
    id: "demo-2",
    name: "Ananya Deshmukh",
    role: "Co-Founder & CEO",
    company: "LedgerPulse (Demo)",
    industry: "Fintech SaaS",
    location: "Mumbai, India",
    score: 89,
    connection: "Backend APIs & PostgreSQL",
    reasons: [
      "Experience designing REST APIs with PostgreSQL & Docker",
      "Interest in high-reliability B2B financial infrastructure",
    ],
    emailSubject: "Interested in LedgerPulse's real-time reconciliation APIs",
    emailSnippet:
      "During my MERN Stack internship I built automated billing webhooks and noticed LedgerPulse's focus on B2B payouts...",
  },
  {
    id: "demo-3",
    name: "Vikramaditya Rao",
    role: "Founder",
    company: "DevTrace Labs (Demo)",
    industry: "Developer Tools",
    location: "Hyderabad, India",
    score: 86,
    connection: "Developer IDE & Cloud",
    reasons: [
      "Built a browser-based coding workspace with live container previews",
      "Alignment with developer productivity & observability tools",
    ],
    emailSubject: "Following DevTrace Labs' work in developer observability",
    emailSnippet:
      "Having built a browser IDE project, I've been thinking a lot about lightweight trace debugging for early-stage teams...",
  },
];

export function HeroSection() {
  const reduced = useReducedMotion();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [userInteracted, setUserInteracted] = useState(false);

  useEffect(() => {
    if (reduced || userInteracted) return;
    const id = setInterval(() => {
      setSelectedIdx((prev) => (prev + 1) % DEMO_MATCHES.length);
    }, 3600);
    return () => clearInterval(id);
  }, [reduced, userInteracted]);

  const activeDemo = DEMO_MATCHES[selectedIdx];

  function scrollToHowItWorks() {
    const el = document.getElementById("how-it-works");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section className="relative -mt-16 flex min-h-[92vh] items-center overflow-hidden px-4 pt-28 pb-18 sm:px-8 sm:pt-32 sm:pb-24">
      <AnimatedBackground variant="hero" />

      <div
        aria-hidden="true"
        className="fr-light-pulse pointer-events-none absolute top-24 left-[6%] h-52 w-72 rounded-full bg-violet-400/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="fr-aurora-2 pointer-events-none absolute right-[8%] bottom-16 h-64 w-80 rounded-full bg-sky-400/25 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-6xl w-full">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <StaggerContainer stagger={0.08} delayChildren={0.04} className="lg:col-span-6">
            <StaggerItem y={10}>
              <div className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3.5 py-1 text-xs font-medium text-zinc-700 shadow-2xs">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                Indian startup founder discovery & cold outreach
              </div>
            </StaggerItem>

            <StaggerItem y={16}>
              <h1 className="font-editorial mt-5 text-4xl font-medium leading-[1.08] tracking-tight text-zinc-900 sm:text-5xl lg:text-[56px]">
                Find the founders worth reaching out to.
              </h1>
            </StaggerItem>

            <StaggerItem y={14}>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-[17px]">
                Your next opportunity might be one thoughtful email away. Discover Indian startup
                founders who align with your skills, understand their journeys, and start
                meaningful conversations.
              </p>
            </StaggerItem>

            <StaggerItem y={12}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/signup">
                  <MotionButton className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-6 py-3.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700">
                    Find your connections
                    <ArrowRight className="h-4 w-4" />
                  </MotionButton>
                </Link>
                <MotionButton
                  type="button"
                  onClick={scrollToHowItWorks}
                  className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-5 py-3.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-stone-50"
                >
                  See how it works
                </MotionButton>
              </div>
            </StaggerItem>

            <StaggerItem y={10}>
              <p className="mt-6 text-xs font-medium text-zinc-500">
                Built for ambitious students, developers, and early-career engineers.
              </p>
            </StaggerItem>
          </StaggerContainer>

          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2, ease: EASE_EDITORIAL }}
            className="lg:col-span-6"
          >
            <div className="fr-gradient-border rounded-[19px] p-[1.5px] shadow-[0_18px_50px_rgba(79,70,229,0.12)]">
              <div className="relative rounded-[17px] bg-white/92 p-4 backdrop-blur-xs sm:p-5">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-stone-200" />
                  <span className="h-2.5 w-2.5 rounded-full bg-stone-200" />
                  <span className="h-2.5 w-2.5 rounded-full bg-stone-200" />
                </div>
                <span className="rounded-md bg-[#FAF9F7] px-2.5 py-0.5 font-mono text-[10px] text-zinc-500">
                  Interactive Product Preview (Demo)
                </span>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200/70 bg-[#FAF9F7] px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-700 text-[10px] font-semibold text-white">
                    AM
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-zinc-900">
                      Aarav Mehta · Demo Profile
                    </div>
                    <div className="text-[11px] text-zinc-500">
                      Python · TypeScript · Next.js · RAG · Backend Internships
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" /> Profile matched
                </span>
              </div>

              <div className="mt-3.5 space-y-2">
                {DEMO_MATCHES.map((item, idx) => {
                  const selected = idx === selectedIdx;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setUserInteracted(true);
                        setSelectedIdx(idx);
                      }}
                      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.35,
                        delay: 0.32 + idx * 0.1,
                        ease: EASE_EDITORIAL,
                      }}
                      className={`relative flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all ${
                        selected
                          ? "border-indigo-300 bg-indigo-50/40 shadow-xs"
                          : "border-stone-200/80 bg-white hover:border-stone-300"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <FounderAvatar name={item.name} size="sm" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-xs font-semibold text-zinc-900">
                              {item.name}
                            </span>
                            <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
                              {item.connection}
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-zinc-500">
                            <StartupMonogram name={item.company} size="xs" />
                            <span className="truncate">
                              {item.role} · {item.company}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <MatchRing score={item.score} size={36} />
                        {selected && (
                          <motion.span
                            layoutId="hero-cursor-indicator"
                            transition={SPRING_GENTLE}
                            className="hidden items-center gap-0.5 text-[10px] font-medium text-indigo-700 sm:inline-flex"
                          >
                            <MousePointerClick className="h-3.5 w-3.5" />
                          </motion.span>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDemo.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
                  className="mt-3.5 rounded-xl border border-stone-200/80 bg-[#FAF9F7] p-3.5"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="inline-flex items-center gap-1 font-semibold text-indigo-700">
                      <Sparkles className="h-3 w-3" /> Why {activeDemo.name} is relevant
                    </span>
                    <span className="inline-flex items-center gap-1 text-zinc-500">
                      <MapPin className="h-3 w-3" /> {activeDemo.location}
                    </span>
                  </div>
                  <ul className="mt-1.5 space-y-0.5 text-[11px] text-zinc-700">
                    {activeDemo.reasons.map((r) => (
                      <li key={r}>• {r}</li>
                    ))}
                  </ul>
                  <div className="mt-2.5 rounded-lg border border-stone-200 bg-white p-2.5 text-[11px]">
                    <div className="font-medium text-zinc-900">
                      Draft subject: {activeDemo.emailSubject}
                    </div>
                    <div className="mt-0.5 line-clamp-1 text-zinc-500">
                      {activeDemo.emailSnippet}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
