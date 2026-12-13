"use client";

import { useState, useEffect } from "react";
import type { Revenue } from "../../types/finance";
import { getPeriodLabel, getPreviousPeriod } from "../../utils/period";

type NextAction = {
  id: string;
  title: string;
  message: string;
  action?: string;
};

type RevenuePanelProps = {
  selectedPeriodLabel: string;
  selectedPeriod: string;
  revenueInput: string;
  setRevenueInput: (value: string) => void;
  revenueIncludesVat: boolean;
  setRevenueIncludesVat: (v: boolean) => void;
  onSaveRevenue: () => void;
  isSavingRevenue: boolean;
  nextActions: NextAction[];
  savedRevenueAmount: number | null;
  formatCurrency: (v: number) => string;
  revenues: Revenue[];
};

export default function RevenuePanel({
  selectedPeriodLabel,
  selectedPeriod,
  revenueInput,
  setRevenueInput,
  revenueIncludesVat,
  setRevenueIncludesVat,
  onSaveRevenue,
  isSavingRevenue,
  nextActions,
  savedRevenueAmount,
  formatCurrency,
  revenues,
}: RevenuePanelProps) {
  const [isEditing, setIsEditing] = useState(savedRevenueAmount === null);

  useEffect(() => {
    setIsEditing(savedRevenueAmount === null);
  }, [savedRevenueAmount]);

  const handleSave = () => {
    onSaveRevenue();
    setIsEditing(false);
  };

  // Build last 3 months of revenue history (excluding selected period)
  const revenueMap = new Map<string, number>();
  revenues.forEach((r) => revenueMap.set(r.period, Number(r.amount)));

  const last3 = (() => {
    const periods: string[] = [];
    let p = getPreviousPeriod(selectedPeriod);
    for (let i = 0; i < 3; i++) {
      periods.push(p);
      p = getPreviousPeriod(p);
    }
    return periods.reverse(); // oldest first
  })();

  const historyRows = last3
    .map((period) => ({ period, amount: revenueMap.get(period) ?? null }))
    .filter((r) => r.amount !== null) as { period: string; amount: number }[];

  const showHistory = historyRows.length >= 2;

  return (
    <div id="revenue" className="panel">
      <div className="section-head">
        <div>
          <h3 className="section-title">Revenue</h3>
          <p className="section-text">
            Update revenue for the selected period and keep the financial view honest.
          </p>
        </div>
      </div>

      {savedRevenueAmount !== null && !isEditing ? (
        <div
          className="comparison-callout"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div>
            <p style={{ margin: 0, color: "#64748b", fontSize: "14px" }}>
              Revenue for {selectedPeriodLabel}
            </p>
            <p
              style={{
                margin: "6px 0 0",
                fontSize: "32px",
                fontWeight: 900,
                color: "#0f172a",
              }}
            >
              {formatCurrency(savedRevenueAmount)}
            </p>
          </div>
          <button
            className="btn btn-muted btn-small"
            onClick={() => setIsEditing(true)}
          >
            Edit
          </button>
        </div>
      ) : (
        <div className="inline-row">
          <div>
            <label className="label">Revenue for {selectedPeriodLabel}</label>
            <input
              type="number"
              placeholder="Revenue"
              value={revenueInput}
              onChange={(e) => setRevenueInput(e.target.value)}
              className="field"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave();
              }}
              autoFocus={savedRevenueAmount !== null}
            />
            <label style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "10px", cursor: "pointer", fontSize: "13px", color: "var(--text-secondary)" }}>
              <input
                type="checkbox"
                checked={revenueIncludesVat}
                onChange={(e) => setRevenueIncludesVat(e.target.checked)}
                style={{ width: "16px", height: "16px", cursor: "pointer" }}
              />
              Amount includes VAT and will be converted to net revenue automatically
            </label>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={isSavingRevenue}
            >
              {isSavingRevenue ? "Saving..." : "Save Revenue"}
            </button>
            {savedRevenueAmount !== null && (
              <button
                className="btn btn-muted btn-small"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      )}

      {/* Recent Revenue History */}
      {showHistory && (
        <div style={{ marginTop: "18px" }}>
          <p
            style={{
              margin: "0 0 10px",
              fontSize: "13px",
              fontWeight: 800,
                color: "var(--text-secondary)",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            Recent Revenue
          </p>
          <div style={{ display: "grid", gap: "8px" }}>
            {historyRows.map((row, i) => {
              const prev = i > 0 ? historyRows[i - 1].amount : null;
              const delta = prev !== null ? row.amount - prev : null;
              return (
                <div
                  key={row.period}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 14px",
                    background: "var(--bg-surface)",
                    borderRadius: "10px",
                    border: "1px solid var(--border)",
                  }}
                >
                  <span style={{ fontSize: "13px", color: "var(--text-secondary)", fontWeight: 700 }}>
                    {getPeriodLabel(row.period)}
                  </span>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span style={{ fontSize: "15px", fontWeight: 900, color: "var(--text-primary)" }}>
                      {formatCurrency(row.amount)}
                    </span>
                    {delta !== null && (
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: 800,
                          color: delta >= 0 ? "var(--success)" : "var(--danger)",
                        }}
                      >
                        {delta >= 0 ? "↑" : "↓"} {formatCurrency(Math.abs(delta))}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {nextActions.length > 0 && (
        <div className="tips-stack" style={{ marginTop: "20px" }}>
          {nextActions.map((tip) => (
            <div key={tip.id} className="tip-card">
              <strong style={{ display: "block", marginBottom: "6px" }}>
                {tip.title}
              </strong>
              <span className="muted">{tip.message}</span>
              {tip.action ? (
                <p style={{ margin: "8px 0 0", fontWeight: 800 }}>{tip.action}</p>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
