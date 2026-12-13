"use client";

import { getPeriodLabel } from "../../../utils/period";
import { useDashboardData } from "../../../hooks/useDashboardData";
import { useDashboardAnalytics } from "../../../hooks/useDashboardAnalytics";
import { useAppContext } from "../../providers";
import ToastStack from "../../../components/shared/ToastStack";
import RevenuePanel from "../../../components/operations/RevenuePanel";
import FadeIn from "../../../components/shared/FadeIn";

export default function RevenuePage() {
  const { selectedYear, selectedMonth, selectedPeriod, formatCurrency } = useAppContext();

  const data = useDashboardData({ selectedPeriod, selectedMonth, selectedYear });

  const analytics = useDashboardAnalytics({
    costs: data.costs,
    revenues: data.revenues,
    categories: data.categories,
    selectedPeriod,
    selectedYear,
  });

  const savedRevenueAmount =
    analytics.currentSnapshot.revenue > 0 ? analytics.currentSnapshot.revenue : null;

  return (
    <div style={{ backgroundColor: "var(--bg-main)", minHeight: "100vh", color: "var(--text-primary)" }}>
      <ToastStack toasts={data.toasts} />
      <main className="site-shell">
        <FadeIn delay={0}>
          <RevenuePanel
            selectedPeriodLabel={getPeriodLabel(selectedPeriod)}
            selectedPeriod={selectedPeriod}
            revenueInput={data.revenueInput}
            setRevenueInput={data.setRevenueInput}
            revenueIncludesVat={data.revenueIncludesVat}
            setRevenueIncludesVat={data.setRevenueIncludesVat}
            onSaveRevenue={() => void data.saveRevenue(analytics.duplicateRevenuePeriods)}
            isSavingRevenue={data.isSavingRevenue}
            nextActions={analytics.nextActions}
            savedRevenueAmount={savedRevenueAmount}
            formatCurrency={formatCurrency}
            revenues={data.revenues}
          />
        </FadeIn>
      </main>
    </div>
  );
}
