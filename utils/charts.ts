import type {
  Category,
  CategorySeries,
  CategoryTrendRow,
  Cost,
  CumulativeProfitRow,
  OverlayRow,
  PeriodSnapshot,
  Revenue,
  TrendDirection,
} from "../types/finance";
import { getSnapshotForPeriod, getEffectiveCostsForPeriod } from "./metrics";
import { buildPeriod, months, sortPeriods } from "./period";

export function getTrendDirection(values: number[]): TrendDirection {
  if (values.length < 3) return "flat";

  const [a, b, c] = values.slice(-3);

  if (a < b && b < c) return "up";
  if (a > b && b > c) return "down";
  if (a === b && b === c) return "flat";
  return "mixed";
}

export function buildYearlySnapshots(
  year: number,
  revenues: Revenue[],
  costs: Cost[]
): PeriodSnapshot[] {
  return months
    .map((month) => {
      const period = buildPeriod(year, month);
      return getSnapshotForPeriod(period, revenues, costs);
    })
    .filter((snapshot) => {
      // Include months where the computed snapshot has real values.
      // This covers: direct revenue entries, direct cost entries, AND months
      // where fixed costs are actively propagated (totalCosts > 0).
      // Months with both revenue = 0 and totalCosts = 0 are true phantom points.
      return snapshot.revenue > 0 || snapshot.totalCosts > 0;
    });
}

export function buildOverlayChartData(snapshots: PeriodSnapshot[]): OverlayRow[] {
  return snapshots.map((snapshot) => ({
    period: snapshot.period,
    label: snapshot.label,
    revenue: snapshot.revenue,
    costs: snapshot.totalCosts,
    profit: snapshot.profit,
  }));
}

export function buildCumulativeProfitData(snapshots: PeriodSnapshot[]): CumulativeProfitRow[] {
  let running = 0;

  return snapshots.map((snapshot) => {
    running += snapshot.profit;

    return {
      period: snapshot.period,
      monthlyProfit: snapshot.profit,
      cumulativeProfit: running,
    };
  });
}

export function buildCategoryTrendRows(
  periods: string[],
  costs: Cost[],
  categories: Category[]
): CategoryTrendRow[] {
  const categoryMap = new Map<string, string>();
  categories.forEach((category) => categoryMap.set(category.id, category.name));

  return periods.map((period) => {
    const effectiveCosts = getEffectiveCostsForPeriod(costs, period);
    const bucket: Record<string, number> = {};

    effectiveCosts.forEach((cost) => {
      const categoryName =
        (cost.category_id && categoryMap.get(cost.category_id)) ||
        cost.category ||
        "Uncategorized";

      bucket[categoryName] = (bucket[categoryName] || 0) + Number(cost.amount);
    });

    return {
      period,
      categories: bucket,
    };
  });
}

export function buildCategorySeries(rows: CategoryTrendRow[]): CategorySeries[] {
  const categoryNames = new Set<string>();

  rows.forEach((row) => {
    Object.keys(row.categories).forEach((name) => categoryNames.add(name));
  });

  return Array.from(categoryNames)
    .sort((a, b) => a.localeCompare(b))
    .map((categoryName) => ({
      categoryName,
      points: rows.map((row) => ({
        period: row.period,
        value: row.categories[categoryName] || 0,
      })),
    }));
}

export function getAllKnownPeriods(costs: Cost[], revenues: { period: string }[]) {
  const periods = new Set<string>();

  costs.forEach((cost) => periods.add(cost.period));
  costs.forEach((cost) => {
    if (cost.start_period) periods.add(cost.start_period);
    if (cost.end_period) periods.add(cost.end_period);
  });
  revenues.forEach((revenue) => periods.add(revenue.period));

  return sortPeriods(Array.from(periods));
}