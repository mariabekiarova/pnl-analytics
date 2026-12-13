"use client";

import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { BusinessDNAResult, DNADimension } from "../../hooks/useBusinessDNA";

type Props = {
  dna: BusinessDNAResult;
};

function DimensionRow({ dim }: { dim: DNADimension }) {
  return (
    <div style={{ display: "grid", gap: "6px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontWeight: 800, fontSize: "14px" }}>{dim.name}</span>
          <span
            style={{
              fontSize: "10px",
              fontWeight: 800,
              padding: "2px 7px",
              borderRadius: "999px",
              background: dim.label === "Healthy" ? "#f0fdf4" : dim.label === "Watch" ? "#fffbeb" : "#fff1f2",
              color: dim.color,
            }}
          >
            {dim.label}
          </span>
        </div>
        <span style={{ fontWeight: 900, fontSize: "14px", color: dim.color }}>{dim.score}/100</span>
      </div>

      {/* Score bar */}
      <div style={{ height: "6px", background: "#f1f5f9", borderRadius: "999px", overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            width: `${dim.score}%`,
            background: dim.color,
            borderRadius: "999px",
            transition: "width 0.6s ease",
          }}
        />
      </div>

      <p style={{ margin: 0, fontSize: "12px", color: "#64748b", lineHeight: 1.45 }}>{dim.diagnosis}</p>
    </div>
  );
}

type RadarTooltipProps = {
  active?: boolean;
  payload?: { value?: number; payload?: { name?: string } }[];
};

function RadarTooltipContent({ active, payload }: RadarTooltipProps) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  return (
    <div style={{ background: "white", border: "1px solid #e7eaf1", borderRadius: "10px", padding: "10px 14px" }}>
      <strong style={{ fontSize: "13px" }}>{entry.payload?.name}</strong>
      <p style={{ margin: "4px 0 0", fontWeight: 900, color: "#0f172a" }}>{entry.value}/100</p>
    </div>
  );
}

export default function BusinessDNAPanel({ dna }: Props) {
  const radarData = dna.dimensions.map((d) => ({ name: d.name, score: d.score }));

  const overallColor =
    dna.overallScore >= 70 ? "#16a34a" : dna.overallScore >= 40 ? "#d97706" : "#be123c";
  const overallLabel =
    dna.overallScore >= 70 ? "Healthy" : dna.overallScore >= 40 ? "Developing" : "At Risk";

  return (
    <div className="panel">
      <div className="section-head">
        <div>
          <h3 className="section-title">Business Health DNA</h3>
          <p className="section-text">5-dimension breakdown of your business health.</p>
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ margin: 0, fontSize: "32px", fontWeight: 900, color: overallColor }}>{dna.overallScore}</p>
          <span
            style={{
              fontSize: "12px",
              fontWeight: 800,
              padding: "3px 10px",
              borderRadius: "999px",
              background: dna.overallScore >= 70 ? "#f0fdf4" : dna.overallScore >= 40 ? "#fffbeb" : "#fff1f2",
              color: overallColor,
            }}
          >
            {overallLabel}
          </span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", alignItems: "start" }}>
        {/* Radar chart */}
        <div>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
              <PolarGrid stroke="#e7eaf1" />
              <PolarAngleAxis
                dataKey="name"
                tick={{ fontSize: 12, fontWeight: 700, fill: "#64748b" }}
              />
              <Radar
                name="Score"
                dataKey="score"
                stroke="#0f172a"
                fill="#0f172a"
                fillOpacity={0.15}
                strokeWidth={2}
              />
              <Tooltip content={<RadarTooltipContent />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Dimension rows */}
        <div style={{ display: "grid", gap: "16px" }}>
          {dna.dimensions.map((dim) => (
            <DimensionRow key={dim.name} dim={dim} />
          ))}
        </div>
      </div>
    </div>
  );
}
