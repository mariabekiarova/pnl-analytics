"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
};

export default function Pressable({ children, className, onClick }: Props) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div className={className} onClick={onClick}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      onClick={onClick}
      whileTap={{ scale: 0.975, transition: { duration: 0.1 } }}
      whileHover={{
        y: -3,
        transition: { type: "spring", stiffness: 400, damping: 22 },
      }}
      style={{ cursor: onClick ? "pointer" : undefined, willChange: "transform" }}
    >
      {children}
    </motion.div>
  );
}
