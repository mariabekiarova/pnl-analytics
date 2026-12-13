import { useMemo } from "react";
import type { PeriodSnapshot } from "../types/finance";

export type Alert = {
  id: string;
  type: "critical" | "warning";
  title: string;
  message: string;
};

type Args = {
  currentSnapshot: PeriodSnapshot;
  previousMonthSnapshot: PeriodSnapshot;
  formatCurrency: (v: number) => string;
};

export function useAlerts({ currentSnapshot, previousMonthSnapshot, formatCurrency }: Args): Alert[] {
  return useMemo(() => {
    const alerts: Alert[] = [];

    // Critical: profit turned negative
    if (currentSnapshot.revenue > 0 && currentSnapshot.profit < 0) {
      alerts.push({
        id: "negative_profit",
        type: "critical",
        title: "Negative Profit",
        message: `You are losing ${formatCurrency(Math.abs(currentSnapshot.profit))} this period. Costs exceed revenue.`,
      });
    }

    // Critical: margin below 5%
    if (
      currentSnapshot.profitMargin !== null &&
      currentSnapshot.profitMargin < 5 &&
      currentSnapshot.revenue > 0
    ) {
      alerts.push({
        id: "low_margin",
        type: "critical",
        title: "Critical Margin Alert",
        message: `Profit margin is ${currentSnapshot.profitMargin.toFixed(1)}% — dangerously low. Target ≥ 15%.`,
      });
    }

    // Warning: profit dropped >40% MoM
    if (
      previousMonthSnapshot.profit > 0 &&
      currentSnapshot.profit < previousMonthSnapshot.profit * 0.6
    ) {
      const drop = Math.round(
        ((previousMonthSnapshot.profit - currentSnapshot.profit) / previousMonthSnapshot.profit) * 100
      );
      alerts.push({
        id: "profit_drop_mom",
        type: "warning",
        title: "Profit Drop Detected",
        message: `Profit fell ${drop}% vs last month (${formatCurrency(previousMonthSnapshot.profit)} → ${formatCurrency(currentSnapshot.profit)}).`,
      });
    }

    // Warning: costs > 90% of revenue
    if (
      currentSnapshot.revenue > 0 &&
      currentSnapshot.totalCosts / currentSnapshot.revenue > 0.9 &&
      currentSnapshot.profit >= 0
    ) {
      alerts.push({
        id: "high_cost_ratio",
        type: "warning",
        title: "Cost Ratio Warning",
        message: `Costs are ${Math.round((currentSnapshot.totalCosts / currentSnapshot.revenue) * 100)}% of revenue — very little buffer remains.`,
      });
    }

    return alerts;
  }, [currentSnapshot, previousMonthSnapshot, formatCurrency]);
}
