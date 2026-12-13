"use client";

import { useSyncExternalStore } from "react";
import { emitLocalStorageChange, readLocalStorage, subscribeLocalStorage } from "../lib/local-storage-sync";

export type BusinessModel = "SaaS" | "Ecommerce" | "Agency" | "Freelance" | "Other";

const LS_KEY = "pnl_business_model";

export type BusinessModelConfig = {
  model: BusinessModel;
  kpiLabel: string;
  healthyMargin: number;
  marginWarning: string;
  revenueConcentrationWarning: string;
};

const CONFIGS: Record<BusinessModel, BusinessModelConfig> = {
  SaaS: {
    model: "SaaS",
    kpiLabel: "MRR",
    healthyMargin: 60,
    marginWarning: "SaaS businesses should target 60%+ gross margin. Your current margin signals pricing or infrastructure inefficiency.",
    revenueConcentrationWarning: "SaaS concentration risk: if one customer represents more than 30% of MRR, your churn exposure is high.",
  },
  Ecommerce: {
    model: "Ecommerce",
    kpiLabel: "GMV",
    healthyMargin: 20,
    marginWarning: "Ecommerce margins below 20% leave little room for marketing spend and returns. Review COGS and pricing.",
    revenueConcentrationWarning: "Ecommerce risk: heavy reliance on a single product or channel creates supply chain or platform dependency.",
  },
  Agency: {
    model: "Agency",
    kpiLabel: "Billable Revenue",
    healthyMargin: 35,
    marginWarning: "Agency businesses should maintain 35%+ profit margin. Below this, your team is underpriced or over-resourced.",
    revenueConcentrationWarning: "Agency concentration risk: if one client represents more than 40% of revenue, losing them would be critical.",
  },
  Freelance: {
    model: "Freelance",
    kpiLabel: "Invoiced Revenue",
    healthyMargin: 50,
    marginWarning: "Freelance operations should target 50%+ margin given low overhead. Review your effective hourly rate.",
    revenueConcentrationWarning: "Income concentration risk: if one client represents more than 70% of revenue, you have a single point of failure.",
  },
  Other: {
    model: "Other",
    kpiLabel: "Revenue",
    healthyMargin: 20,
    marginWarning: "Profit margin is below a sustainable threshold. Review your cost structure.",
    revenueConcentrationWarning: "Revenue concentration risk detected. Diversify your income sources.",
  },
};

export function useBusinessModel() {
  const model = useSyncExternalStore<BusinessModel>(
    (onChange) => subscribeLocalStorage(onChange, [LS_KEY]),
    () =>
      readLocalStorage<BusinessModel>(LS_KEY, "Other", (raw) =>
        raw in CONFIGS ? (raw as BusinessModel) : "Other"
      ),
    (): BusinessModel => "Other"
  );

  const setModel = (nextModel: BusinessModel) => {
    localStorage.setItem(LS_KEY, nextModel);
    emitLocalStorageChange(LS_KEY);
  };

  return { model, setModel, config: CONFIGS[model] };
}
