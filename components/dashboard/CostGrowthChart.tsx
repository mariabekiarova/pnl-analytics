"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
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
    const val = Number(payload[0]?.value ?? 0);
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
        <p
          style={{
            margin: 0,
            color: val <= 0 ? "#16a34a" : "#be123c",
            fontWeight: 700,
          }}
        >
          {val > 0 ? "+" : ""}
          {formatCurrency(val)} MoM cost change
        </p>
      </div>
    );
  };
}

export default function CostGrowthChart({ data, formatCurrency }: Props) {
  if (data.length < 2) return null;

  const chartData = data
    .map((d, i) => {
      if (i === 0) return null;
      return {
        label: d.label.split(" ")[0],
        change: d.totalCosts - data[i - 1].totalCosts,
      };
    })
    .filter((d): d is { label: string; change: number } => d !== null);

  if (chartData.length === 0) return null;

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
          Monthly Cost Changes
        </h4>
        <p style={{ margin: "4px 0 0", fontSize: "13px", color: "var(--text-secondary)" }}>
          Month-over-month movement — green = fell, red = rose.
        </p>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <BarChart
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
          <Bar dataKey="change" radius={[4, 4, 0, 0]}>
            {chartData.map((entry, i) => (
              <Cell
                key={`cell-${i}`}
                fill={entry.change <= 0 ? "#16a34a" : "#be123c"}
                fillOpacity={0.85}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
