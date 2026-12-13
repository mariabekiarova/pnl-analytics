import { useMemo } from "react";
import type { Cost, Revenue } from "../types/finance";
import { getLastNPeriods, getNextPeriod, getPeriodLabel } from "../utils/period";
import { getSnapshotForPeriod } from "../utils/metrics";

export type ForecastChartPoint = {
  label: string;
  // Historical — null on projected-only points
  revenue: number | null;
  costs: number | null;
  profit: number | null;
  // Projected — null on historical-only points
  projRevenue: number | null;
  projCosts: number | null;
  projProfit: number | null;
};

type UseForecastArgs = {
  selectedPeriod: string;
  revenues: Revenue[];
  costs: Cost[];
};

type UseForecastReturn = {
  chartData: ForecastChartPoint[];
  nextMonthRevenue: number;
  nextMonthCosts: number;
  nextMonthProfit: number;
  confidenceNote: string;
  hasEnoughData: boolean;
  dataMonthsCount: number;
  junctionLabel: string;
  isLowConfidence: boolean;
};

function buildLinearPredictor(values: number[]): (x: number) => number {
  const n = values.length;
  if (n === 0) return () => 0;
  if (n === 1) return () => values[0];

  let sumX = 0,
    sumY = 0,
    sumXY = 0,
    sumX2 = 0;
  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += values[i];
    sumXY += i * values[i];
    sumX2 += i * i;
  }
  const denom = n * sumX2 - sumX * sumX;
  if (denom === 0) {
    const avg = sumY / n;
    return () => avg;
  }
  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  return (x: number) => slope * x + intercept;
}

export function useForecast({
  selectedPeriod,
  revenues,
  costs,
}: UseForecastArgs): UseForecastReturn {
  return useMemo(() => {
    // Scan last 12 months to find data
    const last12Periods = getLastNPeriods(selectedPeriod, 12);
    const last12 = last12Periods.map((p) => ({
      period: p,
      snapshot: getSnapshotForPeriod(p, revenues, costs),
    }));

    // Filter to months with real data
    const dataMonths = last12.filter(
      ({ snapshot }) => snapshot.revenue > 0 || snapshot.totalCosts > 0
    );

    const dataMonthsCount = dataMonths.length;
    const hasEnoughData = dataMonthsCount >= 2;

    // Chart: show last 3 months ending at selectedPeriod for context
    const histPeriods = last12Periods.slice(-3);
    const histSnapshots = histPeriods.map((p) =>
      getSnapshotForPeriod(p, revenues, costs)
    );

    if (!hasEnoughData) {
      return {
        chartData: histSnapshots.map((s) => ({
          label: s.label,
          revenue: s.revenue > 0 ? s.revenue : null,
          costs: s.totalCosts > 0 ? s.totalCosts : null,
          profit: s.revenue > 0 || s.totalCosts > 0 ? s.profit : null,
          projRevenue: null,
          projCosts: null,
          projProfit: null,
        })),
        nextMonthRevenue: 0,
        nextMonthCosts: 0,
        nextMonthProfit: 0,
        confidenceNote: "Add at least 2 months of data to unlock forecasting.",
        hasEnoughData: false,
        dataMonthsCount,
        junctionLabel: histSnapshots[2]?.label ?? "",
        isLowConfidence: true,
      };
    }

    // Use most recent up to 6 data months for regression
    const regressionMonths = dataMonths.slice(-6);
    const predictRev = buildLinearPredictor(
      regressionMonths.map(({ snapshot }) => snapshot.revenue)
    );
    const predictCost = buildLinearPredictor(
      regressionMonths.map(({ snapshot }) => snapshot.totalCosts)
    );

    // Projected months: selectedPeriod+1, +2, +3
    const proj1Period = getNextPeriod(selectedPeriod);
    const proj2Period = getNextPeriod(proj1Period);
    const proj3Period = getNextPeriod(proj2Period);

    const n = regressionMonths.length;
    const proj1Rev = Math.max(0, predictRev(n));
    const proj1Cost = Math.max(0, predictCost(n));
    const proj2Rev = Math.max(0, predictRev(n + 1));
    const proj2Cost = Math.max(0, predictCost(n + 1));
    const proj3Rev = Math.max(0, predictRev(n + 2));
    const proj3Cost = Math.max(0, predictCost(n + 2));

    // Chart data: first two historical points (no projection), junction (both), projected only
    const chartData: ForecastChartPoint[] = [
      {
        label: histSnapshots[0].label,
        revenue: histSnapshots[0].revenue,
        costs: histSnapshots[0].totalCosts,
        profit: histSnapshots[0].profit,
        projRevenue: null,
        projCosts: null,
        projProfit: null,
      },
      {
        label: histSnapshots[1].label,
        revenue: histSnapshots[1].revenue,
        costs: histSnapshots[1].totalCosts,
        profit: histSnapshots[1].profit,
        projRevenue: null,
        projCosts: null,
        projProfit: null,
      },
      // Junction: last historical point also starts the projected line
      {
        label: histSnapshots[2].label,
        revenue: histSnapshots[2].revenue,
        costs: histSnapshots[2].totalCosts,
        profit: histSnapshots[2].profit,
        projRevenue: histSnapshots[2].revenue,
        projCosts: histSnapshots[2].totalCosts,
        projProfit: histSnapshots[2].profit,
      },
      // Projected points
      {
        label: getPeriodLabel(proj1Period),
        revenue: null,
        costs: null,
        profit: null,
        projRevenue: proj1Rev,
        projCosts: proj1Cost,
        projProfit: proj1Rev - proj1Cost,
      },
      {
        label: getPeriodLabel(proj2Period),
        revenue: null,
        costs: null,
        profit: null,
        projRevenue: proj2Rev,
        projCosts: proj2Cost,
        projProfit: proj2Rev - proj2Cost,
      },
      {
        label: getPeriodLabel(proj3Period),
        revenue: null,
        costs: null,
        profit: null,
        projRevenue: proj3Rev,
        projCosts: proj3Cost,
        projProfit: proj3Rev - proj3Cost,
      },
    ];

    const isLowConfidence = dataMonthsCount <= 3;
    const confidenceNote = isLowConfidence
      ? "Low confidence — add more months for accuracy"
      : `Based on ${dataMonthsCount} months of data`;

    return {
      chartData,
      nextMonthRevenue: proj1Rev,
      nextMonthCosts: proj1Cost,
      nextMonthProfit: proj1Rev - proj1Cost,
      confidenceNote,
      hasEnoughData: true,
      dataMonthsCount,
      junctionLabel: histSnapshots[2].label,
      isLowConfidence,
    };
  }, [selectedPeriod, revenues, costs]);
}
