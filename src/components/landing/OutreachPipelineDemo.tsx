"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Calendar, Clock } from "lucide-react";
import { AnimatedBackground } from "@/components/background";
import { Reveal, SPRING_GENTLE } from "@/components/motion";
import { FounderAvatar, StartupMonogram } from "@/components/ui";

const STAGES = ["Draft", "Reviewed", "Contacted", "Replied", "Follow-up"] as const;

const TIMELINE = [
  "Draft generated from verified project & skill overlap",
  "Reviewed subject and highlighted personal line",
  "Marked as contacted manually after sending via own mail client",
  "Scheduled 7-day polite follow-up reminder",
];

export function OutreachPipelineDemo() {
  const reduced = useReducedMotion();
  const [stageIdx, setStageIdx] = useState(1);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (reduced || manual) return;
    const id = setInterval(() => {
      setStageIdx((prev) => (prev + 1) % STAGES.length);
    }, 2400);
    return () => clearInterval(id);
  }, [reduced, manual]);

  return (
    <section className="relative overflow-hidden border-t border-indigo-100/70 px-4 py-20 sm:px-8 sm:py-24">
      <AnimatedBackground variant="discovery" />
      <div className="relative z-10 mx-auto max-w-6xl">
        <Reveal y={14}>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-700">
                Outreach tracking · Product Demonstration
              </span>
              <h2 className="font-editorial mt-2 text-3xl font-medium text-zinc-900 sm:text-4xl">
                Every conversation, thoughtfully organized.
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {STAGES.map((st, idx) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setManual(true);
                    setStageIdx(idx);
                  }}
                  className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                    stageIdx === idx
                      ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                      : "border-stone-200 bg-[#FAF9F7] text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  Move to: {st}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08} y={16}>
          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {STAGES.map((stage, idx) => {
              const hasActiveCard = idx === stageIdx;
              return (
                <div
                  key={stage}
                  className="flex min-h-[168px] flex-col rounded-2xl border border-indigo-100/90 bg-white/86 p-3 backdrop-blur-xs"
                >
                  <div className="mb-2.5 flex items-center justify-between px-1">
                    <span className="text-xs font-semibold text-zinc-800">{stage}</span>
                    <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] text-zinc-500">
                      {hasActiveCard ? 1 : 0}
                    </span>
                  </div>

                  {hasActiveCard ? (
                    <motion.div
                      layoutId="landing-pipeline-demo-card"
                      transition={SPRING_GENTLE}
                      className="rounded-xl border border-indigo-200/90 bg-white p-3.5 shadow-sm"
                    >
                      <div className="flex items-center gap-2">
                        <FounderAvatar name="Rohan Kulkarni" size="sm" />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-zinc-900">
                            Rohan Kulkarni
                          </div>
                          <div className="flex items-center gap-1 text-[10px] text-zinc-500">
                            <StartupMonogram name="Example AI" size="xs" />
                            <span className="truncate">Example AI (Demo)</span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between text-[10px] text-zinc-500">
                        <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-medium text-indigo-700">
                          {stage}
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <Calendar className="h-2.5 w-2.5" /> +7d
                        </span>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-stone-200 text-[11px] text-zinc-400">
                      Click &ldquo;Move to: {stage}&rdquo;
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-2xl border border-indigo-100/90 bg-white/88 p-4 backdrop-blur-xs">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              <Clock className="h-3.5 w-3.5" /> Demo activity timeline
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {TIMELINE.map((step, i) => (
                <div
                  key={step}
                  className={`rounded-xl border p-2.5 text-[11px] transition-colors ${
                    i <= stageIdx
                      ? "border-indigo-200/70 bg-white text-zinc-800"
                      : "border-stone-200/50 bg-transparent text-zinc-400"
                  }`}
                >
                  <span className="font-mono text-[10px] text-indigo-700">0{i + 1} · </span>
                  {step}
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
