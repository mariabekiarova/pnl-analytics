"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Cost } from "../../types/finance";
import { getPeriodLabel, getPreviousPeriod } from "../../utils/period";
import { useDashboardData } from "../../hooks/useDashboardData";
import { useDashboardAnalytics } from "../../hooks/useDashboardAnalytics";
import { useAlerts } from "../../hooks/useAlerts";
import { useHealthScore } from "../../hooks/useHealthScore";
import { useOnboardingSteps } from "../../hooks/useOnboardingSteps";
import { useExports } from "../../hooks/useExports";
import { useLibraryFilters } from "../../hooks/useLibraryFilters";
import { useMilestones } from "../../hooks/useMilestones";
import { useGlobalSearch } from "../../hooks/useGlobalSearch";
import { useInsightsEngine } from "../../hooks/useInsightsEngine";
import { useChartData } from "../../hooks/useChartData";
import { useAppContext, yearOptions } from "../providers";
import { months } from "../../utils/period";

import ToastStack from "../../components/shared/ToastStack";
import ConfirmDeleteModal from "../../components/shared/ConfirmDeleteModal";
import GlobalSearch from "../../components/dashboard/GlobalSearch";
import AlertBanner from "../../components/dashboard/AlertBanner";
import OverviewHeroPanel from "../../components/dashboard/OverviewHeroPanel";
import GoalsPanel from "../../components/dashboard/GoalsPanel";
import SmartOnboardingWizard from "../../components/dashboard/SmartOnboardingWizard";
import OptimizeModal from "../../components/dashboard/OptimizeModal";
import StickySummaryBar from "../../components/dashboard/StickySummaryBar";
import FadeIn from "../../components/shared/FadeIn";
import KpiStrip from "../../components/shared/KpiStrip";
import MonthComparisonPanel from "../../components/dashboard/MonthComparisonPanel";
import ForecastPanel from "../../components/dashboard/ForecastPanel";
import InsightsPanel from "../../components/dashboard/InsightsPanel";
import VisualAnalyticsPanel from "../../components/dashboard/VisualAnalyticsPanel";
import ForecastVsActual from "../../components/ForecastVsActual";
import MarqueeRibbon from "../../components/shared/MarqueeRibbon";
import InsightsCarousel from "../../components/dashboard/InsightsCarousel";
import DashboardSection from "../../components/shared/DashboardSection";
import ExploreMode from "../../components/dashboard/ExploreMode";

export default function DashboardPage() {
  const {
    selectedYear,
    selectedMonth,
    setSelectedYear,
    setSelectedMonth,
    selectedPeriod,
    formatCurrency,
    goals,
    setGoals,
    hasGoals,
    setBusinessModel,
    setHealthState,
  } = useAppContext();

  const data = useDashboardData({ selectedPeriod, selectedMonth, selectedYear });

  const analytics = useDashboardAnalytics({
    costs: data.costs,
    revenues: data.revenues,
    categories: data.categories,
    selectedPeriod,
    selectedYear,
  });

  const alerts = useAlerts({
    currentSnapshot: analytics.currentSnapshot,
    previousMonthSnapshot: analytics.previousMonthSnapshot,
    formatCurrency,
  });

  const dataMonthsCount = useMemo(() => {
    const periods = new Set<string>();
    data.revenues.forEach((revenue) => periods.add(revenue.period));
    data.costs.forEach((cost) => periods.add(cost.period));
    return periods.size;
  }, [data.revenues, data.costs]);

  const hasFixedCosts = data.costs.some((cost) => cost.is_fixed);
  const hasVariableCosts = analytics.effectiveCostsForSelectedPeriod.some((cost) => !cost.is_fixed);

  const healthScore = useHealthScore({
    currentSnapshot: analytics.currentSnapshot,
    previousMonthSnapshot: analytics.previousMonthSnapshot,
    dataMonthsCount,
    hasFixedCosts,
    hasVariableCosts,
  });

  const onboardingSteps = useOnboardingSteps({
    revenueTotal: analytics.currentSnapshot.revenue,
    categoriesCount: data.categories.length,
    costsCount: analytics.effectiveCostsForSelectedPeriod.length,
  });

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    data.categories.forEach((category) => map.set(category.id, category.name));
    return map;
  }, [data.categories]);

  const resolveCategoryName = (cost: Cost) => {
    if (cost.category_id && categoryMap.has(cost.category_id)) {
      return categoryMap.get(cost.category_id) as string;
    }
    return cost.category || "Uncategorized";
  };

  const filters = useLibraryFilters({
    effectiveCosts: analytics.effectiveCostsForSelectedPeriod,
    categoryMap,
  });

  const { exportSelectedMonthCsv, exportSelectedYearCsv, exportPdf } = useExports({
    selectedPeriod,
    selectedYear,
    currentSnapshot: analytics.currentSnapshot,
    categoryBreakdown: analytics.categoryBreakdown,
    yearlyChartData: analytics.yearlyChartData,
    sortedMonthlyCosts: filters.sortedMonthlyCosts,
    resolveCategoryName,
    pushToast: data.pushToast,
  });

  const periodsWithData = useMemo(() => {
    const periods: string[] = [];
    data.revenues.forEach((revenue) => {
      if (Number(revenue.amount) > 0 && !periods.includes(revenue.period)) periods.push(revenue.period);
    });
    data.costs.forEach((cost) => {
      if (!periods.includes(cost.period)) periods.push(cost.period);
    });
    return periods;
  }, [data.revenues, data.costs]);

  const globalSearch = useGlobalSearch({
    costs: data.costs,
    revenues: data.revenues,
    formatCurrency,
  });

  const engineInsights = useInsightsEngine({
    currentSnapshot: analytics.currentSnapshot,
    previousMonthSnapshot: analytics.previousMonthSnapshot,
    categoryBreakdown: analytics.categoryBreakdown,
    hasVariableCosts,
  });

  const { monthlyOverviewBars, donutChart, profitTrendPoints } = useChartData({
    yearlyChartData: analytics.yearlyChartData,
    categoryBreakdown: analytics.categoryBreakdown,
  });

  const stablePushToast = useCallback(
    (message: string, type: string) => data.pushToast(message, type),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useMilestones(
    analytics.currentSnapshot.revenue,
    analytics.currentSnapshot.profit,
    analytics.currentSnapshot.totalCosts,
    dataMonthsCount,
    stablePushToast
  );

  const [deleteTarget, setDeleteTarget] = useState<Cost | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showOptimize, setShowOptimize] = useState(false);
  const [showExplore, setShowExplore] = useState(false);

  // Sync health state with ambient background
  useEffect(() => {
    const margin = analytics.currentSnapshot.profitMargin;
    const profit = analytics.currentSnapshot.profit;
    if (margin === null) {
      setHealthState("neutral");
    } else if (margin >= 15 && profit >= 0) {
      setHealthState("healthy");
    } else if (margin >= 5 || profit >= 0) {
      setHealthState("warning");
    } else {
      setHealthState("critical");
    }
  }, [analytics.currentSnapshot.profitMargin, analytics.currentSnapshot.profit, setHealthState]);

  useEffect(() => {
    const seenV2 = localStorage.getItem("pnl_onboarding_v2");
    if (!seenV2) setShowOnboarding(true);
  }, []);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement).tagName;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
      if (event.key === "/") {
        event.preventDefault();
        globalSearch.setIsOpen(!globalSearch.isOpen);
      } else if (event.key === "Escape") {
        globalSearch.setIsOpen(false);
        setShowOptimize(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [globalSearch]);

  const softInk = "var(--text-secondary)";
  const previousPeriodLabel = getPeriodLabel(getPreviousPeriod(selectedPeriod));

  return (
    <div style={{ backgroundColor: "var(--bg-main)", minHeight: "100vh", color: "var(--text-primary)" }}>
      <ToastStack toasts={data.toasts} />

      <ConfirmDeleteModal
        deleteTarget={deleteTarget}
        softInk={softInk}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await data.confirmDeleteCost(deleteTarget);
          setDeleteTarget(null);
        }}
      />

      <ExploreMode
        isOpen={showExplore}
        onClose={() => setShowExplore(false)}
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        onSelectMonth={(month) => {
          setSelectedMonth(month);
          setShowExplore(false);
        }}
        monthData={months.map((month) => {
          const period = `${selectedYear}-${month}`;
          const monthRevenues = data.revenues.filter((r) => r.period === period);
          const monthCosts = data.costs.filter((c) => c.period === period || c.is_fixed);
          const revenue = monthRevenues.reduce((s, r) => s + Number(r.amount), 0);
          const costs = monthCosts.reduce((s, c) => s + Number(c.amount), 0);
          const profit = revenue - costs;
          const margin = revenue > 0 ? (profit / revenue) * 100 : null;
          return { month, revenue, costs, profit, profitMargin: margin };
        })}
        formatCurrency={formatCurrency}
      />

      {showOptimize ? (
        <OptimizeModal
          onClose={() => setShowOptimize(false)}
          currentSnapshot={analytics.currentSnapshot}
          previousMonthSnapshot={analytics.previousMonthSnapshot}
          categoryBreakdown={analytics.categoryBreakdown}
          effectiveCosts={analytics.effectiveCostsForSelectedPeriod}
          revenues={data.revenues}
          selectedPeriodLabel={getPeriodLabel(selectedPeriod)}
          formatCurrency={formatCurrency}
        />
      ) : null}

      {showOnboarding ? (
        <SmartOnboardingWizard
          selectedPeriod={selectedPeriod}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
          onComplete={(model, wizardGoals) => {
            setBusinessModel(model);
            setGoals(wizardGoals);
            setShowOnboarding(false);
            void data.refetchAll();
          }}
          onDismiss={() => setShowOnboarding(false)}
        />
      ) : null}

      <GlobalSearch
        isOpen={globalSearch.isOpen}
        onClose={() => globalSearch.setIsOpen(false)}
        query={globalSearch.query}
        setQuery={globalSearch.setQuery}
        amountFilter={globalSearch.amountFilter}
        setAmountFilter={globalSearch.setAmountFilter}
        results={globalSearch.results}
        formatCurrency={formatCurrency}
      />

      <main className="site-shell">
        <AlertBanner alerts={alerts} />

        {/* ── Section 1: Hero KPIs ──────────────────────────────── */}
        <FadeIn delay={0}>
          <KpiStrip
            className="mb-6"
            items={[
              {
                id: "revenue",
                label: "Revenue",
                value: formatCurrency(analytics.currentSnapshot.revenue),
                tone: analytics.revenueVsPreviousMonth >= 0 ? "positive" : "warning",
                trendLabel:
                  analytics.revenueVsPreviousMonth === 0
                    ? "Flat vs last month"
                    : `${analytics.revenueVsPreviousMonth > 0 ? "+" : ""}${formatCurrency(
                        analytics.revenueVsPreviousMonth
                      )}`,
              },
              {
                id: "costs",
                label: "Costs",
                value: formatCurrency(analytics.currentSnapshot.totalCosts),
                tone: analytics.costsVsPreviousMonth <= 0 ? "positive" : "warning",
                trendLabel:
                  analytics.costsVsPreviousMonth === 0
                    ? "Flat vs last month"
                    : `${analytics.costsVsPreviousMonth > 0 ? "+" : ""}${formatCurrency(
                        analytics.costsVsPreviousMonth
                      )}`,
              },
              {
                id: "profit",
                label: "Profit",
                value: formatCurrency(analytics.currentSnapshot.profit),
                tone: analytics.currentSnapshot.profit >= 0 ? "positive" : "negative",
                trendLabel:
                  analytics.profitVsPreviousMonth === 0
                    ? "Flat vs last month"
                    : `${analytics.profitVsPreviousMonth > 0 ? "+" : ""}${formatCurrency(
                        analytics.profitVsPreviousMonth
                      )}`,
              },
              {
                id: "margin",
                label: "Profit Margin",
                value:
                  analytics.currentSnapshot.profitMargin !== null
                    ? `${analytics.currentSnapshot.profitMargin.toFixed(1)}%`
                    : "—",
                tone:
                  analytics.currentSnapshot.profitMargin === null
                    ? "neutral"
                    : analytics.currentSnapshot.profitMargin >= 20
                    ? "positive"
                    : analytics.currentSnapshot.profitMargin >= 8
                    ? "warning"
                    : "negative",
                trendLabel: healthScore.grade,
              },
            ]}
          />
        </FadeIn>

        <MarqueeRibbon />

        {/* ── Section 2: This Period overview ──────────────────── */}
        <FadeIn delay={0.05}>
          <DashboardSection
            id="overview"
            eyebrow="This period"
            title="Business Overview"
            description={`Performance summary for ${getPeriodLabel(selectedPeriod)}.`}
          >
            <OverviewHeroPanel
              selectedYear={selectedYear}
              setSelectedYear={setSelectedYear}
              selectedMonth={selectedMonth}
              setSelectedMonth={setSelectedMonth}
              yearOptions={yearOptions}
              months={months}
              selectedPeriodLabel={getPeriodLabel(selectedPeriod)}
              selectedPeriod={selectedPeriod}
              onboardingSteps={onboardingSteps}
              isLoadingInitial={data.isLoadingInitial}
              currentSnapshot={analytics.currentSnapshot}
              onExportMonthCsv={exportSelectedMonthCsv}
              onExportYearCsv={exportSelectedYearCsv}
              onExportPdf={exportPdf}
              formatCurrency={formatCurrency}
              softInk={softInk}
              healthScore={healthScore}
              biggestCategory={analytics.categoryBreakdown[0]?.categoryName ?? "—"}
              momRevenueChange={analytics.revenueVsPreviousMonth}
              periodsWithData={periodsWithData}
            />
          </DashboardSection>
        </FadeIn>

        <InsightsCarousel
          currentSnapshot={analytics.currentSnapshot}
          previousSnapshot={analytics.previousMonthSnapshot}
          categoryBreakdown={analytics.categoryBreakdown}
          formatCurrency={formatCurrency}
          periodLabel={getPeriodLabel(selectedPeriod)}
        />

        {/* ── Section 3: Targets & Forecast ────────────────────── */}
        <FadeIn delay={0.1}>
          <DashboardSection
            eyebrow="Targets"
            title="Goals & Forecast"
            description="Track your targets and see how this period compares to your goals."
          >
            <div style={{ marginBottom: "24px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <button className="btn-optimize no-print" onClick={() => setShowOptimize(true)}>
                Optimize My Business
              </button>
              <button
                className="btn btn-muted no-print"
                onClick={() => setShowExplore(true)}
                style={{ fontSize: "14px" }}
              >
                Explore Year
              </button>
            </div>
            <div id="goal-tracking-section" style={{ marginBottom: "24px" }}>
              <GoalsPanel
                goals={goals}
                setGoals={setGoals}
                hasGoals={hasGoals}
                currentSnapshot={analytics.currentSnapshot}
                formatCurrency={formatCurrency}
                selectedYear={selectedYear}
                selectedMonth={selectedMonth}
              />
            </div>
            <div>
              <ForecastVsActual
                goals={{
                  targetRevenue: goals.targetRevenue > 0 ? goals.targetRevenue : null,
                  targetMargin: goals.targetMarginPct > 0 ? goals.targetMarginPct : null,
                  costCeiling: goals.targetCostsCeiling > 0 ? goals.targetCostsCeiling : null,
                }}
                actuals={{
                  revenue: analytics.currentSnapshot.revenue,
                  totalCosts: analytics.currentSnapshot.totalCosts,
                  profit: analytics.currentSnapshot.profit,
                  profitMargin: analytics.currentSnapshot.profitMargin ?? 0,
                }}
              />
            </div>
          </DashboardSection>
        </FadeIn>

        {/* ── Section 4: What Changed ───────────────────────────── */}
        <FadeIn delay={0.14}>
          <DashboardSection
            eyebrow="What changed"
            title="Period Comparison"
            description={`How ${getPeriodLabel(selectedPeriod)} compares to ${previousPeriodLabel} — revenue, costs, profit, and margin.`}
          >
            <div className="grid-two" style={{ alignItems: "start" }}>
              <MonthComparisonPanel
                selectedPeriodLabel={getPeriodLabel(selectedPeriod)}
                previousPeriodLabel={previousPeriodLabel}
                currentSnapshot={analytics.currentSnapshot}
                previousSnapshot={analytics.previousMonthSnapshot}
                comparisonSummary={analytics.comparisonSummary}
                comparisonEmptyMessage="Add revenue or costs for the previous month to unlock variance analysis."
                formatCurrency={formatCurrency}
                hasComparisonData={
                  !(analytics.previousMonthSnapshot.revenue === 0 && analytics.previousMonthSnapshot.totalCosts === 0)
                }
              />

              <InsightsPanel
                hasInsightData={
                  !(analytics.effectiveCostsForSelectedPeriod.length === 0 && analytics.currentSnapshot.revenue === 0)
                }
                insightsEmptyMessage="Add revenue or cost activity to surface action-oriented insights."
                categoryBreakdown={analytics.categoryBreakdown}
                costToRevenueRatio={analytics.currentSnapshot.costToRevenueRatio}
                averageMonthlyProfit={analytics.averageMonthlyProfit}
                smartInsights={analytics.smartInsights}
                engineInsights={engineInsights}
                selectedYear={selectedYear}
                yearlyChartData={analytics.yearlyChartData}
                profitTrendPoints={profitTrendPoints}
                formatCurrency={formatCurrency}
              />
            </div>
          </DashboardSection>
        </FadeIn>

        {/* ── Section 5: Performance Analytics ─────────────────── */}
        <FadeIn delay={0.18}>
          <DashboardSection
            eyebrow="Performance"
            title="Visual Analytics"
            description={`Revenue, cost, and profit trends across ${selectedYear}.`}
          >
            <div className="grid-two" style={{ alignItems: "start" }}>
              <ForecastPanel
                selectedPeriod={selectedPeriod}
                revenues={data.revenues}
                costs={data.costs}
                formatCurrency={formatCurrency}
              />

              <VisualAnalyticsPanel
                selectedYear={selectedYear}
                selectedPeriodLabel={getPeriodLabel(selectedPeriod)}
                monthlyOverviewBars={monthlyOverviewBars}
                donutChart={donutChart}
                topCategoryPercentage={
                  analytics.categoryBreakdown[0] ? `${analytics.categoryBreakdown[0].percentage.toFixed(0)}%` : "0%"
                }
                formatCurrency={formatCurrency}
                softInk={softInk}
                ink="var(--text-primary)"
                yearlyChartData={analytics.yearlyChartData}
              />
            </div>
          </DashboardSection>
        </FadeIn>
      </main>

      <StickySummaryBar
        profit={analytics.currentSnapshot.profit}
        revenue={analytics.currentSnapshot.revenue}
        totalCosts={analytics.currentSnapshot.totalCosts}
        profitMargin={analytics.currentSnapshot.profitMargin}
        selectedPeriodLabel={getPeriodLabel(selectedPeriod)}
        formatCurrency={formatCurrency}
        onOpenSearch={() => globalSearch.setIsOpen(true)}
      />
    </div>
  );
}
