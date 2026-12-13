"use client";

import React from "react";
import type { BackgroundVariant } from "./GradientMesh";

const BEAM_COLORS: Record<BackgroundVariant, { primary: string; secondary: string; beam: string }> = {
  hero: {
    primary: "radial-gradient(circle, rgba(139, 92, 246, 0.36) 0%, rgba(99, 102, 241, 0.14) 50%, transparent 74%)",
    secondary: "radial-gradient(circle, rgba(56, 189, 248, 0.34) 0%, rgba(59, 130, 246, 0.12) 52%, transparent 74%)",
    beam: "conic-gradient(from 160deg at 50% 0%, transparent 0deg, rgba(139, 92, 246, 0.24) 24deg, rgba(56, 189, 248, 0.22) 48deg, transparent 78deg, transparent 360deg)",
  },
  discovery: {
    primary: "radial-gradient(circle, rgba(59, 130, 246, 0.34) 0%, rgba(56, 189, 248, 0.14) 52%, transparent 75%)",
    secondary: "radial-gradient(circle, rgba(99, 102, 241, 0.30) 0%, transparent 72%)",
    beam: "conic-gradient(from 140deg at 55% 0%, transparent 0deg, rgba(59, 130, 246, 0.24) 28deg, rgba(34, 211, 238, 0.22) 52deg, transparent 84deg, transparent 360deg)",
  },
  profile: {
    primary: "radial-gradient(circle, rgba(168, 85, 247, 0.34) 0%, rgba(56, 189, 248, 0.14) 55%, transparent 76%)",
    secondary: "radial-gradient(circle, rgba(56, 189, 248, 0.30) 0%, transparent 72%)",
    beam: "conic-gradient(from 155deg at 45% 0%, transparent 0deg, rgba(168, 85, 247, 0.20) 24deg, rgba(56, 189, 248, 0.20) 50deg, transparent 82deg, transparent 360deg)",
  },
  email: {
    primary: "radial-gradient(circle, rgba(167, 139, 250, 0.36) 0%, rgba(139, 92, 246, 0.14) 54%, transparent 76%)",
    secondary: "radial-gradient(circle, rgba(196, 181, 253, 0.32) 0%, transparent 72%)",
    beam: "conic-gradient(from 150deg at 50% 0%, transparent 0deg, rgba(167, 139, 250, 0.24) 28deg, rgba(99, 102, 241, 0.20) 54deg, transparent 84deg, transparent 360deg)",
  },
  dashboard: {
    primary: "radial-gradient(circle, rgba(129, 140, 248, 0.32) 0%, rgba(56, 189, 248, 0.12) 54%, transparent 76%)",
    secondary: "radial-gradient(circle, rgba(59, 130, 246, 0.28) 0%, transparent 74%)",
    beam: "conic-gradient(from 155deg at 50% 0%, transparent 0deg, rgba(129, 140, 248, 0.20) 26deg, rgba(56, 189, 248, 0.18) 52deg, transparent 84deg, transparent 360deg)",
  },
  tracker: {
    primary: "radial-gradient(circle, rgba(79, 70, 229, 0.32) 0%, rgba(59, 130, 246, 0.14) 54%, transparent 76%)",
    secondary: "radial-gradient(circle, rgba(147, 51, 234, 0.26) 0%, transparent 72%)",
    beam: "conic-gradient(from 150deg at 50% 0%, transparent 0deg, rgba(79, 70, 229, 0.20) 26deg, rgba(59, 130, 246, 0.18) 50deg, transparent 80deg, transparent 360deg)",
  },
  minimal: {
    primary: "radial-gradient(circle, rgba(165, 180, 252, 0.30) 0%, transparent 74%)",
    secondary: "radial-gradient(circle, rgba(103, 232, 249, 0.26) 0%, transparent 74%)",
    beam: "conic-gradient(from 155deg at 50% 0%, transparent 0deg, rgba(129, 140, 248, 0.16) 28deg, rgba(56, 189, 248, 0.16) 52deg, transparent 82deg, transparent 360deg)",
  },
  cta: {
    primary: "radial-gradient(circle, rgba(139, 92, 246, 0.44) 0%, rgba(99, 102, 241, 0.18) 54%, transparent 76%)",
    secondary: "radial-gradient(circle, rgba(56, 189, 248, 0.40) 0%, transparent 74%)",
    beam: "conic-gradient(from 155deg at 50% 0%, transparent 0deg, rgba(139, 92, 246, 0.28) 28deg, rgba(56, 189, 248, 0.28) 56deg, transparent 90deg, transparent 360deg)",
  },
};

export function AmbientGlow({
  variant = "hero",
  position = "center",
  className = "",
}: {
  variant?: BackgroundVariant;
  position?: "left" | "right" | "center" | "top";
  className?: string;
}) {
  const colors = BEAM_COLORS[variant];
  const posClass =
    position === "left"
      ? "-top-12 -left-16"
      : position === "right"
      ? "top-4 -right-16"
      : position === "top"
      ? "-top-24 left-1/2 -translate-x-1/2"
      : "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2";

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div
        className={`fr-light-pulse absolute h-[420px] w-[420px] rounded-full blur-3xl sm:h-[540px] sm:w-[540px] ${posClass}`}
        style={{ background: position === "right" ? colors.secondary : colors.primary }}
      />

      <div
        className="fr-beam-sweep absolute -top-24 left-1/2 h-[520px] w-[130%] -translate-x-1/2 blur-2xl mix-blend-multiply"
        style={{ background: colors.beam, transformOrigin: "50% 0%" }}
      />
    </div>
  );
}
