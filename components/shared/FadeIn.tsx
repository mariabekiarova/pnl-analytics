"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

type Props = {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  /** If true, triggers only when in viewport (scroll-driven). Default: true */
  scrollDriven?: boolean;
};

export default function FadeIn({
  children,
  delay = 0,
  className,
  scrollDriven = true,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const inView = useInView(ref, { once: true, margin: "-80px" });

  const shouldAnimate = scrollDriven ? inView : true;

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 28 }}
      animate={
        shouldAnimate
          ? prefersReduced
            ? { opacity: 1 }
            : { opacity: 1, y: 0 }
          : {}
      }
      transition={{
        duration: prefersReduced ? 0.2 : 0.65,
        ease: [0.16, 1, 0.3, 1],
        delay,
      }}
    >
      {children}
    </motion.div>
  );
}
