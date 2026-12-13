import { useMemo } from "react";
import type { Cost, Revenue } from "../types/finance";
import { getLastNPeriods, getPeriodLabel } from "../utils/period";
import { getSnapshotForPeriod, getEffectiveCostsForPeriod } from "../utils/metrics";

export type Anomaly = {
  id: string;
  type: "cost_spike" | "revenue_drop" | "broken_trend";
  title: string;
  why: string;
  soWhat: string;
  toDo: string;
  severity: "critical" | "warning";
};

type Args = {
  costs: Cost[];
  revenues: Revenue[];
  selectedPeriod: string;
};

export function useAnomalyDetection({ costs, revenues, selectedPeriod }: Args): Anomaly[] {
  return useMemo(() => {
    const anomalies: Anomaly[] = [];

    const last4Periods = getLastNPeriods(selectedPeriod, 4);
    const [prev3a, prev3b, prev3c, current] = last4Periods;
    if (!current) return anomalies;

    const currentSnap = getSnapshotForPeriod(current, revenues, costs);
    const prevSnap = getSnapshotForPeriod(prev3c, revenues, costs);
    const prevPrevSnap = getSnapshotForPeriod(prev3b, revenues, costs);

    // --- Rule 1: Cost spike >150% of 3-month average ---
    const last3Periods = [prev3a, prev3b, prev3c].filter(Boolean);
    if (last3Periods.length === 3) {
      // Per-cost-name spike detection
      const currentCosts = getEffectiveCostsForPeriod(costs, current);
      const costNameMap: Record<string, number[]> = {};

      last3Periods.forEach((period) => {
        const periodCosts = getEffectiveCostsForPeriod(costs, period);
        periodCosts.forEach((c) => {
          const key = c.name.toLowerCase();
          if (!costNameMap[key]) costNameMap[key] = [];
          costNameMap[key].push(c.amount);
        });
      });

      currentCosts.forEach((c) => {
        const key = c.name.toLowerCase();
        const history = costNameMap[key];
        if (!history || history.length < 2) return;
        const avg = history.reduce((s, v) => s + v, 0) / history.length;
        if (avg === 0) return;
        const ratio = c.amount / avg;
        if (ratio > 1.5) {
          anomalies.push({
            id: `spike_${key}`,
            type: "cost_spike",
            severity: ratio > 2.5 ? "critical" : "warning",
            title: `${c.name} +${Math.round((ratio - 1) * 100)}% vs 3-month avg → anomaly`,
            why: `This cost averaged ${Math.round(avg)} over the previous 3 months but hit ${Math.round(c.amount)} this period — a ${Math.round((ratio - 1) * 100)}% spike.`,
            soWhat: `Unexpected cost surges erode your profit margin and can be a sign of a one-off charge, billing error, or uncontrolled scaling.`,
            toDo: `Review the invoice or source of "${c.name}" for this period. If it's recurring, renegotiate or cap it. If it's one-off, flag it in your notes.`,
          });
        }
      });

      // Aggregate cost spike (if overall costs jumped)
      const avg3Costs =
        last3Periods
          .map((p) => getSnapshotForPeriod(p, revenues, costs).totalCosts)
          .reduce((s, v) => s + v, 0) / 3;
      if (avg3Costs > 0 && currentSnap.totalCosts / avg3Costs > 1.5 && anomalies.filter((a) => a.type === "cost_spike").length === 0) {
        anomalies.push({
          id: "total_cost_spike",
          type: "cost_spike",
          severity: "warning",
          title: `Total costs +${Math.round((currentSnap.totalCosts / avg3Costs - 1) * 100)}% vs 3-month avg → anomaly`,
          why: `Total costs were ${Math.round(avg3Costs)} on average over the past 3 months and jumped to ${Math.round(currentSnap.totalCosts)} this period.`,
          soWhat: `A broad cost surge without matching revenue growth directly compresses your profit margin.`,
          toDo: `Audit all variable cost categories for this period. Identify which category drove the increase and whether it's recurring.`,
        });
      }
    }

    // --- Rule 2: Revenue drop >30% month-over-month ---
    if (prevSnap.revenue > 0 && currentSnap.revenue < prevSnap.revenue * 0.7) {
      const drop = Math.round(((prevSnap.revenue - currentSnap.revenue) / prevSnap.revenue) * 100);
      anomalies.push({
        id: "revenue_drop",
        type: "revenue_drop",
        severity: drop > 50 ? "critical" : "warning",
        title: `Revenue down ${drop}% month-over-month → outlier`,
        why: `Revenue fell from ${Math.round(prevSnap.revenue)} in ${getPeriodLabel(prev3c)} to ${Math.round(currentSnap.revenue)} in ${getPeriodLabel(current)} — a ${drop}% decline.`,
        soWhat: `A sharp revenue drop can quickly turn a profitable business into a loss-making one, especially if fixed costs remain constant.`,
        toDo: `Identify whether this drop is due to seasonal factors, lost clients, or a data entry issue. If genuine, review your sales pipeline immediately.`,
      });
    }

    // --- Rule 3: Cost category growing faster than revenue for 2+ months ---
    if (prev3b && prev3c) {
      const p1 = getSnapshotForPeriod(prev3b, revenues, costs);
      const p2 = getSnapshotForPeriod(prev3c, revenues, costs);

      const costGrowth1 = p1.totalCosts > 0 ? (p2.totalCosts - p1.totalCosts) / p1.totalCosts : 0;
      const revGrowth1 = p1.revenue > 0 ? (p2.revenue - p1.revenue) / p1.revenue : 0;

      const costGrowth2 = p2.totalCosts > 0 ? (currentSnap.totalCosts - p2.totalCosts) / p2.totalCosts : 0;
      const revGrowth2 = p2.revenue > 0 ? (currentSnap.revenue - p2.revenue) / p2.revenue : 0;

      if (costGrowth1 > revGrowth1 && costGrowth2 > revGrowth2 && costGrowth1 > 0 && costGrowth2 > 0) {
        anomalies.push({
          id: "broken_trend",
          type: "broken_trend",
          severity: "warning",
          title: `Costs growing faster than revenue for 2+ months → broken trend`,
          why: `Over the past 2 periods, total costs grew at ${Math.round(costGrowth2 * 100)}% while revenue grew at ${Math.round(revGrowth2 * 100)}% — costs are outpacing income.`,
          soWhat: `If this trend continues, your profit margin will shrink each month. Left unchecked, it leads to a loss-making position regardless of revenue growth.`,
          toDo: `Run a detailed cost audit. Focus on variable costs and identify any category growing faster than your revenue growth rate.`,
        });
      }
    }

    return anomalies;
  }, [costs, revenues, selectedPeriod]);
}
