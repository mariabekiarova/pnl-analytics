import { useMemo } from "react";
import type { PeriodSnapshot } from "../types/finance";

export type HealthFactor = {
  label: string;
  score: number;
  maxScore: number;
  status: "good" | "warn" | "poor";
};

export type HealthScoreResult = {
  totalScore: number;
  grade: "At Risk" | "Developing" | "Healthy" | "Excellent";
  gradeColor: string;
  factors: HealthFactor[];
};

type UseHealthScoreArgs = {
  currentSnapshot: PeriodSnapshot;
  previousMonthSnapshot: PeriodSnapshot;
  dataMonthsCount: number;
  hasFixedCosts: boolean;
  hasVariableCosts: boolean;
};

export function useHealthScore({
  currentSnapshot,
  previousMonthSnapshot,
  dataMonthsCount,
  hasFixedCosts,
  hasVariableCosts,
}: UseHealthScoreArgs): HealthScoreResult {
  return useMemo(() => {
    const factors: HealthFactor[] = [];

    // Factor 1: Profit margin ≥ 20% → 20pts
    const margin = currentSnapshot.profitMargin ?? 0;
    const marginScore =
      margin >= 20
        ? 20
        : Math.max(0, Math.round((Math.max(0, margin) / 20) * 20));
    factors.push({
      label: "Profit margin ≥ 20%",
      score: marginScore,
      maxScore: 20,
      status: marginScore >= 20 ? "good" : marginScore >= 10 ? "warn" : "poor",
    });

    // Factor 2: Has both fixed AND variable costs → 20pts
    const costMixScore = hasFixedCosts && hasVariableCosts ? 20 : 0;
    factors.push({
      label: "Mixed cost base (fixed + variable)",
      score: costMixScore,
      maxScore: 20,
      status: costMixScore === 20 ? "good" : "poor",
    });

    // Factor 3: 3+ months of data → 20pts
    const dataScore =
      dataMonthsCount >= 3
        ? 20
        : Math.round((dataMonthsCount / 3) * 20);
    factors.push({
      label: "3+ months of data",
      score: dataScore,
      maxScore: 20,
      status: dataScore >= 20 ? "good" : dataScore >= 10 ? "warn" : "poor",
    });

    // Factor 4: Cost-to-revenue ratio ≤ 50% → 20pts
    const ctr = currentSnapshot.costToRevenueRatio ?? 100;
    const ctrScore =
      ctr <= 50
        ? 20
        : Math.max(0, Math.round(((100 - ctr) / 50) * 20));
    factors.push({
      label: "Cost-to-revenue ≤ 50%",
      score: ctrScore,
      maxScore: 20,
      status: ctrScore >= 20 ? "good" : ctrScore >= 10 ? "warn" : "poor",
    });

    // Factor 5: MoM revenue growth ≥ 0% → 20pts
    const revGrowth =
      currentSnapshot.revenue - previousMonthSnapshot.revenue;
    const growthScore = revGrowth >= 0 ? 20 : 0;
    factors.push({
      label: "Month-over-month revenue growth",
      score: growthScore,
      maxScore: 20,
      status: growthScore === 20 ? "good" : "poor",
    });

    const totalScore = factors.reduce((s, f) => s + f.score, 0);

    const grade: HealthScoreResult["grade"] =
      totalScore >= 90
        ? "Excellent"
        : totalScore >= 70
        ? "Healthy"
        : totalScore >= 40
        ? "Developing"
        : "At Risk";

    const gradeColor =
      totalScore >= 90
        ? "#14532d"
        : totalScore >= 70
        ? "#16a34a"
        : totalScore >= 40
        ? "#d97706"
        : "#be123c";

    return { totalScore, grade, gradeColor, factors };
  }, [
    currentSnapshot,
    previousMonthSnapshot,
    dataMonthsCount,
    hasFixedCosts,
    hasVariableCosts,
  ]);
}
