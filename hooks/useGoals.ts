"use client";

import { useSyncExternalStore } from "react";
import { emitLocalStorageChange, readLocalStorage, subscribeLocalStorage } from "../lib/local-storage-sync";

export type Goals = {
  targetRevenue: number;
  targetMarginPct: number;
  targetCostsCeiling: number;
};

const LS_KEY = "pnl_goals_v1";
const DEFAULTS: Goals = { targetRevenue: 0, targetMarginPct: 0, targetCostsCeiling: 0 };

let cachedGoalsSnapshot: Goals = DEFAULTS;

function getGoalsSnapshot(): Goals {
  const goals = readLocalStorage<Goals>(LS_KEY, DEFAULTS, (raw) => JSON.parse(raw) as Goals);

  if (
    cachedGoalsSnapshot.targetRevenue === goals.targetRevenue &&
    cachedGoalsSnapshot.targetMarginPct === goals.targetMarginPct &&
    cachedGoalsSnapshot.targetCostsCeiling === goals.targetCostsCeiling
  ) {
    return cachedGoalsSnapshot;
  }

  cachedGoalsSnapshot = goals;
  return cachedGoalsSnapshot;
}

export function useGoals() {
  const goals = useSyncExternalStore<Goals>(
    (onChange) => subscribeLocalStorage(onChange, [LS_KEY]),
    getGoalsSnapshot,
    () => DEFAULTS
  );

  const setGoals = (next: Goals) => {
    localStorage.setItem(LS_KEY, JSON.stringify(next));
    emitLocalStorageChange(LS_KEY);
  };

  const hasGoals =
    goals.targetRevenue > 0 ||
    goals.targetMarginPct > 0 ||
    goals.targetCostsCeiling > 0;

  return { goals, setGoals, hasGoals };
}
