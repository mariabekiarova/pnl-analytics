"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Attaches a soft cursor-reactive spotlight radial gradient to a container element.
 * The light follows the cursor and creates a sense of depth/glass.
 */
export function useCursorSpotlight(
  intensity: number = 0.08,
  radius: number = 320
) {
  const ref = useRef<HTMLDivElement | null>(null);

  const handleMove = useCallback(
    (e: MouseEvent) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      el.style.setProperty("--spotlight-x", `${x}px`);
      el.style.setProperty("--spotlight-y", `${y}px`);
      el.style.setProperty("--spotlight-opacity", String(intensity));
      el.style.setProperty("--spotlight-radius", `${radius}px`);
    },
    [intensity, radius]
  );

  const handleLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--spotlight-opacity", "0");
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Set initial CSS vars
    el.style.setProperty("--spotlight-opacity", "0");
    el.style.setProperty("--spotlight-radius", `${radius}px`);

    el.addEventListener("mousemove", handleMove);
    el.addEventListener("mouseleave", handleLeave);

    return () => {
      el.removeEventListener("mousemove", handleMove);
      el.removeEventListener("mouseleave", handleLeave);
    };
  }, [handleMove, handleLeave, radius]);

  return ref;
}
