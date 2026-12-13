import { useMemo } from "react";

type OnboardingStep = {
  label: string;
  done: boolean;
};

type UseOnboardingStepsArgs = {
  revenueTotal: number;
  categoriesCount: number;
  costsCount: number;
};

export function useOnboardingSteps({
  revenueTotal,
  categoriesCount,
  costsCount,
}: UseOnboardingStepsArgs): OnboardingStep[] {
  return useMemo(
    () => [
      { label: "Revenue added",    done: revenueTotal > 0 },
      { label: "Category ready",   done: categoriesCount > 0 },
      { label: "Costs added",      done: costsCount > 0 },
      { label: "Summary unlocked", done: revenueTotal > 0 || costsCount > 0 },
    ],
    [revenueTotal, categoriesCount, costsCount]
  );
}
