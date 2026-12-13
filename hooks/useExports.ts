import type { Cost, PeriodSnapshot, CategoryBreakdownItem } from "../types/finance";
import { getPeriodLabel } from "../utils/period";

type YearlyChartRow = {
  label: string;
  period: string;
  revenue: number;
  fixedCosts: number;
  variableCosts: number;
  totalCosts: number;
  profit: number;
};

type UseExportsArgs = {
  selectedPeriod: string;
  selectedYear: number;
  currentSnapshot: PeriodSnapshot;
  categoryBreakdown: CategoryBreakdownItem[];
  yearlyChartData: YearlyChartRow[];
  sortedMonthlyCosts: Cost[];
  resolveCategoryName: (cost: Cost) => string;
  pushToast: (message: string, type: "success" | "error" | "info") => void;
};

function triggerCsvDownload(csv: string, filename: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.URL.revokeObjectURL(url);
}

export function useExports({
  selectedPeriod,
  selectedYear,
  currentSnapshot,
  categoryBreakdown,
  yearlyChartData,
  sortedMonthlyCosts,
  resolveCategoryName,
  pushToast,
}: UseExportsArgs) {
  const exportSelectedMonthCsv = () => {
    const rows = [
      ["Section", "Label", "Value"].join(","),
      ["Summary", "Period", selectedPeriod].join(","),
      ["Summary", "Revenue", currentSnapshot.revenue.toString()].join(","),
      ["Summary", "Total Costs", currentSnapshot.totalCosts.toString()].join(","),
      ["Summary", "Profit", currentSnapshot.profit.toString()].join(","),
      ["Summary", "Profit Margin %", currentSnapshot.profitMargin?.toFixed(2) ?? ""].join(","),
      ...categoryBreakdown.map((item) =>
        ["Category Breakdown", item.categoryName, item.total.toString()].join(",")
      ),
      ...sortedMonthlyCosts.map((cost) =>
        [
          "Cost",
          `"${cost.name.replace(/"/g, '""')}"`,
          [
            cost.amount,
            resolveCategoryName(cost),
            cost.is_fixed ? "Fixed" : "Variable",
            cost.period,
            cost.start_period || "",
            cost.end_period || "",
          ].join(" | "),
        ].join(",")
      ),
    ];

    triggerCsvDownload(rows.join("\n"), `pnl-${selectedPeriod}.csv`);
    pushToast(`CSV exported for ${getPeriodLabel(selectedPeriod)}.`, "success");
  };

  const exportSelectedYearCsv = () => {
    const rows = [
      ["Month", "Period", "Revenue", "Fixed Costs", "Variable Costs", "Total Costs", "Profit"].join(","),
      ...yearlyChartData.map((row) =>
        [row.label, row.period, row.revenue, row.fixedCosts, row.variableCosts, row.totalCosts, row.profit].join(",")
      ),
    ];

    triggerCsvDownload(rows.join("\n"), `pnl-${selectedYear}.csv`);
    pushToast(`Year CSV exported for ${selectedYear}.`, "success");
  };

  const exportPdf = () => {
    window.print();
    pushToast("PDF export opened. Choose 'Save as PDF' in the print dialog.", "info");
  };

  return { exportSelectedMonthCsv, exportSelectedYearCsv, exportPdf };
}
