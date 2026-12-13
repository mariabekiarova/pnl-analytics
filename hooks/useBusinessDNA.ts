import { useMemo } from "react";
import type { PeriodSnapshot } from "../types/finance";

export type DNADimension = {
  name: string;
  score: number;
  color: string;
  label: "Healthy" | "Watch" | "Critical";
  diagnosis: string;
};

export type BusinessDNAResult = {
  dimensions: DNADimension[];
  overallScore: number;
};

type Args = {
  currentSnapshot: PeriodSnapshot;
  previousMonthSnapshot: PeriodSnapshot;
  yearlySnapshots: PeriodSnapshot[];
  dataMonthsCount: number;
  fixedCosts: number;
  variableCosts: number;
};

function clamp(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

function scoreLabel(s: number): DNADimension["label"] {
  if (s >= 70) return "Healthy";
  if (s >= 40) return "Watch";
  return "Critical";
}

function scoreColor(s: number): string {
  if (s >= 70) return "#16a34a";
  if (s >= 40) return "#d97706";
  return "#be123c";
}

export function useBusinessDNA({
  currentSnapshot,
  previousMonthSnapshot,
  yearlySnapshots,
  dataMonthsCount,
  fixedCosts,
  variableCosts,
}: Args): BusinessDNAResult {
  return useMemo(() => {
    // 1. GROWTH — MoM revenue growth rate
    const momGrowth =
      previousMonthSnapshot.revenue > 0
        ? ((currentSnapshot.revenue - previousMonthSnapshot.revenue) / previousMonthSnapshot.revenue) * 100
        : 0;
    const growthScore = clamp(
      momGrowth >= 20 ? 100 :
      momGrowth >= 10 ? 85 :
      momGrowth >= 5 ? 70 :
      momGrowth >= 0 ? 55 :
      momGrowth >= -10 ? 30 : 10
    );

    // 2. EFFICIENCY — Profit margin + cost-to-revenue ratio
    const margin = currentSnapshot.profitMargin ?? 0;
    const ctr = currentSnapshot.costToRevenueRatio ?? 100;
    const efficiencyScore = clamp(
      (margin >= 30 ? 50 : margin >= 20 ? 40 : margin >= 10 ? 25 : margin >= 0 ? 15 : 0) +
      (ctr <= 40 ? 50 : ctr <= 60 ? 40 : ctr <= 80 ? 25 : 10)
    );

    // 3. STABILITY — Revenue variance across months (lower variance = more stable)
    let stabilityScore = 50;
    if (yearlySnapshots.length >= 3) {
      const revValues = yearlySnapshots.filter((s) => s.revenue > 0).map((s) => s.revenue);
      if (revValues.length >= 2) {
        const avg = revValues.reduce((a, b) => a + b, 0) / revValues.length;
        const variance = revValues.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / revValues.length;
        const cv = avg > 0 ? Math.sqrt(variance) / avg : 1; // Coefficient of variation
        stabilityScore = clamp(cv <= 0.05 ? 100 : cv <= 0.1 ? 85 : cv <= 0.2 ? 65 : cv <= 0.4 ? 40 : 20);
      }
    } else {
      stabilityScore = clamp(30 + dataMonthsCount * 10);
    }

    // 4. RISK — Concentration risk + fixed cost exposure
    const totalCosts = fixedCosts + variableCosts;
    const fixedRatio = totalCosts > 0 ? fixedCosts / totalCosts : 0;
    // High fixed costs = more risk; margin of safety matters
    const fixedRiskPenalty = fixedRatio > 0.8 ? 40 : fixedRatio > 0.6 ? 25 : fixedRatio > 0.4 ? 10 : 0;
    const riskScore = clamp(100 - fixedRiskPenalty - (margin < 0 ? 40 : margin < 5 ? 20 : margin < 15 ? 10 : 0));

    // 5. SCALABILITY — Variable vs fixed ratio + margin trend direction
    const scalabilityFromRatio = variableCosts === 0 ? 50 : clamp(
      fixedRatio <= 0.3 ? 90 : fixedRatio <= 0.5 ? 70 : fixedRatio <= 0.7 ? 50 : 30
    );
    const marginTrend =
      previousMonthSnapshot.profitMargin !== null && currentSnapshot.profitMargin !== null
        ? currentSnapshot.profitMargin - previousMonthSnapshot.profitMargin
        : 0;
    const trendBonus = marginTrend > 2 ? 15 : marginTrend > 0 ? 8 : marginTrend < -5 ? -20 : -5;
    const scalabilityScore = clamp(scalabilityFromRatio + trendBonus);

    const dimensions: DNADimension[] = [
      {
        name: "Growth",
        score: growthScore,
        color: scoreColor(growthScore),
        label: scoreLabel(growthScore),
        diagnosis:
          growthScore >= 70
            ? `MoM revenue +${momGrowth.toFixed(1)}% — strong growth trajectory.`
            : growthScore >= 40
            ? `MoM revenue ${momGrowth >= 0 ? "+" : ""}${momGrowth.toFixed(1)}% — growth is sluggish.`
            : `MoM revenue ${momGrowth.toFixed(1)}% — revenue is declining. Address immediately.`,
      },
      {
        name: "Efficiency",
        score: efficiencyScore,
        color: scoreColor(efficiencyScore),
        label: scoreLabel(efficiencyScore),
        diagnosis:
          efficiencyScore >= 70
            ? `${margin.toFixed(1)}% margin, ${ctr?.toFixed(1) ?? "—"}% cost ratio — excellent efficiency.`
            : efficiencyScore >= 40
            ? `${margin.toFixed(1)}% margin — room to improve cost efficiency.`
            : `${margin.toFixed(1)}% margin — costs are consuming most revenue.`,
      },
      {
        name: "Stability",
        score: stabilityScore,
        color: scoreColor(stabilityScore),
        label: scoreLabel(stabilityScore),
        diagnosis:
          stabilityScore >= 70
            ? "Low revenue variance — predictable, stable business."
            : stabilityScore >= 40
            ? "Moderate revenue fluctuation — some months vary significantly."
            : dataMonthsCount < 3
            ? "Not enough data to measure stability. Add more months."
            : "High revenue variance — income is unpredictable.",
      },
      {
        name: "Risk",
        score: riskScore,
        color: scoreColor(riskScore),
        label: scoreLabel(riskScore),
        diagnosis:
          riskScore >= 70
            ? `${(fixedRatio * 100).toFixed(0)}% fixed cost exposure — manageable risk profile.`
            : riskScore >= 40
            ? `${(fixedRatio * 100).toFixed(0)}% fixed costs — elevated break-even risk.`
            : `${(fixedRatio * 100).toFixed(0)}% fixed costs + thin margin — high operational risk.`,
      },
      {
        name: "Scalability",
        score: scalabilityScore,
        color: scoreColor(scalabilityScore),
        label: scoreLabel(scalabilityScore),
        diagnosis:
          scalabilityScore >= 70
            ? "Good variable/fixed balance — business can scale without cost explosions."
            : scalabilityScore >= 40
            ? "Mostly fixed costs — scaling may require large upfront investment."
            : "High fixed cost base — difficult to scale profitably without restructuring.",
      },
    ];

    const overallScore = clamp(
      dimensions.reduce((sum, d) => sum + d.score, 0) / dimensions.length
    );

    return { dimensions, overallScore };
  }, [currentSnapshot, previousMonthSnapshot, yearlySnapshots, dataMonthsCount, fixedCosts, variableCosts]);
}
