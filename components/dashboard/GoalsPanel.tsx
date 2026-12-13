"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import type { Goals } from "../../hooks/useGoals";
import type { PeriodSnapshot } from "../../types/finance";

type Props = {
  goals: Goals;
  setGoals: (g: Goals) => void;
  hasGoals: boolean;
  currentSnapshot: PeriodSnapshot;
  formatCurrency: (v: number) => string;
  selectedYear: number;
  selectedMonth: string;
};

function ProgressBar({
  current,
  target,
  higherIsBetter = true,
}: {
  current: number;
  target: number;
  higherIsBetter?: boolean;
}) {
  if (target <= 0) return null;

  const pct = Math.min(100, (current / target) * 100);
  const score = higherIsBetter ? pct : 100 - pct;
  const color = score >= 80 ? "var(--success)" : score >= 50 ? "var(--warning)" : "var(--danger)";

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "var(--text-secondary)", marginBottom: "4px" }}>
        <span>{pct.toFixed(0)}% of target</span>
        <span style={{ fontWeight: 800, color }}>{pct >= 100 ? "Achieved" : `${(100 - pct).toFixed(0)}% to go`}</span>
      </div>
      <div style={{ height: "8px", background: "var(--bg-soft)", borderRadius: "999px", overflow: "hidden" }}>
        <motion.div
          style={{ height: "100%", background: color, borderRadius: "999px" }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        />
      </div>
    </div>
  );
}

function GoalCard({
  title,
  current,
  target,
  gap,
  higherIsBetter = true,
}: {
  title: string;
  current: string;
  target: string;
  gap: string;
  higherIsBetter?: boolean;
}) {
  return (
    <div className="surface-card">
      <p style={{ margin: "0 0 8px", fontWeight: 800, fontSize: "14px", color: "var(--text-secondary)" }}>{title}</p>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "10px" }}>
        <span className="metric-emphasis" style={{ fontSize: "24px", fontWeight: 900 }}>{current}</span>
        <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>target: {target}</span>
      </div>
      <ProgressBar
        current={parseFloat(current.replace(/[^0-9.-]/g, ""))}
        target={parseFloat(target.replace(/[^0-9.-]/g, ""))}
        higherIsBetter={higherIsBetter}
      />
      {gap ? <p style={{ margin: "10px 0 0", fontSize: "12px", color: "var(--text-secondary)", lineHeight: 1.5 }}>{gap}</p> : null}
    </div>
  );
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function GoalsPanel({
  goals,
  setGoals,
  hasGoals,
  currentSnapshot,
  formatCurrency,
  selectedYear,
  selectedMonth,
}: Props) {
  const [editing, setEditing] = useState(!hasGoals);
  const [draft, setDraft] = useState<Goals>(goals);

  const handleSave = () => {
    setGoals(draft);
    setEditing(false);
  };

  const currentMonthIdx = MONTHS.indexOf(selectedMonth) + 1;
  const monthsRemaining = Math.max(1, 12 - currentMonthIdx);

  const revenueGap = goals.targetRevenue > 0 ? goals.targetRevenue - currentSnapshot.revenue : 0;
  const costsGap = goals.targetCostsCeiling > 0 ? currentSnapshot.totalCosts - goals.targetCostsCeiling : 0;
  const marginGap = goals.targetMarginPct > 0 ? goals.targetMarginPct - (currentSnapshot.profitMargin ?? 0) : 0;

  const requiredMonthlyGrowth =
    goals.targetRevenue > 0 && currentSnapshot.revenue > 0
      ? (((goals.targetRevenue / currentSnapshot.revenue) ** (1 / monthsRemaining)) - 1) * 100
      : 0;

  const panelRef = useRef<HTMLDivElement>(null);
  const inView = useInView(panelRef, { once: true, margin: "-60px" });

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
          <h3 className="section-title">Goal Tracking</h3>
          <p className="section-text">Targets for {selectedYear}, translated into clear operating progress.</p>
        </div>
        <button className="btn btn-muted btn-small no-print" onClick={() => setEditing((value) => !value)}>
          {editing ? "Cancel" : "Edit goals"}
        </button>
      </div>

      {editing ? (
        <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: "16px", padding: "20px", marginBottom: "20px" }}>
          <div className="form-grid-2" style={{ gap: "14px" }}>
            <div>
              <label className="label">Target monthly revenue</label>
              <input
                type="number"
                className="field"
                placeholder="e.g. 50000"
                value={draft.targetRevenue || ""}
                onChange={(event) => setDraft((current) => ({ ...current, targetRevenue: Number(event.target.value) }))}
              />
            </div>
            <div>
              <label className="label">Target profit margin (%)</label>
              <input
                type="number"
                className="field"
                placeholder="e.g. 25"
                min={0}
                max={100}
                value={draft.targetMarginPct || ""}
                onChange={(event) => setDraft((current) => ({ ...current, targetMarginPct: Number(event.target.value) }))}
              />
            </div>
            <div>
              <label className="label">Monthly cost ceiling</label>
              <input
                type="number"
                className="field"
                placeholder="e.g. 20000"
                value={draft.targetCostsCeiling || ""}
                onChange={(event) => setDraft((current) => ({ ...current, targetCostsCeiling: Number(event.target.value) }))}
              />
            </div>
          </div>
          <div className="actions-row">
            <button className="btn btn-primary btn-small" onClick={handleSave}>
              Save goals
            </button>
          </div>
        </div>
      ) : null}

      {!hasGoals && !editing ? (
        <div className="empty-state">
          <h4 className="empty-title">No goals set yet</h4>
          <p className="empty-text">Add revenue, margin, and cost targets to turn the dashboard into a decision tool.</p>
        </div>
      ) : (
        <div className="metric-grid">
          {goals.targetRevenue > 0 ? (
            <GoalCard
              title="Monthly Revenue"
              current={formatCurrency(currentSnapshot.revenue)}
              target={formatCurrency(goals.targetRevenue)}
              gap={
                revenueGap > 0
                  ? `You need ${formatCurrency(revenueGap)} more revenue this month. That implies ${requiredMonthlyGrowth.toFixed(1)}% monthly growth for the rest of ${selectedYear}.`
                  : "Revenue goal achieved this month."
              }
            />
          ) : null}

          {goals.targetMarginPct > 0 ? (
            <GoalCard
              title="Profit Margin"
              current={`${(currentSnapshot.profitMargin ?? 0).toFixed(1)}%`}
              target={`${goals.targetMarginPct}%`}
              gap={
                marginGap > 0
                  ? `You need +${marginGap.toFixed(1)}pp margin improvement. That is roughly ${formatCurrency(
                      (marginGap / 100) * currentSnapshot.revenue
                    )} of margin impact at current revenue.`
                  : "Margin goal achieved."
              }
            />
          ) : null}

          {goals.targetCostsCeiling > 0 ? (
            <GoalCard
              title="Cost Ceiling"
              current={formatCurrency(currentSnapshot.totalCosts)}
              target={formatCurrency(goals.targetCostsCeiling)}
              higherIsBetter={false}
              gap={
                costsGap > 0
                  ? `Costs are ${formatCurrency(costsGap)} over your ceiling. Focus on discretionary spend first.`
                  : `Costs are ${formatCurrency(-costsGap)} under ceiling and within budget.`
              }
            />
          ) : null}
        </div>
      )}
    </motion.div>
  );
}
