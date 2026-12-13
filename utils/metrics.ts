import type { Cost, Revenue, CategoryBreakdownItem, PeriodSnapshot } from "../types/finance";
import { comparePeriods, getPeriodLabel } from "./period";

export function isCostActiveInPeriod(cost: Cost, period: string) {
  if (!cost.is_active) return false;

  if (!cost.is_fixed) {
    return cost.period === period;
  }

  const start = cost.start_period || cost.period;
  const end = cost.end_period || null;

  return comparePeriods(start, period) <= 0 && (!end || comparePeriods(period, end) <= 0);
}

export function getEffectiveCostsForPeriod(costs: Cost[], period: string) {
  return costs.filter((cost) => isCostActiveInPeriod(cost, period));
}

export function safeGrowthPercent(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function getRevenueForPeriod(revenues: Revenue[], period: string) {
  const rows = revenues.filter((revenue) => revenue.period === period);
  if (rows.length === 0) return 0;
  return rows[0].amount;
}

export function getDuplicateRevenuePeriods(revenues: Revenue[]) {
  const counts = new Map<string, number>();

  revenues.forEach((revenue) => {
    counts.set(revenue.period, (counts.get(revenue.period) || 0) + 1);
  });

  return Array.from(counts.entries())
    .filter(([, count]) => count > 1)
    .map(([period]) => period);
}

export function getSnapshotForPeriod(
  period: string,
  revenues: Revenue[],
  costs: Cost[]
): PeriodSnapshot {
  const effectiveCosts = getEffectiveCostsForPeriod(costs, period);
  const revenue = getRevenueForPeriod(revenues, period);

  const fixedCosts = effectiveCosts
    .filter((cost) => cost.is_fixed)
    .reduce((sum, cost) => sum + Number(cost.amount), 0);

  const variableCosts = effectiveCosts
    .filter((cost) => !cost.is_fixed)
    .reduce((sum, cost) => sum + Number(cost.amount), 0);

  const totalCosts = fixedCosts + variableCosts;
  const profit = revenue - totalCosts;

  return {
    period,
    label: getPeriodLabel(period),
    revenue,
    fixedCosts,
    variableCosts,
    totalCosts,
    profit,
    profitMargin: revenue > 0 ? (profit / revenue) * 100 : null,
    costToRevenueRatio: revenue > 0 ? (totalCosts / revenue) * 100 : null,
  };
}

export function getCategoryBreakdown(
  costs: Cost[],
  categoryMap: Map<string, string>
): CategoryBreakdownItem[] {
  const totals: Record<string, number> = {};
  const totalCosts = costs.reduce((sum, cost) => sum + Number(cost.amount), 0);

  costs.forEach((cost) => {
    const categoryName =
      (cost.category_id && categoryMap.get(cost.category_id)) ||
      cost.category ||
      "Uncategorized";

    totals[categoryName] = (totals[categoryName] || 0) + Number(cost.amount);
  });

  return Object.entries(totals)
    .map(([categoryName, total]) => ({
      categoryName,
      total,
      percentage: totalCosts > 0 ? (total / totalCosts) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);
}