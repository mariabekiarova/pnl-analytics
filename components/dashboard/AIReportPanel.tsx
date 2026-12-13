"use client";

import { useCallback, useMemo, useState } from "react";
import { ClipboardList, Download, RefreshCw, Sparkles, WandSparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { CategoryBreakdownItem, Cost, PeriodSnapshot, Revenue } from "../../types/finance";

type ReportResult = {
  executiveSummary: string;
  highlights: string[];
  riskAssessment: string;
  recommendations: string[];
  outlook: string;
};

type Props = {
  currentSnapshot: PeriodSnapshot;
  previousMonthSnapshot: PeriodSnapshot;
  categoryBreakdown: CategoryBreakdownItem[];
  effectiveCosts: Cost[];
  revenues: Revenue[];
  selectedPeriodLabel: string;
  selectedYear: number;
  formatCurrency: (v: number) => string;
};

function buildTxt(result: ReportResult, period: string): string {
  return [
    `P&L ACTION BRIEF - ${period}`,
    "=".repeat(48),
    "",
    "EXECUTIVE SUMMARY",
    result.executiveSummary,
    "",
    "KEY SIGNALS",
    ...result.highlights.map((highlight, index) => `${index + 1}. ${highlight}`),
    "",
    "RISK ASSESSMENT",
    result.riskAssessment,
    "",
    "RECOMMENDED ACTIONS",
    ...result.recommendations.map((recommendation, index) => `${index + 1}. ${recommendation}`),
    "",
    "OUTLOOK",
    result.outlook,
  ].join("\n");
}

export default function AIReportPanel({
  currentSnapshot,
  previousMonthSnapshot,
  categoryBreakdown,
  effectiveCosts,
  revenues,
  selectedPeriodLabel,
  selectedYear,
  formatCurrency,
}: Props) {
  const [result, setResult] = useState<ReportResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const priorityActions = useMemo(() => result?.recommendations.slice(0, 3) ?? [], [result]);

  const generate = useCallback(async () => {
    setLoading(true);
    setError("");

    const financialData = {
      period: selectedPeriodLabel,
      year: selectedYear,
      revenue: currentSnapshot.revenue,
      totalCosts: currentSnapshot.totalCosts,
      profit: currentSnapshot.profit,
      profitMargin: currentSnapshot.profitMargin,
      fixedCosts: currentSnapshot.fixedCosts,
      variableCosts: currentSnapshot.variableCosts,
      costToRevenueRatio: currentSnapshot.costToRevenueRatio,
      prevRevenue: previousMonthSnapshot.revenue,
      prevProfit: previousMonthSnapshot.profit,
      categoryBreakdown: categoryBreakdown.map((category) => ({
        category: category.categoryName,
        total: formatCurrency(category.total),
        pct: `${category.percentage.toFixed(1)}%`,
      })),
      topCosts: effectiveCosts
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 15)
        .map((cost) => ({
          name: cost.name,
          amount: formatCurrency(cost.amount),
          type: cost.is_fixed ? "fixed" : "variable",
        })),
      totalRevenueMonths: revenues.length,
    };

    try {
      const response = await fetch("/api/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ financialData }),
      });

      if (!response.ok) throw new Error(`API error: ${response.status}`);

      const data = (await response.json()) as { result?: string };
      setResult(JSON.parse(data.result ?? "{}") as ReportResult);
    } catch (issue) {
      setError("The AI brief could not be generated. Check the API key or try again.");
      console.error(issue);
    } finally {
      setLoading(false);
    }
  }, [categoryBreakdown, currentSnapshot, effectiveCosts, formatCurrency, previousMonthSnapshot, revenues, selectedPeriodLabel, selectedYear]);

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(buildTxt(result, selectedPeriodLabel));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([buildTxt(result, selectedPeriodLabel)], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `pnl-action-brief-${selectedPeriodLabel.replace(/\s/g, "-")}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="panel">
      <div className="section-head">
        <div>
          <h3 className="section-title">AI Action Brief</h3>
          <p className="section-text">Turn {selectedPeriodLabel} into a concise operating read with actions, risks, and outlook.</p>
        </div>
        <Button type="button" size="sm" onClick={() => void generate()} disabled={loading}>
          {loading ? <RefreshCw className="size-4 animate-spin" /> : <WandSparkles className="size-4" />}
          {result ? "Refresh brief" : "Generate brief"}
        </Button>
      </div>

      {error ? (
        <div className="empty-state" style={{ borderStyle: "solid", borderColor: "var(--danger-border)", background: "var(--danger-soft)" }}>
          <h4 className="empty-title" style={{ color: "var(--danger)" }}>Brief unavailable</h4>
          <p className="empty-text">{error}</p>
        </div>
      ) : null}

      {!result && !loading && !error ? (
        <div className="empty-state">
          <h4 className="empty-title">Generate an action-oriented brief</h4>
          <p className="empty-text">
            This keeps the existing AI report logic, but packages it as an operating brief with clearer priorities.
          </p>
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-3">
          {[100, 82, 72, 90, 76].map((width, index) => (
            <div
              key={index}
              style={{
                height: "18px",
                width: `${width}%`,
                borderRadius: "999px",
                background: "var(--bg-soft)",
                animation: "pulse 1.3s ease-in-out infinite",
              }}
            />
          ))}
        </div>
      ) : null}

      {result ? (
        <>
          <div className="mb-5 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="ai-report-block">
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="size-4 text-[var(--accent)]" />
                <h4 style={{ margin: 0 }}>Executive read</h4>
              </div>
              <p style={{ margin: 0, lineHeight: 1.75, color: "var(--text-secondary)" }}>{result.executiveSummary}</p>
            </div>

            <div className="ai-report-block">
              <div className="mb-3 flex items-center gap-2">
                <ClipboardList className="size-4 text-[var(--accent)]" />
                <h4 style={{ margin: 0 }}>Top actions</h4>
              </div>
              <div className="grid gap-3">
                {priorityActions.map((action, index) => (
                  <div key={index} className="content-card">
                    <Badge variant="outline" className="mb-2 bg-[var(--accent-soft)] text-[var(--accent)]">
                      Priority {index + 1}
                    </Badge>
                    <p style={{ margin: 0, color: "var(--text-secondary)", lineHeight: 1.6 }}>{action}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="ai-report-block" style={{ borderLeft: "4px solid var(--info)" }}>
              <h4>Key signals</h4>
              <ul style={{ margin: 0, paddingLeft: "18px", display: "grid", gap: "8px" }}>
                {result.highlights.map((highlight, index) => (
                  <li key={index} style={{ color: "var(--text-secondary)", lineHeight: 1.6 }}>{highlight}</li>
                ))}
              </ul>
            </div>

            <div className="ai-report-block" style={{ borderLeft: "4px solid var(--warning)" }}>
              <h4>Risk watch</h4>
              <p style={{ margin: 0, lineHeight: 1.7, color: "var(--text-secondary)" }}>{result.riskAssessment}</p>
            </div>

            <div className="ai-report-block" style={{ borderLeft: "4px solid var(--success)" }}>
              <h4>Outlook</h4>
              <p style={{ margin: 0, lineHeight: 1.7, color: "var(--text-secondary)" }}>{result.outlook}</p>
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", marginTop: "18px", flexWrap: "wrap" }}>
            <Button type="button" onClick={() => void handleCopy()}>
              <ClipboardList className="size-4" />
              {copied ? "Copied" : "Copy brief"}
            </Button>
            <Button type="button" variant="outline" onClick={handleDownload}>
              <Download className="size-4" />
              Download text
            </Button>
          </div>
        </>
      ) : null}
    </div>
  );
}
