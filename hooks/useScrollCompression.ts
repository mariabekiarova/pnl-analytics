"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Returns whether the user has scrolled past `threshold` pixels.
 * Used to compress the top nav into a more compact sticky bar.
 */
export function useScrollCompression(threshold = 60): boolean {
  const [compressed, setCompressed] = useState(false);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    const check = () => {
      setCompressed(window.scrollY > threshold);
      raf.current = null;
    };

    const onScroll = () => {
      if (raf.current === null) {
        raf.current = requestAnimationFrame(check);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    check();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf.current !== null) cancelAnimationFrame(raf.current);
    };
  }, [threshold]);

  return compressed;
}
