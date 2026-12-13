"use client";

import { useMemo, useState } from "react";
import type { Cost, Revenue } from "../types/finance";

export type SearchResult = {
  id: string;
  type: "cost" | "revenue";
  label: string;
  sublabel: string;
  amount: number;
  period: string;
};

type Args = {
  costs: Cost[];
  revenues: Revenue[];
  formatCurrency: (v: number) => string;
};

export function useGlobalSearch({ costs, revenues, formatCurrency }: Args) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [amountFilter, setAmountFilter] = useState<number | null>(null);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q && amountFilter === null) return [];

    const out: SearchResult[] = [];

    costs.forEach((c) => {
      const nameMatch = !q || c.name.toLowerCase().includes(q) || (c.category ?? "").toLowerCase().includes(q);
      const amountMatch = amountFilter === null || c.amount > amountFilter;
      if (nameMatch && amountMatch) {
        out.push({
          id: `cost_${c.id}`,
          type: "cost",
          label: c.name,
          sublabel: `${c.category ?? "Uncategorized"} · ${c.period} · ${c.is_fixed ? "Fixed" : "Variable"}`,
          amount: c.amount,
          period: c.period,
        });
      }
    });

    revenues.forEach((r) => {
      const amountMatch = amountFilter === null || r.amount > amountFilter;
      const labelMatch = !q || "revenue".includes(q) || r.period.includes(q);
      if (labelMatch && amountMatch) {
        out.push({
          id: `revenue_${r.id}`,
          type: "revenue",
          label: `Revenue — ${r.period}`,
          sublabel: r.period,
          amount: r.amount,
          period: r.period,
        });
      }
    });

    // Sort by amount descending
    return out.sort((a, b) => b.amount - a.amount).slice(0, 30);
  }, [query, amountFilter, costs, revenues]);

  return {
    query,
    setQuery,
    isOpen,
    setIsOpen,
    amountFilter,
    setAmountFilter,
    results,
  };
}
