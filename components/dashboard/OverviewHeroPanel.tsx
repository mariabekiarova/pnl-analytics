"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import EmptyState from "../shared/EmptyState";
import TypewriterText from "../shared/TypewriterText";
import type { HealthFactor, HealthScoreResult } from "../../hooks/useHealthScore";
import { buildPeriod } from "../../utils/period";
import { useAnimatedNumber } from "../../hooks/useAnimatedNumber";
import { useGlowEffect } from "../../hooks/useGlowEffect";
import Pressable from "../ui/Pressable";
import { StaggerContainer, StaggerItem } from "../ui/StaggerContainer";

type OnboardingStep = {
  label: string;
  done: boolean;
};

type CurrentSnapshot = {
  revenue: number;
  totalCosts: number;
  profit: number;
  profitMargin: number | null;
  fixedCosts: number;
  variableCosts: number;
};

type Props = {
  selectedYear: number;
  setSelectedYear: (value: number) => void;
  selectedMonth: string;
  setSelectedMonth: (value: string) => void;
  yearOptions: number[];
  months: string[];
  selectedPeriodLabel: string;
  selectedPeriod: string;
  onboardingSteps: OnboardingStep[];
  isLoadingInitial: boolean;
  currentSnapshot: CurrentSnapshot;
  onExportMonthCsv: () => void;
  onExportYearCsv: () => void;
  onExportPdf: () => void;
  formatCurrency: (value: number) => string;
  softInk: string;
  healthScore: HealthScoreResult;
  biggestCategory: string;
  momRevenueChange: number;
  periodsWithData: string[];
};

const monthAbbr: Record<string, string> = {
  January: "Jan",
  February: "Feb",
  March: "Mar",
  April: "Apr",
  May: "May",
  June: "Jun",
  July: "Jul",
  August: "Aug",
  September: "Sep",
  October: "Oct",
  November: "Nov",
  December: "Dec",
};

function HealthGauge({ score, gradeColor }: { score: number; gradeColor: string }) {
  const RADIUS = 70;
  const CX = 100;
  const CY = 95;
  const HALF_CIRC = Math.PI * RADIUS;
  const x1 = CX - RADIUS;
  const x2 = CX + RADIUS;
  const arcPath = `M ${x1},${CY} A ${RADIUS},${RADIUS} 0 0,1 ${x2},${CY}`;
  const scoreDash = (score / 100) * HALF_CIRC;

  return (
    <svg
      viewBox="0 0 200 105"
      width="160"
      height="84"
      role="img"
      aria-label={`Health score: ${score}`}
      style={{ display: "block", flexShrink: 0 }}
    >
      <path d={arcPath} fill="none" stroke="var(--border)" strokeWidth="14" strokeLinecap="round" />
      <path
        d={arcPath}
        fill="none"
        stroke={gradeColor}
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={`${scoreDash} ${HALF_CIRC}`}
        strokeDashoffset="0"
      />
      <text x="100" y="85" textAnchor="middle" fontSize="28" fontWeight="900" fill="var(--text-primary)">
        {score}
      </text>
    </svg>
  );
}

function FactorRow({ factor }: { factor: HealthFactor }) {
  const dotColor =
    factor.status === "good"
      ? "var(--success)"
      : factor.status === "warn"
      ? "var(--warning)"
      : "var(--danger)";

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontSize: "12px",
        gap: "8px",
        padding: "3px 0",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "7px", color: "var(--text-secondary)" }}>
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: dotColor,
            flexShrink: 0,
            display: "inline-block",
          }}
        />
        {factor.label}
      </div>
      <span style={{ fontWeight: 800, color: dotColor, whiteSpace: "nowrap", fontSize: "11px" }}>
        {factor.score}/{factor.maxScore}
      </span>
    </div>
  );
}

/** Premium large-number metric tile used inside glass-cards */
function StatTile({
  label,
  value,
  valueColor = "var(--text-primary)",
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <div style={{ padding: "26px 28px 24px" }}>
      <p
        style={{
          margin: 0,
          color: "var(--text-muted)",
          fontSize: "11px",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.12em",
          lineHeight: 1,
        }}
      >
        {label}
      </p>
      <p
        style={{
          margin: "10px 0 0",
          fontSize: "3.2rem",
          lineHeight: 1,
          fontWeight: 900,
          color: valueColor,
          fontFamily: "var(--font-serif), Georgia, serif",
          letterSpacing: "-0.03em",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </p>
    </div>
  );
}

/** Signature Profit card — click for particle fragment then reassemble */
function ProfitSignatureCard({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor: string;
}) {
  const [burst, setBurst] = useState(false);
  const prefersReduced = useReducedMotion();

  const handleClick = () => {
    if (prefersReduced || burst) return;
    setBurst(true);
    setTimeout(() => setBurst(false), 900);
  };

  return (
    <div
      onClick={handleClick}
      style={{ padding: "26px 28px 24px", cursor: "pointer", position: "relative", overflow: "hidden" }}
      title="Click to reveal"
    >
      <p
        style={{
          margin: 0,
          color: "var(--text-muted)",
          fontSize: "11px",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.12em",
          lineHeight: 1,
        }}
      >
        {label}
      </p>
      <div style={{ position: "relative" }}>
        <AnimatePresence mode="wait">
          {burst ? (
            <motion.div
              key="burst"
              style={{ display: "flex", gap: "3px", flexWrap: "wrap", marginTop: 10 }}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {value.split("").map((ch, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                  animate={{
                    opacity: 0,
                    y: (i * 17) % 41 - 20,
                    x: (i * 11) % 31 - 15,
                    scale: 0.6,
                  }}
                  transition={{ duration: 0.4, delay: i * 0.018, ease: "easeOut" }}
                  style={{
                    fontSize: "3.2rem",
                    lineHeight: 1,
                    fontWeight: 900,
                    color: valueColor,
                    fontFamily: "var(--font-serif), Georgia, serif",
                    letterSpacing: "-0.03em",
                    display: "inline-block",
                  }}
                >
                  {ch}
                </motion.span>
              ))}
            </motion.div>
          ) : (
            <motion.p
              key="value"
              initial={{ opacity: 0, y: -8, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              style={{
                margin: "10px 0 0",
                fontSize: "3.2rem",
                lineHeight: 1,
                fontWeight: 900,
                color: valueColor,
                fontFamily: "var(--font-serif), Georgia, serif",
                letterSpacing: "-0.03em",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {value}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** Small insight card inside the "at a glance" grid */
function MiniInsightCard({
  label,
  value,
  valueColor = "var(--text-primary)",
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <div
      style={{
        background: "var(--bg-soft)",
        borderRadius: "14px",
        padding: "14px 16px",
        border: "1px solid var(--border)",
      }}
    >
      <p
        style={{
          margin: 0,
          fontSize: "10.5px",
          color: "var(--text-muted)",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          lineHeight: 1,
        }}
      >
        {label}
      </p>
      <p
        style={{
          margin: "8px 0 0",
          fontSize: "22px",
          fontWeight: 900,
          color: valueColor,
          letterSpacing: "-0.02em",
          lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </p>
    </div>
  );
}

export default function OverviewHeroPanel({
  selectedYear,
  setSelectedYear,
  selectedMonth,
  setSelectedMonth,
  yearOptions,
  months,
  selectedPeriodLabel,
  selectedPeriod,
  onboardingSteps,
  isLoadingInitial,
  currentSnapshot,
  onExportMonthCsv,
  onExportYearCsv,
  onExportPdf,
  formatCurrency,
  softInk,
  healthScore,
  biggestCategory,
  momRevenueChange,
  periodsWithData,
}: Props) {
  const sign = momRevenueChange > 0 ? "+" : "";
  const metricsRef = useRef<HTMLDivElement>(null);
  useGlowEffect(metricsRef);
  const countUpRevenue = useAnimatedNumber(currentSnapshot.revenue);
  const animCosts = useAnimatedNumber(currentSnapshot.totalCosts);
  const animProfit = useAnimatedNumber(currentSnapshot.profit);
  const animHealth = useAnimatedNumber(healthScore.totalScore);

  const healthBadgeBg =
    healthScore.totalScore >= 70
      ? "var(--success-soft)"
      : healthScore.totalScore >= 40
      ? "var(--warning-soft)"
      : "var(--danger-soft)";

  return (
    <section id="overview" className="hero-grid">
      {/* ── Left panel: controls + hero copy ───────────────────── */}
      <div className="panel hero">
        <p className="eyebrow">Business performance</p>
        <h2 className="hero-title">P&amp;L Dashboard</h2>
        <TypewriterText className="hero-text" />

        <div className="section-nav-bar no-print">
          <span className="section-anchor-chip">⚡ Instant profit calculation</span>
          <span className="section-anchor-chip">📊 Smart cost insights</span>
          <span className="section-anchor-chip">🔮 Revenue forecasting</span>
        </div>

        {/* Year picker */}
        <div style={{ marginTop: "10px" }}>
          <div style={{ minWidth: "180px", maxWidth: "220px" }}>
            <label className="label">Selected year</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="select"
            >
              {yearOptions.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          {/* Month pill strip */}
          <div style={{ marginTop: "14px" }}>
            <label className="label">Selected month</label>
            <div
              style={{
                display: "flex",
                gap: "6px",
                flexWrap: "wrap",
                marginTop: "6px",
              }}
            >
              {months.map((m) => {
                const period = buildPeriod(selectedYear, m);
                const hasData = periodsWithData.includes(period);
                const isSelected = m === selectedMonth;

                return (
                  <button
                    key={m}
                    onClick={() => setSelectedMonth(m)}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "3px",
                      padding: "7px 11px",
                      borderRadius: "999px",
                      border: "1px solid",
                      borderColor: isSelected ? "var(--primary)" : "var(--border)",
                      background: isSelected ? "var(--primary)" : "var(--bg-panel)",
                      color: isSelected
                        ? "white"
                        : hasData
                        ? "var(--text-primary)"
                        : "var(--text-muted)",
                      fontWeight: 800,
                      fontSize: "12px",
                      cursor: "pointer",
                      transition: "0.15s ease",
                      lineHeight: 1,
                    }}
                    aria-pressed={isSelected}
                    aria-label={`${m}${hasData ? " — has data" : ""}`}
                  >
                    {monthAbbr[m]}
                    <span
                      style={{
                        width: "4px",
                        height: "4px",
                        borderRadius: "50%",
                        background: hasData
                          ? isSelected
                            ? "rgba(255,255,255,0.75)"
                            : "var(--success)"
                          : "transparent",
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Export actions */}
        <div
          className="no-print"
          style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "16px" }}
        >
          <button className="btn btn-primary" onClick={onExportMonthCsv}>
            Export Month CSV
          </button>
          <button className="btn btn-muted" onClick={onExportYearCsv}>
            Export Year CSV
          </button>
          <button className="btn btn-muted" onClick={onExportPdf}>
            Export PDF
          </button>
        </div>

        {/* Period callout */}
        <div className="helper-callout" style={{ marginTop: "18px" }}>
          <strong style={{ display: "block", marginBottom: "6px", color: "var(--text-primary)" }}>
            Current reporting period
          </strong>
          <span className="muted">
            {selectedPeriodLabel} • period key <strong>{selectedPeriod}</strong>
          </span>
        </div>

        {/* Onboarding progress strip */}
        <div className="progress-strip">
          {onboardingSteps.map((step) => (
            <div key={step.label} className={`progress-step ${step.done ? "done" : ""}`}>
              <p style={{ margin: 0, fontSize: "13px", color: softInk, fontWeight: 800 }}>
                Setup progress
              </p>
              <p style={{ margin: "8px 0 0", fontSize: "18px", fontWeight: 900, color: "var(--text-primary)" }}>
                {step.done ? "✓" : "•"} {step.label}
              </p>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div style={{ marginTop: "24px" }}>
          <p className="eyebrow" style={{ marginBottom: "10px" }}>
            Quick Actions
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "10px",
            }}
          >
            {[
              {
                icon: "💰",
                label: "Add Revenue",
                desc: "Record monthly income",
                onClick: () =>
                  document.getElementById("operations")?.scrollIntoView({ behavior: "smooth" }),
              },
              {
                icon: "➕",
                label: "Add Cost",
                desc: "Log a new expense",
                onClick: () =>
                  document.getElementById("add-cost")?.scrollIntoView({ behavior: "smooth" }),
              },
              {
                icon: "📊",
                label: "View Insights",
                desc: "Analyze trends",
                onClick: () =>
                  document.getElementById("insights")?.scrollIntoView({ behavior: "smooth" }),
              },
              {
                icon: "📄",
                label: "Export PDF",
                desc: "Download report",
                onClick: onExportPdf,
              },
            ].map((action) => (
              <button
                key={action.label}
                onClick={action.onClick}
                className="quick-action-card"
              >
                <span className="quick-action-icon">{action.icon}</span>
                <span className="quick-action-title">{action.label}</span>
                <span className="quick-action-desc">{action.desc}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right panel: animated metric tiles ─────────────────── */}
      <div className="panel hero">
        <p className="eyebrow" id="overview-summary">
          Quick summary
        </p>

        {isLoadingInitial ? (
          <EmptyState title="Loading dashboard" message="Fetching costs, revenue, and categories." />
        ) : (
          <div ref={metricsRef}>
            <StaggerContainer className="metrics-stack">

              {/* Revenue */}
              <StaggerItem>
                <Pressable className="glass-card">
                  <StatTile label="Revenue" value={formatCurrency(countUpRevenue)} />
                </Pressable>
              </StaggerItem>

              {/* Total Costs */}
              <StaggerItem>
                <Pressable className="glass-card">
                  <StatTile label="Total Costs" value={formatCurrency(animCosts)} />
                </Pressable>
              </StaggerItem>

              {/* Profit — signature interaction card */}
              <StaggerItem>
                <Pressable className="glass-card">
                  <ProfitSignatureCard
                    label="Profit"
                    value={formatCurrency(animProfit)}
                    valueColor={currentSnapshot.profit >= 0 ? "var(--success)" : "var(--danger)"}
                  />
                </Pressable>
              </StaggerItem>

              {/* Profit Margin */}
              <StaggerItem>
                <Pressable className="glass-card">
                  <StatTile
                    label="Profit Margin"
                    value={
                      currentSnapshot.profitMargin !== null
                        ? `${currentSnapshot.profitMargin.toFixed(1)}%`
                        : "—"
                    }
                  />
                </Pressable>
              </StaggerItem>

              {/* Business Health Score */}
              <StaggerItem>
                <Pressable>
                  <div id="overview-health" className="surface-card">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: "16px",
                        flexWrap: "wrap",
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p
                          style={{
                            margin: 0,
                            color: "var(--text-muted)",
                            fontSize: "11px",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: "0.1em",
                            lineHeight: 1,
                          }}
                        >
                          Business Health Score
                        </p>
                        <span
                          style={{
                            display: "inline-block",
                            marginTop: "10px",
                            fontSize: "13px",
                            fontWeight: 800,
                            color: healthScore.gradeColor,
                            background: healthBadgeBg,
                            padding: "4px 10px",
                            borderRadius: "999px",
                            border: "1px solid var(--border)",
                          }}
                        >
                          {healthScore.grade}
                        </span>
                        <div style={{ marginTop: "14px", display: "grid", gap: "4px" }}>
                          {healthScore.factors.map((f) => (
                            <FactorRow key={f.label} factor={f} />
                          ))}
                        </div>
                      </div>
                      <HealthGauge score={animHealth} gradeColor={healthScore.gradeColor} />
                    </div>
                  </div>
                </Pressable>
              </StaggerItem>

              {/* This Month at a Glance */}
              <StaggerItem>
                <Pressable>
                  <div id="overview-glance" className="surface-card">
                    <p
                      style={{
                        margin: "0 0 14px",
                        fontWeight: 700,
                        fontSize: "11px",
                        color: "var(--text-muted)",
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                        lineHeight: 1,
                      }}
                    >
                      This Month at a Glance
                    </p>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "10px",
                      }}
                    >
                      <MiniInsightCard
                        label="Fixed Costs"
                        value={formatCurrency(currentSnapshot.fixedCosts)}
                      />
                      <MiniInsightCard
                        label="Variable Costs"
                        value={formatCurrency(currentSnapshot.variableCosts)}
                      />

                      {/* Biggest Category */}
                      <div
                        style={{
                          background: "var(--bg-soft)",
                          borderRadius: "14px",
                          padding: "14px 16px",
                          border: "1px solid var(--border)",
                        }}
                      >
                        <p
                          style={{
                            margin: 0,
                            fontSize: "10.5px",
                            color: "var(--text-muted)",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: "0.1em",
                            lineHeight: 1,
                          }}
                        >
                          Biggest Category
                        </p>
                        <p
                          style={{
                            margin: "8px 0 0",
                            fontSize: "16px",
                            fontWeight: 900,
                            color: "var(--text-primary)",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            lineHeight: 1.2,
                          }}
                        >
                          {biggestCategory}
                        </p>
                      </div>

                      <MiniInsightCard
                        label="MoM Revenue"
                        value={`${sign}${formatCurrency(momRevenueChange)}`}
                        valueColor={momRevenueChange >= 0 ? "var(--success)" : "var(--danger)"}
                      />
                    </div>
                  </div>
                </Pressable>
              </StaggerItem>

            </StaggerContainer>
          </div>
        )}
      </div>
    </section>
  );
}
