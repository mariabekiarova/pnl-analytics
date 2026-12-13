import type {
  CategoryBreakdownItem,
  Cost,
  NextAction,
  PeriodSnapshot,
  SmartInsight,
  TrendDirection,
} from "../types/finance";

type InsightInput = {
  selectedPeriod: string;
  currentSnapshot: PeriodSnapshot;
  previousMonthSnapshot: PeriodSnapshot;
  previousYearSnapshot: PeriodSnapshot;
  yearlySnapshots: PeriodSnapshot[];
  categoryBreakdown: CategoryBreakdownItem[];
  effectiveCosts: Cost[];
  duplicateRevenuePeriods: string[];
  revenueTrend: TrendDirection;
  costTrend: TrendDirection;
  profitTrend: TrendDirection;
};

export function generateSmartInsights(input: InsightInput): SmartInsight[] {
  const {
    selectedPeriod,
    currentSnapshot,
    previousMonthSnapshot,
    previousYearSnapshot,
    yearlySnapshots,
    categoryBreakdown,
    effectiveCosts,
    duplicateRevenuePeriods,
    revenueTrend,
    costTrend,
    profitTrend,
  } = input;

  const insights: SmartInsight[] = [];

  const hasOnlyOneMonthWithData =
    yearlySnapshots.filter((snapshot) => snapshot.revenue > 0 || snapshot.totalCosts > 0).length <= 1;

  const hasVariableCosts = effectiveCosts.some((cost) => !cost.is_fixed);
  const fixedShare =
    currentSnapshot.totalCosts > 0
      ? (currentSnapshot.fixedCosts / currentSnapshot.totalCosts) * 100
      : 0;

  if (currentSnapshot.revenue === 0) {
    insights.push({
      id: "no-revenue",
      title: "No revenue recorded",
      message: `There is no revenue recorded for ${selectedPeriod}. That blocks clean margin and growth analysis.`,
      severity: "warning",
      action: "Add revenue for this period.",
    });
  }

  if (currentSnapshot.totalCosts === 0) {
    insights.push({
      id: "no-costs",
      title: "No costs recorded",
      message: `There are no active costs flowing through ${selectedPeriod}.`,
      severity: "warning",
      action: "Add at least one cost to make the P&L realistic.",
    });
  }

  if (!hasVariableCosts && currentSnapshot.totalCosts > 0) {
    insights.push({
      id: "no-variable-costs",
      title: "No variable costs recorded",
      message:
        "Your business shows 0 variable costs for this period. That usually means missing data or an unrealistic cost model.",
      severity: "warning",
      action: "Add delivery, payment processing, production, or other variable expenses.",
    });
  }

  if (duplicateRevenuePeriods.length > 0) {
    insights.push({
      id: "duplicate-revenue-rows",
      title: "Duplicate revenue rows detected",
      message:
        "Multiple revenue rows exist for the same period. Comparisons can become misleading when this happens.",
      severity: "critical",
      action: "Clean duplicate rows in the revenues table.",
    });
  }

  if (hasOnlyOneMonthWithData) {
    insights.push({
      id: "only-one-month",
      title: "Very limited history",
      message:
        "You only have one month with financial data. Trend quality is weak and comparisons are fragile.",
      severity: "info",
      action: "Add at least 2 more months of data.",
    });
  }

  if (currentSnapshot.profit < 0) {
    insights.push({
      id: "negative-profit",
      title: "Business is currently unprofitable",
      message:
        "Total costs are higher than revenue in the selected period, so profit is negative.",
      severity: "critical",
      action: "Reduce cost drivers or improve revenue before scaling.",
    });
  }

  if (
    previousMonthSnapshot.profit !== 0 &&
    currentSnapshot.profit < previousMonthSnapshot.profit &&
    ((previousMonthSnapshot.profit - currentSnapshot.profit) / Math.abs(previousMonthSnapshot.profit)) * 100 > 20
  ) {
    insights.push({
      id: "profit-drop-mom",
      title: "Profit dropped sharply vs previous month",
      message:
        "Profit fell by more than 20% compared with the immediately previous month.",
      severity: "critical",
      action: "Check whether revenue weakened, costs rose, or both moved against you.",
    });
  }

  if (currentSnapshot.revenue < previousMonthSnapshot.revenue) {
    insights.push({
      id: "revenue-down-mom",
      title: "Revenue is down vs previous month",
      message:
        "Revenue in the selected period is lower than the previous month.",
      severity: "warning",
      action: "Review sales activity, pricing, conversion, and seasonality.",
    });
  }

  const revenueGrowth =
    currentSnapshot.revenue - previousMonthSnapshot.revenue;
  const costGrowth =
    currentSnapshot.totalCosts - previousMonthSnapshot.totalCosts;

  if (costGrowth > 0 && revenueGrowth > 0 && costGrowth > revenueGrowth) {
    insights.push({
      id: "costs-rising-faster-than-revenue",
      title: "Costs are rising faster than revenue",
      message:
        "Revenue increased, but costs increased even faster. That squeezes profitability.",
      severity: "warning",
      action: "Slow cost expansion or improve gross efficiency.",
    });
  }

  if (
    currentSnapshot.costToRevenueRatio !== null &&
    currentSnapshot.costToRevenueRatio > 80
  ) {
    insights.push({
      id: "high-cost-ratio",
      title: "Cost base is dangerously heavy",
      message:
        "More than 80% of revenue is being absorbed by costs in the selected period.",
      severity: "critical",
      action: "Cut major cost drivers or improve pricing and revenue mix.",
    });
  }

  if (
    currentSnapshot.profitMargin !== null &&
    currentSnapshot.profitMargin < 10
  ) {
    insights.push({
      id: "low-profit-margin",
      title: "Profit margin is thin",
      message:
        "Profit margin is below 10%, which leaves little room for mistakes or slower months.",
      severity: "warning",
      action: "Strengthen revenue quality or reduce recurring cost pressure.",
    });
  }

  if (revenueTrend === "up") {
    insights.push({
      id: "revenue-up-3-months",
      title: "Revenue is rising across the last 3 months",
      message:
        "Revenue has increased in a clean upward pattern over the last 3 periods.",
      severity: "good",
      action: "Protect what is driving growth and avoid overreacting with new fixed costs.",
    });
  }

  if (profitTrend === "up") {
    insights.push({
      id: "profit-improving",
      title: "Profit is improving consistently",
      message:
        "Profit has improved over the last 3 periods, which suggests healthier business momentum.",
      severity: "good",
      action: "Document what changed and keep repeating the winning pattern.",
    });
  }

  if (costTrend === "up" && revenueTrend !== "up") {
    insights.push({
      id: "costs-up-profit-pressure",
      title: "Costs are increasing without matching revenue strength",
      message:
        "Costs increased 3 months in a row, but revenue does not show the same clean upward trend.",
      severity: "warning",
      action: "Pause cost expansion until revenue momentum catches up.",
    });
  }

  if (fixedShare === 100 && currentSnapshot.totalCosts > 0) {
    insights.push({
      id: "all-fixed-costs",
      title: "Cost model looks too rigid",
      message:
        "Fixed costs represent 100% of your cost base in this period. That often signals missing variable expenses.",
      severity: "warning",
      action: "Record variable costs to make the model more realistic.",
    });
  }

  const dominantCategory = categoryBreakdown[0];
  if (dominantCategory && dominantCategory.percentage > 60) {
    insights.push({
      id: "dominant-category",
      title: "One category dominates the cost base",
      message: `${dominantCategory.categoryName} accounts for more than 60% of total costs.`,
      severity: "warning",
      action: "Review whether this category is oversized or incorrectly grouped.",
    });
  }

  if (
    previousYearSnapshot.revenue > 0 &&
    currentSnapshot.revenue > previousYearSnapshot.revenue &&
    currentSnapshot.profit > previousYearSnapshot.profit
  ) {
    insights.push({
      id: "yoy-improvement",
      title: "The business is stronger than the same month last year",
      message:
        "Both revenue and profit are ahead of the same month in the previous year.",
      severity: "good",
      action: "Use this as a confidence signal, but validate whether the growth is sustainable.",
    });
  }

  const priorityOrder: Record<SmartInsight["severity"], number> = {
    critical: 0,
    warning: 1,
    good: 2,
    info: 3,
  };

  return insights.sort((a, b) => priorityOrder[a.severity] - priorityOrder[b.severity]);
}

export function generateNextActions(params: {
  currentSnapshot: PeriodSnapshot;
  categoryCount: number;
  effectiveCostsCount: number;
  yearDataCount: number;
}): NextAction[] {
  const { currentSnapshot, categoryCount, effectiveCostsCount, yearDataCount } = params;

  const actions: NextAction[] = [];

  if (currentSnapshot.revenue === 0) {
    actions.push({
      id: "add-revenue",
      title: "Add revenue",
      message: "Revenue is missing for the selected period, so margin and growth analysis stay partial.",
      action: "Save revenue for the selected period.",
    });
  }

  if (categoryCount === 0) {
    actions.push({
      id: "add-category",
      title: "Create a category",
      message: "You need categories to unlock cleaner cost breakdowns and trend reporting.",
      action: "Add your first category.",
    });
  }

  if (effectiveCostsCount === 0) {
    actions.push({
      id: "add-cost",
      title: "Add a cost",
      message: "There are no active costs for the selected period yet.",
      action: "Record at least one cost for this period.",
    });
  }

  if (yearDataCount < 3) {
    actions.push({
      id: "expand-history",
      title: "Expand historical data",
      message: "Trend quality improves a lot once you have at least 3 months of data.",
      action: "Add more months of revenue and cost history.",
    });
  }

  return actions.slice(0, 4);
}

export function generateExecutiveSummary(params: {
  periodLabel: string;
  currentSnapshot: PeriodSnapshot;
  revenueYoY: number | null;
  revenueYoYPct: number | null;
  profitYoY: number | null;
  profitYoYPct: number | null;
  revenueVsPreviousMonth: number | null;
  profitVsPreviousMonth: number | null;
  categoryBreakdown: CategoryBreakdownItem[];
  smartInsights: SmartInsight[];
}) {
  const {
    periodLabel,
    currentSnapshot,
    revenueYoY,
    revenueYoYPct,
    profitYoY,
    profitYoYPct,
    revenueVsPreviousMonth,
    profitVsPreviousMonth,
    categoryBreakdown,
    smartInsights,
  } = params;

  const topCategory = categoryBreakdown[0];
  const topInsight = smartInsights[0];

  const lines = [
    `Executive Summary`,
    ``,
    `Selected period: ${periodLabel}`,
    `Revenue: ${currentSnapshot.revenue}`,
    `Costs: ${currentSnapshot.totalCosts}`,
    `Profit: ${currentSnapshot.profit}`,
    `Profit margin: ${currentSnapshot.profitMargin !== null ? `${currentSnapshot.profitMargin.toFixed(1)}%` : "—"}`,
    `Month-over-month revenue change: ${revenueVsPreviousMonth !== null ? revenueVsPreviousMonth : "—"}`,
    `Month-over-month profit change: ${profitVsPreviousMonth !== null ? profitVsPreviousMonth : "—"}`,
    `Year-over-year revenue change: ${revenueYoY !== null ? revenueYoY : "—"}${revenueYoYPct !== null ? ` (${revenueYoYPct.toFixed(1)}%)` : ""}`,
    `Year-over-year profit change: ${profitYoY !== null ? profitYoY : "—"}${profitYoYPct !== null ? ` (${profitYoYPct.toFixed(1)}%)` : ""}`,
    `Biggest cost driver: ${topCategory ? `${topCategory.categoryName} (${topCategory.percentage.toFixed(1)}%)` : "—"}`,
    `Top warning/opportunity: ${topInsight ? `${topInsight.title} - ${topInsight.message}` : "—"}`,
  ];

  return lines.join("\n");
}