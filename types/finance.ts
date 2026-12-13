export type Cost = {
  id: number;
  name: string;
  amount: number;
  category: string | null;
  category_id: string | null;
  month: string;
  year: number;
  period: string;
  is_fixed: boolean;
  start_period: string | null;
  end_period: string | null;
  is_active: boolean;
  includes_vat?: boolean;
  created_at?: string | null;
  updated_at?: string | null;
  user_id?: string | null;
};

export type Revenue = {
  id: number;
  month: string;
  amount: number;
  period: string;
  created_at?: string | null;
  updated_at?: string | null;
  user_id?: string | null;
};

export type Category = {
  id: string;
  name: string;
  created_at?: string | null;
  user_id?: string | null;
};

export type InsightSeverity = "good" | "warning" | "critical" | "info";

export type SmartInsight = {
  id: string;
  title: string;
  message: string;
  severity: InsightSeverity;
  action?: string;
};

export type NextAction = {
  id: string;
  title: string;
  message: string;
  action?: string;
};

export type PeriodSnapshot = {
  period: string;
  label: string;
  revenue: number;
  fixedCosts: number;
  variableCosts: number;
  totalCosts: number;
  profit: number;
  profitMargin: number | null;
  costToRevenueRatio: number | null;
};

export type CategoryBreakdownItem = {
  categoryName: string;
  total: number;
  percentage: number;
};

export type OverlayRow = {
  period: string;
  label: string;
  revenue: number;
  costs: number;
  profit: number;
};

export type CategoryTrendRow = {
  period: string;
  categories: Record<string, number>;
};

export type CategorySeries = {
  categoryName: string;
  points: { period: string; value: number }[];
};

export type CumulativeProfitRow = {
  period: string;
  monthlyProfit: number;
  cumulativeProfit: number;
};

export type TrendDirection = "up" | "down" | "flat" | "mixed";

export type EngineInsightCategory =
  | "profitability_risk"
  | "cost_inefficiency"
  | "growth_signal"
  | "anomaly"
  | "warning";

export type EngineInsightSeverity = "critical" | "warning" | "healthy";

export type EngineInsight = {
  id: string;
  category: EngineInsightCategory;
  severity: EngineInsightSeverity;
  title: string;
  description: string;
  metric: string;
  action: string;
};