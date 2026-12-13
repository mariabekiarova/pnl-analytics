"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type ThemeMode = "light" | "dark" | "system";
type ResolvedTheme = "light" | "dark";

type ThemeContextValue = {
  theme: ThemeMode;
  resolvedTheme: ResolvedTheme | null;
  setTheme: (theme: ThemeMode) => void;
};

const STORAGE_KEY = "pnl-theme";
const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyThemeClass(resolvedTheme: ResolvedTheme) {
  document.documentElement.classList.toggle("dark", resolvedTheme === "dark");
}

export function useAppTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useAppTheme must be used within AppThemeProvider");
  }
  return context;
}

export default function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeState, setThemeState] = useState<{
    theme: ThemeMode;
    resolvedTheme: ResolvedTheme | null;
  }>({
    theme: "system",
    resolvedTheme: null,
  });
  const { theme, resolvedTheme } = themeState;

  useEffect(() => {
    const storedTheme = (localStorage.getItem(STORAGE_KEY) as ThemeMode | null) ?? "system";
    const safeTheme: ThemeMode =
      storedTheme === "light" || storedTheme === "dark" || storedTheme === "system"
        ? storedTheme
        : "system";
    const nextResolvedTheme = safeTheme === "system" ? getSystemTheme() : safeTheme;
    const frame = window.requestAnimationFrame(() => {
      setThemeState({
        theme: safeTheme,
        resolvedTheme: nextResolvedTheme,
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!resolvedTheme) return;
    applyThemeClass(resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => {
    if (theme !== "system") return;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () =>
      setThemeState((current) => ({
        ...current,
        resolvedTheme: mediaQuery.matches ? "dark" : "light",
      }));
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme]);

  const setTheme = (nextTheme: ThemeMode) => {
    localStorage.setItem(STORAGE_KEY, nextTheme);
    setThemeState({
      theme: nextTheme,
      resolvedTheme: nextTheme === "system" ? getSystemTheme() : nextTheme,
    });
  };

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
    }),
    [theme, resolvedTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
