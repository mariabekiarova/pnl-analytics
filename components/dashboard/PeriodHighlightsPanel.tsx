import type { EngineInsight } from "../../types/finance";

type Snapshot = {
  revenue: number;
  totalCosts: number;
  profit: number;
  profitMargin: number | null;
  costToRevenueRatio: number | null;
};

type Props = {
  selectedPeriodLabel: string;
  currentSnapshot: Snapshot;
  previousMonthSnapshot: Snapshot;
  engineInsights: EngineInsight[];
  formatCurrency: (v: number) => string;
};

function sign(v: number): string {
  return v > 0 ? "+" : "";
}

function severityBadgeClass(severity: EngineInsight["severity"]): string {
  if (severity === "critical") return "badge-critical";
  if (severity === "warning") return "badge-warning-insight";
  return "badge-healthy";
}

function severityLabel(severity: EngineInsight["severity"]): string {
  if (severity === "critical") return "🔴 Critical";
  if (severity === "warning") return "🟡 Watch";
  return "🟢 Healthy";
}

export default function PeriodHighlightsPanel({
  selectedPeriodLabel,
  currentSnapshot,
  previousMonthSnapshot,
  engineInsights,
  formatCurrency,
}: Props) {
  const revChange = currentSnapshot.revenue - previousMonthSnapshot.revenue;
  const revPct =
    previousMonthSnapshot.revenue > 0
      ? (revChange / Math.abs(previousMonthSnapshot.revenue)) * 100
      : null;

  type Bullet = { text: string; color: string };
  const bullets: Bullet[] = [];

  // Bullet 1 — Revenue MoM change
  if (revPct !== null) {
    const isUp = revChange >= 0;
    const absChange = formatCurrency(Math.abs(revChange));
    bullets.push({
      text: isUp
        ? `Revenue up +${revPct.toFixed(1)}% vs last month (${absChange} increase)`
        : `Revenue down ${Math.abs(revPct).toFixed(1)}% vs last month (${absChange} decrease)`,
      color: isUp ? "#16a34a" : "#be123c",
    });
  } else if (currentSnapshot.revenue > 0) {
    bullets.push({
      text: `Revenue: ${formatCurrency(currentSnapshot.revenue)} this period`,
      color: "#2563eb",
    });
  }

  // Bullet 2 — Cost efficiency: <10% very lean, 10–25% lean, 25–50% moderate, >50% high
  if (currentSnapshot.costToRevenueRatio !== null) {
    const ratio = currentSnapshot.costToRevenueRatio;
    const label =
      ratio < 10
        ? "very lean"
        : ratio < 25
        ? "lean"
        : ratio < 50
        ? "moderate"
        : "high";
    bullets.push({
      text: `Costs are ${ratio.toFixed(1)}% of revenue — ${label}`,
      color: ratio < 50 ? "#16a34a" : "#d97706",
    });
  }

  // Bullet 3 — Margin quality: >80% exceptional, 60–80% strong, 30–60% healthy, <30% at risk
  if (currentSnapshot.profitMargin !== null) {
    const margin = currentSnapshot.profitMargin;
    const quality =
      margin > 80
        ? "exceptional"
        : margin >= 60
        ? "strong"
        : margin >= 30
        ? "healthy"
        : "at risk";
    bullets.push({
      text: `Profit margin ${margin.toFixed(1)}% — ${quality}`,
      color:
        margin >= 30 ? "#16a34a" : margin >= 10 ? "#d97706" : "#be123c",
    });
  }

  const topInsight =
    engineInsights.find((i) => i.severity === "critical") ??
    engineInsights.find((i) => i.severity === "warning") ??
    engineInsights[0] ??
    null;

  const hasContent = bullets.length > 0 || topInsight !== null;

  return (
    <div className="panel">
      <p className="eyebrow">Period Highlights</p>
      <h3
        className="section-title"
        style={{ marginTop: "10px", marginBottom: "16px" }}
      >
        {selectedPeriodLabel}
      </h3>

      {!hasContent && (
        <p className="muted">
          Add revenue or costs for {selectedPeriodLabel} to see period highlights.
        </p>
      )}

      {bullets.length > 0 && (
        <div style={{ display: "grid", gap: "10px", marginBottom: "18px" }}>
          {bullets.map((bullet, i) => (
            <div
              key={i}
              style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}
            >
              <span
                style={{
                  width: "7px",
                  height: "7px",
                  borderRadius: "50%",
                  background: bullet.color,
                  flexShrink: 0,
                  marginTop: "6px",
                }}
              />
              <p style={{ margin: 0, fontSize: "15px", lineHeight: 1.6 }}>
                {bullet.text}
              </p>
            </div>
          ))}
        </div>
      )}

      {topInsight && (
        <div className={`tip-card insight-${topInsight.severity}`}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "8px",
            }}
          >
            <span
              className={`status-badge ${severityBadgeClass(topInsight.severity)}`}
            >
              {severityLabel(topInsight.severity)}
            </span>
          </div>
          <strong style={{ display: "block", marginBottom: "6px", fontSize: "15px" }}>
            {topInsight.title}
          </strong>
          <p className="muted" style={{ margin: 0, fontSize: "14px" }}>
            {topInsight.description}
          </p>
        </div>
      )}
    </div>
  );
}
