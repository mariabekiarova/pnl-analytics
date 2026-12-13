"use client";

import { motion, type Variants, useReducedMotion } from "framer-motion";

const fullVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.993,
    filter: "blur(4px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1],
      filter: { duration: 0.35 },
    },
  },
  exit: {
    opacity: 0,
    y: -14,
    scale: 0.996,
    filter: "blur(3px)",
    transition: {
      duration: 0.28,
      ease: [0.4, 0, 1, 1],
    },
  },
};

const reducedVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit:   { opacity: 0, transition: { duration: 0.15 } },
};

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const prefersReduced = useReducedMotion();
  const variants = prefersReduced ? reducedVariants : fullVariants;

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      animate="visible"
      exit="exit"
      style={{ width: "100%" }}
    >
      {children}
    </motion.div>
  );
}
