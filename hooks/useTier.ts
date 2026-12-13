"use client";

import { useState } from "react";

export type Tier = "free" | "pro" | "scale";

export const TIER_FEATURES = {
  free: [
    "overview",
    "operations",
    "basic_insights",
    "cost_library",
    "goals",
    "scenario_basic",
  ],
  pro: [
    "overview",
    "operations",
    "basic_insights",
    "cost_library",
    "goals",
    "scenario_basic",
    "ai_advisor",
    "ai_cfo",
    "advanced_forecast",
    "pdf_report",
    "anomaly_detection",
    "pattern_detection",
    "scenario_save",
  ],
  scale: [
    "overview",
    "operations",
    "basic_insights",
    "cost_library",
    "goals",
    "scenario_basic",
    "ai_advisor",
    "ai_cfo",
    "advanced_forecast",
    "pdf_report",
    "anomaly_detection",
    "pattern_detection",
    "scenario_save",
    "multi_user",
    "integrations",
    "api_access",
    "custom_reports",
  ],
} as const;

const TIER_LABELS: Record<Tier, string> = {
  free: "Free",
  pro: "Pro",
  scale: "Scale",
};

const TIER_PRICES: Record<Tier, string> = {
  free: "EUR 0/mo",
  pro: "EUR 29/mo",
  scale: "EUR 99/mo",
};

const LS_KEY = "pnl_tier_v1";

export function useTier() {
  const [tier, setTierState] = useState<Tier>(() => {
    if (typeof window === "undefined") return "free";
    try {
      const saved = localStorage.getItem(LS_KEY) as Tier | null;
      return saved && saved in TIER_LABELS ? saved : "free";
    } catch {
      return "free";
    }
  });
  const [showUpgrade, setShowUpgrade] = useState(false);

  const setTier = (nextTier: Tier) => {
    setTierState(nextTier);
    try {
      localStorage.setItem(LS_KEY, nextTier);
    } catch {
      // ignore storage failures
    }
  };

  const canAccess = (feature: string): boolean => {
    const allowed = TIER_FEATURES[tier] as readonly string[];
    return allowed.includes(feature);
  };

  const requireTier = (feature: string, minTier: Tier): boolean => {
    void minTier;
    if (canAccess(feature)) return true;
    setShowUpgrade(true);
    return false;
  };

  return {
    tier,
    setTier,
    canAccess,
    requireTier,
    showUpgrade,
    setShowUpgrade,
    tierLabel: TIER_LABELS[tier],
    tierPrice: TIER_PRICES[tier],
    TIER_LABELS,
    TIER_PRICES,
  };
}
