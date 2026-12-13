import { useMemo } from "react";
import type {
  CategoryBreakdownItem,
  EngineInsight,
  PeriodSnapshot,
} from "../types/finance";

type UseInsightsEngineArgs = {
  currentSnapshot: PeriodSnapshot;
  previousMonthSnapshot: PeriodSnapshot;
  categoryBreakdown: CategoryBreakdownItem[];
  hasVariableCosts: boolean;
};

export function useInsightsEngine({
  currentSnapshot,
  previousMonthSnapshot,
  categoryBreakdown,
  hasVariableCosts,
}: UseInsightsEngineArgs): EngineInsight[] {
  return useMemo(() => {
    const insights: EngineInsight[] = [];
    const { revenue, totalCosts, fixedCosts, profitMargin } = currentSnapshot;

    // 100% fixed costs / no variable costs → critical anomaly
    if (totalCosts > 0 && !hasVariableCosts) {
      insights.push({
        id: "all-fixed-no-variable",
        category: "anomaly",
        severity: "critical",
        title: "Cost base is 100% fixed — no variable costs detected",
        description:
          "All costs for this period are tagged as fixed. Variable costs are zero. This almost always means incomplete data.",
        metric: "100% fixed costs",
        action:
          "Add variable costs (delivery, processing fees, materials) to make the model accurate.",
      });
    }

    // Costs growing faster than revenue → critical risk
    const revGrowth = revenue - previousMonthSnapshot.revenue;
    const costGrowth = totalCosts - previousMonthSnapshot.totalCosts;
    if (
      previousMonthSnapshot.revenue > 0 &&
      previousMonthSnapshot.totalCosts > 0 &&
      costGrowth > 0 &&
      costGrowth > revGrowth
    ) {
      const costGrowthPct = (
        (costGrowth / previousMonthSnapshot.totalCosts) *
        100
      ).toFixed(1);
      const revGrowthPct =
        revGrowth >= 0
          ? `+${((revGrowth / previousMonthSnapshot.revenue) * 100).toFixed(1)}`
          : ((revGrowth / previousMonthSnapshot.revenue) * 100).toFixed(1);
      insights.push({
        id: "costs-outpacing-revenue",
        category: "profitability_risk",
        severity: "critical",
        title: "Costs are growing faster than revenue",
        description:
          "Cost growth outpaced revenue growth this month, compressing profit margin.",
        metric: `Costs +${costGrowthPct}% vs Revenue ${revGrowthPct}% MoM`,
        action:
          "Identify the biggest cost drivers and reduce discretionary spending before it compounds.",
      });
    }

    // Profit margin below 20% → warning
    if (profitMargin !== null && profitMargin >= 0 && profitMargin < 20) {
      insights.push({
        id: "low-margin",
        category: "profitability_risk",
        severity: "warning",
        title: "Profit margin is below 20%",
        description:
          "A margin under 20% leaves little buffer against unexpected costs or a weaker revenue month.",
        metric: `${profitMargin.toFixed(1)}% profit margin`,
        action:
          "Improve revenue quality, reduce fixed overhead, or reprice your offering.",
      });
    }

    // One category >60% of total costs → warning
    const dominant = categoryBreakdown[0];
    if (dominant && dominant.percentage > 60) {
      insights.push({
        id: "dominant-category",
        category: "cost_inefficiency",
        severity: "warning",
        title: `${dominant.categoryName} dominates the cost base`,
        description: `A single category over 60% of costs creates concentration risk and makes the P&L fragile.`,
        metric: `${dominant.percentage.toFixed(1)}% of total costs`,
        action:
          "Review whether this category is correctly scoped or if spend can be redistributed.",
      });
    }

    // Profit margin above 60% → healthy signal
    if (profitMargin !== null && profitMargin > 60) {
      insights.push({
        id: "high-margin",
        category: "growth_signal",
        severity: "healthy",
        title: "Exceptional profit margin",
        description:
          "A margin above 60% signals strong cost discipline and high-quality revenue.",
        metric: `${profitMargin.toFixed(1)}% profit margin`,
        action:
          "Document what is driving this result and protect those conditions as you scale.",
      });
    }

    // MoM revenue growth → growth signal
    if (revenue > 0 && previousMonthSnapshot.revenue > 0 && revenue > previousMonthSnapshot.revenue) {
      const growthPct = (
        ((revenue - previousMonthSnapshot.revenue) /
          previousMonthSnapshot.revenue) *
        100
      ).toFixed(1);
      insights.push({
        id: "mom-revenue-growth",
        category: "growth_signal",
        severity: "healthy",
        title: "Revenue is growing month over month",
        description:
          "Revenue increased versus the previous month — a positive momentum signal.",
        metric: `+${growthPct}% MoM revenue growth`,
        action:
          "Identify what drove the increase and reinforce those levers for sustained growth.",
      });
    }

    const order: Record<EngineInsight["severity"], number> = {
      critical: 0,
      warning: 1,
      healthy: 2,
    };
    return insights.sort((a, b) => order[a.severity] - order[b.severity]);
  }, [currentSnapshot, previousMonthSnapshot, categoryBreakdown, hasVariableCosts]);
}
