"use client";

import { useAnimatedNumber } from "../../hooks/useAnimatedNumber";

type CurrentSnapshot = {
  revenue: number;
  totalCosts: number;
  profit: number;
  profitMargin: number | null;
};

type Props = {
  selectedPeriodLabel: string;
  currentSnapshot: CurrentSnapshot;
  formatCurrency: (value: number) => string;
  softInk: string;
  monthNote?: string;
};

export default function ExecutiveSummaryPanel({
  selectedPeriodLabel,
  currentSnapshot,
  formatCurrency,
  softInk,
  monthNote,
}: Props) {
  const animProfit = useAnimatedNumber(currentSnapshot.profit);

  return (
    <div className="panel summary-panel">
      <div className="section-head">
        <div>
          <h3 className="section-title">Executive Summary</h3>
          <p className="section-text">
            Final snapshot for the selected period, ready for a report or
            decision check.
          </p>
        </div>
      </div>

      <div className="surface-card summary-hero" style={{ marginBottom: "18px" }}>
        <p style={{ margin: 0, color: softInk }}>Primary KPI</p>
        <p
          style={{
            margin: "12px 0 0",
            fontSize: "56px",
            fontWeight: 900,
            color: currentSnapshot.profit >= 0 ? "green" : "#b45309",
          }}
        >
          {formatCurrency(animProfit)}
        </p>
        <p style={{ margin: "12px 0 0", color: softInk, lineHeight: 1.7 }}>
          Profit for {selectedPeriodLabel} with revenue at{" "}
          {formatCurrency(currentSnapshot.revenue)} and total costs at{" "}
          {formatCurrency(currentSnapshot.totalCosts)}.
        </p>
      </div>

      {monthNote && (
        <div
          style={{
            marginBottom: "18px",
            padding: "12px 16px",
            background: "#fffbeb",
            border: "1px solid #fde68a",
            borderLeft: "4px solid #f59e0b",
            borderRadius: "10px",
            fontSize: "14px",
            color: "#78350f",
            fontStyle: "italic",
            lineHeight: 1.6,
          }}
        >
          <strong style={{ display: "block", marginBottom: "4px", fontStyle: "normal", color: "#92400e" }}>
            Note for {selectedPeriodLabel}
          </strong>
          {monthNote}
        </div>
      )}

      <div className="summary-grid">
        <div className="surface-card">
          <p style={{ margin: 0, color: softInk }}>Selected Period</p>
          <p style={{ margin: "10px 0 0", fontSize: "30px", fontWeight: 900 }}>
            {selectedPeriodLabel}
          </p>
        </div>

        <div className="surface-card">
          <p style={{ margin: 0, color: softInk }}>Revenue</p>
          <p style={{ margin: "10px 0 0", fontSize: "30px", fontWeight: 900 }}>
            {formatCurrency(currentSnapshot.revenue)}
          </p>
        </div>

        <div className="surface-card">
          <p style={{ margin: 0, color: softInk }}>Total Costs</p>
          <p style={{ margin: "10px 0 0", fontSize: "30px", fontWeight: 900 }}>
            {formatCurrency(currentSnapshot.totalCosts)}
          </p>
        </div>

        <div className="surface-card">
          <p style={{ margin: 0, color: softInk }}>Profit Margin</p>
          <p style={{ margin: "10px 0 0", fontSize: "30px", fontWeight: 900 }}>
            {currentSnapshot.profitMargin !== null
              ? `${currentSnapshot.profitMargin.toFixed(1)}%`
              : "—"}
          </p>
        </div>
      </div>
    </div>
  );
}
