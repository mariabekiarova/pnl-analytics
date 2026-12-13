import type { CSSProperties } from "react";
import type { PeriodSnapshot } from "../../types/finance";

type Props = {
  selectedYear: number;
  yearlySnapshots: PeriodSnapshot[];
  previousYearlySnapshots: PeriodSnapshot[];
  formatCurrency: (value: number) => string;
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

function deltaColor(delta: number, higherIsBetter: boolean): string {
  if (delta === 0) return "#64748b";
  if (higherIsBetter) return delta > 0 ? "#16a34a" : "#be123c";
  return delta < 0 ? "#16a34a" : "#be123c";
}

function pctChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export default function YearComparisonPanel({
  selectedYear,
  yearlySnapshots,
  previousYearlySnapshots,
  formatCurrency,
}: Props) {
  const current = sumSnapshots(yearlySnapshots);
  const previous = sumSnapshots(previousYearlySnapshots);

  const hasPreviousData =
    previous.revenue > 0 || previous.totalCosts > 0;

  return (
    <div className="panel">
      <div className="section-head">
        <div>
          <h3 className="section-title">Year-over-Year Comparison</h3>
          <p className="section-text">
            Full-year totals: {selectedYear} vs {selectedYear - 1}.
          </p>
        </div>
      </div>

      {!hasPreviousData ? (
        <div className="empty-state">
          <h4 className="empty-title">No {selectedYear - 1} data yet</h4>
          <p className="empty-text">
            Add revenue or costs for {selectedYear - 1} to unlock year-over-year comparison.
          </p>
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
            <thead>
              <tr>
                <th style={thStyle}>Metric</th>
                <th style={{ ...thStyle, textAlign: "right" }}>{selectedYear}</th>
                <th style={{ ...thStyle, textAlign: "right" }}>{selectedYear - 1}</th>
                <th style={{ ...thStyle, textAlign: "right" }}>Change</th>
                <th style={{ ...thStyle, textAlign: "right" }}>%</th>
              </tr>
            </thead>
            <tbody>
              <YoYRow
                label="Total Revenue"
                current={formatCurrency(current.revenue)}
                previous={formatCurrency(previous.revenue)}
                delta={current.revenue - previous.revenue}
                pct={pctChange(current.revenue, previous.revenue)}
                higherIsBetter
                formatCurrency={formatCurrency}
              />
              <YoYRow
                label="Total Costs"
                current={formatCurrency(current.totalCosts)}
                previous={formatCurrency(previous.totalCosts)}
                delta={current.totalCosts - previous.totalCosts}
                pct={pctChange(current.totalCosts, previous.totalCosts)}
                higherIsBetter={false}
                formatCurrency={formatCurrency}
              />
              <YoYRow
                label="Total Profit"
                current={formatCurrency(current.profit)}
                previous={formatCurrency(previous.profit)}
                delta={current.profit - previous.profit}
                pct={pctChange(current.profit, previous.profit)}
                higherIsBetter
                formatCurrency={formatCurrency}
              />
              <YoYRow
                label="Avg. Margin"
                current={current.avgMargin !== null ? `${current.avgMargin.toFixed(1)}%` : "—"}
                previous={previous.avgMargin !== null ? `${previous.avgMargin.toFixed(1)}%` : "—"}
                delta={
                  current.avgMargin !== null && previous.avgMargin !== null
                    ? current.avgMargin - previous.avgMargin
                    : null
                }
                pct={null}
                higherIsBetter
                isMargin
                formatCurrency={formatCurrency}
              />
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const thStyle: CSSProperties = {
  textAlign: "left",
  padding: "8px 12px",
  color: "#64748b",
  fontWeight: 700,
  borderBottom: "2px solid #e7eaf1",
};

function YoYRow({
  label,
  current,
  previous,
  delta,
  pct,
  higherIsBetter,
  isMargin = false,
  formatCurrency,
}: {
  label: string;
  current: string;
  previous: string;
  delta: number | null;
  pct: number | null;
  higherIsBetter: boolean;
  isMargin?: boolean;
  formatCurrency: (v: number) => string;
}) {
  const color = delta !== null ? deltaColor(delta, higherIsBetter) : "#64748b";
  const changeStr =
    delta === null
      ? "—"
      : isMargin
      ? `${sign(delta)}${delta.toFixed(1)}%`
      : `${sign(delta)}${formatCurrency(delta)}`;
  const pctStr =
    pct !== null ? `${sign(pct)}${pct.toFixed(1)}%` : "—";

  return (
    <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
      <td style={{ padding: "12px 12px", fontWeight: 700, color: "#0f172a" }}>
        {label}
      </td>
      <td style={{ padding: "12px 12px", textAlign: "right", fontWeight: 900, color: "#0f172a" }}>
        {current}
      </td>
      <td style={{ padding: "12px 12px", textAlign: "right", color: "#64748b", fontWeight: 700 }}>
        {previous}
      </td>
      <td style={{ padding: "12px 12px", textAlign: "right", fontWeight: 900, color }}>
        {changeStr}
      </td>
      <td style={{ padding: "12px 12px", textAlign: "right", fontWeight: 700, color }}>
        {pctStr}
      </td>
    </tr>
  );
}
