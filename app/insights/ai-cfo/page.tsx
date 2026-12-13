"use client";

import { getPeriodLabel } from "../../../utils/period";
import { useDashboardData } from "../../../hooks/useDashboardData";
import { useDashboardAnalytics } from "../../../hooks/useDashboardAnalytics";
import { useAppContext } from "../../providers";
import ToastStack from "../../../components/shared/ToastStack";
import AICFOPanel from "../../../components/dashboard/AICFOPanel";
import AIAdvisorPanel from "../../../components/dashboard/AIAdvisorPanel";
import FadeIn from "../../../components/shared/FadeIn";

export default function AICFOPage() {
  const { selectedYear, selectedMonth, selectedPeriod, formatCurrency, currency, canAccess } = useAppContext();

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
          <AICFOPanel
            currentSnapshot={analytics.currentSnapshot}
            previousMonthSnapshot={analytics.previousMonthSnapshot}
            categoryBreakdown={analytics.categoryBreakdown}
            effectiveCosts={analytics.effectiveCostsForSelectedPeriod}
            revenues={data.revenues}
            selectedPeriodLabel={getPeriodLabel(selectedPeriod)}
            formatCurrency={formatCurrency}
          />
        </FadeIn>

        <FadeIn delay={0.07}>
          <div style={{ marginTop: "24px" }}>
            <AIAdvisorPanel
              currentSnapshot={analytics.currentSnapshot}
              selectedPeriodLabel={getPeriodLabel(selectedPeriod)}
              formatCurrency={formatCurrency}
              currency={currency}
              canAccess={canAccess("ai_advisor")}
              onUpgrade={() => {}}
            />
          </div>
        </FadeIn>
      </main>
    </div>
  );
}
