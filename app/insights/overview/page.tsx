"use client";

import { useDashboardData } from "../../../hooks/useDashboardData";
import { useDashboardAnalytics } from "../../../hooks/useDashboardAnalytics";
import { useInsightsEngine } from "../../../hooks/useInsightsEngine";
import { useChartData } from "../../../hooks/useChartData";
import { useBusinessDNA } from "../../../hooks/useBusinessDNA";
import { useAppContext } from "../../providers";
import ToastStack from "../../../components/shared/ToastStack";
import InsightsPanel from "../../../components/dashboard/InsightsPanel";
import BusinessDNAPanel from "../../../components/dashboard/BusinessDNAPanel";
import FadeIn from "../../../components/shared/FadeIn";

export default function InsightsOverviewPage() {
  const { selectedYear, selectedMonth, selectedPeriod, formatCurrency } = useAppContext();

  const data = useDashboardData({ selectedPeriod, selectedMonth, selectedYear });

  const analytics = useDashboardAnalytics({
    costs: data.costs,
    revenues: data.revenues,
    categories: data.categories,
    selectedPeriod,
    selectedYear,
  });

  const hasVariableCosts = analytics.effectiveCostsForSelectedPeriod.some((c) => !c.is_fixed);

  const engineInsights = useInsightsEngine({
    currentSnapshot: analytics.currentSnapshot,
    previousMonthSnapshot: analytics.previousMonthSnapshot,
    categoryBreakdown: analytics.categoryBreakdown,
    hasVariableCosts,
  });

  const { profitTrendPoints } = useChartData({
    yearlyChartData: analytics.yearlyChartData,
    categoryBreakdown: analytics.categoryBreakdown,
  });

  const businessDNA = useBusinessDNA({
    currentSnapshot: analytics.currentSnapshot,
    previousMonthSnapshot: analytics.previousMonthSnapshot,
    yearlySnapshots: analytics.yearlyChartData,
    dataMonthsCount: (() => {
      const s = new Set<string>();
      data.revenues.forEach((r) => s.add(r.period));
      data.costs.forEach((c) => s.add(c.period));
      return s.size;
    })(),
    fixedCosts: analytics.currentSnapshot.fixedCosts,
    variableCosts: analytics.currentSnapshot.variableCosts,
  });

  return (
    <div style={{ backgroundColor: "var(--bg-main)", minHeight: "100vh", color: "var(--text-primary)" }}>
      <ToastStack toasts={data.toasts} />
      <main className="site-shell">
        <FadeIn delay={0}>
          <InsightsPanel
            hasInsightData={
              !(analytics.effectiveCostsForSelectedPeriod.length === 0 && analytics.currentSnapshot.revenue === 0)
            }
            insightsEmptyMessage="Add at least one cost or revenue row for the selected period to unlock smarter operational commentary."
            categoryBreakdown={analytics.categoryBreakdown}
            costToRevenueRatio={analytics.currentSnapshot.costToRevenueRatio}
            averageMonthlyProfit={analytics.averageMonthlyProfit}
            smartInsights={analytics.smartInsights}
            engineInsights={engineInsights}
            selectedYear={selectedYear}
            yearlyChartData={analytics.yearlyChartData}
            profitTrendPoints={profitTrendPoints}
            formatCurrency={formatCurrency}
          />
        </FadeIn>

        <FadeIn delay={0.07}>
          <div style={{ marginTop: "24px" }}>
            <BusinessDNAPanel dna={businessDNA} />
          </div>
        </FadeIn>
      </main>
    </div>
  );
}
