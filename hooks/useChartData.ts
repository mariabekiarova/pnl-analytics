import { useMemo } from "react";
import type { CategoryBreakdownItem, PeriodSnapshot } from "../types/finance";

type YearlyChartRow = PeriodSnapshot;

export type MonthlyOverviewBar = YearlyChartRow & {
  month: string;
  costs: number;
  revenuePct: number;
  costsPct: number;
  profitPct: number;
};

export type DonutSlice = CategoryBreakdownItem & {
  dashArray: string;
  dashOffset: number;
  color: string;
};

type UseChartDataArgs = {
  yearlyChartData: YearlyChartRow[];
  categoryBreakdown: CategoryBreakdownItem[];
};

type UseChartDataReturn = {
  monthlyOverviewBars: MonthlyOverviewBar[];
  profitTrendPoints: string;
  donutChart: DonutSlice[];
};

export function useChartData({
  yearlyChartData,
  categoryBreakdown,
}: UseChartDataArgs): UseChartDataReturn {
  const maxMonthlyValue = useMemo(() => {
    const values = yearlyChartData.flatMap((row) => [
      row.revenue,
      row.totalCosts,
      Math.abs(row.profit),
    ]);
    return Math.max(...values, 1);
  }, [yearlyChartData]);

  const monthlyOverviewBars = useMemo<MonthlyOverviewBar[]>(() => {
    return yearlyChartData.map((row) => ({
      ...row,
      month: row.label.split(" ")[0],
      costs: row.totalCosts,
      revenuePct: (row.revenue / maxMonthlyValue) * 100,
      costsPct: (row.totalCosts / maxMonthlyValue) * 100,
      profitPct: (Math.abs(row.profit) / maxMonthlyValue) * 100,
    }));
  }, [yearlyChartData, maxMonthlyValue]);

  const profitTrendPoints = useMemo(() => {
    const width = 640;
    const height = 180;
    const padding = 18;

    const values = yearlyChartData.map((row) => row.profit);
    const min = Math.min(...values, 0);
    const max = Math.max(...values, 0);
    const range = max - min || 1;

    return yearlyChartData
      .map((row, index) => {
        const x =
          padding +
          (index * (width - padding * 2)) /
            Math.max(yearlyChartData.length - 1, 1);
        const y =
          height -
          padding -
          ((row.profit - min) / range) * (height - padding * 2);
        return `${x},${y}`;
      })
      .join(" ");
  }, [yearlyChartData]);

  const donutChart = useMemo<DonutSlice[]>(() => {
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    const colors = [
      "#0f172a",
      "#2563eb",
      "#16a34a",
      "#d97706",
      "#be123c",
      "#7c3aed",
    ];

    return categoryBreakdown.reduce<DonutSlice[]>((slices, item, index) => {
      const accumulated = slices.reduce((total, slice) => {
        const [dashValue] = slice.dashArray.split(" ");
        return total + Number(dashValue);
      }, 0);
      const dash = circumference * (item.percentage / 100);
      const gap = circumference - dash;

      slices.push({
        ...item,
        dashArray: `${dash} ${gap}`,
        dashOffset: -accumulated,
        color: colors[index % colors.length],
      });

      return slices;
    }, []);
  }, [categoryBreakdown]);

  return { monthlyOverviewBars, profitTrendPoints, donutChart };
}
