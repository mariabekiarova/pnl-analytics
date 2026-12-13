"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { buildPeriod, months } from "../utils/period";
import { useCurrency, type Currency } from "../hooks/useCurrency";
import { useBusinessModel, type BusinessModel } from "../hooks/useBusinessModel";
import { useBusinessSwitcher } from "../hooks/useBusinessSwitcher";
import { useGoals, type Goals } from "../hooks/useGoals";
import { useTier } from "../hooks/useTier";
import KeyboardShortcutsModal from "../components/shared/KeyboardShortcutsModal";
import TopNav from "../components/shared/TopNav";
import AmbientBackground from "../components/shared/AmbientBackground";
import type { HealthState } from "../components/shared/AmbientBackground";

const now = new Date();
const currentYear = now.getUTCFullYear();
const currentMonthName = months[now.getUTCMonth()];
export const yearOptions = Array.from({ length: 7 }, (_, i) => currentYear - 2 + i);

export type AppContextValue = {
  selectedYear: number;
  selectedMonth: string;
  setSelectedYear: (y: number) => void;
  setSelectedMonth: (m: string) => void;
  selectedPeriod: string;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  formatCurrency: (n: number) => string;
  formatCompactCurrency: (n: number) => string;
  currencySymbol: string;
  businessModel: BusinessModel;
  setBusinessModel: (m: BusinessModel) => void;
  bizSwitcher: ReturnType<typeof useBusinessSwitcher>;
  goals: Goals;
  setGoals: (g: Goals) => void;
  hasGoals: boolean;
  canAccess: (feature: string) => boolean;
  showShortcuts: boolean;
  setShowShortcuts: (v: boolean) => void;
  healthState: HealthState;
  setHealthState: (s: HealthState) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProviders");
  return ctx;
}

export default function AppProviders({ children }: { children: React.ReactNode }) {
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthName);
  const selectedPeriod = useMemo(
    () => buildPeriod(selectedYear, selectedMonth),
    [selectedYear, selectedMonth]
  );

  const { currency, setCurrency, formatCurrency, formatCompactCurrency, currencySymbol } = useCurrency();
  const { model: businessModel, setModel: setBusinessModel } = useBusinessModel();
  const bizSwitcher = useBusinessSwitcher();
  const { goals, setGoals, hasGoals } = useGoals();
  const { canAccess } = useTier();

  const [showShortcuts, setShowShortcuts] = useState(false);
  const [healthState, setHealthState] = useState<HealthState>("neutral");

  const stableSetShowShortcuts = useCallback((v: boolean) => setShowShortcuts(v), []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
      if (e.key === "?") {
        e.preventDefault();
        setShowShortcuts((v) => !v);
      } else if (e.key === "Escape") {
        setShowShortcuts(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const value: AppContextValue = {
    selectedYear,
    selectedMonth,
    setSelectedYear,
    setSelectedMonth,
    selectedPeriod,
    currency,
    setCurrency,
    formatCurrency,
    formatCompactCurrency,
    currencySymbol,
    businessModel,
    setBusinessModel,
    bizSwitcher,
    goals,
    setGoals,
    hasGoals,
    canAccess,
    showShortcuts,
    setShowShortcuts: stableSetShowShortcuts,
    healthState,
    setHealthState,
  };

  return (
    <AppContext.Provider value={value}>
      <AmbientBackground healthState={healthState} />
      <TopNav
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        setSelectedYear={setSelectedYear}
        setSelectedMonth={setSelectedMonth}
        currency={currency}
        setCurrency={setCurrency}
        businessModel={businessModel}
        setBusinessModel={setBusinessModel}
        bizSwitcher={bizSwitcher}
        onOpenShortcuts={() => setShowShortcuts(true)}
      />
      {showShortcuts && <KeyboardShortcutsModal onClose={() => setShowShortcuts(false)} />}
      {children}
    </AppContext.Provider>
  );
}
