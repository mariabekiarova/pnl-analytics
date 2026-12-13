import type { PeriodSnapshot } from "../../types/finance";

type Props = {
  selectedYear: number;
  yearlySnapshots: PeriodSnapshot[];
  previousYearlySnapshots: PeriodSnapshot[];
  formatCurrency: (v: number) => string;
};

function sumSnapshots(snapshots: PeriodSnapshot[]) {
  const revenue = snapshots.reduce((s, r) => s + r.revenue, 0);
  const totalCosts = snapshots.reduce((s, r) => s + r.totalCosts, 0);
  const profit = revenue - totalCosts;
  const monthsWithRevenue = snapshots.filter((r) => r.revenue > 0).length;
  const avgMargin =
    monthsWithRevenue > 0
      ? snapshots
          .filter((r) => r.revenue > 0)
          .reduce((s, r) => s + (r.profitMargin ?? 0), 0) / monthsWithRevenue
      : null;
  return { revenue, totalCosts, profit, avgMargin };
}

function sign(v: number): string {
  return v > 0 ? "+" : "";
}

export default function YearSummaryNarrative({
  selectedYear,
  yearlySnapshots,
  previousYearlySnapshots,
  formatCurrency,
}: Props) {
  const current = sumSnapshots(yearlySnapshots);
  const previous = sumSnapshots(previousYearlySnapshots);

  const hasCurrent = current.revenue > 0 || current.totalCosts > 0;
  if (!hasCurrent) return null;

  const sentences: string[] = [];

  // Revenue vs prior year
  if (previous.revenue > 0) {
    const pct = ((current.revenue - previous.revenue) / Math.abs(previous.revenue)) * 100;
    if (pct > 0) {
      sentences.push(
        `Revenue is up ${sign(pct)}${pct.toFixed(1)}% year-over-year, growing from ${formatCurrency(previous.revenue)} to ${formatCurrency(current.revenue)}.`
      );
    } else if (pct < 0) {
      sentences.push(
        `Revenue is down ${Math.abs(pct).toFixed(1)}% year-over-year, falling from ${formatCurrency(previous.revenue)} to ${formatCurrency(current.revenue)}.`
      );
    } else {
      sentences.push(
        `Revenue is flat year-over-year at ${formatCurrency(current.revenue)}.`
      );
    }
  } else if (current.revenue > 0) {
    sentences.push(
      `${selectedYear} records ${formatCurrency(current.revenue)} in total revenue with no prior year to compare.`
    );
  }

  // Margin quality
  if (current.avgMargin !== null && current.avgMargin > 80) {
    sentences.push(
      `Profit margins remain exceptional at ${current.avgMargin.toFixed(1)}%, well above the 80% benchmark.`
    );
  } else if (current.avgMargin !== null && current.avgMargin > 0) {
    sentences.push(
      `Average profit margin for ${selectedYear} is ${current.avgMargin.toFixed(1)}%.`
    );
  }

  // Cost efficiency
  if (current.revenue > 0) {
    const costPct = (current.totalCosts / current.revenue) * 100;
    if (costPct < 15) {
      sentences.push(
        `The business is running lean with costs at just ${costPct.toFixed(1)}% of revenue — well below the 15% lean threshold.`
      );
    } else if (sentences.length < 3) {
      sentences.push(
        `Total costs represent ${costPct.toFixed(1)}% of revenue for the year.`
      );
    }
  }

  // Net profit close-out if still short
  if (sentences.length < 3) {
    const direction = current.profit >= 0 ? "generated a net profit" : "incurred a net loss";
    sentences.push(
      `The business ${direction} of ${formatCurrency(Math.abs(current.profit))} for ${selectedYear}.`
    );
  }

  return (
    <div
      style={{
        background: "#f8fafc",
        border: "1px solid #e7eaf1",
        borderRadius: "16px",
        padding: "20px 24px",
        marginTop: "0",
      }}
    >
      <p
        style={{
          margin: 0,
          fontSize: "15px",
          lineHeight: 1.8,
          color: "#475569",
          fontStyle: "italic",
        }}
      >
        {sentences.join(" ")}
      </p>
    </div>
  );
}
