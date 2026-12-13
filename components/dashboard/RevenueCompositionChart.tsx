"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { PeriodSnapshot } from "../../types/finance";

type Props = {
  data: PeriodSnapshot[];
  formatCurrency: (v: number) => string;
};

function formatYAxis(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `$${(value / 1_000).toFixed(0)}k`;
  return `$${value}`;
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
    const costs = Number(payload.find((e) => String(e.name) === "Costs")?.value ?? 0);
    const profit = Number(payload.find((e) => String(e.name) === "Profit")?.value ?? 0);
    const revenue = costs + profit;
    const margin = revenue > 0 ? ((profit / revenue) * 100).toFixed(1) : null;
    return (
      <div
        style={{
          background: "var(--bg-panel)",
          border: "1px solid var(--border)",
          borderRadius: "12px",
          padding: "12px 16px",
          boxShadow: "var(--shadow-md)",
        }}
      >
        <p style={{ margin: "0 0 8px", fontWeight: 800, color: "var(--text-primary)" }}>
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
        {margin ? (
          <p style={{ margin: "4px 0", color: "var(--text-secondary)", fontWeight: 700 }}>
            Margin: {margin}%
          </p>
        ) : null}
      </div>
    );
  };
}

export default function RevenueCompositionChart({ data, formatCurrency }: Props) {
  if (data.length === 0) return null;

  const chartData = data.map((d) => ({
    label: d.label.split(" ")[0],
    costs: d.totalCosts,
    profit: Math.max(0, d.profit),
  }));

  return (
    <div className="trend-wrap">
      <div style={{ marginBottom: "16px" }}>
        <h4
          style={{
            margin: 0,
            fontSize: "17px",
            fontWeight: 900,
            color: "var(--text-primary)",
            letterSpacing: "-0.01em",
          }}
        >
          Revenue Composition
        </h4>
        <p style={{ margin: "4px 0 0", fontSize: "13px", color: "var(--text-secondary)" }}>
          How revenue splits into costs and profit each month.
        </p>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <AreaChart
          data={chartData}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid-color)" />
          <XAxis
            dataKey="label"
            tickFormatter={(v: string) => v.substring(0, 3)}
            tick={{ fontSize: 12, fill: "var(--chart-axis-color)", fontWeight: 700 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatYAxis}
            tick={{ fontSize: 12, fill: "var(--chart-axis-color)" }}
            axisLine={false}
            tickLine={false}
            width={56}
          />
          <Tooltip content={makeTooltip(formatCurrency)} />
          <Area
            type="monotone"
            dataKey="costs"
            name="Costs"
            stackId="1"
            stroke="#be123c"
            fill="#be123c"
            fillOpacity={0.35}
            strokeWidth={1.5}
          />
          <Area
            type="monotone"
            dataKey="profit"
            name="Profit"
            stackId="1"
            stroke="#16a34a"
            fill="#16a34a"
            fillOpacity={0.45}
            strokeWidth={1.5}
          />
        </AreaChart>
      </ResponsiveContainer>

      <div className="chart-legend" style={{ marginTop: "8px" }}>
        <span>
          <span className="legend-dot" style={{ backgroundColor: "#be123c" }} />
          Costs
        </span>
        <span>
          <span className="legend-dot" style={{ backgroundColor: "#16a34a" }} />
          Profit
        </span>
      </div>
    </div>
  );
}
