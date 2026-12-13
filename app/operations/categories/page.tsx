"use client";

import { useMemo } from "react";
import { getPeriodLabel, getPreviousPeriod } from "../../../utils/period";
import { useDashboardData } from "../../../hooks/useDashboardData";
import { useDashboardAnalytics } from "../../../hooks/useDashboardAnalytics";
import { useCategoryBudgets } from "../../../hooks/useCategoryBudgets";
import { useMonthNote } from "../../../hooks/useMonthNote";
import { useAppContext } from "../../providers";
import ToastStack from "../../../components/shared/ToastStack";
import CategoriesPanel from "../../../components/operations/CategoriesPanel";
import MonthComparisonPanel from "../../../components/dashboard/MonthComparisonPanel";
import FadeIn from "../../../components/shared/FadeIn";

export default function CategoriesPage() {
  const { selectedYear, selectedMonth, selectedPeriod, formatCurrency } = useAppContext();

  const data = useDashboardData({ selectedPeriod, selectedMonth, selectedYear });

  const analytics = useDashboardAnalytics({
    costs: data.costs,
    revenues: data.revenues,
    categories: data.categories,
    selectedPeriod,
    selectedYear,
  });

  const { budgets, setBudget } = useCategoryBudgets();
  const { savedNote } = useMonthNote(selectedPeriod);

  const previousPeriod = getPreviousPeriod(selectedPeriod);
  const comparisonEmptyMessage = `No data for ${getPeriodLabel(previousPeriod)} yet.`;

  const categoryBudgetsByName = useMemo(() => {
    const map: Record<string, number> = {};
    for (const cat of data.categories) {
      if (budgets[cat.id] != null) map[cat.name] = budgets[cat.id];
    }
    return map;
  }, [budgets, data.categories]);

  return (
    <div style={{ backgroundColor: "var(--bg-main)", minHeight: "100vh", color: "var(--text-primary)" }}>
      <ToastStack toasts={data.toasts} />
      <main className="site-shell">
        <FadeIn delay={0}>
          <CategoriesPanel
            categories={data.categories}
            costs={data.costs}
            selectedCategoryId={data.selectedCategoryId}
            setSelectedCategoryId={data.setSelectedCategoryId}
            newCategoryInput={data.newCategoryInput}
            setNewCategoryInput={data.setNewCategoryInput}
            addCategory={() => void data.addCategory()}
            isSavingCategory={data.isSavingCategory}
            editingCategoryId={data.editingCategoryId}
            editingCategoryName={data.editingCategoryName}
            setEditingCategoryId={data.setEditingCategoryId}
            setEditingCategoryName={data.setEditingCategoryName}
            saveCategoryRename={() => void data.saveCategoryRename()}
            deleteCategory={(category) => void data.deleteCategory(category)}
            budgets={budgets}
            onSetBudget={(id, amt) => void setBudget(id, amt)}
            formatCurrency={formatCurrency}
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
      </main>
    </div>
  );
}
