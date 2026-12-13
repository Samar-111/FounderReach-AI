"use client";

import React from "react";
import { motion } from "framer-motion";
import { MapPin, ExternalLink, ShieldCheck, Briefcase } from "lucide-react";
import { FounderAvatar, MatchRing, StartupMonogram } from "@/components/ui";
import { AnimatedProgress, StaggerContainer, StaggerItem } from "@/components/motion";

const TIMELINE = [
  { role: "Co-Founder & CTO", org: "Example AI Startup", years: "2023 – Present" },
  { role: "Senior ML Engineer", org: "CloudScale Systems", years: "2020 – 2023" },
  { role: "B.Tech Computer Science", org: "IIT Madras", years: "2016 – 2020" },
];

const COMMON_GROUND = [
  "AI product development",
  "Backend engineering",
  "Full-stack experience",
  "Developer productivity",
];

export function FounderProfileDemo() {
  return (
    <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:p-6">
      <div className="mb-3 flex items-center justify-between">
        <span className="rounded-full bg-[#FAF9F7] px-2.5 py-0.5 font-mono text-[10px] font-medium text-zinc-500">
          Interactive Profile Preview (Demo)
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-medium text-sky-700">
          <ShieldCheck className="h-3 w-3" /> Source verified
        </span>
      </div>

      <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-4">
        <div className="flex items-center gap-3">
          <FounderAvatar name="Rohan Kulkarni" size="md" />
          <div>
            <div className="text-sm font-semibold text-zinc-900">Rohan Kulkarni</div>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-500">
              <StartupMonogram name="Example AI" size="xs" />
              <span>Co-Founder & CTO · Example AI Startup</span>
            </div>
            <div className="mt-1 flex items-center gap-2.5 text-[10px] text-zinc-500">
              <span className="inline-flex items-center gap-0.5">
                <MapPin className="h-2.5 w-2.5" /> Bengaluru, India
              </span>
              <span className="inline-flex items-center gap-0.5 text-indigo-700">
                LinkedIn <ExternalLink className="h-2.5 w-2.5" />
              </span>
              <span className="inline-flex items-center gap-0.5 text-zinc-600">
                Website <ExternalLink className="h-2.5 w-2.5" />
              </span>
            </div>
          </div>
        </div>
        <MatchRing score={94} size={44} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
        <div className="space-y-3 sm:col-span-7">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Professional background
          </div>
          <StaggerContainer inView stagger={0.08} className="space-y-2.5">
            {TIMELINE.map((item) => (
              <StaggerItem key={item.role} y={8}>
                <div className="flex items-start gap-2.5 rounded-xl border border-stone-100 bg-[#FAF9F7] p-2.5">
                  <Briefcase className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-zinc-900">{item.role}</div>
                    <div className="text-[11px] text-zinc-500">
                      {item.org} · {item.years}
                    </div>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>

        <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/35 p-3.5 sm:col-span-5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-indigo-700">
            Your common ground
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {COMMON_GROUND.map((tag, i) => (
              <motion.span
                key={tag}
                initial={{ opacity: 0, scale: 0.92 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.25, delay: i * 0.06 }}
                className="rounded-full border border-indigo-200/80 bg-white px-2 py-0.5 text-[10px] font-medium text-indigo-800"
              >
                {tag}
              </motion.span>
            ))}
          </div>

          <div className="mt-4 space-y-2 text-[10px]">
            <div>
              <div className="flex justify-between text-zinc-600">
                <span>Skills (30%)</span>
                <span className="font-mono font-semibold text-zinc-900">28/30</span>
              </div>
              <AnimatedProgress percent={93} heightClassName="h-1" />
            </div>
            <div>
              <div className="flex justify-between text-zinc-600">
                <span>Domain (25%)</span>
                <span className="font-mono font-semibold text-zinc-900">24/25</span>
              </div>
              <AnimatedProgress percent={96} heightClassName="h-1" delay={0.1} />
            </div>
            <div>
              <div className="flex justify-between text-zinc-600">
                <span>Projects (20%)</span>
                <span className="font-mono font-semibold text-zinc-900">19/20</span>
              </div>
              <AnimatedProgress percent={95} heightClassName="h-1" delay={0.2} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
