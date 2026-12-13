"use client";

import { useCallback } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Returns event handlers for subtle 3D card tilt on hover.
 * Movement is intentionally small (≤6deg) and performance-safe.
 */
export function useCardTilt(maxDeg = 4) {
  const prefersReduced = useReducedMotion();

  const onMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (prefersReduced) return;
      const el = e.currentTarget;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      el.style.transform = `perspective(600px) rotateY(${dx * maxDeg}deg) rotateX(${-dy * maxDeg}deg) translateY(-2px)`;
      el.style.transition = "transform 0.05s linear";
    },
    [prefersReduced, maxDeg]
  );

  const onLeave = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.transform = "";
    el.style.transition = "transform 0.4s cubic-bezier(0.22,1,0.36,1)";
  }, []);

  return { onMove, onLeave };
}
