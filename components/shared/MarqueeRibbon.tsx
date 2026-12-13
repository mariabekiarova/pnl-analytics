"use client";

const CHIPS = [
  "Revenue Intelligence",
  "Profit Clarity",
  "Smart Cost Tracking",
  "Scenario Planning",
  "Variance Analysis",
  "Cash Flow Visibility",
  "Budget vs Actual",
  "Margin Diagnostics",
  "Forecast Confidence",
  "AI Financial Insights",
  "Operational Alerts",
  "Faster Monthly Close",
];

export default function MarqueeRibbon() {
  // Duplicate for seamless infinite loop — animation translates -50%
  const track = [...CHIPS, ...CHIPS];

  return (
    <div className="marquee-ribbon" aria-hidden="true" role="presentation">
      <div className="marquee-track">
        {track.map((label, i) => (
          <span key={i} className="marquee-chip">
            <span className="marquee-pip" />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
