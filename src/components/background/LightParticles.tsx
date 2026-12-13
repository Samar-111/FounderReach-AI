"use client";

import React from "react";
import type { BackgroundVariant } from "./GradientMesh";

const PARTICLES = [
  { top: "12%", left: "10%", delay: "0s", duration: "7s", size: 5, color: "bg-violet-500/65", glow: "0 0 12px rgba(139,92,246,0.55)", mobile: true },
  { top: "22%", left: "84%", delay: "-2.1s", duration: "8s", size: 4, color: "bg-sky-400/75", glow: "0 0 12px rgba(56,189,248,0.6)", mobile: true },
  { top: "48%", left: "16%", delay: "-4.2s", duration: "6.5s", size: 3.5, color: "bg-indigo-500/65", glow: "0 0 10px rgba(99,102,241,0.55)", mobile: true },
  { top: "68%", left: "78%", delay: "-1.5s", duration: "8.5s", size: 5, color: "bg-blue-500/60", glow: "0 0 14px rgba(59,130,246,0.5)", mobile: true },
  { top: "82%", left: "26%", delay: "-5.4s", duration: "7.5s", size: 4, color: "bg-cyan-400/70", glow: "0 0 12px rgba(34,211,238,0.55)", mobile: true },
  { top: "30%", left: "34%", delay: "-3.1s", duration: "9s", size: 3, color: "bg-indigo-400/65", glow: "0 0 10px rgba(129,140,248,0.5)", mobile: true },
  { top: "36%", left: "64%", delay: "-6.2s", duration: "7.2s", size: 4.5, color: "bg-violet-400/65", glow: "0 0 12px rgba(167,139,250,0.55)", mobile: false },
  { top: "18%", left: "52%", delay: "-2.8s", duration: "8.2s", size: 3, color: "bg-sky-500/70", glow: "0 0 10px rgba(14,165,233,0.5)", mobile: false },
  { top: "58%", left: "48%", delay: "-4.7s", duration: "7.8s", size: 5.5, color: "bg-indigo-500/50", glow: "0 0 14px rgba(99,102,241,0.45)", mobile: false },
  { top: "74%", left: "58%", delay: "-1.1s", duration: "6.8s", size: 3.5, color: "bg-purple-500/65", glow: "0 0 10px rgba(168,85,247,0.5)", mobile: false },
  { top: "40%", left: "89%", delay: "-3.9s", duration: "8.8s", size: 4, color: "bg-blue-400/70", glow: "0 0 12px rgba(96,165,250,0.55)", mobile: false },
  { top: "86%", left: "88%", delay: "-5.0s", duration: "7.4s", size: 4.5, color: "bg-cyan-400/65", glow: "0 0 12px rgba(34,211,238,0.5)", mobile: false },
  { top: "14%", left: "26%", delay: "-6.6s", duration: "9.2s", size: 3, color: "bg-blue-500/60", glow: "0 0 10px rgba(59,130,246,0.5)", mobile: false },
  { top: "62%", left: "8%", delay: "-2.3s", duration: "7.1s", size: 4, color: "bg-violet-500/60", glow: "0 0 12px rgba(139,92,246,0.5)", mobile: false },
];

export function LightParticles({ variant }: { variant: BackgroundVariant }) {
  const showConstellation = variant === "discovery" || variant === "hero";
  const count = variant === "hero" || variant === "cta" ? PARTICLES.length : 10;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {PARTICLES.slice(0, count).map((p, idx) => (
        <span
          key={idx}
          className={`fr-particle absolute rounded-full ${p.color} ${
            p.mobile ? "block" : "hidden md:block"
          }`}
          style={{
            top: p.top,
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            boxShadow: p.glow,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}

      {showConstellation && (
        <svg
          className="fr-aurora-3 hidden md:block absolute right-6 top-10 h-56 w-80 opacity-[0.26]"
          viewBox="0 0 280 200"
          fill="none"
        >
          <path
            d="M24 52L108 26L192 78L254 34M108 26L142 128L192 78M24 52L76 148L142 128L226 168"
            stroke="#4338CA"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          {[
            [24, 52],
            [108, 26],
            [192, 78],
            [254, 34],
            [142, 128],
            [76, 148],
            [226, 168],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r="7" fill="#6366F1" opacity="0.2" />
              <circle cx={cx} cy={cy} r="3" fill="#4338CA" />
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
