"use client";

import { useEffect, useMemo, useState } from "react";
import type { Cost } from "../../../types/finance";
import { getPeriodLabel } from "../../../utils/period";
import { useDashboardData } from "../../../hooks/useDashboardData";
import { useDashboardAnalytics } from "../../../hooks/useDashboardAnalytics";
import { useLibraryFilters } from "../../../hooks/useLibraryFilters";
import { useMonthNote } from "../../../hooks/useMonthNote";
import { yearOptions } from "../../providers";
import { useAppContext } from "../../providers";
import ToastStack from "../../../components/shared/ToastStack";
import ConfirmDeleteModal from "../../../components/shared/ConfirmDeleteModal";
import CostFormPanel from "../../../components/dashboard/CostFormPanel";
import CostsLibraryPanel from "../../../components/dashboard/CostsLibraryPanel";
import MonthNotePanel from "../../../components/dashboard/MonthNotePanel";
import FadeIn from "../../../components/shared/FadeIn";

export default function CostsPage() {
  const { selectedYear, selectedMonth, selectedPeriod, formatCurrency } = useAppContext();

  const data = useDashboardData({ selectedPeriod, selectedMonth, selectedYear });

  const analytics = useDashboardAnalytics({
    costs: data.costs,
    revenues: data.revenues,
    categories: data.categories,
    selectedPeriod,
    selectedYear,
  });

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    data.categories.forEach((category) => map.set(category.id, category.name));
    return map;
  }, [data.categories]);

  const resolveCategoryName = (cost: Cost) => {
    if (cost.category_id && categoryMap.has(cost.category_id)) {
      return categoryMap.get(cost.category_id) as string;
    }
    return cost.category || "Uncategorized";
  };

  const filters = useLibraryFilters({
    effectiveCosts: analytics.effectiveCostsForSelectedPeriod,
    categoryMap,
  });

  const { note: monthNote, setNote: setMonthNote, saveNote, isSaving: isSavingNote } = useMonthNote(selectedPeriod);

  const [deleteTarget, setDeleteTarget] = useState<Cost | null>(null);
  const focusCostId = useMemo(() => {
    if (typeof window === "undefined") return null;
    const params = new URLSearchParams(window.location.search);
    const focusValue = params.get("focusCost");
    const parsedId = focusValue ? Number(focusValue) : null;
    return parsedId && Number.isFinite(parsedId) ? parsedId : null;
  }, []);

  useEffect(() => {
    if (!focusCostId) return;
    const target = data.costs.find((cost) => cost.id === focusCostId);
    if (!target) return;

    window.setTimeout(() => {
      document.getElementById(`cost-row-${focusCostId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
  }, [data.costs, focusCostId]);

  const softInk = "var(--text-secondary)";

  return (
    <div style={{ backgroundColor: "var(--bg-main)", minHeight: "100vh", color: "var(--text-primary)" }}>
      <ToastStack toasts={data.toasts} />

      <ConfirmDeleteModal
        deleteTarget={deleteTarget}
        softInk={softInk}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await data.confirmDeleteCost(deleteTarget);
          setDeleteTarget(null);
        }}
      />

      <main className="site-shell">
        <FadeIn delay={0}>
          <div className="grid-two" style={{ alignItems: "start" }}>
            <div id="add-cost">
              <CostFormPanel
                editingCostId={data.editingCostId}
                name={data.name}
                setName={data.setName}
                amount={data.amount}
                setAmount={data.setAmount}
                includesVat={data.includesVat}
                setIncludesVat={data.setIncludesVat}
                selectedCategoryId={data.selectedCategoryId}
                setSelectedCategoryId={data.setSelectedCategoryId}
                categories={data.categories}
                year={data.year}
                setYear={data.setYear}
                yearOptions={yearOptions}
                month={data.month}
                setMonth={data.setMonth}
                isFixed={data.isFixed}
                setIsFixed={data.setIsFixed}
                fixedStartPeriod={data.fixedStartPeriod}
                setFixedStartPeriod={data.setFixedStartPeriod}
                fixedEndPeriod={data.fixedEndPeriod}
                setFixedEndPeriod={data.setFixedEndPeriod}
                onSave={() => void data.addCost()}
                onCancel={data.cancelEditing}
                onSaveBulk={(rows) => data.addCostBulk(rows)}
                isSavingCost={data.isSavingCost}
              />
            </div>

            <div>
              <CostsLibraryPanel
                selectedPeriodLabel={getPeriodLabel(selectedPeriod)}
                sortedMonthlyCosts={filters.sortedMonthlyCosts}
                sortedFixedCosts={filters.sortedFixedCosts}
                totalVisibleCosts={filters.totalVisibleCosts}
                formatCurrency={formatCurrency}
                resolveCategoryName={resolveCategoryName}
                onDuplicateCost={(cost) => void data.duplicateCost(cost)}
                onEditCost={data.startEditingCost}
                onDeleteCost={setDeleteTarget}
                libraryEmptyMessage="No expenses for this period yet. Use the guided entry panel to log your first one."
                focusCostId={focusCostId}
              />
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.07}>
          <div style={{ marginTop: "24px" }}>
            <MonthNotePanel
              note={monthNote}
              setNote={setMonthNote}
              saveNote={() => void saveNote()}
              isSaving={isSavingNote}
              selectedPeriodLabel={getPeriodLabel(selectedPeriod)}
            />
          </div>
        </FadeIn>
      </main>
    </div>
  );
}
