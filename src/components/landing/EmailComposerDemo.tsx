"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Sparkles, Copy, Check, Pencil, RotateCcw, Shield } from "lucide-react";
import { EASE_EDITORIAL } from "@/components/motion";

const DEMO_SUBJECT = "Interested in Example AI Startup's work in developer AI";
const DEMO_PARAGRAPHS = [
  "Hi Rohan,",
  "I came across Example AI Startup and noticed how your team is helping developers evaluate LLM workflows in production.",
  "I'm studying Computer Science and recently built an AI-powered web IDE using Next.js, TypeScript, and FastAPI alongside a full-stack internship.",
  "I'd love to hear how you've approached latency at an early stage and explore if there's an opportunity to contribute as a Software Engineer Intern.",
  "Best,\nAarav",
];

const DEMO_FACTS = [
  "Project: AI-powered web IDE",
  "Skills: Next.js, TypeScript, FastAPI",
  "Industry: Artificial Intelligence",
  "Founder: Co-Founder & CTO background",
];

export function EmailComposerDemo() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });

  const [step, setStep] = useState(reduced ? 5 : 0);
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [bodyText, setBodyText] = useState(DEMO_PARAGRAPHS.join("\n\n"));
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (reduced) {
      setStep(5);
      return;
    }
    if (!inView && runId === 0) return;

    setStep(1);
    const timers = [
      setTimeout(() => setStep(2), 350),
      setTimeout(() => setStep(3), 700),
      setTimeout(() => setStep(4), 1100),
      setTimeout(() => setStep(5), 1450),
    ];
    return () => timers.forEach(clearTimeout);
  }, [inView, runId, reduced]);

  async function handleCopy() {
    await navigator.clipboard.writeText(`Subject: ${DEMO_SUBJECT}\n\n${bodyText}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div
      ref={ref}
      className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:p-6"
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#FAF9F7] px-2.5 py-0.5 font-mono text-[10px] font-medium text-zinc-500">
            Safe Draft Demo · No Emails Sent
          </span>
          {step > 0 && step < 4 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-700">
              <Sparkles className="h-3 w-3 animate-pulse" /> Grounding facts...
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(false);
            setBodyText(DEMO_PARAGRAPHS.join("\n\n"));
            setRunId((r) => r + 1);
          }}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-700 hover:underline"
        >
          <RotateCcw className="h-3 w-3" /> Replay
        </button>
      </div>

      <motion.div
        animate={{ opacity: step >= 2 ? 1 : 0.3 }}
        transition={{ duration: 0.25 }}
        className="border-b border-stone-100 pb-2.5"
      >
        <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
          Subject
        </div>
        <div className="mt-0.5 text-xs font-semibold text-zinc-900">{DEMO_SUBJECT}</div>
      </motion.div>

      <div className="mt-3">
        {editing ? (
          <textarea
            rows={7}
            value={bodyText}
            onChange={(e) => setBodyText(e.target.value)}
            className="w-full rounded-xl border border-indigo-200 bg-[#FAF9F7] p-3 text-xs leading-relaxed text-zinc-800 focus:outline-none"
          />
        ) : (
          <div className="space-y-2.5 rounded-xl border border-stone-100 bg-[#FAF9F7] p-3.5 text-xs leading-relaxed text-zinc-800">
            {DEMO_PARAGRAPHS.map((para, idx) => {
              const show = step >= 3 || (step === 2 && idx === 0);
              const isHighlighted = idx === 2;
              return (
                <motion.p
                  key={idx}
                  initial={false}
                  animate={{ opacity: show ? 1 : 0.15, y: show ? 0 : 4 }}
                  transition={{ duration: 0.3, delay: idx * 0.08, ease: EASE_EDITORIAL }}
                  className={`whitespace-pre-line ${
                    isHighlighted && step >= 4
                      ? "rounded-lg bg-indigo-50/90 px-2 py-1 text-indigo-950 ring-1 ring-indigo-200/70"
                      : ""
                  }`}
                >
                  {para}
                </motion.p>
              );
            })}
          </div>
        )}
      </div>

      <motion.div
        animate={{ opacity: step >= 4 ? 1 : 0.3 }}
        transition={{ duration: 0.25 }}
        className="mt-3 flex flex-wrap gap-1.5"
      >
        {DEMO_FACTS.map((fact) => (
          <span
            key={fact}
            className="rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-[10px] font-medium text-zinc-600"
          >
            {fact}
          </span>
        ))}
      </motion.div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
        <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500">
          <Shield className="h-3 w-3 text-indigo-600" />
          Every email is a draft. You review and approve your message before taking action.
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={step < 5}
            onClick={() => setEditing(!editing)}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-stone-50 disabled:opacity-40"
          >
            <Pencil className="h-3 w-3" /> {editing ? "Done" : "Edit"}
          </button>
          <button
            type="button"
            disabled={step < 5}
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
    </div>
  );
}
