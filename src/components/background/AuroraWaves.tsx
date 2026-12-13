"use client";

import React from "react";
import type { BackgroundVariant } from "./GradientMesh";

interface AuroraPalette {
  ribbon1: string;
  ribbon2: string;
  ribbon3: string;
  waveH: string;
  waveDiag: string;
  opacityClass: string;
}

const AURORA_THEMES: Record<BackgroundVariant, AuroraPalette> = {
  hero: {
    ribbon1:
      "linear-gradient(110deg, rgba(139, 92, 246, 0.52), rgba(99, 102, 241, 0.42), rgba(56, 189, 248, 0.34), transparent 78%)",
    ribbon2:
      "linear-gradient(245deg, rgba(59, 130, 246, 0.48), rgba(56, 189, 248, 0.42), rgba(167, 139, 250, 0.32), transparent 78%)",
    ribbon3:
      "linear-gradient(90deg, rgba(196, 181, 253, 0.46), rgba(96, 165, 250, 0.44), rgba(103, 232, 249, 0.38))",
    waveH:
      "linear-gradient(90deg, transparent 0%, rgba(99, 102, 241, 0.30) 32%, rgba(56, 189, 248, 0.38) 55%, rgba(167, 139, 250, 0.28) 76%, transparent 100%)",
    waveDiag:
      "linear-gradient(125deg, transparent 5%, rgba(139, 92, 246, 0.30) 40%, rgba(59, 130, 246, 0.34) 62%, transparent 92%)",
    opacityClass: "opacity-95",
  },
  discovery: {
    ribbon1:
      "linear-gradient(115deg, rgba(59, 130, 246, 0.48), rgba(34, 211, 238, 0.38), transparent 78%)",
    ribbon2:
      "linear-gradient(240deg, rgba(99, 102, 241, 0.46), rgba(56, 189, 248, 0.40), transparent 78%)",
    ribbon3:
      "linear-gradient(90deg, rgba(147, 197, 253, 0.42), rgba(165, 180, 252, 0.42), rgba(103, 232, 249, 0.38))",
    waveH:
      "linear-gradient(90deg, transparent 0%, rgba(59, 130, 246, 0.36) 35%, rgba(34, 211, 238, 0.40) 58%, transparent 100%)",
    waveDiag:
      "linear-gradient(130deg, transparent 8%, rgba(79, 70, 229, 0.30) 46%, rgba(56, 189, 248, 0.32) 70%, transparent 94%)",
    opacityClass: "opacity-90",
  },
  profile: {
    ribbon1:
      "linear-gradient(115deg, rgba(168, 85, 247, 0.42), rgba(196, 181, 253, 0.38), transparent 78%)",
    ribbon2:
      "linear-gradient(240deg, rgba(34, 211, 238, 0.40), rgba(129, 140, 248, 0.36), transparent 78%)",
    ribbon3:
      "linear-gradient(90deg, rgba(216, 180, 254, 0.40), rgba(165, 243, 252, 0.38), rgba(199, 210, 254, 0.36))",
    waveH:
      "linear-gradient(90deg, transparent 0%, rgba(168, 85, 247, 0.26) 38%, rgba(56, 189, 248, 0.32) 64%, transparent 100%)",
    waveDiag:
      "linear-gradient(125deg, transparent 10%, rgba(139, 92, 246, 0.28) 50%, rgba(103, 232, 249, 0.28) 72%, transparent 94%)",
    opacityClass: "opacity-85",
  },
  email: {
    ribbon1:
      "linear-gradient(115deg, rgba(139, 92, 246, 0.46), rgba(192, 132, 252, 0.38), transparent 78%)",
    ribbon2:
      "linear-gradient(245deg, rgba(99, 102, 241, 0.42), rgba(167, 139, 250, 0.40), transparent 78%)",
    ribbon3:
      "linear-gradient(90deg, rgba(221, 214, 254, 0.48), rgba(199, 210, 254, 0.42), rgba(233, 213, 255, 0.42))",
    waveH:
      "linear-gradient(90deg, transparent 0%, rgba(139, 92, 246, 0.30) 35%, rgba(168, 85, 247, 0.28) 60%, transparent 100%)",
    waveDiag:
      "linear-gradient(130deg, transparent 10%, rgba(129, 140, 248, 0.30) 48%, rgba(196, 181, 253, 0.34) 72%, transparent 94%)",
    opacityClass: "opacity-90",
  },
  dashboard: {
    ribbon1:
      "linear-gradient(115deg, rgba(139, 92, 246, 0.40), rgba(99, 102, 241, 0.34), transparent 78%)",
    ribbon2:
      "linear-gradient(245deg, rgba(59, 130, 246, 0.40), rgba(56, 189, 248, 0.32), transparent 78%)",
    ribbon3:
      "linear-gradient(90deg, rgba(199, 210, 254, 0.40), rgba(221, 214, 254, 0.38), rgba(186, 230, 253, 0.36))",
    waveH:
      "linear-gradient(90deg, transparent 0%, rgba(99, 102, 241, 0.28) 38%, rgba(56, 189, 248, 0.30) 62%, transparent 100%)",
    waveDiag:
      "linear-gradient(125deg, transparent 8%, rgba(139, 92, 246, 0.26) 45%, rgba(59, 130, 246, 0.28) 68%, transparent 92%)",
    opacityClass: "opacity-85",
  },
  tracker: {
    ribbon1:
      "linear-gradient(115deg, rgba(79, 70, 229, 0.42), rgba(59, 130, 246, 0.36), transparent 78%)",
    ribbon2:
      "linear-gradient(240deg, rgba(147, 51, 234, 0.36), rgba(56, 189, 248, 0.34), transparent 78%)",
    ribbon3:
      "linear-gradient(90deg, rgba(191, 219, 254, 0.42), rgba(221, 214, 254, 0.40), rgba(199, 210, 254, 0.38))",
    waveH:
      "linear-gradient(90deg, transparent 0%, rgba(79, 70, 229, 0.28) 34%, rgba(59, 130, 246, 0.32) 60%, transparent 100%)",
    waveDiag:
      "linear-gradient(128deg, transparent 8%, rgba(99, 102, 241, 0.28) 48%, rgba(147, 51, 234, 0.24) 72%, transparent 94%)",
    opacityClass: "opacity-85",
  },
  minimal: {
    ribbon1:
      "linear-gradient(115deg, rgba(129, 140, 248, 0.36), rgba(196, 181, 253, 0.32), transparent 78%)",
    ribbon2:
      "linear-gradient(245deg, rgba(56, 189, 248, 0.34), rgba(147, 197, 253, 0.32), transparent 78%)",
    ribbon3:
      "linear-gradient(90deg, rgba(224, 231, 255, 0.40), rgba(237, 233, 254, 0.36), rgba(207, 250, 254, 0.36))",
    waveH:
      "linear-gradient(90deg, transparent 0%, rgba(99, 102, 241, 0.22) 38%, rgba(56, 189, 248, 0.26) 62%, transparent 100%)",
    waveDiag:
      "linear-gradient(128deg, transparent 10%, rgba(139, 92, 246, 0.22) 48%, rgba(56, 189, 248, 0.24) 72%, transparent 94%)",
    opacityClass: "opacity-85",
  },
  cta: {
    ribbon1:
      "linear-gradient(110deg, rgba(139, 92, 246, 0.56), rgba(99, 102, 241, 0.46), rgba(56, 189, 248, 0.38), transparent 78%)",
    ribbon2:
      "linear-gradient(245deg, rgba(59, 130, 246, 0.52), rgba(34, 211, 238, 0.42), rgba(168, 85, 247, 0.38), transparent 78%)",
    ribbon3:
      "linear-gradient(90deg, rgba(196, 181, 253, 0.50), rgba(129, 140, 248, 0.48), rgba(103, 232, 249, 0.44))",
    waveH:
      "linear-gradient(90deg, transparent 0%, rgba(139, 92, 246, 0.36) 35%, rgba(56, 189, 248, 0.42) 60%, transparent 100%)",
    waveDiag:
      "linear-gradient(125deg, transparent 8%, rgba(59, 130, 246, 0.36) 48%, rgba(168, 85, 247, 0.36) 72%, transparent 94%)",
    opacityClass: "opacity-100",
  },
};

export function AuroraWaves({ variant }: { variant: BackgroundVariant }) {
  const theme = AURORA_THEMES[variant];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${theme.opacityClass}`}
    >
      <div
        className="fr-aurora-1 absolute -top-28 left-[-14%] h-[460px] w-[80%] rounded-[100%] mix-blend-multiply"
        style={{ background: theme.ribbon1 }}
      />

      <div
        className="fr-aurora-2 absolute top-[8%] right-[-16%] h-[440px] w-[76%] rounded-[100%] mix-blend-multiply"
        style={{ background: theme.ribbon2 }}
      />

      <div
        className="fr-aurora-3 absolute -bottom-28 left-[8%] h-[380px] w-[84%] rounded-[100%] blur-3xl mix-blend-multiply"
        style={{ background: theme.ribbon3 }}
      />

      <div
        className="fr-wave-x absolute top-[26%] left-0 h-32 w-[78%] rounded-full blur-2xl mix-blend-screen sm:h-40"
        style={{ background: theme.waveH }}
      />

      <div
        className="fr-wave-diag absolute top-[38%] -left-[10%] h-28 w-[90%] rounded-full blur-2xl mix-blend-multiply sm:h-36"
        style={{ background: theme.waveDiag }}
      />

      <svg
        className="fr-aurora-2 absolute inset-x-0 top-[14%] h-[360px] w-full opacity-55 mix-blend-multiply"
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        fill="none"
      >
        <defs>
          <linearGradient id={`fr-ribbon-svg-${variant}`} x1="0%" y1="0%" x2="100%" y2="20%">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.28" />
            <stop offset="38%" stopColor="#3B82F6" stopOpacity="0.34" />
            <stop offset="72%" stopColor="#38BDF8" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.22" />
          </linearGradient>
          <filter id={`fr-svg-blur-${variant}`}>
            <feGaussianBlur stdDeviation="24" />
          </filter>
        </defs>
        <path
          d="M-80 180C180 60 420 290 720 155C1020 20 1240 245 1520 115L1520 250C1240 330 1000 130 720 240C420 355 180 175 -80 265Z"
          fill={`url(#fr-ribbon-svg-${variant})`}
          filter={`url(#fr-svg-blur-${variant})`}
        />
      </svg>
    </div>
  );
}
