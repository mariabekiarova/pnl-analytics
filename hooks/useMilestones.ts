"use client";

import { useEffect, useRef } from "react";

type Milestone = {
  id: string;
  label: string;
  message: string;
  check: (revenue: number, profit: number, costs: number, months: number) => boolean;
};

const MILESTONES: Milestone[] = [
  {
    id: "first-revenue",
    label: "First Revenue",
    message: "You recorded your first revenue. The journey begins!",
    check: (r) => r > 0,
  },
  {
    id: "first-profit",
    label: "First Profit",
    message: "You hit profitability this period. Keep it up!",
    check: (_r, p) => p > 0,
  },
  {
    id: "10k-revenue",
    label: "$10K Revenue",
    message: "Revenue crossed $10,000 this period!",
    check: (r) => r >= 10000,
  },
  {
    id: "50k-revenue",
    label: "$50K Revenue",
    message: "Incredible — revenue hit $50,000!",
    check: (r) => r >= 50000,
  },
  {
    id: "100k-revenue",
    label: "$100K Revenue",
    message: "Revenue crossed $100,000! That is a major milestone.",
    check: (r) => r >= 100000,
  },
  {
    id: "3-months-tracked",
    label: "3 Months Tracked",
    message: "You have 3 months of financial data. Trends are forming!",
    check: (_r, _p, _c, months) => months >= 3,
  },
  {
    id: "30pct-margin",
    label: "30% Profit Margin",
    message: "Your profit margin is above 30%. Excellent efficiency!",
    check: (r, p) => r > 0 && p / r >= 0.3,
  },
];

const LS_KEY = "pnl-milestones";

export function useMilestones(
  revenue: number,
  profit: number,
  costs: number,
  dataMonthsCount: number,
  pushToast: (message: string, type: string) => void
) {
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    const saved: string[] = JSON.parse(
      localStorage.getItem(LS_KEY) ?? "[]"
    );
    const unlocked: Milestone[] = [];

    for (const m of MILESTONES) {
      if (!saved.includes(m.id) && m.check(revenue, profit, costs, dataMonthsCount)) {
        unlocked.push(m);
        saved.push(m.id);
      }
    }

    if (unlocked.length > 0) {
      localStorage.setItem(LS_KEY, JSON.stringify(saved));
      for (const m of unlocked) {
        pushToast(`🏆 ${m.label}: ${m.message}`, "achievement");
      }
    }
  }, [revenue, profit, costs, dataMonthsCount, pushToast]);
}
