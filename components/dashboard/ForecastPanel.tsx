"use client";

import { motion } from "framer-motion";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Cost, Revenue } from "../../types/finance";
import { useForecast } from "../../hooks/useForecast";
import EmptyState from "../shared/EmptyState";

type Props = {
  selectedPeriod: string;
  revenues: Revenue[];
  costs: Cost[];
  formatCurrency: (value: number) => string;
};

const BEST_REV_MULT = 1.2;
const BEST_COST_MULT = 0.9;
const WORST_REV_MULT = 0.8;
const WORST_COST_MULT = 1.15;
const CI_1M = 0.15;
const CI_3M = 0.30;

function formatYAxis(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(0)}k`;
  return `${value}`;
}

type TooltipPayloadEntry = { name?: unknown; value?: unknown; color?: string };

function makeTooltip(formatCurrency: (value: number) => string) {
  return function CustomTooltip({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: readonly TooltipPayloadEntry[];
    label?: string | number;
  }) {
    if (!active || !payload || payload.length === 0) return null;
    const hidden = new Set(["ciBase", "ciWidth"]);
    const filtered = payload.filter(
      (entry) => entry.value != null && Number(entry.value) !== 0 && !hidden.has(String(entry.name ?? "")),
    );

    if (filtered.length === 0) return null;

    return (
      <div style={{ background: "var(--bg-panel)", border: "1px solid var(--border)", borderRadius: "12px", padding: "12px 16px", boxShadow: "var(--shadow-md)", maxWidth: "220px" }}>
        <p style={{ margin: "0 0 8px", fontWeight: 800, color: "var(--text-primary)" }}>{String(label ?? "")}</p>
        {filtered.map((entry, index) => (
          <p key={index} style={{ margin: "4px 0", color: entry.color ?? "var(--text-primary)", fontWeight: 700, fontSize: "13px" }}>
            {String(entry.name ?? "")}: {formatCurrency(Number(entry.value ?? 0))}
          </p>
        ))}
      </div>
    );
  };
}

export default function ForecastPanel({ selectedPeriod, revenues, costs, formatCurrency }: Props) {
  const forecast = useForecast({ selectedPeriod, revenues, costs });

  const enrichedData = forecast.chartData.map((point, index) => {
    const isProjected = point.revenue === null;
    const projectedStep = isProjected
      ? forecast.chartData.filter((candidate, candidateIndex) => candidateIndex <= index && candidate.revenue === null).length
      : 0;
    const confidenceInterval =
      projectedStep <= 1 ? CI_1M : projectedStep === 2 ? (CI_1M + CI_3M) / 2 : CI_3M;

    const baseRevenue = point.projRevenue ?? 0;
    const baseCosts = point.projCosts ?? 0;
    const ciLow = isProjected ? Math.max(0, baseRevenue * (1 - confidenceInterval)) : null;
    const ciHigh = isProjected ? baseRevenue * (1 + confidenceInterval) : null;

    return {
      ...point,
      bestRevenue: isProjected ? baseRevenue * BEST_REV_MULT : null,
      worstRevenue: isProjected ? baseRevenue * WORST_REV_MULT : null,
      bestProfit: isProjected ? baseRevenue * BEST_REV_MULT - baseCosts * BEST_COST_MULT : null,
      worstProfit: isProjected ? baseRevenue * WORST_REV_MULT - baseCosts * WORST_COST_MULT : null,
      ciBase: ciLow,
      ciWidth: ciHigh !== null && ciLow !== null ? ciHigh - ciLow : null,
    };
  });

  if (!forecast.hasEnoughData) {
    return (
      <div className="panel">
        <div className="section-head">
          <div>
            <h3 className="section-title">Revenue & Cost Forecast</h3>
            <p className="section-text">Directional forecast with scenario ranges and visible uncertainty bands.</p>
          </div>
        </div>
        <EmptyState
          title="Forecasting locked"
          message="Add at least 2 months of data to unlock revenue and cost forecasting."
        />
      </div>
    );
  }

  return (
    <motion.div
      className="panel"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
    >
      <div className="section-head">
        <div>
          <h3 className="section-title">Revenue & Cost Forecast</h3>
          <p className="section-text">Directional forecast with scenario ranges and visible uncertainty bands.</p>
        </div>
        <span
          className={`status-badge ${forecast.isLowConfidence ? "badge-neutral" : "badge-period"}`}
          style={{ alignSelf: "center" }}
        >
          {forecast.confidenceNote}
        </span>
      </div>

      <div className="sub-grid">
        <ForecastTrustScore dataMonthsCount={forecast.dataMonthsCount} isLowConfidence={forecast.isLowConfidence} />

        <div className="trend-wrap">
          <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "16px", fontSize: "12px", fontWeight: 700 }}>
            <LegendItem color="#2563eb" label="Base case (current trend)" />
            <LegendItem color="#16a34a" dash label="Best case (+20% revenue, -10% costs)" />
            <LegendItem color="#be123c" dash label="Worst case (-20% revenue, +15% costs)" />
            <LegendItem color="#bfdbfe" band label="Uncertainty band" />
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={enrichedData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="label"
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

              {forecast.junctionLabel ? (
                <ReferenceLine
                  x={forecast.junctionLabel}
                  stroke="#cbd5e1"
                  strokeDasharray="4 4"
                  label={{ value: "Forecast", position: "insideTopRight", fontSize: 12, fill: "#64748b", fontWeight: 700 }}
                />
              ) : null}

              <Area type="monotone" dataKey="ciBase" fill="transparent" stroke="none" name="ciBase" legendType="none" />
              <Area type="monotone" dataKey="ciWidth" fill="#bfdbfe" fillOpacity={0.35} stroke="none" name="ciWidth" legendType="none" stackId="ci" />

              <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#2563eb" strokeWidth={2.5} dot={false} connectNulls={false} />
              <Line type="monotone" dataKey="costs" name="Costs" stroke="#be123c" strokeWidth={2} dot={false} connectNulls={false} />
              <Line type="monotone" dataKey="profit" name="Profit" stroke="#16a34a" strokeWidth={2} dot={false} connectNulls={false} />

              <Line type="monotone" dataKey="projRevenue" name="Projected revenue" stroke="#93c5fd" strokeWidth={2.5} strokeDasharray="6 3" dot={false} connectNulls={false} />
              <Line type="monotone" dataKey="projCosts" name="Projected costs" stroke="#fca5a5" strokeWidth={2} strokeDasharray="6 3" dot={false} connectNulls={false} />
              <Line type="monotone" dataKey="projProfit" name="Projected profit" stroke="#86efac" strokeWidth={2} strokeDasharray="6 3" dot={false} connectNulls={false} />

              <Line type="monotone" dataKey="bestRevenue" name="Best revenue" stroke="#16a34a" strokeWidth={2} strokeDasharray="8 4" dot={false} connectNulls={false} />
              <Line type="monotone" dataKey="bestProfit" name="Best profit" stroke="#15803d" strokeWidth={1.5} strokeDasharray="4 4" dot={false} connectNulls={false} />

              <Line type="monotone" dataKey="worstRevenue" name="Worst revenue" stroke="#be123c" strokeWidth={2} strokeDasharray="8 4" dot={false} connectNulls={false} />
              <Line type="monotone" dataKey="worstProfit" name="Worst profit" stroke="#9f1239" strokeWidth={1.5} strokeDasharray="4 4" dot={false} connectNulls={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="metric-grid">
          <ForecastMetricCard
            label="Next Month Revenue"
            value={formatCurrency(forecast.nextMonthRevenue)}
            tone="#2563eb"
            detail={`Best: ${formatCurrency(forecast.nextMonthRevenue * BEST_REV_MULT)} | Worst: ${formatCurrency(forecast.nextMonthRevenue * WORST_REV_MULT)}`}
          />
          <ForecastMetricCard
            label="Next Month Costs"
            value={formatCurrency(forecast.nextMonthCosts)}
            tone="#be123c"
            detail={`Best: ${formatCurrency(forecast.nextMonthCosts * BEST_COST_MULT)} | Worst: ${formatCurrency(forecast.nextMonthCosts * WORST_COST_MULT)}`}
          />
          <ForecastMetricCard
            label="Next Month Profit"
            value={formatCurrency(forecast.nextMonthProfit)}
            tone={forecast.nextMonthProfit >= 0 ? "#16a34a" : "#be123c"}
            detail={`Best: ${formatCurrency(forecast.nextMonthRevenue * BEST_REV_MULT - forecast.nextMonthCosts * BEST_COST_MULT)} | Worst: ${formatCurrency(forecast.nextMonthRevenue * WORST_REV_MULT - forecast.nextMonthCosts * WORST_COST_MULT)}`}
          />
          {forecast.isLowConfidence ? (
            <div style={{ background: "var(--warning-soft)", border: "1px solid var(--warning-border)", borderRadius: "14px", padding: "14px" }}>
              <p style={{ margin: 0, fontSize: "12px", color: "var(--warning)", fontWeight: 700 }}>
                Low confidence. Add more months before using this as a planning baseline.
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}

function ForecastMetricCard({
  label,
  value,
  tone,
  detail,
}: {
  label: string;
  value: string;
  tone: string;
  detail: string;
}) {
  return (
    <div className="surface-card">
      <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "14px" }}>{label}</p>
      <p style={{ margin: "10px 0 0", fontSize: "26px", fontWeight: 900, color: tone }}>
        {value}
      </p>
      <p style={{ margin: "6px 0 0", fontSize: "12px", color: "var(--text-secondary)" }}>
        {detail}
      </p>
    </div>
  );
}

function ForecastTrustScore({ dataMonthsCount, isLowConfidence }: { dataMonthsCount: number; isLowConfidence: boolean }) {
  let score: "low" | "medium" | "high";
  let scoreLabel: string;
  let scoreDescription: string;

  if (dataMonthsCount < 3) {
    score = "low";
    scoreLabel = "Low confidence";
    scoreDescription = `Only ${dataMonthsCount} month${dataMonthsCount !== 1 ? "s" : ""} of data. Use this as an early directional signal, not a firm planning baseline.`;
  } else if (dataMonthsCount < 6 || isLowConfidence) {
    score = "medium";
    scoreLabel = "Moderate confidence";
    scoreDescription = `${dataMonthsCount} months of data. Useful for planning conversations, but verify major decisions against recent operating changes.`;
  } else {
    score = "high";
    scoreLabel = "Stronger confidence";
    scoreDescription = `${dataMonthsCount} months of consistent data. This is more dependable, but it is still a model built from historical patterns rather than certainty.`;
  }

  const color = score === "high" ? "var(--success)" : score === "medium" ? "var(--warning)" : "var(--danger)";
  const background = score === "high" ? "var(--success-soft)" : score === "medium" ? "var(--warning-soft)" : "var(--danger-soft)";
  const border = score === "high" ? "var(--success-border)" : score === "medium" ? "var(--warning-border)" : "var(--danger-border)";
  const dots = score === "high" ? 3 : score === "medium" ? 2 : 1;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "14px",
        padding: "12px 16px",
        background,
        border: `1px solid ${border}`,
        borderRadius: "12px",
        marginBottom: "16px",
        fontSize: "13px",
      }}
    >
      <div style={{ display: "flex", gap: "4px" }}>
        {[1, 2, 3].map((dot) => (
          <span
            key={dot}
            style={{
              display: "inline-block",
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              background: dot <= dots ? color : "var(--border-strong)",
            }}
          />
        ))}
      </div>
      <div>
        <span style={{ fontWeight: 800, color, marginRight: "8px" }}>Forecast confidence: {scoreLabel}</span>
        <span style={{ color: "var(--text-secondary)" }}>{scoreDescription}</span>
      </div>
    </div>
  );
}

function LegendItem({ color, dash, band, label }: { color: string; dash?: boolean; band?: boolean; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#64748b" }}>
      {band ? (
        <span style={{ display: "inline-block", width: "20px", height: "10px", background: color, borderRadius: "2px", opacity: 0.6 }} />
      ) : (
        <span
          style={{
            display: "inline-block",
            width: "20px",
            height: "0",
            borderBottom: `2.5px ${dash ? "dashed" : "solid"} ${color}`,
          }}
        />
      )}
      {label}
    </div>
  );
}
