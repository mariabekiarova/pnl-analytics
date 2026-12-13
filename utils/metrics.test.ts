import { describe, expect, it } from "vitest";
import type { Cost, Revenue } from "../types/finance";
import {
  getCategoryBreakdown,
  getDuplicateRevenuePeriods,
  getEffectiveCostsForPeriod,
  getRevenueForPeriod,
  getSnapshotForPeriod,
  isCostActiveInPeriod,
  safeGrowthPercent,
} from "./metrics";

// Synthetic fixtures: no live database or private financial information.
const period = "2026-12";
const revenue: Revenue = { id: 1, month: "December", amount: 10000, period };

function cost(overrides: Partial<Cost> = {}): Cost {
  return {
    id: 1, name: "Demo expense", amount: 900,
    category: "Software", category_id: null,
    month: "December", year: 2026, period,
    is_fixed: false, start_period: null, end_period: null,
    is_active: true, ...overrides,
  };
}

const fixed = cost({ id: 2, amount: 2000, is_fixed: true, start_period: "2026-10", end_period: "2027-01" });
const variable = cost();

describe("Financial snapshots", () => {
  it("calculates total costs, profit and ratios", () => {
    const snapshot = getSnapshotForPeriod(period, [revenue], [fixed, variable]);
    expect(snapshot).toMatchObject({ revenue: 10000, fixedCosts: 2000, variableCosts: 900, totalCosts: 2900, profit: 7100 });
    expect(snapshot.profitMargin).toBeCloseTo(71);
    expect(snapshot.costToRevenueRatio).toBeCloseTo(29);
  });
  it("reports a loss when costs exceed revenue", () => {
    const snapshot = getSnapshotForPeriod(period, [revenue], [cost({ amount: 12000 })]);
    expect(snapshot.profit).toBe(-2000);
    expect(snapshot.profitMargin).toBeCloseTo(-20);
  });
  it("avoids division by zero when there is no revenue", () => {
    const snapshot = getSnapshotForPeriod(period, [], [variable]);
    expect(snapshot.profit).toBe(-900);
    expect(snapshot.profitMargin).toBeNull();
    expect(snapshot.costToRevenueRatio).toBeNull();
  });
});

describe("Expense periods", () => {
  it("includes a one-off expense only in its own month", () => {
    expect(isCostActiveInPeriod(variable, period)).toBe(true);
    expect(isCostActiveInPeriod(variable, "2027-01")).toBe(false);
  });
  it("includes fixed costs at both boundaries and excludes months outside them", () => {
    for (const month of ["2026-10", period, "2027-01"]) {
      expect(isCostActiveInPeriod(fixed, month)).toBe(true);
    }
    for (const month of ["2026-09", "2027-02"]) {
      expect(isCostActiveInPeriod(fixed, month)).toBe(false);
    }
  });
  it("supports recurring expenses without an end period", () => {
    expect(isCostActiveInPeriod({ ...fixed, end_period: null }, "2027-06")).toBe(true);
  });
  it("excludes inactive expenses", () => {
    const inactive = cost({ id: 3, is_active: false });
    expect(getEffectiveCostsForPeriod([fixed, variable, inactive], period)).toEqual([fixed, variable]);
  });
});

describe("Revenue and growth", () => {
  it("returns zero when a month has no revenue record", () => {
    expect(getRevenueForPeriod([revenue], "2026-11")).toBe(0);
  });
  it("identifies duplicate revenue periods", () => {
    expect(getDuplicateRevenuePeriods([revenue, { ...revenue, id: 2 }, { ...revenue, id: 3, period: "2026-11" }])).toEqual([period]);
  });
  it("calculates positive and negative growth", () => {
    expect(safeGrowthPercent(110, 100)).toBeCloseTo(10);
    expect(safeGrowthPercent(90, 100)).toBeCloseTo(-10);
    expect(safeGrowthPercent(-50, -100)).toBeCloseTo(50);
  });
  it("returns null for growth from a zero baseline", () => {
    expect(safeGrowthPercent(100, 0)).toBeNull();
  });
});

describe("Category breakdown", () => {
  it("aggregates expenses, resolves category names and sorts by total", () => {
    const items = [cost({ amount: 600, category_id: "demo" }), cost({ id: 2, amount: 200, category_id: "demo" }), cost({ id: 3, amount: 200, category: null })];
    expect(getCategoryBreakdown(items, new Map([["demo", "Hosting"]]))).toEqual([
      { categoryName: "Hosting", total: 800, percentage: 80 },
      { categoryName: "Uncategorized", total: 200, percentage: 20 },
    ]);
  });
  it("returns an empty breakdown for no expenses", () => {
    expect(getCategoryBreakdown([], new Map())).toEqual([]);
  });
});
