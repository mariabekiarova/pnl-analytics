"use client";

import { useDashboardData } from "../../../hooks/useDashboardData";
import { useAppContext } from "../../providers";
import ToastStack from "../../../components/shared/ToastStack";
import ForecastPanel from "../../../components/dashboard/ForecastPanel";
import FadeIn from "../../../components/shared/FadeIn";

export default function ForecastPage() {
  const { selectedYear, selectedMonth, selectedPeriod, formatCurrency } = useAppContext();

  const data = useDashboardData({ selectedPeriod, selectedMonth, selectedYear });

  return (
    <div style={{ backgroundColor: "var(--bg-main)", minHeight: "100vh", color: "var(--text-primary)" }}>
      <ToastStack toasts={data.toasts} />
      <main className="site-shell">
        <FadeIn delay={0}>
          <ForecastPanel
            selectedPeriod={selectedPeriod}
            revenues={data.revenues}
            costs={data.costs}
            formatCurrency={formatCurrency}
          />
        </FadeIn>
      </main>
    </div>
  );
}
