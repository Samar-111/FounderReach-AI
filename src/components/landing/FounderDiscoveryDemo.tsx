"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Search, MapPin, Sparkles } from "lucide-react";
import { EASE_EDITORIAL, SPRING_SNAPPY } from "@/components/motion";
import { FounderAvatar, MatchRing, StartupMonogram } from "@/components/ui";

const DEMO_FOUNDERS = [
  {
    id: "d1",
    name: "Rohan Kulkarni",
    designation: "Co-Founder & CTO",
    company: "Example AI Startup",
    industry: "AI & ML",
    location: "Bengaluru",
    score: 94,
    reasons: [
      "Strong interest overlap in AI and LLM applications.",
      "Relevant full-stack development experience.",
      "Shared interest in building developer tools.",
    ],
  },
  {
    id: "d2",
    name: "Meera Nair",
    designation: "Co-Founder & CEO",
    company: "FlowGrid Cloud (Demo)",
    industry: "SaaS",
    location: "Bengaluru",
    score: 89,
    reasons: [
      "Workflow automation experience aligns with SaaS stack.",
      "TypeScript & PostgreSQL skills match core backend.",
    ],
  },
  {
    id: "d3",
    name: "Arjun Sethi",
    designation: "Founder",
    company: "PayLedger APIs (Demo)",
    industry: "Fintech",
    location: "Mumbai",
    score: 85,
    reasons: [
      "Strong REST API & database architecture overlap.",
      "Matches Backend Engineer Intern target role.",
    ],
  },
  {
    id: "d4",
    name: "Karthik Iyer",
    designation: "Co-Founder",
    company: "RuntimeKit (Demo)",
    industry: "Developer Tools",
    location: "Hyderabad",
    score: 91,
    reasons: [
      "Built an AI-powered web IDE project.",
      "Docker & TypeScript engineering overlap.",
    ],
  },
];

const FILTERS = ["All", "AI & ML", "SaaS", "Fintech", "Developer Tools"] as const;
const TARGET_QUERY = "AI & LLM developer tools";

export function FounderDiscoveryDemo() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });

  const [typed, setTyped] = useState(reduced ? TARGET_QUERY : "");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [selectedId, setSelectedId] = useState<string>("d1");

  useEffect(() => {
    if (reduced || !inView) return;
    let i = 0;
    const timer = setInterval(() => {
      i++;
      setTyped(TARGET_QUERY.slice(0, i));
      if (i >= TARGET_QUERY.length) clearInterval(timer);
    }, 35);
    return () => clearInterval(timer);
  }, [inView, reduced]);

  const visible = DEMO_FOUNDERS.filter((f) => filter === "All" || f.industry === filter);
  const activeFounder = visible.find((f) => f.id === selectedId) || visible[0];

  return (
    <div
      ref={ref}
      className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:p-6"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="rounded-full bg-[#FAF9F7] px-2.5 py-0.5 font-mono text-[10px] font-medium text-zinc-500">
          Interactive Demo · Fictional Profiles
        </span>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-indigo-600" />
        <div className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] py-2 pl-9 pr-3 text-xs text-zinc-800">
          {typed || <span className="text-zinc-400">Searching Indian founders...</span>}
          {!reduced && typed.length < TARGET_QUERY.length && (
            <span className="ml-0.5 inline-block h-3.5 w-0.5 animate-pulse bg-indigo-600 align-middle" />
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`relative rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                active ? "text-indigo-800" : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="landing-discovery-filter"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 -z-10 rounded-full border border-indigo-200 bg-indigo-50"
                />
              )}
              {f}
            </button>
          );
        })}
      </div>

      <div className="mt-3.5 space-y-2">
        <AnimatePresence mode="popLayout">
          {visible.slice(0, 3).map((founder, idx) => {
            const isSelected = activeFounder?.id === founder.id;
            return (
              <motion.button
                key={founder.id}
                layout
                type="button"
                onClick={() => setSelectedId(founder.id)}
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25, delay: idx * 0.06, ease: EASE_EDITORIAL }}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all ${
                  isSelected
                    ? "border-indigo-300 bg-indigo-50/40"
                    : "border-stone-200/80 bg-white hover:border-stone-300"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FounderAvatar name={founder.name} size="sm" />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-zinc-900">
                      {founder.name}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-zinc-500">
                      <StartupMonogram name={founder.company} size="xs" />
                      <span className="truncate">
                        {founder.company} · {founder.industry}
                      </span>
                    </div>
                  </div>
                </div>
                <MatchRing score={founder.score} size={36} />
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>

      {activeFounder && (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeFounder.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
            className="mt-3 rounded-xl border border-stone-200/80 bg-[#FAF9F7] p-3.5 text-xs"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 font-semibold text-indigo-700">
                <Sparkles className="h-3 w-3" />
                {activeFounder.score}% Match · {activeFounder.company}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
                <MapPin className="h-3 w-3" /> {activeFounder.location}
              </span>
            </div>
            <ul className="mt-2 space-y-1 text-[11px] text-zinc-700">
              {activeFounder.reasons.map((r) => (
                <li key={r}>• {r}</li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
