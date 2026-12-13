"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

export type ForecastGoals = {
  targetRevenue: number | null;
  targetMargin: number | null;
  costCeiling: number | null;
};

export type ForecastActuals = {
  revenue: number;
  totalCosts: number;
  profit: number;
  profitMargin: number;
};

type Props = {
  goals: ForecastGoals;
  actuals: ForecastActuals;
};

function fmtNum(v: number): string {
  return v.toLocaleString("en-US");
}

function ForecastRow({ label, value }: { label: string; value: string }) {
  return (
    <tr>
      <td style={{ padding: "9px 0", fontSize: "14px", opacity: 0.7, fontWeight: 500 }}>{label}</td>
      <td style={{ padding: "9px 0", fontSize: "14px", fontWeight: 800, textAlign: "right" }}>{value}</td>
    </tr>
  );
}

function ActualRow({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <tr>
      <td style={{ padding: "9px 0", fontSize: "14px", color: "#555", fontWeight: 500 }}>{label}</td>
      <td style={{ padding: "9px 0", fontSize: "14px", fontWeight: 800, textAlign: "right", color }}>{value}</td>
    </tr>
  );
}

function GapItem({
  label,
  value,
  isMargin,
  noGoal,
  index,
  inView,
}: {
  label: string;
  value: number;
  isMargin?: boolean;
  noGoal: boolean;
  index: number;
  inView: boolean;
}) {
  const positive = value >= 0;
  const color = noGoal ? "var(--text-muted)" : positive ? "#16a34a" : "#dc2626";
  const sign = positive ? "+" : "";
  const formatted = isMargin
    ? `${sign}${value.toFixed(1)}pp`
    : `${sign}${fmtNum(Math.round(value))} €`;

  return (
    <motion.div
      style={{ textAlign: "center", flex: 1, minWidth: 0 }}
      initial={{ opacity: 0, y: 14 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
      transition={{ duration: 0.45, delay: 0.1 + index * 0.07, ease: [0.16, 1, 0.3, 1] }}
    >
      <div
        style={{
          fontSize: "11px",
          color: "var(--text-muted)",
          marginBottom: "5px",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          fontWeight: 600,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {label}
      </div>
      <motion.div
        style={{ fontWeight: 800, fontSize: "17px", color }}
        key={formatted}
        initial={{ opacity: 0, scale: 0.85 }}
        animate={inView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.85 }}
        transition={{ duration: 0.4, delay: 0.2 + index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      >
        {noGoal ? "—" : formatted}
      </motion.div>
    </motion.div>
  );
}

/** Subtle particle dots drawn on a canvas for the energy layer */
function EnergyLayer({ sliderPct }: { sliderPct: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const W = canvas.width;
    const H = canvas.height;

    // Particles near the divider
    const particles = Array.from({ length: 18 }, () => ({
      x: W * (sliderPct / 100) + (Math.random() - 0.5) * 60,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.25,
      r: 1 + Math.random() * 2,
      alpha: 0.2 + Math.random() * 0.4,
    }));

    let t = 0;

    function draw() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, W, H);

      const divX = W * (sliderPct / 100);

      for (const p of particles) {
        // Attract slightly toward divider x
        p.vx += (divX - p.x) * 0.001;
        p.x += p.vx;
        p.y += p.vy;

        // Bounce off top/bottom
        if (p.y < 0 || p.y > H) p.vy *= -1;

        // Fade with distance from divider
        const dist = Math.abs(p.x - divX);
        const fadedAlpha = p.alpha * Math.max(0, 1 - dist / 80);

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${fadedAlpha})`;
        ctx.fill();
      }

      t++;
      animRef.current = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    };
     
  }, [sliderPct, prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 5,
      }}
    />
  );
}

export default function ForecastVsActual({ goals, actuals }: Props) {
  const [sliderPct, setSliderPct] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const prefersReduced = useReducedMotion();
  const inView = useInView(wrapRef, { once: true, margin: "-80px" });

  const hasGoals =
    goals.targetRevenue !== null ||
    goals.targetMargin !== null ||
    goals.costCeiling !== null;

  const updateSlider = useCallback((clientX: number) => {
    const container = containerRef.current;
    if (!container) return;
    const { left, width } = container.getBoundingClientRect();
    const pct = Math.min(100, Math.max(0, ((clientX - left) / width) * 100));
    setSliderPct(pct);
  }, []);

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      dragging.current = true;
      updateSlider(e.clientX);
      const onMove = (me: MouseEvent) => {
        if (dragging.current) updateSlider(me.clientX);
      };
      const onUp = () => {
        dragging.current = false;
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [updateSlider]
  );

  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      const touch = e.touches[0];
      updateSlider(touch.clientX);
      const onMove = (te: TouchEvent) => updateSlider(te.touches[0].clientX);
      const onEnd = () => {
        window.removeEventListener("touchmove", onMove);
        window.removeEventListener("touchend", onEnd);
      };
      window.addEventListener("touchmove", onMove);
      window.addEventListener("touchend", onEnd);
    },
    [updateSlider]
  );

  if (!hasGoals) {
    return (
      <motion.div
        className="panel"
        id="forecast-vs-actual-section"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <h3 className="section-title" style={{ marginBottom: "16px" }}>
          Forecast vs Actual
        </h3>
        <div
          style={{
            background: "var(--bg-soft)",
            borderRadius: "16px",
            padding: "40px 32px",
            textAlign: "center",
          }}
        >
          <p style={{ margin: "0 0 16px", color: "var(--text-secondary)", fontSize: "15px" }}>
            Set goals in Goal Tracking to unlock Forecast vs Actual comparison.
          </p>
          <button
            className="btn btn-muted btn-small"
            onClick={() =>
              document
                .getElementById("goal-tracking-section")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Go to Goal Tracking
          </button>
        </div>
      </motion.div>
    );
  }

  const impliedProfit =
    goals.targetRevenue !== null && goals.costCeiling !== null
      ? goals.targetRevenue - goals.costCeiling
      : null;

  const revenueColor =
    goals.targetRevenue === null
      ? "#111"
      : actuals.revenue >= goals.targetRevenue
      ? "#16a34a"
      : "#dc2626";

  const costsColor =
    goals.costCeiling === null
      ? "#111"
      : actuals.totalCosts <= goals.costCeiling
      ? "#16a34a"
      : "#dc2626";

  const profitColor =
    impliedProfit === null
      ? "#111"
      : actuals.profit >= impliedProfit
      ? "#16a34a"
      : "#dc2626";

  const marginColor =
    goals.targetMargin === null
      ? "#111"
      : actuals.profitMargin >= goals.targetMargin
      ? "#16a34a"
      : "#dc2626";

  const revGap = goals.targetRevenue !== null ? actuals.revenue - goals.targetRevenue : 0;
  const costGap = goals.costCeiling !== null ? goals.costCeiling - actuals.totalCosts : 0;
  const profitGap = impliedProfit !== null ? actuals.profit - impliedProfit : 0;
  const marginGap = goals.targetMargin !== null ? actuals.profitMargin - goals.targetMargin : 0;

  return (
    <motion.div
      ref={wrapRef}
      className="panel"
      id="forecast-vs-actual-section"
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="section-head" style={{ marginBottom: "16px" }}>
        <div>
          <h3 className="section-title">Forecast vs Actual</h3>
          <p className="section-text">Drag the divider to compare targets against this period.</p>
        </div>
      </div>

      {/* Drag slider */}
      <div
        ref={containerRef}
        onMouseDown={onMouseDown}
        onTouchStart={onTouchStart}
        style={{
          position: "relative",
          height: "264px",
          borderRadius: "16px",
          overflow: "hidden",
          cursor: "col-resize",
          userSelect: "none",
          marginBottom: "16px",
          boxShadow: "0 4px 32px rgba(0,0,0,0.14)",
        }}
      >
        {/* Energy particle layer */}
        <EnergyLayer sliderPct={sliderPct} />

        {/* Forecast panel — teal dark, left */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(135deg, #0b3d3d 0%, #0f4c4c 100%)",
            color: "#fff",
            clipPath: `inset(0 ${100 - sliderPct}% 0 0)`,
            padding: "22px 24px",
            boxSizing: "border-box",
          }}
        >
          <span
            style={{
              display: "inline-block",
              background: "rgba(255,255,255,0.15)",
              borderRadius: "999px",
              padding: "3px 12px",
              fontSize: "11px",
              fontWeight: 700,
              marginBottom: "14px",
              letterSpacing: "0.07em",
              backdropFilter: "blur(6px)",
            }}
          >
            FORECAST
          </span>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              <ForecastRow
                label="Target Revenue"
                value={goals.targetRevenue !== null ? `€ ${fmtNum(goals.targetRevenue)}` : "—"}
              />
              <ForecastRow
                label="Cost Ceiling"
                value={goals.costCeiling !== null ? `€ ${fmtNum(goals.costCeiling)}` : "—"}
              />
              <ForecastRow
                label="Implied Profit"
                value={impliedProfit !== null ? `€ ${fmtNum(impliedProfit)}` : "—"}
              />
              <ForecastRow
                label="Target Margin"
                value={goals.targetMargin !== null ? `${goals.targetMargin.toFixed(1)}%` : "—"}
              />
            </tbody>
          </table>
        </div>

        {/* Actual panel — white, right */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#fff",
            color: "#111",
            clipPath: `inset(0 0 0 ${sliderPct}%)`,
            padding: "22px 24px",
            boxSizing: "border-box",
          }}
        >
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <span
              style={{
                display: "inline-block",
                background: "#e6f4f1",
                color: "#0f4c4c",
                borderRadius: "999px",
                padding: "3px 12px",
                fontSize: "11px",
                fontWeight: 700,
                marginBottom: "14px",
                letterSpacing: "0.07em",
              }}
            >
              ACTUAL
            </span>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              <ActualRow
                label="Revenue"
                value={`€ ${fmtNum(actuals.revenue)}`}
                color={revenueColor}
              />
              <ActualRow
                label="Total Costs"
                value={`€ ${fmtNum(actuals.totalCosts)}`}
                color={costsColor}
              />
              <ActualRow
                label="Profit"
                value={`€ ${fmtNum(actuals.profit)}`}
                color={profitColor}
              />
              <ActualRow
                label="Profit Margin"
                value={`${actuals.profitMargin.toFixed(1)}%`}
                color={marginColor}
              />
            </tbody>
          </table>
        </div>

        {/* Divider line — glowing */}
        <div
          className="forecast-divider"
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${sliderPct}%`,
            width: "2px",
            background: "rgba(255,255,255,0.95)",
            transform: "translateX(-50%)",
            pointerEvents: "none",
            zIndex: 10,
          }}
        />

        {/* Handle circle */}
        <motion.div
          animate={{ x: "-50%", y: "-50%" }}
          style={{
            position: "absolute",
            top: "50%",
            left: `${sliderPct}%`,
            width: "38px",
            height: "38px",
            borderRadius: "50%",
            background: "#fff",
            boxShadow: "0 2px 20px rgba(0,0,0,0.32), 0 0 0 2px rgba(255,255,255,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "14px",
            color: "#0f4c4c",
            pointerEvents: "none",
            fontWeight: 700,
            zIndex: 11,
          }}
        >
          ⇔
        </motion.div>
      </div>

      {/* Gap summary row */}
      <div
        style={{
          display: "flex",
          gap: "12px",
          background: "var(--bg-surface)",
          borderRadius: "14px",
          padding: "16px 20px",
          border: "1px solid var(--border)",
        }}
      >
        <GapItem
          label="Revenue Gap"
          value={revGap}
          noGoal={goals.targetRevenue === null}
          index={0}
          inView={inView}
        />
        <GapItem
          label="Cost Gap"
          value={costGap}
          noGoal={goals.costCeiling === null}
          index={1}
          inView={inView}
        />
        <GapItem
          label="Profit Gap"
          value={profitGap}
          noGoal={impliedProfit === null}
          index={2}
          inView={inView}
        />
        <GapItem
          label="Margin Gap"
          value={marginGap}
          isMargin
          noGoal={goals.targetMargin === null}
          index={3}
          inView={inView}
        />
      </div>
    </motion.div>
  );
}
