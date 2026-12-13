"use client";

import React from "react";
import { AnimatedBackground } from "./AnimatedBackground";
import type { BackgroundVariant } from "./GradientMesh";

export function GradientSectionBackground({
  variant = "minimal",
  children,
  className = "",
  decorativeDocumentShapes = false,
  decorativeAbstractShapes = false,
}: {
  variant?: BackgroundVariant;
  children: React.ReactNode;
  className?: string;
  decorativeDocumentShapes?: boolean;
  decorativeAbstractShapes?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <AnimatedBackground variant={variant} />

      {decorativeDocumentShapes && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 hidden overflow-hidden md:block"
        >
          <div className="fr-aurora-1 absolute top-10 right-[5%] h-28 w-24 rotate-6 rounded-2xl border border-violet-300/60 bg-white/45 shadow-sm backdrop-blur-xs" />
          <div className="fr-aurora-2 absolute bottom-10 left-[4%] h-24 w-20 -rotate-6 rounded-2xl border border-sky-300/60 bg-white/45 shadow-sm backdrop-blur-xs" />
        </div>
      )}

      {decorativeAbstractShapes && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 hidden overflow-hidden md:block"
        >
          <div className="fr-light-pulse absolute top-12 left-[4%] h-32 w-32 rounded-full border border-indigo-300/50 bg-indigo-100/35 blur-[1px]" />
          <div className="fr-aurora-2 absolute bottom-12 right-[4%] h-36 w-36 rotate-12 rounded-3xl border border-sky-300/50 bg-sky-100/30" />
        </div>
      )}

      <div className="relative z-10">{children}</div>
    </div>
  );
}
