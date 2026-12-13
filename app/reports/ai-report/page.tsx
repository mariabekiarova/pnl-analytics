"use client";

import { getPeriodLabel } from "../../../utils/period";
import { useDashboardData } from "../../../hooks/useDashboardData";
import { useDashboardAnalytics } from "../../../hooks/useDashboardAnalytics";
import { useAppContext } from "../../providers";
import ToastStack from "../../../components/shared/ToastStack";
import AIReportPanel from "../../../components/dashboard/AIReportPanel";
import FadeIn from "../../../components/shared/FadeIn";

export default function AIReportPage() {
  const { selectedYear, selectedMonth, selectedPeriod, formatCurrency } = useAppContext();

  const data = useDashboardData({ selectedPeriod, selectedMonth, selectedYear });

  const analytics = useDashboardAnalytics({
    costs: data.costs,
    revenues: data.revenues,
    categories: data.categories,
    selectedPeriod,
    selectedYear,
  });

  return (
    <div style={{ backgroundColor: "var(--bg-main)", minHeight: "100vh", color: "var(--text-primary)" }}>
      <ToastStack toasts={data.toasts} />
      <main className="site-shell">
        <FadeIn delay={0}>
          <AIReportPanel
            currentSnapshot={analytics.currentSnapshot}
            previousMonthSnapshot={analytics.previousMonthSnapshot}
            categoryBreakdown={analytics.categoryBreakdown}
            effectiveCosts={analytics.effectiveCostsForSelectedPeriod}
            revenues={data.revenues}
            selectedPeriodLabel={getPeriodLabel(selectedPeriod)}
            selectedYear={selectedYear}
            formatCurrency={formatCurrency}
          />
        </FadeIn>
      </main>
    </div>
  );
}
