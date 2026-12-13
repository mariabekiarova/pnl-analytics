"use client";

import { AnimatePresence, motion, type Variants } from "framer-motion";
import { useAppTheme } from "@/app/theme-provider";

const iconVariants: Variants = {
  initial: { opacity: 0, rotate: -90, scale: 0.5 },
  animate: { opacity: 1, rotate: 0, scale: 1, transition: { duration: 0.25, ease: "easeOut" } },
  exit: { opacity: 0, rotate: 90, scale: 0.5, transition: { duration: 0.2, ease: "easeIn" } },
};

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export default function DarkModeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useAppTheme();

  if (!resolvedTheme) {
    return (
      <button
        disabled
        aria-label="Toggle dark mode"
        className={className}
        style={{ width: 38, height: 38, opacity: 0 }}
      />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <motion.button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      className={className}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 38,
        height: 38,
        borderRadius: "999px",
        border: "1px solid var(--border)",
        background: "var(--card)",
        cursor: "pointer",
        color: "var(--foreground)",
        position: "relative",
        overflow: "hidden",
      }}
      whileTap={{ scale: 0.92 }}
      whileHover={{ scale: 1.03 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span key="sun" variants={iconVariants} initial="initial" animate="animate" exit="exit">
            <SunIcon />
          </motion.span>
        ) : (
          <motion.span key="moon" variants={iconVariants} initial="initial" animate="animate" exit="exit">
            <MoonIcon />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
