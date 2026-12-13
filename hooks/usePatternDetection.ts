import { useMemo } from "react";
import type { PeriodSnapshot } from "../types/finance";

export type Pattern = {
  id: string;
  type: "seasonal_revenue_dip" | "seasonal_cost_spike" | "growth_trend" | "margin_compression" | "consistent_growth";
  title: string;
  description: string;
  confidence: "high" | "medium" | "low";
  affectedMonths?: string[];
};

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type Args = {
  yearlySnapshots: PeriodSnapshot[];
  previousYearlySnapshots: PeriodSnapshot[];
};

export function usePatternDetection({ yearlySnapshots, previousYearlySnapshots }: Args): Pattern[] {
  return useMemo(() => {
    const patterns: Pattern[] = [];

    const allData = [...previousYearlySnapshots, ...yearlySnapshots].filter(
      (s) => s.revenue > 0 || s.totalCosts > 0
    );

    if (allData.length < 4) return patterns;

    // ── Pattern 1: Consistent revenue growth ─────────────────────
    const revenuePoints = allData.filter((s) => s.revenue > 0);
    if (revenuePoints.length >= 4) {
      let growthCount = 0;
      for (let i = 1; i < revenuePoints.length; i++) {
        if (revenuePoints[i].revenue > revenuePoints[i - 1].revenue) growthCount++;
      }
      const growthRate = growthCount / (revenuePoints.length - 1);
      if (growthRate >= 0.7) {
        patterns.push({
          id: "consistent_growth",
          type: "consistent_growth",
          title: "Consistent Revenue Growth Detected",
          description: `Revenue grew in ${Math.round(growthRate * 100)}% of recorded months — strong positive trend across your history.`,
          confidence: growthRate >= 0.85 ? "high" : "medium",
        });
      }
    }

    // ── Pattern 2: Seasonal revenue dip ──────────────────────────
    // Compare same-month across years
    if (previousYearlySnapshots.length > 0 && yearlySnapshots.length > 0) {
      const dipMonths: string[] = [];

      yearlySnapshots.forEach((curr) => {
        const monthIdx = parseInt(curr.period.split("-")[1] ?? "0") - 1;
        const prevMonthPeriod = previousYearlySnapshots.find(
          (p) => p.period.split("-")[1] === curr.period.split("-")[1]
        );
        if (!prevMonthPeriod || prevMonthPeriod.revenue === 0 || curr.revenue === 0) return;
        if (curr.revenue < prevMonthPeriod.revenue * 0.85) {
          dipMonths.push(MONTH_NAMES[monthIdx] ?? curr.period);
        }
      });

      if (dipMonths.length >= 2) {
        patterns.push({
          id: "seasonal_revenue_dip",
          type: "seasonal_revenue_dip",
          title: `Recurring Revenue Dip in ${dipMonths.slice(0, 3).join(", ")}`,
          description: `Revenue dropped ≥15% vs the same month last year in ${dipMonths.length} months. This may be a seasonal pattern worth planning around.`,
          confidence: dipMonths.length >= 3 ? "high" : "medium",
          affectedMonths: dipMonths,
        });
      }
    }

    // ── Pattern 3: Margin compression ────────────────────────────
    const withMargin = allData.filter((s) => s.profitMargin !== null && s.revenue > 0);
    if (withMargin.length >= 4) {
      const first = withMargin.slice(0, Math.floor(withMargin.length / 2));
      const second = withMargin.slice(Math.floor(withMargin.length / 2));
      const avgFirst = first.reduce((s, r) => s + (r.profitMargin ?? 0), 0) / first.length;
      const avgSecond = second.reduce((s, r) => s + (r.profitMargin ?? 0), 0) / second.length;
      if (avgFirst - avgSecond > 5) {
        patterns.push({
          id: "margin_compression",
          type: "margin_compression",
          title: "Margin Compression Trend",
          description: `Average profit margin declined from ${avgFirst.toFixed(1)}% to ${avgSecond.toFixed(1)}% over recorded history. Costs are growing faster than revenue.`,
          confidence: avgFirst - avgSecond > 10 ? "high" : "medium",
        });
      }
    }

    // ── Pattern 4: Seasonal cost spike ───────────────────────────
    const highCostMonths: string[] = [];
    allData.forEach((s) => {
      const avgRevenue = allData.filter((x) => x.revenue > 0).reduce((a, b) => a + b.revenue, 0) /
        Math.max(1, allData.filter((x) => x.revenue > 0).length);
      if (avgRevenue > 0 && s.totalCosts / avgRevenue > 1.3) {
        const monthIdx = parseInt(s.period.split("-")[1] ?? "0") - 1;
        const label = MONTH_NAMES[monthIdx] ?? s.period;
        if (!highCostMonths.includes(label)) highCostMonths.push(label);
      }
    });
    if (highCostMonths.length >= 1 && highCostMonths.length <= 4) {
      patterns.push({
        id: "seasonal_cost_spike",
        type: "seasonal_cost_spike",
        title: `High-Cost Months: ${highCostMonths.slice(0, 3).join(", ")}`,
        description: `Costs typically spike in ${highCostMonths.join(", ")} — plan cash reserves or budget buffers for these periods.`,
        confidence: highCostMonths.length >= 2 ? "medium" : "low",
        affectedMonths: highCostMonths,
      });
    }

    return patterns;
  }, [yearlySnapshots, previousYearlySnapshots]);
}
