"use client";

import { useDashboardData } from "../../../hooks/useDashboardData";
import { useDashboardAnalytics } from "../../../hooks/useDashboardAnalytics";
import { useAppContext } from "../../providers";
import ToastStack from "../../../components/shared/ToastStack";
import ScenarioPanel from "../../../components/dashboard/ScenarioPanel";
import FadeIn from "../../../components/shared/FadeIn";

export default function ScenarioPlannerPage() {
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
          <ScenarioPanel
            revenue={analytics.currentSnapshot.revenue}
            totalCosts={analytics.currentSnapshot.totalCosts}
            fixedCosts={analytics.currentSnapshot.fixedCosts}
            variableCosts={analytics.currentSnapshot.variableCosts}
            formatCurrency={formatCurrency}
          />
        </FadeIn>
      </main>
    </div>
  );
}
