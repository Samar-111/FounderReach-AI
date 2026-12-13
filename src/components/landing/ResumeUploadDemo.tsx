"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { FileText, UploadCloud, CheckCircle2, RotateCcw } from "lucide-react";
import { EASE_EDITORIAL } from "@/components/motion";
import { ProfileExtractionDemo } from "./ProfileExtractionDemo";

export function ResumeUploadDemo() {
  const reduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, { once: true, amount: 0.3 });

  const [phase, setPhase] = useState<"idle" | "uploading" | "scanning" | "complete">(
    reduced ? "complete" : "idle"
  );
  const [progress, setProgress] = useState(reduced ? 100 : 0);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (reduced) {
      setPhase("complete");
      setProgress(100);
      return;
    }
    if (!inView && runId === 0) return;

    setPhase("uploading");
    setProgress(15);

    const t1 = setTimeout(() => setProgress(62), 250);
    const t2 = setTimeout(() => setProgress(100), 550);
    const t3 = setTimeout(() => setPhase("scanning"), 750);
    const t4 = setTimeout(() => setPhase("complete"), 1450);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [inView, runId, reduced]);

  return (
    <div
      ref={containerRef}
      className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:p-6"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="rounded-full bg-[#FAF9F7] px-2.5 py-0.5 font-mono text-[10px] font-medium text-zinc-500">
          Safe Demo · Sample Resume
        </span>
        <button
          type="button"
          onClick={() => setRunId((r) => r + 1)}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-700 hover:underline"
        >
          <RotateCcw className="h-3 w-3" /> Replay
        </button>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-dashed border-stone-300 bg-[#FAF9F7] p-4">
        {phase === "scanning" && !reduced && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: "200%" }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-indigo-200/40 to-transparent"
          />
        )}

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white text-indigo-700 shadow-2xs">
              {phase === "idle" ? (
                <UploadCloud className="h-4 w-4" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-zinc-900">
                Aarav_Mehta_Resume.pdf
              </div>
              <div className="text-[11px] text-zinc-500">
                {phase === "uploading"
                  ? `Uploading... ${progress}%`
                  : phase === "scanning"
                  ? "Scanning sections & extracting skills..."
                  : phase === "complete"
                  ? "Parsed locally · 1.2 MB PDF"
                  : "Drop resume PDF or DOCX"}
              </div>
            </div>
          </div>

          {phase === "complete" && (
            <motion.span
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700"
            >
              <CheckCircle2 className="h-3 w-3" /> Profile ready
            </motion.span>
          )}
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-stone-200/80">
          <motion.div
            className="h-full rounded-full bg-indigo-600"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
          />
        </div>
      </div>

      <ProfileExtractionDemo ready={phase === "complete"} />
    </div>
  );
}
