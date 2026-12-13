"use client";

import { useMemo } from "react";
import type { CategoryBreakdownItem, Cost, PeriodSnapshot, Revenue } from "../../types/finance";
import { runRuleEngine, type RuleEngineInput } from "../../utils/financialRuleEngine";

type Props = {
  onClose: () => void;
  currentSnapshot: PeriodSnapshot;
  previousMonthSnapshot: PeriodSnapshot;
  categoryBreakdown: CategoryBreakdownItem[];
  effectiveCosts: Cost[];
  revenues: Revenue[];
  selectedPeriodLabel: string;
  formatCurrency: (v: number) => string;
};

function Section({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: "24px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
        <span style={{ fontSize: "20px" }}>{icon}</span>
        <h4 style={{ margin: 0, fontSize: "17px", fontWeight: 900 }}>{title}</h4>
      </div>
      <div style={{ display: "grid", gap: "10px" }}>{children}</div>
    </div>
  );
}

function RecommendationCard({ title, detail, accent, badge }: { title: string; detail: string; accent: string; badge?: string }) {
  return (
    <div style={{ background: "#f8fafc", border: `1px solid #e7eaf1`, borderLeft: `4px solid ${accent}`, borderRadius: "12px", padding: "14px 16px" }}>
      {badge && (
        <span style={{ fontSize: "10px", fontWeight: 800, padding: "2px 7px", borderRadius: "999px", background: accent === "#be123c" ? "#fff1f2" : "#fffbeb", color: accent, marginBottom: "6px", display: "inline-block" }}>
          {badge}
        </span>
      )}
      <p style={{ margin: 0, fontWeight: 800, fontSize: "14px", color: "#0f172a" }}>{title}</p>
      <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#64748b", lineHeight: 1.5 }}>{detail}</p>
    </div>
  );
}

export default function OptimizeModal({
  onClose,
  currentSnapshot,
  previousMonthSnapshot,
  categoryBreakdown,
  revenues,
  selectedPeriodLabel,
}: Props) {
  const result = useMemo(() => {
    const ytdRevenue = revenues.reduce((sum, r) => sum + r.amount, 0);
    const avgMonthlyRevenue = revenues.length > 0 ? ytdRevenue / revenues.length : currentSnapshot.revenue;

    const input: RuleEngineInput = {
      currentPeriod: selectedPeriodLabel,
      currentRevenue: currentSnapshot.revenue,
      currentCosts: currentSnapshot.totalCosts,
      currentProfit: currentSnapshot.profit,
      currentMargin: currentSnapshot.profitMargin ?? 0,
      prevRevenue: previousMonthSnapshot.revenue,
      prevCosts: previousMonthSnapshot.totalCosts,
      prevProfit: previousMonthSnapshot.profit,
      prevMargin: previousMonthSnapshot.profitMargin ?? 0,
      ytdRevenue,
      ytdCosts: currentSnapshot.totalCosts * revenues.length,
      ytdProfit: ytdRevenue - currentSnapshot.totalCosts * revenues.length,
      avgMonthlyRevenue,
      avgMonthlyCosts: currentSnapshot.totalCosts,
      avgMonthlyProfit: currentSnapshot.profit,
      avgMonthlyMargin: currentSnapshot.profitMargin ?? 0,
      fixedCosts: currentSnapshot.fixedCosts,
      variableCosts: currentSnapshot.variableCosts,
      categories: categoryBreakdown.map((c) => ({
        name: c.categoryName,
        amount: c.total,
        shareOfTotal: c.percentage,
      })),
      history: revenues.slice(-6).map((r) => ({
        period: r.period,
        revenue: r.amount,
        costs: currentSnapshot.totalCosts,
        profit: r.amount - currentSnapshot.totalCosts,
        margin: r.amount > 0 ? ((r.amount - currentSnapshot.totalCosts) / r.amount) * 100 : 0,
      })),
      businessModel: "other",
    };

    return runRuleEngine(input);
  }, [currentSnapshot, previousMonthSnapshot, categoryBreakdown, revenues, selectedPeriodLabel]);

  const costCuts = result.optimizations.filter((o) => o.type === "cut_cost");
  const growth = result.optimizations.filter((o) => o.type === "grow_revenue");
  const risks = result.insights.filter((i) => i.severity === "critical");

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(15,23,42,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{ background: "white", borderRadius: "24px", padding: "32px", maxWidth: "620px", width: "100%", maxHeight: "85vh", overflowY: "auto", boxShadow: "0 24px 80px rgba(15,23,42,0.25)" }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "26px", fontWeight: 900 }}>⚡ Optimize My Business</h2>
            <p style={{ margin: "6px 0 0", color: "#64748b", fontSize: "14px" }}>{selectedPeriodLabel} • Smart analysis of your real data</p>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#94a3b8", padding: "4px" }}>✕</button>
        </div>

        <Section icon="✂️" title="Top Cost Cut Opportunities">
          {costCuts.length > 0 ? costCuts.map((c, i) => (
            <RecommendationCard
              key={i}
              title={c.estimatedImpact ? `${c.title} — ${c.estimatedImpact}` : c.title}
              detail={c.action}
              accent="#be123c"
            />
          )) : (
            <p style={{ color: "#64748b", fontSize: "14px" }}>No cost cut opportunities identified for this period.</p>
          )}
        </Section>

        <Section icon="📈" title="Growth Opportunities">
          {growth.length > 0 ? growth.map((g, i) => (
            <RecommendationCard key={i} title={g.title} detail={g.action} accent="#16a34a" />
          )) : (
            <p style={{ color: "#64748b", fontSize: "14px" }}>No growth opportunities identified for this period.</p>
          )}
        </Section>

        <Section icon="⚠️" title="Risk Alerts">
          {risks.length > 0 ? risks.map((r, i) => (
            <RecommendationCard key={i} title={r.title} detail={r.action} accent="#be123c" badge="🔴 Critical" />
          )) : (
            <p style={{ color: "#64748b", fontSize: "14px" }}>No critical risks detected.</p>
          )}
        </Section>

        <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
          <button className="btn btn-muted btn-small" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
