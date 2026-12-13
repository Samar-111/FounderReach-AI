"use client";

import React, { useEffect } from "react";
import { AmbientGlow } from "./AmbientGlow";
import { AuroraWaves } from "./AuroraWaves";
import { FloatingBlobs } from "./FloatingBlobs";
import { GradientMesh, type BackgroundVariant } from "./GradientMesh";
import { LightParticles } from "./LightParticles";

export function AnimatedBackground({
  variant = "dashboard",
  fixed = false,
  className = "",
}: {
  variant?: BackgroundVariant;
  fixed?: boolean;
  className?: string;
}) {
  useEffect(() => {
    function onVisibilityChange() {
      document.documentElement.classList.toggle("fr-tab-hidden", document.hidden);
    }
    onVisibilityChange();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${
        fixed ? "fixed inset-0 z-0" : "absolute inset-0 z-0"
      } overflow-hidden ${className}`}
    >
      <GradientMesh variant={variant} />

      <AuroraWaves variant={variant} />

      <FloatingBlobs variant={variant} />

      {variant === "hero" ? (
        <>
          <AmbientGlow variant="hero" position="left" />
          <AmbientGlow variant="hero" position="right" />
        </>
      ) : (
        <AmbientGlow variant={variant} position={variant === "profile" ? "left" : "top"} />
      )}

      <LightParticles variant={variant} />

      <div className="fr-noise-animated absolute -inset-4" />
    </div>
  );
}
