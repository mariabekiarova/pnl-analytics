import { useMemo } from "react";
import type { Cost, Revenue } from "../types/finance";
import { buildPeriod, months } from "../utils/period";
import { getSnapshotForPeriod } from "../utils/metrics";

export type QuarterData = {
  qIndex: number;
  label: string;
  year: number;
  totalRevenue: number;
  totalCosts: number;
  totalProfit: number;
  avgMargin: number;
  bestMonth: string;
  bestMonthProfit: number;
  qoqChange: number | null;
  hasData: boolean;
};

// Month index ranges per quarter (0-based indices into the months array)
const QUARTER_MONTH_INDICES: number[][] = [
  [0, 1, 2],  // Q1: Jan, Feb, Mar
  [3, 4, 5],  // Q2: Apr, May, Jun
  [6, 7, 8],  // Q3: Jul, Aug, Sep
  [9, 10, 11], // Q4: Oct, Nov, Dec
];

type Args = {
  selectedYear: number;
  revenues: Revenue[];
  costs: Cost[];
};

export function useQuarterlyAnalysis({ selectedYear, revenues, costs }: Args): QuarterData[] {
  return useMemo(() => {
    const quarters: QuarterData[] = [];

    for (let q = 0; q < 4; q++) {
      const monthIndices = QUARTER_MONTH_INDICES[q];
      let totalRevenue = 0;
      let totalCosts = 0;
      let bestMonthName = "";
      let bestMonthProfit = -Infinity;
      let hasData = false;

      for (const mi of monthIndices) {
        const period = buildPeriod(selectedYear, months[mi]);
        const snapshot = getSnapshotForPeriod(period, revenues, costs);

        if (snapshot.revenue > 0 || snapshot.totalCosts > 0) {
          hasData = true;
          totalRevenue += snapshot.revenue;
          totalCosts += snapshot.totalCosts;

          if (snapshot.profit > bestMonthProfit) {
            bestMonthProfit = snapshot.profit;
            bestMonthName = months[mi];
          }
        }
      }

      const totalProfit = totalRevenue - totalCosts;
      const avgMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

      quarters.push({
        qIndex: q + 1,
        label: `Q${q + 1}`,
        year: selectedYear,
        totalRevenue,
        totalCosts,
        totalProfit,
        avgMargin,
        bestMonth: bestMonthName,
        bestMonthProfit: hasData && bestMonthProfit > -Infinity ? bestMonthProfit : 0,
        qoqChange: null,
        hasData,
      });
    }

    // Compute QoQ % change in profit vs the previous quarter
    for (let q = 1; q < 4; q++) {
      const prev = quarters[q - 1];
      const curr = quarters[q];
      if (curr.hasData && prev.totalProfit !== 0) {
        curr.qoqChange =
          ((curr.totalProfit - prev.totalProfit) / Math.abs(prev.totalProfit)) * 100;
      } else {
        curr.qoqChange = null;
      }
    }

    return quarters;
  }, [selectedYear, revenues, costs]);
}
