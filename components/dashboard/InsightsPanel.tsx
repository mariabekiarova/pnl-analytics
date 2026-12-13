"use client";

import { useRef } from "react";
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
import type { EngineInsight, SmartInsight } from "../../types/finance";
import EmptyState from "../shared/EmptyState";
import { useCursorSpotlight } from "../../hooks/useCursorSpotlight";

type YearlyChartRow = {
  label: string;
  period: string;
  profit: number;
};

type CategoryBreakdownItem = {
  categoryName: string;
  total: number;
};

type Props = {
  hasInsightData: boolean;
  insightsEmptyMessage: string;
  categoryBreakdown: CategoryBreakdownItem[];
  costToRevenueRatio: number | null;
  averageMonthlyProfit: number;
  smartInsights: SmartInsight[];
  engineInsights: EngineInsight[];
  selectedYear: number;
  yearlyChartData: YearlyChartRow[];
  profitTrendPoints: string;
  formatCurrency: (value: number) => string;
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
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 4 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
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
      </motion.div>
    );
  };
}

function severityBadgeClass(severity: EngineInsight["severity"]): string {
  if (severity === "critical") return "badge-critical";
  if (severity === "warning") return "badge-warning-insight";
  return "badge-healthy";
}

function severityLabel(severity: EngineInsight["severity"]): string {
  if (severity === "critical") return "Critical";
  if (severity === "warning") return "Watch";
  return "Healthy";
}

function SeverityDot({ severity }: { severity: EngineInsight["severity"] }) {
  const color =
    severity === "critical"
      ? "var(--danger)"
      : severity === "warning"
      ? "var(--warning)"
      : "var(--success)";
  return (
    <span
      style={{
        display: "inline-block",
        width: 7,
        height: 7,
        borderRadius: "50%",
        background: color,
        flexShrink: 0,
      }}
    />
  );
}

function InsightCard({
  insight,
  index,
}: {
  insight: EngineInsight;
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const spotlightRef = useCursorSpotlight(0.06, 280);

  return (
    <motion.div
      ref={ref}
      key={insight.id}
      className={`tip-card insight-${insight.severity} spotlight-container`}
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={
        inView
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 24, scale: 0.97 }
      }
      transition={{
        duration: 0.55,
        delay: index * 0.1,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      <div ref={spotlightRef as React.RefObject<HTMLDivElement>} style={{ position: "relative", zIndex: 2 }}>
        {/* Header: severity + category */}
        <motion.div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "12px",
            flexWrap: "wrap",
          }}
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ delay: index * 0.1 + 0.1 }}
        >
          <span className={`status-badge ${severityBadgeClass(insight.severity)}`}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <SeverityDot severity={insight.severity} />
              {severityLabel(insight.severity)}
            </span>
          </span>
          <span
            style={{
              fontSize: "10px",
              color: "var(--text-muted)",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            {insight.category.replace(/_/g, " ")}
          </span>
        </motion.div>

        {/* Title */}
        <motion.strong
          style={{
            display: "block",
            marginBottom: "14px",
            fontSize: "16px",
            fontWeight: 800,
            color: "var(--text-primary)",
            lineHeight: 1.35,
            letterSpacing: "-0.01em",
          }}
          initial={{ opacity: 0, y: 6 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
          transition={{ delay: index * 0.1 + 0.15, ease: [0.16, 1, 0.3, 1], duration: 0.4 }}
        >
          {insight.title}
        </motion.strong>

        <div style={{ display: "grid", gap: "8px" }}>
          {/* Why */}
          <motion.div
            className="insight-box-why"
            initial={{ opacity: 0, x: -6 }}
            animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -6 }}
            transition={{ delay: index * 0.1 + 0.22, ease: [0.16, 1, 0.3, 1], duration: 0.4 }}
          >
            <p className="insight-box-why-label">Why</p>
            <p className="insight-box-text">{insight.description}</p>
          </motion.div>

          {/* So what */}
          <motion.div
            className="insight-box-what"
            initial={{ opacity: 0, x: -6 }}
            animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -6 }}
            transition={{ delay: index * 0.1 + 0.3, ease: [0.16, 1, 0.3, 1], duration: 0.4 }}
          >
            <p className="insight-box-what-label">So what</p>
            <p className="insight-box-text">{insight.metric}</p>
          </motion.div>

          {/* What to do */}
          <motion.div
            className="insight-box-action"
            initial={{ opacity: 0, x: -6 }}
            animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -6 }}
            transition={{ delay: index * 0.1 + 0.38, ease: [0.16, 1, 0.3, 1], duration: 0.4 }}
          >
            <p className="insight-box-action-label">What to do</p>
            <p className="insight-box-text">→ {insight.action}</p>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

export default function InsightsPanel({
  hasInsightData,
  insightsEmptyMessage,
  categoryBreakdown,
  costToRevenueRatio,
  averageMonthlyProfit,
  engineInsights,
  selectedYear,
  yearlyChartData,
  formatCurrency,
}: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const inView = useInView(panelRef, { once: true, margin: "-60px" });

  const metrics = [
    {
      label: "Biggest Expense Category",
      value: categoryBreakdown[0]?.categoryName ?? "—",
    },
    {
      label: "Biggest Category Cost",
      value: categoryBreakdown[0] ? formatCurrency(categoryBreakdown[0].total) : "—",
    },
    {
      label: "Cost / Revenue Ratio",
      value: costToRevenueRatio !== null ? `${costToRevenueRatio.toFixed(1)}%` : "—",
    },
    {
      label: "Avg Monthly Profit",
      value: formatCurrency(averageMonthlyProfit),
    },
  ] as const;

  return (
    <motion.div
      ref={panelRef}
      className="panel"
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="section-head">
        <div>
          <h3 className="section-title">Insights</h3>
          <p className="section-text">A smarter reading of the selected period.</p>
        </div>
      </div>

      {!hasInsightData ? (
        <EmptyState title="No insights yet" message={insightsEmptyMessage} />
      ) : (
        <div className="sub-grid">
          {/* Metric overview — staggered */}
          <div className="metric-grid">
            {metrics.map(({ label, value }, i) => (
              <motion.div
                key={label}
                className="surface-card spotlight-container"
                initial={{ opacity: 0, y: 16 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                transition={{
                  duration: 0.5,
                  delay: i * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <p
                  style={{
                    margin: 0,
                    color: "var(--text-muted)",
                    fontSize: "10.5px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    lineHeight: 1,
                  }}
                >
                  {label}
                </p>
                <motion.p
                  key={value}
                  style={{
                    margin: "10px 0 0",
                    fontSize: "2rem",
                    fontWeight: 900,
                    color: "var(--text-primary)",
                    lineHeight: 1.1,
                    letterSpacing: "-0.02em",
                    fontVariantNumeric: "tabular-nums",
                  }}
                  initial={{ opacity: 0, y: 8 }}
                  animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                  transition={{ delay: i * 0.08 + 0.12, ease: [0.16, 1, 0.3, 1], duration: 0.4 }}
                >
                  {value}
                </motion.p>
              </motion.div>
            ))}
          </div>

          {/* Engine insights — cinematic stagger */}
          {engineInsights.length > 0 ? (
            <div className="tips-stack">
              {engineInsights.map((insight, i) => (
                <InsightCard key={insight.id} insight={insight} index={i} />
              ))}
            </div>
          ) : (
            <motion.div
              className="tip-card insight-healthy spotlight-container"
              initial={{ opacity: 0, y: 16 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ delay: 0.3, ease: [0.16, 1, 0.3, 1], duration: 0.5 }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "10px",
                }}
              >
                <span className="status-badge badge-healthy">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    <SeverityDot severity="healthy" />
                    Healthy
                  </span>
                </span>
              </div>
              <strong
                style={{
                  display: "block",
                  marginBottom: "6px",
                  color: "var(--text-primary)",
                }}
              >
                No critical signals detected
              </strong>
              <p style={{ margin: 0, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                The selected period looks clean. Add more months of data to unlock richer analysis.
              </p>
            </motion.div>
          )}

          {/* Profit trend chart */}
          <motion.div
            className="trend-wrap"
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ delay: 0.5, ease: [0.16, 1, 0.3, 1], duration: 0.55 }}
          >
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
                Profit Trend
              </h4>
              <p style={{ marginTop: "4px", color: "var(--text-secondary)", fontSize: "13px" }}>
                Monthly profit across {selectedYear}.
              </p>
            </div>

            <ResponsiveContainer width="100%" height={240}>
              <LineChart
                data={yearlyChartData}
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
                  tickFormatter={(value: number) => formatYAxis(value, formatCurrency)}
                  tick={{ fontSize: 12, fill: "var(--chart-axis-color)" }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                />
                <Tooltip content={makeTooltip(formatCurrency)} />
                <Line
                  type="monotone"
                  dataKey="profit"
                  name="Profit"
                  stroke="#16a34a"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#16a34a" }}
                  activeDot={{ r: 6, fill: "#16a34a", stroke: "#fff", strokeWidth: 2 }}
                  animationDuration={1200}
                  animationEasing="ease-out"
                />
              </LineChart>
            </ResponsiveContainer>

            <div className="chart-legend" style={{ marginTop: "8px" }}>
              <span>
                <span className="legend-dot" style={{ backgroundColor: "#16a34a" }} />
                Profit trend
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
