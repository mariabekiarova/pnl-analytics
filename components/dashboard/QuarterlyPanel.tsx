"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { QuarterData } from "../../hooks/useQuarterlyAnalysis";

type Props = {
  quarters: QuarterData[];
  selectedYear: number;
  formatCurrency: (v: number) => string;
};

function marginBadgeStyle(margin: number): { background: string; color: string } {
  if (margin >= 60) return { background: "#f0fdf4", color: "#16a34a" };
  if (margin >= 20) return { background: "#fffbeb", color: "#d97706" };
  return { background: "#fff1f2", color: "#be123c" };
}

function makeTooltip(formatCurrency: (v: number) => string) {
  return function CustomTooltip({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: readonly { name?: unknown; value?: unknown; color?: string }[];
    label?: string | number;
  }) {
    if (!active || !payload || payload.length === 0) return null;

    // Find costs from the underlying data via revenue - profit = costs
    const revenueEntry = payload.find((p) => String(p.name) === "Revenue");
    const profitEntry = payload.find((p) => String(p.name) === "Profit");
    const revenue = Number(revenueEntry?.value ?? 0);
    const profit = Number(profitEntry?.value ?? 0);
    const costs = revenue - profit;
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;

    return (
      <div
        style={{
          background: "white",
          border: "1px solid #e7eaf1",
          borderRadius: "12px",
          padding: "12px 16px",
          boxShadow: "0 4px 16px rgba(15,23,42,0.1)",
          minWidth: "160px",
        }}
      >
        <p style={{ margin: "0 0 8px", fontWeight: 800, color: "#0f172a" }}>
          {String(label ?? "")}
        </p>
        <p style={{ margin: "4px 0", color: "#2563eb", fontWeight: 700 }}>
          Revenue: {formatCurrency(revenue)}
        </p>
        <p style={{ margin: "4px 0", color: "#be123c", fontWeight: 700 }}>
          Costs: {formatCurrency(costs)}
        </p>
        <p style={{ margin: "4px 0", color: "#16a34a", fontWeight: 700 }}>
          Profit: {formatCurrency(profit)}
        </p>
        <p style={{ margin: "4px 0", color: "#64748b", fontWeight: 700 }}>
          Margin: {margin.toFixed(1)}%
        </p>
      </div>
    );
  };
}

function formatYAxis(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `$${(value / 1_000).toFixed(0)}k`;
  return `$${value}`;
}

export default function QuarterlyPanel({ quarters, selectedYear, formatCurrency }: Props) {
  const chartData = quarters
    .filter((q) => q.hasData)
    .map((q) => ({
      name: `${q.label} ${selectedYear}`,
      Revenue: q.totalRevenue,
      Profit: q.totalProfit,
    }));

  return (
    <div id="quarterly" className="panel">
      <div className="section-head">
        <div>
          <h3 className="section-title">Quarterly Breakdown</h3>
          <p className="section-text">{selectedYear} performance by quarter</p>
        </div>
      </div>

      {/* 4 quarter cards in 2x2 grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: "16px",
          marginBottom: "28px",
        }}
      >
        {quarters.map((q) => {
          if (!q.hasData) {
            return (
              <div
                key={q.qIndex}
                style={{
                  border: "2px dashed #e7eaf1",
                  borderRadius: "16px",
                  padding: "20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "160px",
                  color: "#94a3b8",
                  fontSize: "14px",
                  fontWeight: 700,
                }}
              >
                No data for {q.label} yet
              </div>
            );
          }

          const badgeStyle = marginBadgeStyle(q.avgMargin);

          return (
            <div
              key={q.qIndex}
              style={{
                background: "#fbfcfe",
                border: "1px solid #e7eaf1",
                borderRadius: "16px",
                padding: "18px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {/* Header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <p style={{ margin: 0, fontWeight: 900, fontSize: "16px", color: "#0f172a" }}>
                  {q.label} {selectedYear}
                </p>
                {/* QoQ change */}
                {q.qoqChange !== null ? (
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: 800,
                      color: q.qoqChange >= 0 ? "#16a34a" : "#be123c",
                    }}
                  >
                    {q.qoqChange >= 0 ? "↑" : "↓"} {q.qoqChange >= 0 ? "+" : ""}
                    {q.qoqChange.toFixed(1)}% vs Q{q.qIndex - 1}
                  </span>
                ) : (
                  <span style={{ fontSize: "12px", color: "#94a3b8" }}>—</span>
                )}
              </div>

              {/* Metric rows */}
              <div style={{ display: "grid", gap: "6px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                  <span style={{ color: "#64748b", fontWeight: 600 }}>Revenue</span>
                  <span style={{ fontWeight: 800, color: "#0f172a" }}>
                    {formatCurrency(q.totalRevenue)}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                  <span style={{ color: "#64748b", fontWeight: 600 }}>Costs</span>
                  <span style={{ fontWeight: 800, color: "#0f172a" }}>
                    {formatCurrency(q.totalCosts)}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "13px",
                    paddingTop: "4px",
                    borderTop: "1px solid #e7eaf1",
                  }}
                >
                  <span style={{ color: "#64748b", fontWeight: 600 }}>Profit</span>
                  <span
                    style={{
                      fontWeight: 900,
                      color: q.totalProfit >= 0 ? "#16a34a" : "#be123c",
                    }}
                  >
                    {formatCurrency(q.totalProfit)}
                  </span>
                </div>
              </div>

              {/* Margin badge */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: 800,
                    padding: "3px 10px",
                    borderRadius: "999px",
                    ...badgeStyle,
                  }}
                >
                  {q.avgMargin.toFixed(1)}% margin
                </span>
                {q.bestMonth && (
                  <span style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 600 }}>
                    Best: {q.bestMonth} ({formatCurrency(q.bestMonthProfit)})
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bar chart */}
      {chartData.length > 0 && (
        <div>
          <h4 style={{ margin: "0 0 14px", fontSize: "17px", fontWeight: 900, color: "#0f172a" }}>
            Revenue vs Profit by Quarter
          </h4>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: "#64748b", fontWeight: 700 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={formatYAxis}
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                width={56}
              />
              <Tooltip content={makeTooltip(formatCurrency)} />
              <Bar dataKey="Revenue" fill="#2563eb" fillOpacity={0.7} radius={[4, 4, 0, 0]} />
              <Bar dataKey="Profit" fill="#16a34a" fillOpacity={0.8} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="chart-legend" style={{ marginTop: "10px" }}>
            <span>
              <span className="legend-dot" style={{ backgroundColor: "#2563eb" }} />
              Revenue
            </span>
            <span>
              <span className="legend-dot" style={{ backgroundColor: "#16a34a" }} />
              Profit
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
