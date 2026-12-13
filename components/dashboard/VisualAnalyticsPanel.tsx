"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { PeriodSnapshot } from "../../types/finance";
import EmptyState from "../shared/EmptyState";
import RevenueCompositionChart from "./RevenueCompositionChart";
import CostGrowthChart from "./CostGrowthChart";

type MonthlyOverviewBar = {
  period: string;
  label: string;
  month: string;
  revenue: number;
  costs: number;
  profit: number;
  revenuePct: number;
  costsPct: number;
  profitPct: number;
};

type DonutSlice = {
  categoryName: string;
  total: number;
  percentage: number;
  dashArray: string;
  dashOffset: number;
  color: string;
};

type Props = {
  selectedYear: number;
  selectedPeriodLabel: string;
  monthlyOverviewBars: MonthlyOverviewBar[];
  donutChart: DonutSlice[];
  topCategoryPercentage: string;
  formatCurrency: (v: number) => string;
  softInk: string;
  ink: string;
  yearlyChartData: PeriodSnapshot[];
};

function formatYAxis(value: number, formatCurrency: (value: number) => string): string {
  const abs = Math.abs(value);
  const symbol = formatCurrency(0).replace(/[\d\s,.-]/g, "");
  if (abs >= 1_000_000) return `${symbol}${(value / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${symbol}${(value / 1_000).toFixed(0)}k`;
  return formatCurrency(value);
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
        {payload.map((entry, i) => (
          <p
            key={i}
            style={{ margin: "4px 0", color: entry.color ?? "var(--text-primary)", fontWeight: 700 }}
          >
            {String(entry.name ?? "")}: {formatCurrency(Number(entry.value ?? 0))}
          </p>
        ))}
      </div>
    );
  };
}

export default function VisualAnalyticsPanel({
  selectedYear,
  selectedPeriodLabel,
  monthlyOverviewBars,
  donutChart,
  topCategoryPercentage,
  formatCurrency,
  softInk,
  ink,
  yearlyChartData,
}: Props) {
  const [showRollingAvg, setShowRollingAvg] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const inView = useInView(panelRef, { once: true, margin: "-80px" });

  const hasChartData = monthlyOverviewBars.some(
    (b) => b.revenue > 0 || b.costs > 0
  );

  const chartDataWithRolling = monthlyOverviewBars.map((bar, i) => {
    const rollingAvg =
      i >= 2
        ? (monthlyOverviewBars[i - 2].profit +
            monthlyOverviewBars[i - 1].profit +
            bar.profit) /
          3
        : null;
    return { ...bar, rollingAvg };
  });

  return (
    <motion.div
      ref={panelRef}
      id="analytics"
      className="panel"
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="section-head">
        <div>
          <h3 className="section-title">Visual Analytics</h3>
          <p className="section-text">
            Revenue, costs, and profit across {selectedYear} — with fixed and variable logic applied.
          </p>
        </div>
      </div>

      <div className="sub-grid">
        {/* Revenue Composition area chart */}
        {yearlyChartData.length >= 2 && (
          <RevenueCompositionChart
            data={yearlyChartData}
            formatCurrency={formatCurrency}
          />
        )}

        {/* Monthly Overview line chart */}
        <div className="trend-wrap">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: "16px",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <h4
                style={{
                  margin: 0,
                  fontSize: "17px",
                  fontWeight: 900,
                  color: "var(--text-primary)",
                  letterSpacing: "-0.01em",
                }}
              >
                Monthly Overview — {selectedYear}
              </h4>
              <p style={{ margin: "4px 0 0", fontSize: "13px", color: "var(--text-secondary)" }}>
                Revenue, costs, and profit month by month.
              </p>
            </div>
            {hasChartData && (
              <button
                className="btn btn-muted btn-small no-print"
                style={{ flexShrink: 0 }}
                onClick={() => setShowRollingAvg((v) => !v)}
              >
                {showRollingAvg ? "Hide 3-mo avg" : "Show 3-mo avg"}
              </button>
            )}
          </div>

          {!hasChartData ? (
            <EmptyState
              title="No chart data yet"
              message="Add revenue or costs to see the monthly overview chart."
            />
          ) : (
            <>
              <ResponsiveContainer width="100%" height={340}>
                <LineChart
                  data={chartDataWithRolling}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid-color)" />
                  <XAxis
                    dataKey="month"
                    tickFormatter={(v: string) => v.substring(0, 3)}
                    tick={{ fontSize: 13, fill: "var(--chart-axis-color)", fontWeight: 700 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(value: number) => formatYAxis(value, formatCurrency)}
                    tick={{ fontSize: 12, fill: "var(--chart-axis-color)" }}
                    axisLine={false}
                    tickLine={false}
                    width={56}
                  />
                  <Tooltip content={makeTooltip(formatCurrency)} />
                  {/* No <Legend> — only the manual legend below is shown */}
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5, fill: "#2563eb", stroke: "#fff", strokeWidth: 2 }}
                    animationDuration={1400}
                    animationEasing="ease-out"
                  />
                  <Line
                    type="monotone"
                    dataKey="costs"
                    name="Costs"
                    stroke="#be123c"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5, fill: "#be123c", stroke: "#fff", strokeWidth: 2 }}
                    animationDuration={1600}
                    animationEasing="ease-out"
                  />
                  <Line
                    type="monotone"
                    dataKey="profit"
                    name="Profit"
                    stroke="#16a34a"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5, fill: "#16a34a", stroke: "#fff", strokeWidth: 2 }}
                    animationDuration={1800}
                    animationEasing="ease-out"
                  />
                  {showRollingAvg && (
                    <Line
                      type="monotone"
                      dataKey="rollingAvg"
                      name="3-mo avg"
                      stroke="#94a3b8"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      dot={false}
                      connectNulls={false}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>

              <div className="chart-legend" style={{ marginTop: "12px" }}>
                <span>
                  <span className="legend-dot" style={{ backgroundColor: "#2563eb" }} />
                  Revenue
                </span>
                <span>
                  <span className="legend-dot" style={{ backgroundColor: "#be123c" }} />
                  Costs
                </span>
                <span>
                  <span className="legend-dot" style={{ backgroundColor: "#16a34a" }} />
                  Profit
                </span>
                {showRollingAvg && (
                  <span>
                    <span className="legend-dot" style={{ backgroundColor: "#94a3b8" }} />
                    3-mo avg
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Category Share donut */}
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
              Category Share
            </h4>
            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "var(--text-secondary)" }}>
              Cost distribution for {selectedPeriodLabel}.
            </p>
          </div>

          {donutChart.length === 0 ? (
            <EmptyState
              title="No category chart yet"
              message="Add costs to the selected period to generate a category share chart."
            />
          ) : (
            <>
              <div className="donut-wrap">
                <svg width="180" height="180" viewBox="0 0 180 180" role="img">
                  <circle
                    cx="90"
                    cy="90"
                    r="56"
                    fill="none"
                    stroke="var(--chart-grid-color)"
                    strokeWidth="18"
                  />
                  {donutChart.map((slice) => (
                    <circle
                      key={slice.categoryName}
                      cx="90"
                      cy="90"
                      r="56"
                      fill="none"
                      stroke={slice.color}
                      strokeWidth="18"
                      strokeDasharray={slice.dashArray}
                      strokeDashoffset={slice.dashOffset}
                      transform="rotate(-90 90 90)"
                      strokeLinecap="butt"
                    />
                  ))}
                  <text
                    x="90"
                    y="84"
                    textAnchor="middle"
                    fontSize="14"
                    fill={softInk}
                    fontWeight="700"
                  >
                    Top share
                  </text>
                  <text
                    x="90"
                    y="108"
                    textAnchor="middle"
                    fontSize="24"
                    fill={ink}
                    fontWeight="900"
                  >
                    {topCategoryPercentage}
                  </text>
                </svg>

                <div style={{ display: "grid", gap: "9px", minWidth: "180px" }}>
                  {donutChart.map((slice) => (
                    <div
                      key={slice.categoryName}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "10px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "7px", minWidth: 0 }}>
                        <span
                          className="legend-dot"
                          style={{ backgroundColor: slice.color, marginRight: 0, flexShrink: 0 }}
                        />
                        <span
                          style={{
                            fontWeight: 700,
                            fontSize: "13px",
                            color: "var(--text-primary)",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {slice.categoryName}
                        </span>
                      </div>
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: 700,
                          color: "var(--text-secondary)",
                          flexShrink: 0,
                        }}
                      >
                        {slice.percentage.toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cost Breakdown Table */}
              <div style={{ marginTop: "20px", overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: "13px",
                  }}
                >
                  <thead>
                    <tr>
                      {["Category", "Amount", "% of Total", "Share"].map((h) => (
                        <th
                          key={h}
                          style={{
                            textAlign: h === "Amount" || h === "% of Total" ? "right" : "left",
                            padding: "6px 8px",
                            color: "var(--text-secondary)",
                            fontWeight: 700,
                            borderBottom: "2px solid var(--border)",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {donutChart.map((slice) => (
                      <tr
                        key={slice.categoryName}
                        style={{ borderBottom: "1px solid var(--border)" }}
                      >
                        <td
                          style={{
                            padding: "8px 8px",
                            fontWeight: 700,
                            color: "var(--text-primary)",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <span
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                background: slice.color,
                                flexShrink: 0,
                                display: "inline-block",
                              }}
                            />
                            {slice.categoryName}
                          </div>
                        </td>
                        <td
                          style={{
                            padding: "8px 8px",
                            textAlign: "right",
                            fontWeight: 800,
                            color: "var(--text-primary)",
                          }}
                        >
                          {formatCurrency(slice.total)}
                        </td>
                        <td
                          style={{
                            padding: "8px 8px",
                            textAlign: "right",
                            color: "var(--text-secondary)",
                            fontWeight: 700,
                          }}
                        >
                          {slice.percentage.toFixed(1)}%
                        </td>
                        <td style={{ padding: "8px 8px", width: "100px" }}>
                          <div
                            style={{
                              width: "100%",
                              height: "6px",
                              background: "var(--chart-grid-color)",
                              borderRadius: "999px",
                              overflow: "hidden",
                            }}
                          >
                            <div
                              style={{
                                width: `${slice.percentage}%`,
                                height: "100%",
                                background: slice.color,
                                borderRadius: "999px",
                              }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* MoM Cost Changes bar chart */}
        {yearlyChartData.length >= 2 && (
          <CostGrowthChart data={yearlyChartData} formatCurrency={formatCurrency} />
        )}
      </div>
    </motion.div>
  );
}
