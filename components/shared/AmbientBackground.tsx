"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

export type HealthState = "healthy" | "warning" | "critical" | "neutral";

interface Props {
  healthState?: HealthState;
  className?: string;
}

const PALETTES: Record<
  HealthState,
  { orbs: string[]; bg: string; darkBg: string }
> = {
  healthy: {
    orbs: [
      "rgba(0,86,99,0.12)",   // deep teal
      "rgba(6,78,59,0.10)",   // deep emerald
      "rgba(16,185,129,0.07)",// mint
      "rgba(59,130,246,0.06)",// blue
    ],
    bg: "#fbfbf9",
    darkBg: "#08080a",
  },
  warning: {
    orbs: [
      "rgba(180,83,9,0.11)",  // amber
      "rgba(245,158,11,0.09)",// gold
      "rgba(120,53,15,0.07)", // brown
      "rgba(0,86,99,0.05)",   // faint teal
    ],
    bg: "#fefdf9",
    darkBg: "#0a0906",
  },
  critical: {
    orbs: [
      "rgba(190,18,60,0.10)", // rose
      "rgba(239,68,68,0.08)", // red
      "rgba(180,83,9,0.07)",  // amber undertone
      "rgba(100,20,40,0.06)", // deep rose
    ],
    bg: "#fef9fa",
    darkBg: "#0a0608",
  },
  neutral: {
    orbs: [
      "rgba(100,116,139,0.07)",
      "rgba(71,85,105,0.06)",
      "rgba(51,65,85,0.05)",
      "rgba(0,86,99,0.04)",
    ],
    bg: "#fbfbf9",
    darkBg: "#08080a",
  },
};

export default function AmbientBackground({
  healthState = "neutral",
  className,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | null>(null);
  const prefersReduced = useReducedMotion();
  const palette = PALETTES[healthState];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;

    function resize() {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = Math.max(window.innerHeight, document.body.scrollHeight);
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(document.body);

    const isDark = document.documentElement.classList.contains("dark");

    // Orb definitions — different sizes, speeds, starting positions
    const orbs = palette.orbs.map((color, i) => ({
      color,
      x: Math.random() * width,
      y: Math.random() * height,
      r: 300 + Math.random() * 350,
      vx: (Math.random() - 0.5) * (i % 2 === 0 ? 0.18 : 0.12),
      vy: (Math.random() - 0.5) * (i % 2 === 0 ? 0.12 : 0.16),
    }));

    let t = 0;

    function draw() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, width, height);

      // Background base
      ctx.fillStyle = isDark ? palette.darkBg : palette.bg;
      ctx.fillRect(0, 0, width, height);

      for (const orb of orbs) {
        // Gentle drift
        if (!prefersReduced) {
          orb.x += orb.vx * Math.sin(t * 0.0007 + orb.r * 0.001);
          orb.y += orb.vy * Math.cos(t * 0.0005 + orb.r * 0.002);

          // Bounce off edges (soft)
          if (orb.x < -orb.r) orb.x = width + orb.r;
          if (orb.x > width + orb.r) orb.x = -orb.r;
          if (orb.y < -orb.r) orb.y = height + orb.r;
          if (orb.y > height + orb.r) orb.y = -orb.r;
        }

        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        grad.addColorStop(0, orb.color);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      t++;
      if (!prefersReduced) {
        animRef.current = requestAnimationFrame(draw);
      }
    }

    draw();

    // Mutation observer to handle dark mode class changes
    const mo = new MutationObserver(() => {});
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
      ro.disconnect();
      mo.disconnect();
    };
  }, [healthState, prefersReduced, palette]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
        opacity: 1,
      }}
    />
  );
}
