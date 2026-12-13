"use client";

import { useState } from "react";
import type { Anomaly } from "../../hooks/useAnomalyDetection";

type Props = {
  anomalies: Anomaly[];
  revenue: number;
  totalCosts: number;
  formatCurrency: (v: number) => string;
};

function InsightBlock({ label, text, color, bg }: { label: string; text: string; color: string; bg: string }) {
  return (
    <div style={{ background: bg, borderRadius: "10px", padding: "10px 12px", marginTop: "8px" }}>
      <span style={{ fontSize: "10px", fontWeight: 900, color, textTransform: "uppercase" as const, letterSpacing: "0.1em" }}>
        {label}
      </span>
      <p style={{ margin: "4px 0 0", fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>{text}</p>
    </div>
  );
}

function FixThisSimulation({
  revenue,
  totalCosts,
  formatCurrency,
  onClose,
}: {
  revenue: number;
  totalCosts: number;
  formatCurrency: (v: number) => string;
  onClose: () => void;
}) {
  const [pct, setPct] = useState(10);
  const newCosts = totalCosts * (1 - pct / 100);
  const newProfit = revenue - newCosts;
  const newMargin = revenue > 0 ? (newProfit / revenue) * 100 : null;
  const deltaProfit = newProfit - (revenue - totalCosts);

  return (
    <div
      style={{
        marginTop: "10px",
        padding: "14px 16px",
        background: "var(--accent-soft)",
        border: "1px solid var(--accent-border)",
        borderRadius: "12px",
        fontSize: "13px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
        <span style={{ fontWeight: 700, color: "var(--accent)" }}>📐 What-If Simulation</span>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", fontSize: "14px" }}>✕</button>
      </div>
      <div style={{ marginBottom: "8px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
          <label style={{ fontWeight: 700, color: "var(--text-secondary)" }}>If costs drop by</label>
          <span style={{ fontWeight: 900, color: "var(--accent)" }}>−{pct}%</span>
        </div>
        <input
          type="range" min={5} max={50} step={5} value={pct}
          onChange={(e) => setPct(Number(e.target.value))}
          style={{ width: "100%", accentColor: "var(--accent)" }}
        />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
        {[
          { label: "New Costs", value: formatCurrency(newCosts) },
          { label: "Profit →", value: formatCurrency(newProfit), highlight: newProfit >= 0 },
          { label: "Delta", value: `${deltaProfit >= 0 ? "+" : ""}${formatCurrency(deltaProfit)}`, highlight: deltaProfit >= 0 },
        ].map(({ label, value, highlight }) => (
          <div key={label} style={{ textAlign: "center" }}>
            <p style={{ margin: 0, fontSize: "11px", color: "var(--text-muted)", fontWeight: 700 }}>{label}</p>
            <p style={{ margin: "4px 0 0", fontSize: "15px", fontWeight: 900, color: highlight !== undefined ? (highlight ? "var(--success)" : "var(--danger)") : "var(--text-primary)" }}>
              {value}
            </p>
          </div>
        ))}
      </div>
      {newMargin !== null && (
        <p style={{ margin: "8px 0 0", textAlign: "center", fontSize: "12px", color: "var(--text-secondary)" }}>
          Margin would be <strong>{newMargin.toFixed(1)}%</strong>
        </p>
      )}
    </div>
  );
}

function AnomalyCard({
  anomaly,
  revenue,
  totalCosts,
  formatCurrency,
}: {
  anomaly: Anomaly;
  revenue: number;
  totalCosts: number;
  formatCurrency: (v: number) => string;
}) {
  const [showSim, setShowSim] = useState(false);

  return (
    <div
      style={{
        border: `1px solid ${anomaly.severity === "critical" ? "var(--danger-border)" : "var(--warning-border)"}`,
        borderLeft: `4px solid ${anomaly.severity === "critical" ? "var(--danger)" : "var(--warning)"}`,
        borderRadius: "14px",
        padding: "18px",
        background: anomaly.severity === "critical" ? "var(--danger-soft)" : "var(--warning-soft)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
        <span style={{ fontSize: "18px" }}>⚠️</span>
        <span
          style={{
            fontSize: "11px",
            fontWeight: 800,
            padding: "3px 8px",
            borderRadius: "999px",
            background: anomaly.severity === "critical" ? "var(--danger-soft)" : "var(--warning-soft)",
            color: anomaly.severity === "critical" ? "var(--danger)" : "var(--warning)",
          }}
        >
          {anomaly.severity === "critical" ? "🔴 Critical" : "🟡 Watch"}
        </span>
        <span style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>
          {anomaly.type === "cost_spike" ? "COST SPIKE" : anomaly.type === "revenue_drop" ? "REVENUE DROP" : "BROKEN TREND"}
        </span>
      </div>

      <strong style={{ display: "block", fontSize: "15px", color: "var(--text-primary)", marginBottom: "4px" }}>
        {anomaly.title}
      </strong>

      <InsightBlock label="WHY" text={anomaly.why} color="var(--info)" bg="var(--info-soft)" />
      <InsightBlock label="SO WHAT" text={anomaly.soWhat} color="var(--warning)" bg="var(--warning-soft)" />
      <InsightBlock label="WHAT TO DO" text={anomaly.toDo} color="var(--success)" bg="var(--success-soft)" />

      {revenue > 0 && totalCosts > 0 && (
        <div style={{ marginTop: "12px" }}>
          <button
            className="btn btn-muted btn-small"
            onClick={() => setShowSim((v) => !v)}
            style={{ fontSize: "12px" }}
          >
            {showSim ? "Hide simulation" : "🔧 Fix This — simulate impact"}
          </button>
          {showSim && (
            <FixThisSimulation
              revenue={revenue}
              totalCosts={totalCosts}
              formatCurrency={formatCurrency}
              onClose={() => setShowSim(false)}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default function AnomalyPanel({ anomalies, revenue, totalCosts, formatCurrency }: Props) {
  return (
    <div className="panel">
      <div className="section-head">
        <div>
          <h3 className="section-title">Anomaly Detection</h3>
          <p className="section-text">Automatically flagged patterns vs recent history.</p>
        </div>
        <span
          className="status-badge"
          style={{
            background: anomalies.length === 0 ? "var(--success-soft)" : "var(--warning-soft)",
            color: anomalies.length === 0 ? "var(--success)" : "var(--warning)",
            border: `1px solid ${anomalies.length === 0 ? "var(--success-border)" : "var(--warning-border)"}`,
            alignSelf: "center",
          }}
        >
          {anomalies.length === 0 ? "✓ All clear" : `${anomalies.length} anomaly${anomalies.length > 1 ? "s" : ""}`}
        </span>
      </div>

      {anomalies.length === 0 ? (
        <div
          style={{
            background: "var(--success-soft)",
            border: "1px solid var(--success-border)",
            borderRadius: "16px",
            padding: "24px",
            display: "flex",
            alignItems: "center",
            gap: "14px",
          }}
        >
          <span style={{ fontSize: "28px" }}>✅</span>
          <div>
            <strong style={{ display: "block", fontSize: "16px", color: "var(--success)" }}>
              No anomalies detected
            </strong>
            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "var(--text-secondary)" }}>
              Your costs and revenue patterns look normal compared to the last 3 months.
            </p>
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "14px" }}>
          {anomalies.map((anomaly) => (
            <AnomalyCard
              key={anomaly.id}
              anomaly={anomaly}
              revenue={revenue}
              totalCosts={totalCosts}
              formatCurrency={formatCurrency}
            />
          ))}
        </div>
      )}
    </div>
  );
}
