"use client";

import { useMemo, useState } from "react";
import type { CategoryBreakdownItem, Cost, PeriodSnapshot, Revenue } from "../../types/finance";
import { runRuleEngine, type RuleEngineInput } from "../../utils/financialRuleEngine";

type Props = {
  currentSnapshot: PeriodSnapshot;
  previousMonthSnapshot: PeriodSnapshot;
  categoryBreakdown: CategoryBreakdownItem[];
  effectiveCosts: Cost[];
  revenues: Revenue[];
  selectedPeriodLabel: string;
  formatCurrency: (v: number) => string;
};

/** Inline what-if simulation for a given cost-reduction percentage */
function FixThisSimulation({
  costCutPct,
  revenue,
  totalCosts,
  formatCurrency,
  onClose,
}: {
  costCutPct: number;
  revenue: number;
  totalCosts: number;
  formatCurrency: (v: number) => string;
  onClose: () => void;
}) {
  const [pct, setPct] = useState(costCutPct);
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
          { label: "Profit → ", value: formatCurrency(newProfit), highlight: newProfit >= 0 },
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

function CFOCard({ title, why, action, sectionLabel, accent, severity, revenue, totalCosts, formatCurrency }: {
  title: string; why: string; action: string; sectionLabel: string; accent: string;
  severity?: string; revenue: number; totalCosts: number; formatCurrency: (v: number) => string;
}) {
  const [showSim, setShowSim] = useState(false);

  return (
    <div
      style={{
        borderLeft: `4px solid ${accent}`,
        background: "var(--bg-surface)",
        border: `1px solid var(--border)`,
        borderLeftColor: accent,
        borderRadius: "14px",
        padding: "18px",
        marginBottom: "10px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
        {severity && (
          <span
            style={{
              fontSize: "11px", fontWeight: 800, padding: "3px 8px", borderRadius: "999px",
              background: severity === "critical" ? "var(--danger-soft)" : "var(--warning-soft)",
              color: severity === "critical" ? "var(--danger)" : "var(--warning)",
            }}
          >
            {severity === "critical" ? "🔴 Critical" : "🟡 Watch"}
          </span>
        )}
        <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>
          {sectionLabel}
        </span>
      </div>
      <strong style={{ display: "block", fontSize: "15px", marginBottom: "10px", color: "var(--text-primary)" }}>{title}</strong>
      <div style={{ display: "grid", gap: "8px", marginBottom: "10px" }}>
        <InsightBlock label="WHY" text={why} color="var(--info)" bg="var(--info-soft)" />
        <InsightBlock label="WHAT TO DO" text={action} color="var(--success)" bg="var(--success-soft)" />
      </div>
      <div style={{ display: "flex", gap: "8px" }}>
        <button
          className="btn btn-muted btn-small"
          onClick={() => setShowSim((v) => !v)}
          style={{ fontSize: "12px" }}
        >
          {showSim ? "Hide simulation" : "🔧 Fix This — simulate impact"}
        </button>
      </div>
      {showSim && (
        <FixThisSimulation
          costCutPct={10}
          revenue={revenue}
          totalCosts={totalCosts}
          formatCurrency={formatCurrency}
          onClose={() => setShowSim(false)}
        />
      )}
    </div>
  );
}

function InsightBlock({ label, text, color, bg }: { label: string; text: string; color: string; bg: string }) {
  return (
    <div style={{ background: bg, borderRadius: "10px", padding: "10px 12px" }}>
      <span style={{ fontSize: "10px", fontWeight: 900, color, textTransform: "uppercase" as const, letterSpacing: "0.1em" }}>{label}</span>
      <p style={{ margin: "4px 0 0", fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>{text}</p>
    </div>
  );
}

export default function AICFOPanel({
  currentSnapshot, previousMonthSnapshot, categoryBreakdown,
  revenues, selectedPeriodLabel, formatCurrency,
}: Props) {
  const result = useMemo(() => {
    const ytdRevenue = revenues.reduce((sum, r) => sum + r.amount, 0);
    const avgMonthlyRevenue = revenues.length > 0 ? ytdRevenue / revenues.length : currentSnapshot.revenue;
    const input: RuleEngineInput = {
      currentPeriod: selectedPeriodLabel,
      currentRevenue: currentSnapshot.revenue, currentCosts: currentSnapshot.totalCosts,
      currentProfit: currentSnapshot.profit, currentMargin: currentSnapshot.profitMargin ?? 0,
      prevRevenue: previousMonthSnapshot.revenue, prevCosts: previousMonthSnapshot.totalCosts,
      prevProfit: previousMonthSnapshot.profit, prevMargin: previousMonthSnapshot.profitMargin ?? 0,
      ytdRevenue, ytdCosts: currentSnapshot.totalCosts * revenues.length,
      ytdProfit: ytdRevenue - currentSnapshot.totalCosts * revenues.length,
      avgMonthlyRevenue, avgMonthlyCosts: currentSnapshot.totalCosts,
      avgMonthlyProfit: currentSnapshot.profit, avgMonthlyMargin: currentSnapshot.profitMargin ?? 0,
      fixedCosts: currentSnapshot.fixedCosts, variableCosts: currentSnapshot.variableCosts,
      categories: categoryBreakdown.map((c) => ({ name: c.categoryName, amount: c.total, shareOfTotal: c.percentage })),
      history: revenues.slice(-6).map((r) => ({
        period: r.period, revenue: r.amount, costs: currentSnapshot.totalCosts,
        profit: r.amount - currentSnapshot.totalCosts,
        margin: r.amount > 0 ? ((r.amount - currentSnapshot.totalCosts) / r.amount) * 100 : 0,
      })),
      businessModel: "other",
    };
    return runRuleEngine(input);
  }, [currentSnapshot, previousMonthSnapshot, categoryBreakdown, revenues, selectedPeriodLabel]);

  const cutCosts = result.optimizations.filter((o) => o.type === "cut_cost");
  const reallocate = result.optimizations.filter((o) => o.type === "reallocate");
  const risks = result.insights.filter((i) => i.severity === "critical" || i.severity === "watch");

  const cardProps = { revenue: currentSnapshot.revenue, totalCosts: currentSnapshot.totalCosts, formatCurrency };

  return (
    <div className="panel">
      <div className="section-head">
        <div>
          <h3 className="section-title">AI CFO</h3>
          <p className="section-text">Smart financial analysis for {selectedPeriodLabel}.</p>
        </div>
      </div>

      <div style={{ display: "grid", gap: "24px" }}>
        <Section icon="✂️" title="Cut Costs">
          {cutCosts.length > 0
            ? cutCosts.map((item, i) => <CFOCard key={i} title={item.title} why={item.why} action={item.action} sectionLabel="COST REDUCTION" accent="var(--danger)" {...cardProps} />)
            : <EmptyMsg text="No cost reduction opportunities identified." />}
        </Section>

        <Section icon="⚖️" title="Reallocate Budget">
          {reallocate.length > 0
            ? reallocate.map((item, i) => <CFOCard key={i} title={item.title} why={item.why} action={item.action} sectionLabel="BUDGET ALLOCATION" accent="var(--info)" {...cardProps} />)
            : <EmptyMsg text="No reallocation opportunities identified." />}
        </Section>

        <Section icon="⚠️" title="Risk Alerts">
          {risks.length > 0
            ? risks.map((item, i) => <CFOCard key={i} title={item.title} why={item.why} action={item.action} sectionLabel="RISK" accent="var(--warning)" severity={item.severity} {...cardProps} />)
            : <EmptyMsg text="No risks detected." />}
        </Section>
      </div>
    </div>
  );
}

function Section({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
        <span style={{ fontSize: "18px" }}>{icon}</span>
        <h4 style={{ margin: 0, fontSize: "18px", fontWeight: 900, color: "var(--text-primary)" }}>{title}</h4>
      </div>
      {children}
    </div>
  );
}

function EmptyMsg({ text }: { text: string }) {
  return <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>{text}</p>;
}
