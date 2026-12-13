"use client";

import React from "react";

export type BackgroundVariant =
  | "hero"
  | "discovery"
  | "profile"
  | "email"
  | "dashboard"
  | "tracker"
  | "minimal"
  | "cta";

interface MeshConfig {
  c1: string;
  c2: string;
  c3: string;
  c4: string;
  baseWash: string;
}

const MESH_PALETTES: Record<BackgroundVariant, MeshConfig> = {
  hero: {
    c1: "rgba(139, 92, 246, 0.44)",
    c2: "rgba(56, 189, 248, 0.40)",
    c3: "rgba(59, 130, 246, 0.42)",
    c4: "rgba(196, 181, 253, 0.48)",
    baseWash: "linear-gradient(135deg, #f8f6ff 0%, #f1f5ff 50%, #f4f9ff 100%)",
  },
  discovery: {
    c1: "rgba(59, 130, 246, 0.40)",
    c2: "rgba(34, 211, 238, 0.36)",
    c3: "rgba(99, 102, 241, 0.42)",
    c4: "rgba(147, 197, 253, 0.44)",
    baseWash: "linear-gradient(135deg, #f2f7ff 0%, #eef4ff 52%, #f0faff 100%)",
  },
  profile: {
    c1: "rgba(168, 85, 247, 0.36)",
    c2: "rgba(56, 189, 248, 0.38)",
    c3: "rgba(129, 140, 248, 0.34)",
    c4: "rgba(216, 180, 254, 0.42)",
    baseWash: "linear-gradient(135deg, #faf5ff 0%, #f4f6ff 55%, #f0faff 100%)",
  },
  email: {
    c1: "rgba(167, 139, 250, 0.44)",
    c2: "rgba(139, 92, 246, 0.36)",
    c3: "rgba(196, 181, 253, 0.46)",
    c4: "rgba(99, 102, 241, 0.34)",
    baseWash: "linear-gradient(135deg, #f9f6ff 0%, #f5f3ff 55%, #f3f6ff 100%)",
  },
  dashboard: {
    c1: "rgba(129, 140, 248, 0.36)",
    c2: "rgba(56, 189, 248, 0.32)",
    c3: "rgba(139, 92, 246, 0.34)",
    c4: "rgba(96, 165, 250, 0.36)",
    baseWash: "linear-gradient(135deg, #f6f5ff 0%, #f3f7ff 55%, #f5f9ff 100%)",
  },
  tracker: {
    c1: "rgba(79, 70, 229, 0.36)",
    c2: "rgba(59, 130, 246, 0.36)",
    c3: "rgba(147, 51, 234, 0.30)",
    c4: "rgba(56, 189, 248, 0.34)",
    baseWash: "linear-gradient(135deg, #f4f6ff 0%, #f5f3ff 50%, #f1f8ff 100%)",
  },
  minimal: {
    c1: "rgba(165, 180, 252, 0.36)",
    c2: "rgba(103, 232, 249, 0.30)",
    c3: "rgba(192, 132, 252, 0.32)",
    c4: "rgba(147, 197, 253, 0.36)",
    baseWash: "linear-gradient(135deg, #f7f8fc 0%, #f4f5fe 50%, #f2fafe 100%)",
  },
  cta: {
    c1: "rgba(139, 92, 246, 0.48)",
    c2: "rgba(56, 189, 248, 0.44)",
    c3: "rgba(59, 130, 246, 0.46)",
    c4: "rgba(168, 85, 247, 0.42)",
    baseWash: "linear-gradient(135deg, #f5f3ff 0%, #eef2ff 50%, #ecfeff 100%)",
  },
};

export function GradientMesh({ variant }: { variant: BackgroundVariant }) {
  const palette = MESH_PALETTES[variant];

  return (
    <div
      aria-hidden="true"
      className="fr-mesh-canvas pointer-events-none absolute inset-0 overflow-hidden"
      style={
        {
          background: palette.baseWash,
          "--mesh-c1": palette.c1,
          "--mesh-c2": palette.c2,
          "--mesh-c3": palette.c3,
          "--mesh-c4": palette.c4,
        } as React.CSSProperties
      }
    />
  );
}
