import { useMemo, useState } from "react";
import type { Cost } from "../types/finance";

export type CostSort =
  | "newest"
  | "oldest"
  | "amount-desc"
  | "amount-asc"
  | "name-asc"
  | "name-desc";

type UseLibraryFiltersArgs = {
  effectiveCosts: Cost[];
  categoryMap: Map<string, string>;
};

type UseLibraryFiltersReturn = {
  costSearch: string;
  setCostSearch: (v: string) => void;
  costCategoryFilter: string;
  setCostCategoryFilter: (v: string) => void;
  costTypeFilter: string;
  setCostTypeFilter: (v: string) => void;
  costSort: CostSort;
  setCostSort: (v: CostSort) => void;
  sortedMonthlyCosts: Cost[];
  sortedFixedCosts: Cost[];
  totalVisibleCosts: number;
  clearFilters: () => void;
};

function resolveCategoryName(
  cost: Cost,
  categoryMap: Map<string, string>
): string {
  if (cost.category_id && categoryMap.has(cost.category_id)) {
    return categoryMap.get(cost.category_id) as string;
  }
  return cost.category || "Uncategorized";
}

export function useLibraryFilters({
  effectiveCosts,
  categoryMap,
}: UseLibraryFiltersArgs): UseLibraryFiltersReturn {
  const [costSearch, setCostSearch] = useState("");
  const [costCategoryFilter, setCostCategoryFilter] = useState("All");
  const [costTypeFilter, setCostTypeFilter] = useState("All");
  const [costSort, setCostSort] = useState<CostSort>("newest");

  const sortedMonthlyCosts = useMemo(() => {
    const base = effectiveCosts.filter((cost) => {
      const matchesSearch = cost.name
        .toLowerCase()
        .includes(costSearch.trim().toLowerCase());
      const categoryName = resolveCategoryName(cost, categoryMap);

      const matchesCategory =
        costCategoryFilter === "All" || categoryName === costCategoryFilter;

      const matchesType =
        costTypeFilter === "All" ||
        (costTypeFilter === "Fixed" && cost.is_fixed) ||
        (costTypeFilter === "Variable" && !cost.is_fixed);

      return matchesSearch && matchesCategory && matchesType;
    });

    const sorted = [...base];

    switch (costSort) {
      case "newest":
        sorted.sort((a, b) => (b.id || 0) - (a.id || 0));
        break;
      case "oldest":
        sorted.sort((a, b) => (a.id || 0) - (b.id || 0));
        break;
      case "amount-desc":
        sorted.sort((a, b) => b.amount - a.amount);
        break;
      case "amount-asc":
        sorted.sort((a, b) => a.amount - b.amount);
        break;
      case "name-asc":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name-desc":
        sorted.sort((a, b) => b.name.localeCompare(a.name));
        break;
    }

    return sorted;
  }, [effectiveCosts, costSearch, costCategoryFilter, costTypeFilter, costSort, categoryMap]);

  const sortedFixedCosts = useMemo(
    () => sortedMonthlyCosts.filter((cost) => cost.is_fixed),
    [sortedMonthlyCosts]
  );

  const totalVisibleCosts = useMemo(
    () => sortedMonthlyCosts.reduce((sum, cost) => sum + cost.amount, 0),
    [sortedMonthlyCosts]
  );

  const clearFilters = () => {
    setCostSearch("");
    setCostCategoryFilter("All");
    setCostTypeFilter("All");
    setCostSort("newest");
  };

  return {
    costSearch,
    setCostSearch,
    costCategoryFilter,
    setCostCategoryFilter,
    costTypeFilter,
    setCostTypeFilter,
    costSort,
    setCostSort,
    sortedMonthlyCosts,
    sortedFixedCosts,
    totalVisibleCosts,
    clearFilters,
  };
}
