"use client";

import { useEffect, useState } from "react";
import { supabase } from "../app/supabase";

export type CategoryBudgets = Record<string, number>; // categoryId -> budget

export function useCategoryBudgets() {
  const [budgets, setBudgets] = useState<CategoryBudgets>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("category_budgets")
        .select("category_id, budget");

      if (data) {
        const map: CategoryBudgets = {};
        for (const row of data) {
          map[String(row.category_id)] = Number(row.budget);
        }
        setBudgets(map);
      }
    };

    void fetch();
  }, []);

  const setBudget = async (categoryId: string, amount: number) => {
    setIsSaving(true);

    const { error } = await supabase
      .from("category_budgets")
      .upsert(
        { category_id: categoryId, budget: amount, updated_at: new Date().toISOString() },
        { onConflict: "category_id" }
      );

    setIsSaving(false);

    if (!error) {
      setBudgets((prev) => ({ ...prev, [categoryId]: amount }));
    }
  };

  return { budgets, setBudget, isSaving };
}
