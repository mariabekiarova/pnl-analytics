import { useMemo } from "react";
import type { Category, Cost, Revenue } from "../types/finance";
import {
  generateExecutiveSummary,
  generateNextActions,
  generateSmartInsights,
} from "../utils/insights";
import {
  getCategoryBreakdown,
  getDuplicateRevenuePeriods,
  getEffectiveCostsForPeriod,
  getSnapshotForPeriod,
  safeGrowthPercent,
} from "../utils/metrics";
import {
  buildCategorySeries,
  buildCategoryTrendRows,
  buildCumulativeProfitData,
  buildOverlayChartData,
  buildYearlySnapshots,
  getAllKnownPeriods,
  getTrendDirection,
} from "../utils/charts";
import {
  getLastNPeriods,
  getPeriodLabel,
  getPreviousPeriod,
  getPreviousYearPeriod,
} from "../utils/period";

type UseDashboardAnalyticsArgs = {
  costs: Cost[];
  revenues: Revenue[];
  categories: Category[];
  selectedPeriod: string;
  selectedYear: number;
};

export function useDashboardAnalytics({
  costs,
  revenues,
  categories,
  selectedPeriod,
  selectedYear,
}: UseDashboardAnalyticsArgs) {
  return useMemo(() => {
    const currentSnapshot = getSnapshotForPeriod(selectedPeriod, revenues, costs);

    const previousPeriod = getPreviousPeriod(selectedPeriod);
    const previousMonthSnapshot = getSnapshotForPeriod(previousPeriod, revenues, costs);

    const previousYearPeriod = getPreviousYearPeriod(selectedPeriod);
    const previousYearSnapshot = getSnapshotForPeriod(previousYearPeriod, revenues, costs);

    const yearlySnapshots = buildYearlySnapshots(selectedYear, revenues, costs);
    const previousYearlySnapshots = buildYearlySnapshots(selectedYear - 1, revenues, costs);

    const currentPeriodMonth = Number(selectedPeriod.split("-")[1]);
    const ytdPeriods = Array.from({ length: currentPeriodMonth }, (_, index) => {
      const monthNumber = String(index + 1).padStart(2, "0");
      return `${selectedYear}-${monthNumber}`;
    });

    const previousYtdPeriods = ytdPeriods.map((period) => {
      const [year, month] = period.split("-");
      return `${Number(year) - 1}-${month}`;
    });

    const yearToDateSnapshot = ytdPeriods.reduce(
      (acc, period) => {
        const snapshot = getSnapshotForPeriod(period, revenues, costs);
        const revenue = acc.revenue + snapshot.revenue;
        const fixedCosts = acc.fixedCosts + snapshot.fixedCosts;
        const variableCosts = acc.variableCosts + snapshot.variableCosts;
        const totalCosts = fixedCosts + variableCosts;
        const profit = revenue - totalCosts;

        return {
          period: `${selectedYear}-YTD`,
          label: `${selectedYear} YTD`,
          revenue,
          fixedCosts,
          variableCosts,
          totalCosts,
          profit,
          profitMargin: revenue > 0 ? (profit / revenue) * 100 : null,
          costToRevenueRatio: revenue > 0 ? (totalCosts / revenue) * 100 : null,
        };
      },
      {
        period: `${selectedYear}-YTD`,
        label: `${selectedYear} YTD`,
        revenue: 0,
        fixedCosts: 0,
        variableCosts: 0,
        totalCosts: 0,
        profit: 0,
        profitMargin: null as number | null,
        costToRevenueRatio: null as number | null,
      }
    );

    const previousYearToDateSnapshot = previousYtdPeriods.reduce(
      (acc, period) => {
        const snapshot = getSnapshotForPeriod(period, revenues, costs);
        const revenue = acc.revenue + snapshot.revenue;
        const fixedCosts = acc.fixedCosts + snapshot.fixedCosts;
        const variableCosts = acc.variableCosts + snapshot.variableCosts;
        const totalCosts = fixedCosts + variableCosts;
        const profit = revenue - totalCosts;

        return {
          period: `${selectedYear - 1}-YTD`,
          label: `${selectedYear - 1} YTD`,
          revenue,
          fixedCosts,
          variableCosts,
          totalCosts,
          profit,
          profitMargin: revenue > 0 ? (profit / revenue) * 100 : null,
          costToRevenueRatio: revenue > 0 ? (totalCosts / revenue) * 100 : null,
        };
      },
      {
        period: `${selectedYear - 1}-YTD`,
        label: `${selectedYear - 1} YTD`,
        revenue: 0,
        fixedCosts: 0,
        variableCosts: 0,
        totalCosts: 0,
        profit: 0,
        profitMargin: null as number | null,
        costToRevenueRatio: null as number | null,
      }
    );

    const revenueVsPreviousMonth =
      currentSnapshot.revenue - previousMonthSnapshot.revenue;
    const costsVsPreviousMonth =
      currentSnapshot.totalCosts - previousMonthSnapshot.totalCosts;
    const profitVsPreviousMonth =
      currentSnapshot.profit - previousMonthSnapshot.profit;

    const revenueGrowthVsPreviousMonthPct = safeGrowthPercent(
      currentSnapshot.revenue,
      previousMonthSnapshot.revenue
    );

    const profitGrowthVsPreviousMonthPct = safeGrowthPercent(
      currentSnapshot.profit,
      previousMonthSnapshot.profit
    );

    const revenueYoY = currentSnapshot.revenue - previousYearSnapshot.revenue;
    const revenueYoYPct = safeGrowthPercent(
      currentSnapshot.revenue,
      previousYearSnapshot.revenue
    );

    const profitYoY = currentSnapshot.profit - previousYearSnapshot.profit;
    const profitYoYPct = safeGrowthPercent(
      currentSnapshot.profit,
      previousYearSnapshot.profit
    );

    const categoryMap = new Map<string, string>();
    categories.forEach((category) => categoryMap.set(category.id, category.name));

    const effectiveCostsForSelectedPeriod = getEffectiveCostsForPeriod(costs, selectedPeriod);

    const categoryBreakdown = getCategoryBreakdown(
      effectiveCostsForSelectedPeriod,
      categoryMap
    );

    const averageMonthlyProfit =
      yearlySnapshots.length > 0
        ? yearlySnapshots.reduce((sum, snapshot) => sum + snapshot.profit, 0) /
          yearlySnapshots.length
        : 0;

    const bestMonth =
      [...yearlySnapshots].sort((a, b) => b.profit - a.profit)[0] || null;

    const worstMonth =
      [...yearlySnapshots].sort((a, b) => a.profit - b.profit)[0] || null;

    const overlayChartData = buildOverlayChartData(yearlySnapshots);
    const cumulativeProfitData = buildCumulativeProfitData(yearlySnapshots);

    const allKnownPeriods = getAllKnownPeriods(costs, revenues);
    const categoryTrendRows = buildCategoryTrendRows(allKnownPeriods, costs, categories);
    const categoryTrendSeries = buildCategorySeries(categoryTrendRows);

    const last3Periods = getLastNPeriods(selectedPeriod, 3);
    const last3Snapshots = last3Periods.map((period) =>
      getSnapshotForPeriod(period, revenues, costs)
    );

    const revenueTrend = getTrendDirection(last3Snapshots.map((snapshot) => snapshot.revenue));
    const costTrend = getTrendDirection(last3Snapshots.map((snapshot) => snapshot.totalCosts));
    const profitTrend = getTrendDirection(last3Snapshots.map((snapshot) => snapshot.profit));

    const duplicateRevenuePeriods = getDuplicateRevenuePeriods(revenues);

    const smartInsights = generateSmartInsights({
      selectedPeriod,
      currentSnapshot,
      previousMonthSnapshot,
      previousYearSnapshot,
      yearlySnapshots,
      categoryBreakdown,
      effectiveCosts: effectiveCostsForSelectedPeriod,
      duplicateRevenuePeriods,
      revenueTrend,
      costTrend,
      profitTrend,
    });

    const nextActions = generateNextActions({
      currentSnapshot,
      categoryCount: categories.length,
      effectiveCostsCount: effectiveCostsForSelectedPeriod.length,
      yearDataCount: yearlySnapshots.filter(
        (snapshot) => snapshot.revenue > 0 || snapshot.totalCosts > 0
      ).length,
    });

    const _profitUp = currentSnapshot.profit > previousMonthSnapshot.profit;
    const _revenueUp = currentSnapshot.revenue > previousMonthSnapshot.revenue;
    const _revenueDown = currentSnapshot.revenue < previousMonthSnapshot.revenue;
    const _costsDown = currentSnapshot.totalCosts < previousMonthSnapshot.totalCosts;
    const _costsUp = currentSnapshot.totalCosts > previousMonthSnapshot.totalCosts;
    const _profitDown = currentSnapshot.profit < previousMonthSnapshot.profit;
    const _currentMarginVal = currentSnapshot.profitMargin ?? 0;
    const _prevMarginVal = previousMonthSnapshot.profitMargin ?? 0;
    const _marginDown = _currentMarginVal < _prevMarginVal;
    const _prevMonthName = previousMonthSnapshot.label.split(" ")[0];
    const _currMonthName = getPeriodLabel(selectedPeriod).split(" ")[0];

    const comparisonSummary =
      previousMonthSnapshot.revenue === 0 &&
      previousMonthSnapshot.totalCosts === 0
        ? "Not enough data for previous-month comparison yet."
        : _profitUp && _revenueUp && _costsDown
        ? "Strong month — revenue up, costs down, profit improved."
        : _profitUp && _costsUp
        ? "Profit grew despite higher costs — revenue growth outpaced cost increases."
        : _revenueDown && _profitDown && _marginDown
        ? `Difficult month — revenue, profit, and margin all fell vs ${_prevMonthName}.`
        : _revenueDown && _profitDown
        ? "Revenue declined vs last month — monitor closely."
        : _profitUp
        ? `${_currMonthName} is ahead of ${_prevMonthName} on profit.`
        : _profitDown
        ? `${_currMonthName} is behind ${_prevMonthName} on profit.`
        : `${_currMonthName} is flat versus ${_prevMonthName}.`;

    const trendSummary =
      revenueTrend === "up" && profitTrend === "up"
        ? "Revenue and profit are both trending upward across the last 3 periods."
        : costTrend === "up" && revenueTrend !== "up"
        ? "Costs are climbing faster than business momentum."
        : "Trend picture is mixed. Use more monthly history for a stronger read.";

    const executiveSummary = generateExecutiveSummary({
      periodLabel: getPeriodLabel(selectedPeriod),
      currentSnapshot,
      revenueYoY,
      revenueYoYPct,
      profitYoY,
      profitYoYPct,
      revenueVsPreviousMonth,
      profitVsPreviousMonth,
      categoryBreakdown,
      smartInsights,
    });

    return {
      currentSnapshot,
      previousMonthSnapshot,
      previousYearSnapshot,
      yearToDateSnapshot,
      previousYearToDateSnapshot,

      revenueVsPreviousMonth,
      costsVsPreviousMonth,
      profitVsPreviousMonth,

      revenueGrowthVsPreviousMonthPct,
      profitGrowthVsPreviousMonthPct,

      revenueYoY,
      revenueYoYPct,
      profitYoY,
      profitYoYPct,

      effectiveCostsForSelectedPeriod,
      categoryBreakdown,

      yearlyChartData: yearlySnapshots,
      previousYearlyChartData: previousYearlySnapshots,
      allPeriodsChartData: allKnownPeriods.map((period) =>
        getSnapshotForPeriod(period, revenues, costs)
      ),
      overlayChartData,
      cumulativeProfitData,
      categoryTrendRows,
      categoryTrendSeries,

      averageMonthlyProfit,
      bestMonth,
      worstMonth,

      duplicateRevenuePeriods,

      smartInsights,
      nextActions,

      comparisonSummary,
      trendSummary,
      executiveSummary,

      trendDirections: {
        revenue: revenueTrend,
        costs: costTrend,
        profit: profitTrend,
      },
    };
  }, [costs, revenues, categories, selectedPeriod, selectedYear]);
}