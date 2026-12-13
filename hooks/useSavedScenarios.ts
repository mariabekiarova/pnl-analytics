"use client";

import { useState } from "react";

export type SavedScenario = {
  id: string;
  name: string;
  revenue: number;
  costs: number;
  profit: number;
  margin: number | null;
};

const LS_KEY = "pnl_scenarios_v1";
const MAX_SCENARIOS = 3;

export function useSavedScenarios() {
  const [scenarios, setScenarios] = useState<SavedScenario[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(LS_KEY);
      return raw ? (JSON.parse(raw) as SavedScenario[]) : [];
    } catch {
      return [];
    }
  });

  const persist = (next: SavedScenario[]) => {
    setScenarios(next);
    localStorage.setItem(LS_KEY, JSON.stringify(next));
  };

  const saveScenario = (name: string, revenue: number, costs: number) => {
    const profit = revenue - costs;
    const margin = revenue > 0 ? (profit / revenue) * 100 : null;
    const nextScenario: SavedScenario = { id: Date.now().toString(), name, revenue, costs, profit, margin };
    persist([...scenarios.slice(0, MAX_SCENARIOS - 1), nextScenario]);
  };

  const deleteScenario = (id: string) => {
    persist(scenarios.filter((scenario) => scenario.id !== id));
  };

  return { scenarios, saveScenario, deleteScenario, maxReached: scenarios.length >= MAX_SCENARIOS };
}
