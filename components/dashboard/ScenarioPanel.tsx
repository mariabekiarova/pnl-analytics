"use client";

import { useState } from "react";
import { useScenario } from "../../hooks/useScenario";
import { useSavedScenarios } from "../../hooks/useSavedScenarios";
import { formatPercent } from "../../utils/format";

type Props = {
  revenue: number;
  totalCosts: number;
  fixedCosts: number;
  variableCosts: number;
  formatCurrency: (value: number) => string;
};

function deltaClass(value: number, higherIsBetter = true): string {
  if (value === 0) return "delta-neutral";
  if (higherIsBetter) return value > 0 ? "delta-positive" : "delta-negative";
  return value < 0 ? "delta-positive" : "delta-negative";
}

function deltaSign(value: number): string {
  return value > 0 ? "+" : "";
}

export default function ScenarioPanel({
  revenue,
  totalCosts,
  fixedCosts,
  variableCosts,
  formatCurrency,
}: Props) {
  const {
    revenueAdjustmentPct,
    setRevenueAdjustmentPct,
    costAdjustmentPct,
    setCostAdjustmentPct,
    additionalCost,
    setAdditionalCost,
    scenario,
    baseProfit,
    baseMargin,
    reset,
  } = useScenario({ revenue, totalCosts, fixedCosts, variableCosts });

  const { scenarios, saveScenario, deleteScenario, maxReached } = useSavedScenarios();
  const [saveName, setSaveName] = useState("");
  const [showSaveInput, setShowSaveInput] = useState(false);

  const isDirty =
    revenueAdjustmentPct !== 0 ||
    costAdjustmentPct !== 0 ||
    additionalCost !== 0;

  const handleSave = () => {
    if (!saveName.trim()) return;
    saveScenario(saveName.trim(), scenario.scenarioRevenue, scenario.scenarioCosts);
    setSaveName("");
    setShowSaveInput(false);
  };

  return (
    <div className="panel">
      <div className="section-head">
        <div>
          <h3 className="section-title">What-If Scenario Planner</h3>
          <p className="section-text">
            Adjust revenue and costs to see how the P&L changes in real time.
          </p>
        </div>
        {isDirty && (
          <button className="btn btn-muted btn-small no-print" onClick={reset}>
            Reset
          </button>
        )}
      </div>

      <div className="scenario-grid">
        {/* Baseline column */}
        <div className="surface-card">
          <p
            className="eyebrow"
            style={{ marginBottom: "16px" }}
          >
            Current Baseline
          </p>
          <div style={{ display: "grid", gap: "12px" }}>
            <BaselineRow
              label="Revenue"
              value={formatCurrency(revenue)}
            />
            <BaselineRow
              label="Total Costs"
              value={formatCurrency(totalCosts)}
            />
            <BaselineRow
              label="Profit"
              value={formatCurrency(baseProfit)}
              valueColor={baseProfit >= 0 ? "#16a34a" : "#be123c"}
            />
            <BaselineRow
              label="Margin"
              value={
                baseMargin !== null ? `${baseMargin.toFixed(1)}%` : "—"
              }
            />
          </div>
        </div>

        {/* Controls column */}
        <div className="scenario-input-group">
          <div className="scenario-slider-row">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <label className="label" style={{ margin: 0 }}>
                Revenue change
              </label>
              <span
                style={{
                  fontWeight: 900,
                  fontSize: "16px",
                  color: revenueAdjustmentPct >= 0 ? "#16a34a" : "#be123c",
                }}
              >
                {revenueAdjustmentPct >= 0 ? "+" : ""}
                {revenueAdjustmentPct}%
              </span>
            </div>
            <input
              type="range"
              min={-50}
              max={100}
              step={1}
              value={revenueAdjustmentPct}
              onChange={(e) =>
                setRevenueAdjustmentPct(Number(e.target.value))
              }
            />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "12px",
                color: "#94a3b8",
              }}
            >
              <span>-50%</span>
              <span>+100%</span>
            </div>
          </div>

          <div className="scenario-slider-row">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <label className="label" style={{ margin: 0 }}>
                Cost change
              </label>
              <span
                style={{
                  fontWeight: 900,
                  fontSize: "16px",
                  color: costAdjustmentPct <= 0 ? "#16a34a" : "#be123c",
                }}
              >
                {costAdjustmentPct >= 0 ? "+" : ""}
                {costAdjustmentPct}%
              </span>
            </div>
            <input
              type="range"
              min={-50}
              max={50}
              step={1}
              value={costAdjustmentPct}
              onChange={(e) =>
                setCostAdjustmentPct(Number(e.target.value))
              }
            />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "12px",
                color: "#94a3b8",
              }}
            >
              <span>-50%</span>
              <span>+50%</span>
            </div>
          </div>

          <div className="scenario-slider-row">
            <label className="label">Add one-off cost ($)</label>
            <input
              type="number"
              className="field"
              min={0}
              step={100}
              value={additionalCost || ""}
              placeholder="0"
              onChange={(e) =>
                setAdditionalCost(Math.max(0, Number(e.target.value)))
              }
            />
          </div>
        </div>
      </div>

      {/* Projected results */}
      <div>
        <p className="eyebrow" style={{ marginBottom: "12px" }}>
          Projected Result
        </p>
        <div className="scenario-result-grid">
          <ScenarioResultCard
            label="Revenue"
            value={formatCurrency(scenario.scenarioRevenue)}
            delta={`${deltaSign(scenario.deltaRevenue)}${formatCurrency(scenario.deltaRevenue)}`}
            deltaClass={deltaClass(scenario.deltaRevenue, true)}
          />
          <ScenarioResultCard
            label="Costs"
            value={formatCurrency(scenario.scenarioCosts)}
            delta={`${deltaSign(scenario.deltaCosts)}${formatCurrency(scenario.deltaCosts)}`}
            deltaClass={deltaClass(scenario.deltaCosts, false)}
          />
          <ScenarioResultCard
            label="Profit"
            value={formatCurrency(scenario.scenarioProfit)}
            valueColor={scenario.scenarioProfit >= 0 ? "#16a34a" : "#be123c"}
            delta={`${deltaSign(scenario.deltaProfit)}${formatCurrency(scenario.deltaProfit)}`}
            deltaClass={deltaClass(scenario.deltaProfit, true)}
          />
          <ScenarioResultCard
            label="Margin"
            value={
              scenario.scenarioMargin !== null
                ? `${scenario.scenarioMargin.toFixed(1)}%`
                : "—"
            }
            delta={
              scenario.deltaMargin !== null
                ? `${deltaSign(scenario.deltaMargin)}${scenario.deltaMargin.toFixed(1)}%`
                : "—"
            }
            deltaClass={
              scenario.deltaMargin !== null
                ? deltaClass(scenario.deltaMargin, true)
                : "delta-neutral"
            }
          />
        </div>
      </div>

      {/* Save scenario */}
      <div style={{ marginTop: "20px", borderTop: "1px solid #f1f5f9", paddingTop: "16px" }}>
        {!showSaveInput ? (
          <button
            className="btn btn-muted btn-small no-print"
            onClick={() => setShowSaveInput(true)}
            disabled={maxReached}
            title={maxReached ? "Maximum 3 scenarios saved" : ""}
          >
            {maxReached ? "Max 3 scenarios saved" : "💾 Save this scenario"}
          </button>
        ) : (
          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
            <input
              className="field"
              style={{ flex: 1, minWidth: "160px", padding: "10px 14px", fontSize: "14px" }}
              placeholder='e.g. "Optimized Q2"'
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSave(); }}
              autoFocus
            />
            <button className="btn btn-primary btn-small" onClick={handleSave}>Save</button>
            <button className="btn btn-muted btn-small" onClick={() => setShowSaveInput(false)}>Cancel</button>
          </div>
        )}
      </div>

      {/* Saved scenarios comparison table */}
      {scenarios.length > 0 && (
        <div style={{ marginTop: "24px" }}>
          <p className="eyebrow" style={{ marginBottom: "12px" }}>Saved Scenario Comparison</p>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
              <thead>
                <tr>
                  <th style={{ textAlign: "left", padding: "8px 10px", color: "#64748b", fontWeight: 700, borderBottom: "2px solid #e7eaf1" }}>Metric</th>
                  {scenarios.map((s) => (
                    <th key={s.id} style={{ textAlign: "right", padding: "8px 10px", color: "#64748b", fontWeight: 700, borderBottom: "2px solid #e7eaf1" }}>
                      <span>{s.name}</span>
                      <button
                        onClick={() => deleteScenario(s.id)}
                        style={{ marginLeft: "6px", background: "none", border: "none", cursor: "pointer", color: "#be123c", fontSize: "11px" }}
                      >✕</button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(["revenue", "costs", "profit", "margin"] as const).map((metric) => {
                  const values = scenarios.map((s) =>
                    metric === "margin" ? (s.margin ?? -Infinity) : s[metric]
                  );
                  const best = metric === "costs"
                    ? Math.min(...values)
                    : Math.max(...values);

                  return (
                    <tr key={metric} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "10px", fontWeight: 700, color: "#0f172a", textTransform: "capitalize" as const }}>{metric}</td>
                      {scenarios.map((s, i) => {
                        const val = metric === "margin" ? (s.margin ?? -Infinity) : s[metric];
                        const isBest = val === best;
                        const displayVal = metric === "margin"
                          ? (s.margin !== null ? `${s.margin.toFixed(1)}%` : "—")
                          : formatCurrency(s[metric as "revenue" | "costs" | "profit"]);
                        return (
                          <td
                            key={s.id}
                            style={{
                              padding: "10px",
                              textAlign: "right",
                              fontWeight: 900,
                              color: isBest ? "#16a34a" : "#0f172a",
                              background: isBest ? "#f0fdf4" : "transparent",
                              borderRadius: "6px",
                            }}
                          >
                            {isBest ? "★ " : ""}{displayVal}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function BaselineRow({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "12px",
      }}
    >
      <span style={{ color: "#64748b", fontWeight: 700 }}>{label}</span>
      <span style={{ fontWeight: 900, color: valueColor ?? "#0f172a" }}>
        {value}
      </span>
    </div>
  );
}

function ScenarioResultCard({
  label,
  value,
  valueColor,
  delta,
  deltaClass: dc,
}: {
  label: string;
  value: string;
  valueColor?: string;
  delta: string;
  deltaClass: string;
}) {
  return (
    <div className="surface-card">
      <p
        style={{ margin: "0 0 8px", color: "#64748b", fontSize: "13px", fontWeight: 700 }}
      >
        {label}
      </p>
      <p
        style={{
          margin: "0 0 6px",
          fontSize: "22px",
          fontWeight: 900,
          color: valueColor ?? "#0f172a",
        }}
      >
        {value}
      </p>
      <p className={dc} style={{ margin: 0, fontSize: "14px" }}>
        {delta}
      </p>
    </div>
  );
}
