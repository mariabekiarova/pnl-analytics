import { useMemo, useState } from "react";

type UseScenarioArgs = {
  revenue: number;
  totalCosts: number;
  fixedCosts: number;
  variableCosts: number;
};

export type ScenarioResult = {
  scenarioRevenue: number;
  scenarioCosts: number;
  scenarioProfit: number;
  scenarioMargin: number | null;
  deltaRevenue: number;
  deltaCosts: number;
  deltaProfit: number;
  deltaMargin: number | null;
};

type UseScenarioReturn = {
  revenueAdjustmentPct: number;
  setRevenueAdjustmentPct: (v: number) => void;
  costAdjustmentPct: number;
  setCostAdjustmentPct: (v: number) => void;
  additionalCost: number;
  setAdditionalCost: (v: number) => void;
  scenario: ScenarioResult;
  baseProfit: number;
  baseMargin: number | null;
  reset: () => void;
};

export function useScenario({
  revenue,
  totalCosts,
}: UseScenarioArgs): UseScenarioReturn {
  const [revenueAdjustmentPct, setRevenueAdjustmentPct] = useState(0);
  const [costAdjustmentPct, setCostAdjustmentPct] = useState(0);
  const [additionalCost, setAdditionalCost] = useState(0);

  const baseProfit = revenue - totalCosts;
  const baseMargin = revenue > 0 ? (baseProfit / revenue) * 100 : null;

  const scenario = useMemo<ScenarioResult>(() => {
    const scenarioRevenue = revenue * (1 + revenueAdjustmentPct / 100);
    const adjustedCosts = totalCosts * (1 + costAdjustmentPct / 100);
    const scenarioCosts = adjustedCosts + Number(additionalCost);
    const scenarioProfit = scenarioRevenue - scenarioCosts;
    const scenarioMargin =
      scenarioRevenue > 0 ? (scenarioProfit / scenarioRevenue) * 100 : null;

    return {
      scenarioRevenue,
      scenarioCosts,
      scenarioProfit,
      scenarioMargin,
      deltaRevenue: scenarioRevenue - revenue,
      deltaCosts: scenarioCosts - totalCosts,
      deltaProfit: scenarioProfit - baseProfit,
      deltaMargin:
        scenarioMargin !== null && baseMargin !== null
          ? scenarioMargin - baseMargin
          : null,
    };
  }, [
    revenue,
    totalCosts,
    revenueAdjustmentPct,
    costAdjustmentPct,
    additionalCost,
    baseProfit,
    baseMargin,
  ]);

  const reset = () => {
    setRevenueAdjustmentPct(0);
    setCostAdjustmentPct(0);
    setAdditionalCost(0);
  };

  return {
    revenueAdjustmentPct,
    setRevenueAdjustmentPct,
    costAdjustmentPct,
    setCostAdjustmentPct,
    additionalCost,
    setAdditionalCost,
    scenario,
    baseProfit,
    baseMargin,
    reset,
  };
}
