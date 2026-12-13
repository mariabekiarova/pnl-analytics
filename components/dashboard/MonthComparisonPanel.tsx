"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

type Snapshot = {
  revenue: number;
  totalCosts: number;
  profit: number;
  profitMargin: number | null;
};

type Props = {
  selectedPeriodLabel: string;
  previousPeriodLabel: string;
  currentSnapshot: Snapshot;
  previousSnapshot: Snapshot;
  comparisonSummary: string;
  comparisonEmptyMessage: string;
  formatCurrency: (value: number) => string;
  hasComparisonData: boolean;
  monthNote?: string;
};

// Always shows the ACTUAL direction of change; color conveys good/bad.
function arrow(delta: number): string {
  if (delta === 0) return "→";
  return delta > 0 ? "↑" : "↓";
}

function deltaColor(delta: number, higherIsBetter: boolean): string {
  if (delta === 0) return "var(--text-secondary)";
  if (higherIsBetter) return delta > 0 ? "var(--success)" : "var(--danger)";
  return delta < 0 ? "var(--success)" : "var(--danger)";
}

function sign(v: number): string {
  return v > 0 ? "+" : "";
}

function calcPct(current: number, previous: number): string {
  if (previous === 0 && current === 0) return "ZERO";
  if (previous === 0) return current > 0 ? "+∞%" : "−∞%";
  const pct = ((current - previous) / Math.abs(previous)) * 100;
  return `${pct > 0 ? "+" : ""}${pct.toFixed(1)}%`;
}

export default function MonthComparisonPanel({
  selectedPeriodLabel,
  previousPeriodLabel,
  currentSnapshot,
  previousSnapshot,
  comparisonSummary,
  comparisonEmptyMessage,
  formatCurrency,
  hasComparisonData,
  monthNote,
}: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const inView = useInView(panelRef, { once: true, margin: "-60px" });

  const deltaRevenue = currentSnapshot.revenue - previousSnapshot.revenue;
  const deltaCosts = currentSnapshot.totalCosts - previousSnapshot.totalCosts;
  const deltaProfit = currentSnapshot.profit - previousSnapshot.profit;
  const currentMargin = currentSnapshot.profitMargin;
  const previousMargin = previousSnapshot.profitMargin;
  const deltaMargin =
    currentMargin !== null && previousMargin !== null
      ? currentMargin - previousMargin
      : null;

  const pctRevenue = calcPct(currentSnapshot.revenue, previousSnapshot.revenue);
  const pctCosts = calcPct(currentSnapshot.totalCosts, previousSnapshot.totalCosts);
  const pctProfit = calcPct(currentSnapshot.profit, previousSnapshot.profit);
  const pctMargin =
    currentMargin !== null && previousMargin !== null
      ? calcPct(currentMargin, previousMargin)
      : undefined;

  return (
    <motion.div
      ref={panelRef}
      className="panel"
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="section-head">
        <div>
          <h3 className="section-title">Month Comparison</h3>
          <p className="section-text">
            {selectedPeriodLabel} vs {previousPeriodLabel}.
          </p>
        </div>
      </div>

      {!hasComparisonData ? (
        <div className="empty-state">
          <h4 className="empty-title">Comparison not unlocked yet</h4>
          <p className="empty-text">{comparisonEmptyMessage}</p>
        </div>
      ) : (
        <>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
              <thead>
                <tr>
                  <th
                    style={{
                      textAlign: "left",
                      padding: "8px 12px",
                      color: "var(--text-secondary)",
                      fontWeight: 700,
                      borderBottom: "2px solid var(--border)",
                    }}
                  >
                    Metric
                  </th>
                  <th
                    style={{
                      textAlign: "right",
                      padding: "8px 12px",
                      color: "var(--text-secondary)",
                      fontWeight: 700,
                      borderBottom: "2px solid var(--border)",
                    }}
                  >
                    {selectedPeriodLabel}
                  </th>
                  <th
                    style={{
                      textAlign: "right",
                      padding: "8px 12px",
                      color: "var(--text-secondary)",
                      fontWeight: 700,
                      borderBottom: "2px solid var(--border)",
                    }}
                  >
                    {previousPeriodLabel}
                  </th>
                  <th
                    style={{
                      textAlign: "right",
                      padding: "8px 12px",
                      color: "var(--text-secondary)",
                      fontWeight: 700,
                      borderBottom: "2px solid var(--border)",
                    }}
                  >
                    Change
                  </th>
                </tr>
              </thead>
              <tbody>
                <ComparisonRow
                  label="Revenue"
                  current={formatCurrency(currentSnapshot.revenue)}
                  previous={formatCurrency(previousSnapshot.revenue)}
                  delta={`${sign(deltaRevenue)}${formatCurrency(deltaRevenue)}`}
                  pct={pctRevenue}
                  arrowChar={arrow(deltaRevenue)}
                  color={deltaColor(deltaRevenue, true)}
                />
                <ComparisonRow
                  label="Total Costs"
                  current={formatCurrency(currentSnapshot.totalCosts)}
                  previous={formatCurrency(previousSnapshot.totalCosts)}
                  delta={`${sign(deltaCosts)}${formatCurrency(deltaCosts)}`}
                  pct={pctCosts}
                  arrowChar={arrow(deltaCosts)}
                  color={deltaColor(deltaCosts, false)}
                  costsLibraryAnchor="#costs-library-ops"
                />
                <ComparisonRow
                  label="Profit"
                  current={formatCurrency(currentSnapshot.profit)}
                  previous={formatCurrency(previousSnapshot.profit)}
                  delta={`${sign(deltaProfit)}${formatCurrency(deltaProfit)}`}
                  pct={pctProfit}
                  arrowChar={arrow(deltaProfit)}
                  color={deltaColor(deltaProfit, true)}
                />
                <ComparisonRow
                  label="Margin"
                  current={currentMargin !== null ? `${currentMargin.toFixed(1)}%` : "—"}
                  previous={previousMargin !== null ? `${previousMargin.toFixed(1)}%` : "—"}
                  delta={
                    deltaMargin !== null
                      ? `${sign(deltaMargin)}${deltaMargin.toFixed(1)}pp`
                      : "—"
                  }
                  pct={pctMargin}
                  arrowChar={deltaMargin !== null ? arrow(deltaMargin) : "→"}
                  color={deltaMargin !== null ? deltaColor(deltaMargin, true) : "var(--text-secondary)"}
                />
              </tbody>
            </table>
          </div>

          <div className="comparison-callout" style={{ marginTop: "16px" }}>
            <strong
              style={{
                display: "block",
                marginBottom: "6px",
                color: "var(--text-primary)",
              }}
            >
              Executive read
            </strong>
            <span style={{ color: "var(--text-secondary)" }}>{comparisonSummary}</span>
          </div>

          {monthNote ? (
            <div
              style={{
                marginTop: "14px",
                padding: "12px 16px",
                background: "var(--warning-soft)",
                border: "1px solid var(--warning-border)",
                borderLeft: "4px solid var(--warning)",
                borderRadius: "10px",
                fontSize: "14px",
                color: "var(--text-secondary)",
                fontStyle: "italic",
                lineHeight: 1.6,
              }}
            >
              <strong
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontStyle: "normal",
                  color: "var(--warning)",
                }}
              >
                Note for {selectedPeriodLabel}
              </strong>
              {monthNote}
            </div>
          ) : null}
        </>
      )}
    </motion.div>
  );
}

function ComparisonRow({
  label,
  current,
  previous,
  delta,
  pct,
  arrowChar,
  color,
  costsLibraryAnchor,
}: {
  label: string;
  current: string;
  previous: string;
  delta: string;
  pct?: string;
  arrowChar: string;
  color: string;
  costsLibraryAnchor?: string;
}) {
  return (
    <tr style={{ borderBottom: "1px solid var(--border)" }}>
      <td style={{ padding: "12px 12px", fontWeight: 700, color: "var(--text-primary)" }}>
        {costsLibraryAnchor ? (
          <span>
            {label}{" "}
            <a
              href={costsLibraryAnchor}
              onClick={(e) => {
                e.preventDefault();
                document.querySelector(costsLibraryAnchor)?.scrollIntoView({ behavior: "smooth" });
              }}
              style={{
                fontSize: "11px",
                fontWeight: 500,
                color: "var(--text-secondary)",
                textDecoration: "underline",
                textDecorationStyle: "dotted",
                whiteSpace: "nowrap",
              }}
            >
              View breakdown →
            </a>
          </span>
        ) : (
          label
        )}
      </td>
      <td
        style={{
          padding: "12px 12px",
          textAlign: "right",
          fontWeight: 900,
          color: "var(--text-primary)",
        }}
      >
        {current}
      </td>
      <td
        style={{
          padding: "12px 12px",
          textAlign: "right",
          color: "var(--text-secondary)",
          fontWeight: 700,
        }}
      >
        {previous}
      </td>
      <td style={{ padding: "12px 12px", textAlign: "right", fontWeight: 900, color }}>
        <span>
          {arrowChar} {delta}
        </span>
        {pct !== undefined ? (
          <span
            style={{
              display: "block",
              fontSize: "11px",
              fontWeight: 500,
              opacity: 0.8,
              marginTop: "2px",
              color: "var(--text-secondary)",
            }}
          >
            {pct === "ZERO" ? "—" : `(${pct})`}
          </span>
        ) : null}
      </td>
    </tr>
  );
}
