"use client";

import { useDashboardData } from "../../../hooks/useDashboardData";
import { useDashboardAnalytics } from "../../../hooks/useDashboardAnalytics";
import { useAnomalyDetection } from "../../../hooks/useAnomalyDetection";
import { useAppContext } from "../../providers";
import ToastStack from "../../../components/shared/ToastStack";
import AnomalyPanel from "../../../components/dashboard/AnomalyPanel";
import FadeIn from "../../../components/shared/FadeIn";

export default function AnomaliesPage() {
  const { selectedYear, selectedMonth, selectedPeriod, formatCurrency } = useAppContext();

  const data = useDashboardData({ selectedPeriod, selectedMonth, selectedYear });

  const analytics = useDashboardAnalytics({
    costs: data.costs,
    revenues: data.revenues,
    categories: data.categories,
    selectedPeriod,
    selectedYear,
  });

  const anomalies = useAnomalyDetection({
    costs: data.costs,
    revenues: data.revenues,
    selectedPeriod,
  });

  return (
    <div style={{ backgroundColor: "var(--bg-main)", minHeight: "100vh", color: "var(--text-primary)" }}>
      <ToastStack toasts={data.toasts} />
      <main className="site-shell">
        <FadeIn delay={0}>
          <AnomalyPanel
            anomalies={anomalies}
            revenue={analytics.currentSnapshot.revenue}
            totalCosts={analytics.currentSnapshot.totalCosts}
            formatCurrency={formatCurrency}
          />
        </FadeIn>
      </main>
    </div>
  );
}
