"use client";

import { getPeriodLabel, getPreviousPeriod } from "../../../utils/period";
import { useDashboardData } from "../../../hooks/useDashboardData";
import { useDashboardAnalytics } from "../../../hooks/useDashboardAnalytics";
import { useChartData } from "../../../hooks/useChartData";
import { useQuarterlyAnalysis } from "../../../hooks/useQuarterlyAnalysis";
import { useMonthNote } from "../../../hooks/useMonthNote";
import { useAppContext } from "../../providers";
import ToastStack from "../../../components/shared/ToastStack";
import VisualAnalyticsPanel from "../../../components/dashboard/VisualAnalyticsPanel";
import MonthComparisonPanel from "../../../components/dashboard/MonthComparisonPanel";
import QuarterlyPanel from "../../../components/dashboard/QuarterlyPanel";
import YearComparisonPanel from "../../../components/dashboard/YearComparisonPanel";
import FadeIn from "../../../components/shared/FadeIn";

export default function AnalyticsPage() {
  const { selectedYear, selectedMonth, selectedPeriod, formatCurrency } = useAppContext();

  const data = useDashboardData({ selectedPeriod, selectedMonth, selectedYear });

  const analytics = useDashboardAnalytics({
    costs: data.costs,
    revenues: data.revenues,
    categories: data.categories,
    selectedPeriod,
    selectedYear,
  });

  const { monthlyOverviewBars, donutChart } = useChartData({
    yearlyChartData: analytics.yearlyChartData,
    categoryBreakdown: analytics.categoryBreakdown,
  });

  const quarterlyData = useQuarterlyAnalysis({
    selectedYear,
    revenues: data.revenues,
    costs: data.costs,
  });

  const { savedNote } = useMonthNote(selectedPeriod);

  const previousPeriod = getPreviousPeriod(selectedPeriod);
  const comparisonEmptyMessage = `No data for ${getPeriodLabel(previousPeriod)} yet. Add revenue or costs for that period to unlock comparison.`;
  const softInk = "var(--text-secondary)";
  const ink = "var(--text-primary)";

  return (
    <div style={{ backgroundColor: "var(--bg-main)", minHeight: "100vh", color: "var(--text-primary)" }}>
      <ToastStack toasts={data.toasts} />
      <main className="site-shell">
        <FadeIn delay={0}>
          <VisualAnalyticsPanel
            selectedYear={selectedYear}
            selectedPeriodLabel={getPeriodLabel(selectedPeriod)}
            monthlyOverviewBars={monthlyOverviewBars}
            donutChart={donutChart}
            topCategoryPercentage={
              analytics.categoryBreakdown[0]
                ? `${analytics.categoryBreakdown[0].percentage.toFixed(0)}%`
                : "0%"
            }
            formatCurrency={formatCurrency}
            softInk={softInk}
            ink={ink}
            yearlyChartData={analytics.yearlyChartData}
          />
        </FadeIn>

        <FadeIn delay={0.07}>
          <div style={{ marginTop: "24px" }}>
            <MonthComparisonPanel
              selectedPeriodLabel={getPeriodLabel(selectedPeriod)}
              previousPeriodLabel={getPeriodLabel(previousPeriod)}
              currentSnapshot={analytics.currentSnapshot}
              previousSnapshot={analytics.previousMonthSnapshot}
              comparisonSummary={analytics.comparisonSummary}
              comparisonEmptyMessage={comparisonEmptyMessage}
              formatCurrency={formatCurrency}
              hasComparisonData={
                !(analytics.previousMonthSnapshot.revenue === 0 && analytics.previousMonthSnapshot.totalCosts === 0)
              }
              monthNote={savedNote}
            />
          </div>
        </FadeIn>

        <FadeIn delay={0.14}>
          <div style={{ marginTop: "24px" }}>
            <QuarterlyPanel
              quarters={quarterlyData}
              selectedYear={selectedYear}
              formatCurrency={formatCurrency}
            />
          </div>
        </FadeIn>

        <FadeIn delay={0.21}>
          <div id="yoy" style={{ marginTop: "24px" }}>
            <YearComparisonPanel
              selectedYear={selectedYear}
              yearlySnapshots={analytics.yearlyChartData}
              previousYearlySnapshots={analytics.previousYearlyChartData}
              formatCurrency={formatCurrency}
            />
          </div>
        </FadeIn>
      </main>
    </div>
  );
}
