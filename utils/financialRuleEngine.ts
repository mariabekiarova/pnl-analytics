// ─── TYPES ───────────────────────────────────────────────────────────────────

export interface RuleEngineInput {
  currentPeriod: string;
  currentRevenue: number;
  currentCosts: number;
  currentProfit: number;
  currentMargin: number;       // 0–100 (can be negative if loss)

  prevRevenue: number;
  prevCosts: number;
  prevProfit: number;
  prevMargin: number;

  ytdRevenue: number;
  ytdCosts: number;
  ytdProfit: number;
  avgMonthlyRevenue: number;
  avgMonthlyCosts: number;
  avgMonthlyProfit: number;
  avgMonthlyMargin: number;

  fixedCosts: number;
  variableCosts: number;

  categories: {
    name: string;
    amount: number;
    shareOfTotal: number;      // 0–100
    prevAmount?: number;
    avgAmount?: number;
  }[];

  history: {                   // last 6 periods, oldest first
    period: string;
    revenue: number;
    costs: number;
    profit: number;
    margin: number;
  }[];

  businessModel: "saas" | "ecommerce" | "agency" | "freelance" | "other";
}

export interface RuleEngineInsight {
  id: string;
  severity: "healthy" | "watch" | "critical";
  category: string;
  title: string;
  why: string;
  soWhat: string;
  action: string;
}

export interface RuleEngineAnomaly {
  id: string;
  type: "cost_spike" | "revenue_drop" | "broken_trend" | "margin_collapse";
  title: string;
  affectedItem: string;
  currentValue: number;
  expectedValue: number;
  deviationPercent: number;
  why: string;
  soWhat: string;
  action: string;
}

export interface RuleEngineOptimization {
  id: string;
  type: "cut_cost" | "reallocate" | "grow_revenue" | "reduce_risk";
  title: string;
  estimatedImpact: string;
  why: string;
  action: string;
  priority: "high" | "medium" | "low";
}

export interface BusinessSummary {
  overallHealth: "healthy" | "developing" | "at_risk";
  oneLiner: string;
  highlights: string[];
  watchItems: string[];
}

export interface RuleEngineOutput {
  insights: RuleEngineInsight[];
  anomalies: RuleEngineAnomaly[];
  optimizations: RuleEngineOptimization[];
  summary: BusinessSummary;
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────

const fmt = (n: number): string => Math.round(n).toLocaleString("en-US");
const safeDiv = (n: number, d: number, fallback = 0): number =>
  d === 0 ? fallback : n / d;
const pctChange = (current: number, previous: number): number | null =>
  previous === 0 ? null : ((current - previous) / Math.abs(previous)) * 100;

// ─── RULE ENGINE ─────────────────────────────────────────────────────────────

export function runRuleEngine(input: RuleEngineInput): RuleEngineOutput {
  const insights: RuleEngineInsight[] = [];
  const anomalies: RuleEngineAnomaly[] = [];
  const optimizations: RuleEngineOptimization[] = [];

  const {
    currentRevenue, currentCosts, currentProfit, currentMargin,
    prevRevenue, prevCosts, prevMargin,
    fixedCosts, variableCosts,
    categories, history, businessModel,
  } = input;

  const ctr = currentRevenue > 0 ? safeDiv(currentCosts, currentRevenue) * 100 : null;
  const revGrowthPct = pctChange(currentRevenue, prevRevenue);
  const costGrowthPct = pctChange(currentCosts, prevCosts);
  const marginDelta = currentMargin - prevMargin;
  const topCategory = categories[0] ?? null;

  // ── MARGIN STATE RULES (1–4, mutually exclusive) ────────────────────
  if (currentRevenue > 0) {
    if (currentProfit < 0) {
      insights.push({
        id: "operating-at-loss",
        severity: "critical",
        category: "PROFITABILITY",
        title: `Operating at a loss — costs exceed revenue by €${fmt(Math.abs(currentProfit))}`,
        why: `Revenue is €${fmt(currentRevenue)} but costs are €${fmt(currentCosts)}, producing a €${fmt(Math.abs(currentProfit))} loss this period.`,
        soWhat: "A negative margin means you spend more than you earn. Every additional month compounds the damage.",
        action: "Immediately audit all cost categories. Prioritise cutting or deferring the largest variable costs.",
      });
    } else if (currentMargin > 60) {
      // Rule 1
      insights.push({
        id: "margin-exceptional",
        severity: "healthy",
        category: "PROFITABILITY",
        title: `Exceptional profit margin at ${currentMargin.toFixed(1)}%`,
        why: `Revenue of €${fmt(currentRevenue)} against costs of €${fmt(currentCosts)} yields €${fmt(currentProfit)} profit — ${currentMargin.toFixed(1)}% margin.`,
        soWhat: "This margin level signals strong pricing power and cost discipline — a rare competitive advantage.",
        action: "Document what is driving this and protect those conditions as you scale.",
      });
    } else if (currentMargin < 10) {
      // Rule 4
      insights.push({
        id: "margin-critical",
        severity: "critical",
        category: "PROFITABILITY",
        title: `Profit margin critically low at ${currentMargin.toFixed(1)}%`,
        why: `Costs of €${fmt(currentCosts)} consume ${(ctr ?? 0).toFixed(1)}% of revenue (€${fmt(currentRevenue)}), leaving only €${fmt(currentProfit)} profit.`,
        soWhat: "At sub-10% margin, any unexpected expense or slight revenue dip results in a loss.",
        action: "Conduct an immediate cost audit. Identify and cut or defer at least one major cost item this month.",
      });
    } else if (currentMargin < 20) {
      // Rule 3
      insights.push({
        id: "margin-pressure",
        severity: "watch",
        category: "PROFITABILITY",
        title: `Margin under pressure at ${currentMargin.toFixed(1)}%`,
        why: `Costs (€${fmt(currentCosts)}) are consuming ${(ctr ?? 0).toFixed(1)}% of revenue (€${fmt(currentRevenue)}), leaving a thin margin.`,
        soWhat: "A margin below 20% provides little buffer. A cost increase or revenue dip could push you into loss territory.",
        action: "Identify the top 2 cost categories and assess where 10–15% savings are achievable.",
      });
    } else {
      // Rule 2: 20–60%
      insights.push({
        id: "margin-solid",
        severity: "healthy",
        category: "PROFITABILITY",
        title: `Solid profit margin at ${currentMargin.toFixed(1)}%`,
        why: `Revenue of €${fmt(currentRevenue)} against costs of €${fmt(currentCosts)} yields a healthy €${fmt(currentProfit)} profit.`,
        soWhat: "A margin in this range provides a comfortable operational buffer against unexpected costs.",
        action: "Maintain current cost discipline while looking for revenue growth opportunities.",
      });
    }
  }

  // Rule 5: Margin dropped > 15pp MoM
  if (prevMargin > 0 && marginDelta < -15) {
    const sev: RuleEngineInsight["severity"] = marginDelta < -25 ? "critical" : "watch";
    insights.push({
      id: "margin-dropped-mom",
      severity: sev,
      category: "PROFITABILITY",
      title: `Margin dropped ${Math.abs(marginDelta).toFixed(1)}pp — from ${prevMargin.toFixed(1)}% to ${currentMargin.toFixed(1)}%`,
      why: `Previous period margin was ${prevMargin.toFixed(1)}%. This month it fell to ${currentMargin.toFixed(1)}% — a ${Math.abs(marginDelta).toFixed(1)}pp decline.`,
      soWhat: "A sharp margin decline means costs spiked, revenue fell, or both happened simultaneously.",
      action: "Compare this month's cost breakdown to last month's. Find which category drove the spike.",
    });
  }

  // Rule 6: Margin improved > 10pp MoM
  if (prevMargin >= 0 && marginDelta > 10) {
    insights.push({
      id: "margin-improved-mom",
      severity: "healthy",
      category: "PROFITABILITY",
      title: `Margin improved ${marginDelta.toFixed(1)}pp — from ${prevMargin.toFixed(1)}% to ${currentMargin.toFixed(1)}%`,
      why: `Margin expanded from ${prevMargin.toFixed(1)}% to ${currentMargin.toFixed(1)}% — revenue likely grew faster than costs or direct cost reductions were made.`,
      soWhat: "Margin expansion is a strong signal of improving business efficiency and profitability quality.",
      action: "Identify which specific changes drove this and make them permanent.",
    });
  }

  // ── REVENUE RULES (7–11, mutually exclusive based on % change) ──────
  if (revGrowthPct !== null) {
    if (revGrowthPct > 50) {
      // Rule 7
      insights.push({
        id: "revenue-exceptional",
        severity: "healthy",
        category: "GROWTH SIGNAL",
        title: `Exceptional revenue growth — +${revGrowthPct.toFixed(1)}% MoM (+€${fmt(currentRevenue - prevRevenue)})`,
        why: `Revenue jumped from €${fmt(prevRevenue)} to €${fmt(currentRevenue)} — a €${fmt(currentRevenue - prevRevenue)} increase month-over-month.`,
        soWhat: "Growth at this rate signals strong market traction or a major deal/campaign success.",
        action: "Identify what drove this spike. If repeatable, invest to replicate it next month.",
      });
    } else if (revGrowthPct > 10) {
      // Rule 8
      insights.push({
        id: "revenue-strong",
        severity: "healthy",
        category: "GROWTH SIGNAL",
        title: `Strong revenue growth at +${revGrowthPct.toFixed(1)}% MoM`,
        why: `Revenue grew from €${fmt(prevRevenue)} to €${fmt(currentRevenue)} — solid month-over-month momentum.`,
        soWhat: "Consistent double-digit growth compounds quickly and signals a healthy pipeline.",
        action: "Track the acquisition or retention lever driving this and protect it.",
      });
    } else if (revGrowthPct >= -5 && revGrowthPct <= 5) {
      // Rule 9 — flat ±5%
      insights.push({
        id: "revenue-stalled",
        severity: "watch",
        category: "GROWTH SIGNAL",
        title: `Revenue growth stalled — flat at ${revGrowthPct >= 0 ? "+" : ""}${revGrowthPct.toFixed(1)}% MoM`,
        why: `Revenue was €${fmt(prevRevenue)} last month and €${fmt(currentRevenue)} this month — essentially unchanged.`,
        soWhat: "Flat revenue means you are not growing. In most business models, flat is a precursor to decline.",
        action: "Identify your top acquisition or retention lever and activate it this week.",
      });
    } else if (revGrowthPct <= -30) {
      // Rule 11 — severe drop (also triggers anomaly below)
      insights.push({
        id: "revenue-severe-drop",
        severity: "critical",
        category: "GROWTH SIGNAL",
        title: `Severe revenue drop — ${revGrowthPct.toFixed(1)}% MoM (−€${fmt(prevRevenue - currentRevenue)})`,
        why: `Revenue collapsed from €${fmt(prevRevenue)} to €${fmt(currentRevenue)} — a loss of €${fmt(prevRevenue - currentRevenue)} in a single month.`,
        soWhat: "A drop this large can quickly exhaust cash reserves, especially with fixed costs unchanged.",
        action: "Investigate root cause immediately — lost client, failed campaign, or data entry error.",
      });
    } else if (revGrowthPct <= -10) {
      // Rule 10
      insights.push({
        id: "revenue-declining",
        severity: "critical",
        category: "GROWTH SIGNAL",
        title: `Revenue declining — ${revGrowthPct.toFixed(1)}% MoM (−€${fmt(prevRevenue - currentRevenue)})`,
        why: `Revenue fell from €${fmt(prevRevenue)} to €${fmt(currentRevenue)}, a €${fmt(prevRevenue - currentRevenue)} decline.`,
        soWhat: "Revenue decline combined with fixed costs creates a compounding profit problem.",
        action: "Investigate the root cause immediately and assess impact on next month's cash position.",
      });
    }
  }

  // ── COST RULES (12–17) ───────────────────────────────────────────────
  if (ctr !== null) {
    // Rules 12–15: CTR state (mutually exclusive)
    if (ctr < 15) {
      insights.push({
        id: "ctr-very-lean",
        severity: "healthy",
        category: "COST EFFICIENCY",
        title: `Very lean cost structure — ${ctr.toFixed(1)}% cost-to-revenue ratio`,
        why: `Costs of €${fmt(currentCosts)} are only ${ctr.toFixed(1)}% of revenue (€${fmt(currentRevenue)}), indicating exceptional operational leverage.`,
        soWhat: "An extremely lean cost structure maximises profit generated from each euro of revenue.",
        action: "Verify all costs are recorded. If accurate, this efficiency is a significant competitive advantage.",
      });
    } else if (ctr < 40) {
      insights.push({
        id: "ctr-healthy",
        severity: "healthy",
        category: "COST EFFICIENCY",
        title: `Healthy cost structure — ${ctr.toFixed(1)}% cost-to-revenue ratio`,
        why: `Costs of €${fmt(currentCosts)} represent ${ctr.toFixed(1)}% of revenue — a sustainable and well-managed ratio.`,
        soWhat: "Cost efficiency in this range supports strong profitability and operational resilience.",
        action: "Continue monitoring category-level costs for any concentration risks.",
      });
    } else if (ctr < 60) {
      insights.push({
        id: "ctr-watch",
        severity: "watch",
        category: "COST EFFICIENCY",
        title: `Costs consuming ${ctr.toFixed(1)}% of revenue — approaching unsustainable`,
        why: `Costs of €${fmt(currentCosts)} take up ${ctr.toFixed(1)}% of €${fmt(currentRevenue)} revenue, leaving only ${(100 - ctr).toFixed(1)}% as profit.`,
        soWhat: "As the cost ratio climbs toward 60%+, the business becomes increasingly vulnerable to revenue volatility.",
        action: "Review each cost category for efficiency. Target a 10% reduction in the largest discretionary category.",
      });
    } else {
      insights.push({
        id: "ctr-critical",
        severity: "critical",
        category: "COST EFFICIENCY",
        title: `Cost structure unsustainable — ${ctr.toFixed(1)}% cost-to-revenue ratio`,
        why: `Costs of €${fmt(currentCosts)} consume ${ctr.toFixed(1)}% of €${fmt(currentRevenue)} revenue. Only €${fmt(currentProfit)} remains as profit.`,
        soWhat: "A cost ratio above 60% means structural inefficiency that worsens under any revenue pressure.",
        action: "Conduct a full cost audit immediately. Identify all costs that can be reduced, deferred, or eliminated.",
      });
    }
  }

  // Rule 16: Costs grew faster than revenue
  if (
    revGrowthPct !== null && costGrowthPct !== null &&
    costGrowthPct > 0 && costGrowthPct > revGrowthPct
  ) {
    insights.push({
      id: "costs-outpacing-revenue",
      severity: "watch",
      category: "COST EFFICIENCY",
      title: `Costs outpacing revenue — costs +${costGrowthPct.toFixed(1)}% vs revenue +${revGrowthPct.toFixed(1)}% MoM`,
      why: `Costs grew ${costGrowthPct.toFixed(1)}% MoM (€${fmt(prevCosts)} → €${fmt(currentCosts)}) while revenue grew only ${revGrowthPct.toFixed(1)}%.`,
      soWhat: "When costs consistently outgrow revenue, margins compress over time regardless of top-line performance.",
      action: "Find which category is growing fastest and assess whether that growth was planned or unexpected.",
    });
  }

  // Rule 17: No fixed costs
  if (fixedCosts === 0 && currentCosts > 0) {
    insights.push({
      id: "no-fixed-costs",
      severity: "watch",
      category: "COST STRUCTURE",
      title: "No fixed costs recorded — cost model incomplete",
      why: "All costs for this period are tagged as variable. Recurring costs (salaries, rent, subscriptions) are likely missing or miscategorised.",
      soWhat: "Without fixed costs, health score is penalised and forecasting accuracy is significantly reduced.",
      action: "Review recurring monthly expenses and tag them as fixed costs to improve model accuracy.",
    });
  }

  // ── COST CONCENTRATION (18–19) ───────────────────────────────────────
  if (topCategory) {
    if (topCategory.shareOfTotal > 70) {
      insights.push({
        id: "concentration-extreme",
        severity: "critical",
        category: "COST CONCENTRATION",
        title: `Extreme cost concentration — "${topCategory.name}" is ${topCategory.shareOfTotal.toFixed(1)}% of total costs`,
        why: `One category ("${topCategory.name}") accounts for ${topCategory.shareOfTotal.toFixed(1)}% of your €${fmt(currentCosts)} total costs.`,
        soWhat: "A single category dominating over 70% of costs creates extreme fragility — any increase makes the business unprofitable.",
        action: "Verify the categorisation is correct, then review whether this category can be renegotiated, split, or reduced.",
      });
    } else if (topCategory.shareOfTotal > 50) {
      insights.push({
        id: "concentration-high",
        severity: "watch",
        category: "COST CONCENTRATION",
        title: `High cost concentration — "${topCategory.name}" is ${topCategory.shareOfTotal.toFixed(1)}% of total costs`,
        why: `"${topCategory.name}" (€${fmt(topCategory.amount)}) makes up ${topCategory.shareOfTotal.toFixed(1)}% of total costs (€${fmt(currentCosts)}).`,
        soWhat: "Over-reliance on a single cost category reduces flexibility and increases P&L sensitivity.",
        action: "Verify whether the categorisation is accurate. If correct, look for ways to diversify or reduce this category.",
      });
    }
  }

  // ── GROWTH TREND RULES (20–23, require 3+ history entries) ──────────
  if (history.length >= 3) {
    const last3 = history.slice(-3);
    const revSeq = last3.map(h => h.revenue);
    const costSeq = last3.map(h => h.costs);
    const marginSeq = last3.map(h => h.margin);

    const isGrowing = (seq: number[]) => seq.every((v, i) => i === 0 || v > seq[i - 1]);
    const isDeclining = (seq: number[]) => seq.every((v, i) => i === 0 || v < seq[i - 1]);

    // Rule 20: Revenue growing 3+ consecutive months
    if (isGrowing(revSeq) && revSeq[0] > 0) {
      const streakGrowth = safeDiv(revSeq[2] - revSeq[0], revSeq[0]) * 100;
      insights.push({
        id: "revenue-streak",
        severity: "healthy",
        category: "GROWTH TREND",
        title: `Revenue growing for 3+ consecutive months — +${streakGrowth.toFixed(1)}% over the streak`,
        why: `Revenue grew consecutively in each of the past 3 months, reaching €${fmt(currentRevenue)} this period.`,
        soWhat: "Sustained revenue growth is the strongest signal of business momentum and predictability.",
        action: "Double down on whatever acquisition or retention strategy is driving this streak.",
      });
    }

    // Rule 21: Revenue declining 2+ consecutive months
    const last2 = history.slice(-2);
    if (
      last2.length === 2 &&
      isDeclining(last2.map(h => h.revenue)) &&
      last2[0].revenue > 0
    ) {
      insights.push({
        id: "revenue-sustained-decline",
        severity: "critical",
        category: "GROWTH TREND",
        title: "Revenue in sustained decline for 2+ months",
        why: `Revenue has fallen in 2 consecutive periods, from €${fmt(last2[0].revenue)} to €${fmt(currentRevenue)}.`,
        soWhat: "A sustained decline is a structural signal, not a one-month anomaly. It requires strategic intervention.",
        action: "Review customer retention metrics, pipeline health, and pricing strategy immediately.",
      });
    }

    // Rule 22: Costs growing 3+ consecutive months
    if (isGrowing(costSeq) && costSeq[0] > 0) {
      const costStreakGrowth = safeDiv(costSeq[2] - costSeq[0], costSeq[0]) * 100;
      insights.push({
        id: "costs-growing-trend",
        severity: "watch",
        category: "COST TREND",
        title: `Costs on consistent upward trend — +${costStreakGrowth.toFixed(1)}% over last 3 months`,
        why: `Total costs have increased in each of the past 3 months, reaching €${fmt(currentCosts)}.`,
        soWhat: "A consistent cost uptrend accumulates into margin compression even when invisible month-to-month.",
        action: "Audit variable costs line by line. Find and eliminate or cap the categories driving the trend.",
      });
    }

    // Rule 23: Profit margin improving 3+ consecutive months
    if (isGrowing(marginSeq)) {
      insights.push({
        id: "margin-expansion-trend",
        severity: "healthy",
        category: "GROWTH TREND",
        title: `Margin expanding for 3+ consecutive months — now at ${currentMargin.toFixed(1)}%`,
        why: `Profit margin has improved consecutively over the past 3 months, ending at ${currentMargin.toFixed(1)}%.`,
        soWhat: "Sustained margin expansion means the business is becoming structurally more profitable over time.",
        action: "Protect the cost discipline and revenue quality that are driving this trend.",
      });
    }
  }

  // ── FIXED VS VARIABLE RULES (24–25) ─────────────────────────────────
  // Rule 24 already covered by Rule 17 (no fixed costs)
  // Rule 25: Fixed costs > 80% of total
  if (currentCosts > 0 && safeDiv(fixedCosts, currentCosts) > 0.8) {
    const fixedPct = (safeDiv(fixedCosts, currentCosts) * 100).toFixed(1);
    insights.push({
      id: "high-fixed-exposure",
      severity: "watch",
      category: "COST STRUCTURE",
      title: `High fixed cost exposure — ${fixedPct}% of costs are fixed`,
      why: `€${fmt(fixedCosts)} (${fixedPct}%) of your €${fmt(currentCosts)} total costs are fixed and cannot be quickly reduced.`,
      soWhat: "A high fixed cost base is dangerous if revenue drops, as costs cannot be scaled back quickly.",
      action: "Identify which fixed costs could become variable (e.g., move from retainers to project-based engagements).",
    });
  }

  // ── BUSINESS MODEL SPECIFIC (26–29) ─────────────────────────────────

  // Rule 26: SaaS
  if (businessModel === "saas" && currentRevenue > 0) {
    if (currentMargin < 60) {
      insights.push({
        id: "saas-margin-low",
        severity: "watch",
        category: "BUSINESS MODEL",
        title: `SaaS margin below 60% benchmark — currently at ${currentMargin.toFixed(1)}%`,
        why: `SaaS businesses typically target 60%+ gross margins. At ${currentMargin.toFixed(1)}%, you are below this benchmark.`,
        soWhat: "Low SaaS margins often indicate high infrastructure costs, excessive support burden, or underpricing.",
        action: "Audit COGS: infrastructure, customer success, and delivery costs. Look for automation opportunities.",
      });
    }
    if (revGrowthPct !== null && Math.abs(revGrowthPct) <= 5) {
      insights.push({
        id: "saas-mrr-flat",
        severity: "critical",
        category: "BUSINESS MODEL",
        title: `MRR not growing — churn risk signal for SaaS`,
        why: `Monthly Recurring Revenue is flat (${revGrowthPct >= 0 ? "+" : ""}${revGrowthPct.toFixed(1)}% MoM) at €${fmt(currentRevenue)}.`,
        soWhat: "Flat MRR in SaaS typically means churn is offsetting new sales. Left unaddressed, this becomes decline.",
        action: "Analyse new MRR vs churned MRR. Implement a churn reduction initiative immediately.",
      });
    }
  }

  // Rule 27: Agency
  if (businessModel === "agency" && currentRevenue > 0) {
    if (currentMargin < 35) {
      insights.push({
        id: "agency-margin-low",
        severity: "watch",
        category: "BUSINESS MODEL",
        title: `Agency margin below 35% benchmark — currently at ${currentMargin.toFixed(1)}%`,
        why: `Agency businesses typically target 35%+ margins. At ${currentMargin.toFixed(1)}%, you are below industry benchmarks.`,
        soWhat: "Below-benchmark agency margins indicate underpricing, scope creep, or over-staffing.",
        action: "Review project profitability per client. Consider rate increases or efficiency improvements.",
      });
    }
    if (topCategory && topCategory.shareOfTotal > 60) {
      insights.push({
        id: "agency-concentration",
        severity: "watch",
        category: "BUSINESS MODEL",
        title: `Revenue concentration risk — "${topCategory.name}" is ${topCategory.shareOfTotal.toFixed(1)}% of costs`,
        why: `One cost category dominates the agency cost base, indicating potential client or service concentration risk.`,
        soWhat: "High cost concentration in an agency often correlates with single-client dependency.",
        action: "Diversify client base or service lines to reduce cost concentration below 40%.",
      });
    }
  }

  // Rule 28: Freelance
  if (businessModel === "freelance" && currentRevenue > 0 && (ctr ?? 0) > 30) {
    insights.push({
      id: "freelance-high-costs",
      severity: "watch",
      category: "BUSINESS MODEL",
      title: `High cost ratio for freelance — ${(ctr ?? 0).toFixed(1)}% of revenue goes to costs`,
      why: `Freelance businesses typically have low cost structures. At ${(ctr ?? 0).toFixed(1)}%, your costs (€${fmt(currentCosts)}) seem high relative to revenue (€${fmt(currentRevenue)}).`,
      soWhat: "High freelance costs often include non-business expenses or tools that could be reduced.",
      action: "Review whether all recorded costs are genuinely business-related and necessary for revenue generation.",
    });
  }

  // Rule 29: Ecommerce
  if (businessModel === "ecommerce" && currentCosts > 0 && safeDiv(variableCosts, currentCosts) > 0.7) {
    const varPct = (safeDiv(variableCosts, currentCosts) * 100).toFixed(1);
    insights.push({
      id: "ecommerce-variable-exposure",
      severity: "watch",
      category: "BUSINESS MODEL",
      title: `High variable cost exposure in ecommerce — ${varPct}% of costs are variable`,
      why: `Variable costs (€${fmt(variableCosts)}) make up ${varPct}% of total costs (€${fmt(currentCosts)}), indicating COGS or fulfillment dominance.`,
      soWhat: "High variable costs mean margins fluctuate directly with sales volume, reducing predictability.",
      action: "Review COGS and fulfillment efficiency. Look for bulk purchasing, 3PL optimisation, or automation.",
    });
  }

  // ── ANOMALY RULES (30–35) ─────────────────────────────────────────────

  // Rules 30–31: Per-category cost spikes
  categories.forEach(cat => {
    const idSlug = cat.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

    if (cat.avgAmount !== undefined && cat.avgAmount > 0 && cat.amount > cat.avgAmount * 2.5) {
      // Rule 30: > 2.5× 3-month average
      const dev = safeDiv(cat.amount - cat.avgAmount, cat.avgAmount) * 100;
      anomalies.push({
        id: `spike-avg-${idSlug}`,
        type: "cost_spike",
        title: `"${cat.name}" spending +${dev.toFixed(0)}% vs 3-month average — anomaly detected`,
        affectedItem: cat.name,
        currentValue: cat.amount,
        expectedValue: cat.avgAmount,
        deviationPercent: dev,
        why: `"${cat.name}" averaged €${fmt(cat.avgAmount)} over the past 3 months but reached €${fmt(cat.amount)} this period — a ${dev.toFixed(0)}% spike.`,
        soWhat: "Unexpected cost surges erode profit margin and may indicate a billing error, unplanned expense, or uncontrolled scaling.",
        action: `Review the source of the "${cat.name}" increase. If it's a one-off, note it. If recurring, renegotiate or cap it.`,
      });
    } else if (
      cat.prevAmount !== undefined &&
      cat.prevAmount > 0 &&
      cat.amount > cat.prevAmount * 2.0
    ) {
      // Rule 31: > 2× previous month (only if not already flagged by rule 30)
      const dev = safeDiv(cat.amount - cat.prevAmount, cat.prevAmount) * 100;
      anomalies.push({
        id: `spike-prev-${idSlug}`,
        type: "cost_spike",
        title: `"${cat.name}" doubled vs last month — +${dev.toFixed(0)}% increase`,
        affectedItem: cat.name,
        currentValue: cat.amount,
        expectedValue: cat.prevAmount,
        deviationPercent: dev,
        why: `"${cat.name}" was €${fmt(cat.prevAmount)} last month and jumped to €${fmt(cat.amount)} this month — a ${dev.toFixed(0)}% increase.`,
        soWhat: "A doubling of any cost category month-over-month typically indicates an unplanned expense or invoicing anomaly.",
        action: `Check the invoices or entries behind "${cat.name}" for this period. Confirm whether this is recurring or a one-off.`,
      });
    }
  });

  // Rule 32: Revenue drop > 30% from previous month
  if (prevRevenue > 0 && currentRevenue < prevRevenue * 0.7) {
    const drop = safeDiv(prevRevenue - currentRevenue, prevRevenue) * 100;
    anomalies.push({
      id: "revenue-drop-mom",
      type: "revenue_drop",
      title: `Revenue dropped ${drop.toFixed(0)}% month-over-month — outlier detected`,
      affectedItem: "Revenue",
      currentValue: currentRevenue,
      expectedValue: prevRevenue,
      deviationPercent: -drop,
      why: `Revenue fell from €${fmt(prevRevenue)} to €${fmt(currentRevenue)} — a €${fmt(prevRevenue - currentRevenue)} decline in a single month.`,
      soWhat: "A drop this sharp is statistically unusual. Fixed costs remain constant, so profit absorbs the full impact.",
      action: "Determine whether this is lost clients, a billing issue, seasonal factors, or a data entry error.",
    });
  }

  // Rule 33: Revenue > 30% below monthly average
  if (input.avgMonthlyRevenue > 0 && currentRevenue < input.avgMonthlyRevenue * 0.7) {
    const alreadyFlagged = anomalies.some(a => a.type === "revenue_drop");
    if (!alreadyFlagged) {
      const drop = safeDiv(input.avgMonthlyRevenue - currentRevenue, input.avgMonthlyRevenue) * 100;
      anomalies.push({
        id: "revenue-drop-vs-avg",
        type: "revenue_drop",
        title: `Revenue ${drop.toFixed(0)}% below monthly average — outlier detected`,
        affectedItem: "Revenue",
        currentValue: currentRevenue,
        expectedValue: input.avgMonthlyRevenue,
        deviationPercent: -drop,
        why: `Current revenue of €${fmt(currentRevenue)} is ${drop.toFixed(0)}% below the monthly average of €${fmt(input.avgMonthlyRevenue)}.`,
        soWhat: "Revenue significantly below average impacts cash flow and can trigger missed payments or delayed investments.",
        action: "Review whether this is a seasonal pattern or requires immediate pipeline action.",
      });
    }
  }

  // Rule 34: Costs grew > 20% while revenue flat or declining
  if (
    costGrowthPct !== null && costGrowthPct > 20 &&
    revGrowthPct !== null && revGrowthPct <= 5
  ) {
    anomalies.push({
      id: "broken-trend-costs",
      type: "broken_trend",
      title: `Costs grew ${costGrowthPct.toFixed(0)}% while revenue was flat/declining — broken trend`,
      affectedItem: "Cost Structure",
      currentValue: currentCosts,
      expectedValue: prevCosts,
      deviationPercent: costGrowthPct,
      why: `Costs jumped ${costGrowthPct.toFixed(1)}% (€${fmt(prevCosts)} → €${fmt(currentCosts)}) while revenue ${revGrowthPct >= 0 ? "grew only" : "fell"} ${Math.abs(revGrowthPct).toFixed(1)}%.`,
      soWhat: "When costs diverge from revenue in this direction, the gap directly compresses profit margin.",
      action: "Identify the cost categories that grew and determine whether the growth was planned or unexpected.",
    });
  }

  // Rule 35: Margin dropped > 20pp → margin_collapse anomaly
  if (prevMargin > 0 && marginDelta < -20) {
    anomalies.push({
      id: "margin-collapse",
      type: "margin_collapse",
      title: `Margin collapsed ${Math.abs(marginDelta).toFixed(1)}pp — from ${prevMargin.toFixed(1)}% to ${currentMargin.toFixed(1)}%`,
      affectedItem: "Profit Margin",
      currentValue: currentMargin,
      expectedValue: prevMargin,
      deviationPercent: marginDelta,
      why: `Profit margin dropped from ${prevMargin.toFixed(1)}% to ${currentMargin.toFixed(1)}% — a ${Math.abs(marginDelta).toFixed(1)}pp collapse in one month.`,
      soWhat: "A margin collapse this severe is a structural alert. It indicates a revenue problem, a cost explosion, or both.",
      action: "Immediately compare revenue and cost changes vs last month. Find the primary driver and address it.",
    });
  }

  // ── OPTIMIZATION RULES (36–42) ────────────────────────────────────────

  // Rule 36: Largest category > 50%
  if (topCategory && topCategory.shareOfTotal > 50) {
    const saving20 = Math.round(topCategory.amount * 0.2);
    optimizations.push({
      id: "opt-top-category",
      type: "cut_cost",
      title: `Review "${topCategory.name}" — your largest cost at ${topCategory.shareOfTotal.toFixed(1)}% of total`,
      estimatedImpact: `Reducing by 20% would save €${fmt(saving20)}/month`,
      why: `"${topCategory.name}" (€${fmt(topCategory.amount)}) dominates the cost base at ${topCategory.shareOfTotal.toFixed(1)}%. Even small reductions have outsized impact on margin.`,
      action: `Audit every line item within "${topCategory.name}". Look for renegotiation, underused services, or consolidation.`,
      priority: topCategory.shareOfTotal > 70 ? "high" : "medium",
    });
  }

  // Rule 37: No fixed costs → reallocate
  if (fixedCosts === 0 && currentCosts > 0) {
    optimizations.push({
      id: "opt-classify-fixed",
      type: "reallocate",
      title: "Classify recurring costs as fixed to improve model accuracy",
      estimatedImpact: "Improves health score by ~20 points and unlocks better forecasting",
      why: "All costs are tagged as variable. Recurring costs like salaries, rent, and subscriptions should be fixed for accurate modelling.",
      action: "Identify monthly recurring costs and re-tag them as fixed in the cost library.",
      priority: "medium",
    });
  }

  // Rule 38: Margin < 30% → cost audit
  if (currentRevenue > 0 && currentMargin < 30 && currentMargin >= 0) {
    const tenPctSaving = Math.round(currentCosts * 0.1);
    optimizations.push({
      id: "opt-low-margin-audit",
      type: "cut_cost",
      title: `Conduct a full cost audit — margin at ${currentMargin.toFixed(1)}% needs improvement`,
      estimatedImpact: `Each 10% cost reduction adds €${fmt(tenPctSaving)} to profit`,
      why: `At ${currentMargin.toFixed(1)}% margin, you retain less than 30 cents of every euro earned. A structured audit can identify quick wins.`,
      action: "Go line by line through all costs and categorise as: essential, reducible, or deferrable.",
      priority: currentMargin < 15 ? "high" : "medium",
    });
  }

  // Rule 39: Revenue flat 2+ months → grow revenue
  if (history.length >= 2) {
    const last2h = history.slice(-2);
    const bothFlat = last2h.length === 2 && last2h.every((h, i) => {
      if (i === 0) return true;
      const chg = Math.abs(safeDiv(h.revenue - last2h[i - 1].revenue, last2h[i - 1].revenue)) * 100;
      return chg <= 5;
    });
    if (bothFlat && currentRevenue > 0) {
      const tenPct = Math.round(currentRevenue * 0.1);
      optimizations.push({
        id: "opt-revenue-flat",
        type: "grow_revenue",
        title: "Revenue has been flat — activate growth lever now",
        estimatedImpact: `10% revenue growth = €${fmt(tenPct)} additional revenue/month`,
        why: `Revenue has been flat for 2+ months around €${fmt(currentRevenue)}, indicating a stalled pipeline or saturated channels.`,
        action: "Identify your top acquisition lever (referrals, outbound, product-led growth). Run one focused experiment this week.",
        priority: "high",
      });
    }
  }

  // Rule 40: Very few categories → revenue concentration risk
  if (categories.length <= 2 && currentRevenue > 0) {
    optimizations.push({
      id: "opt-revenue-diversification",
      type: "reduce_risk",
      title: "Revenue concentration risk — diversify income sources",
      estimatedImpact: "Reduces P&L volatility and improves business resilience",
      why: "A very limited number of cost categories suggests a simple business model that may rely on 1–2 revenue sources.",
      action: "Identify 1–2 adjacent revenue streams or client types that could diversify your income base.",
      priority: "low",
    });
  }

  // Rule 41: Costs growing faster than revenue → reallocate
  if (
    revGrowthPct !== null && costGrowthPct !== null &&
    costGrowthPct > 0 && costGrowthPct > revGrowthPct
  ) {
    const marginAtRisk = Math.round(
      currentRevenue * Math.abs(costGrowthPct - revGrowthPct) / 100
    );
    optimizations.push({
      id: "opt-cost-outpacing",
      type: "reallocate",
      title: "Costs growing faster than revenue — review budget allocation",
      estimatedImpact: `Reversing cost growth could protect €${fmt(marginAtRisk)}+ in margin`,
      why: `Costs grew ${costGrowthPct.toFixed(1)}% while revenue grew ${revGrowthPct.toFixed(1)}%, creating a widening gap that compresses margins.`,
      action: "Reallocate from the fastest-growing cost category to revenue-generating activities (sales, marketing, delivery).",
      priority: "high",
    });
  }

  // Rule 42: Variable costs > 80% → reduce risk
  if (currentCosts > 0 && safeDiv(variableCosts, currentCosts) > 0.8) {
    const varPct = (safeDiv(variableCosts, currentCosts) * 100).toFixed(1);
    optimizations.push({
      id: "opt-high-variable",
      type: "reduce_risk",
      title: `High variable cost ratio (${varPct}%) — improve cash flow predictability`,
      estimatedImpact: "Better predictability for cash flow planning and forecasting",
      why: `${varPct}% of your costs are variable, making monthly expenses unpredictable and budget planning difficult.`,
      action: "Consider converting some recurring variable costs to fixed contracts for better predictability.",
      priority: "medium",
    });
  }

  // ── SORT ────────────────────────────────────────────────────────────
  const sevOrder: Record<RuleEngineInsight["severity"], number> = { critical: 0, watch: 1, healthy: 2 };
  insights.sort((a, b) => sevOrder[a.severity] - sevOrder[b.severity]);

  const priOrder: Record<RuleEngineOptimization["priority"], number> = { high: 0, medium: 1, low: 2 };
  optimizations.sort((a, b) => priOrder[a.priority] - priOrder[b.priority]);

  // ── BUSINESS SUMMARY ─────────────────────────────────────────────────
  const hasCritical = insights.some(i => i.severity === "critical") || anomalies.length > 0;
  const hasWatch = insights.some(i => i.severity === "watch");

  const overallHealth: BusinessSummary["overallHealth"] =
    hasCritical || currentMargin < 10 ? "at_risk" :
    hasWatch || currentMargin < 20 ? "developing" :
    "healthy";

  const firstCritical = insights.find(i => i.severity === "critical");
  const firstWatch = insights.find(i => i.severity === "watch");
  const firstHealthy = insights.find(i => i.severity === "healthy");
  const oneLiner =
    firstCritical?.title ??
    firstWatch?.title ??
    firstHealthy?.title ??
    "Add more periods of data to unlock deeper financial analysis.";

  const highlights = insights.filter(i => i.severity === "healthy").slice(0, 5).map(i => i.title);
  const watchItems = insights.filter(i => i.severity !== "healthy").slice(0, 3).map(i => i.title);

  const summary: BusinessSummary = { overallHealth, oneLiner, highlights, watchItems };

  return { insights, anomalies, optimizations, summary };
}
