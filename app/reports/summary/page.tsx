"use client";

import { getPeriodLabel } from "../../../utils/period";
import { useDashboardData } from "../../../hooks/useDashboardData";
import { useDashboardAnalytics } from "../../../hooks/useDashboardAnalytics";
import { useInsightsEngine } from "../../../hooks/useInsightsEngine";
import { useHealthScore } from "../../../hooks/useHealthScore";
import { useMonthNote } from "../../../hooks/useMonthNote";
import { useAppContext } from "../../providers";
import ToastStack from "../../../components/shared/ToastStack";
import ExecutiveSummaryPanel from "../../../components/dashboard/ExecutiveSummaryPanel";
import PeriodHighlightsPanel from "../../../components/dashboard/PeriodHighlightsPanel";
import YearSummaryNarrative from "../../../components/dashboard/YearSummaryNarrative";
import FadeIn from "../../../components/shared/FadeIn";

export default function ReportsSummaryPage() {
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
  const hasFixedCosts = data.costs.some((c) => c.is_fixed);
  const dataMonthsCount = (() => {
    const s = new Set<string>();
    data.revenues.forEach((r) => s.add(r.period));
    data.costs.forEach((c) => s.add(c.period));
    return s.size;
  })();

  const engineInsights = useInsightsEngine({
    currentSnapshot: analytics.currentSnapshot,
    previousMonthSnapshot: analytics.previousMonthSnapshot,
    categoryBreakdown: analytics.categoryBreakdown,
    hasVariableCosts,
  });

  const healthScore = useHealthScore({
    currentSnapshot: analytics.currentSnapshot,
    previousMonthSnapshot: analytics.previousMonthSnapshot,
    dataMonthsCount,
    hasFixedCosts,
    hasVariableCosts,
  });

  const { savedNote } = useMonthNote(selectedPeriod);

  const softInk = "var(--text-secondary)";

  return (
    <div style={{ backgroundColor: "var(--bg-main)", minHeight: "100vh", color: "var(--text-primary)" }}>
      <ToastStack toasts={data.toasts} />
      <main className="site-shell">
        <FadeIn delay={0}>
          <div className="grid-two">
            <div id="executive-summary">
              <ExecutiveSummaryPanel
                selectedPeriodLabel={getPeriodLabel(selectedPeriod)}
                currentSnapshot={analytics.currentSnapshot}
                formatCurrency={formatCurrency}
                softInk={softInk}
                monthNote={savedNote}
              />
            </div>

            <PeriodHighlightsPanel
              selectedPeriodLabel={getPeriodLabel(selectedPeriod)}
              currentSnapshot={analytics.currentSnapshot}
              previousMonthSnapshot={analytics.previousMonthSnapshot}
              engineInsights={engineInsights}
              formatCurrency={formatCurrency}
            />
          </div>
        </FadeIn>

        <FadeIn delay={0.07}>
          <div style={{ marginTop: "24px" }}>
            <YearSummaryNarrative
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
