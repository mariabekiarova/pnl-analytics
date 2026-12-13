"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useCardTilt } from "../../hooks/useCardTilt";

export type KpiStripItem = {
  id: string;
  label: string;
  value: string;
  rawValue?: number;
  tone?: "neutral" | "positive" | "warning" | "negative";
  trendLabel?: string;
  detail?: string;
};

const toneValueStyles: Record<NonNullable<KpiStripItem["tone"]>, string> = {
  neutral: "text-[var(--text-primary)]",
  positive: "text-[var(--success)]",
  warning: "text-[var(--warning)]",
  negative: "text-[var(--danger)]",
};

const toneBorderClass: Record<NonNullable<KpiStripItem["tone"]>, string> = {
  neutral: "kpi-card-neutral",
  positive: "kpi-card-positive",
  warning: "kpi-card-warning",
  negative: "kpi-card-negative",
};

const tonePillClass: Record<NonNullable<KpiStripItem["tone"]>, string> = {
  neutral: "trend-pill trend-pill-neutral",
  positive: "trend-pill trend-pill-positive",
  warning: "trend-pill trend-pill-warning",
  negative: "trend-pill trend-pill-negative",
};

import type { Transition } from "framer-motion";

function cardTransition(i: number): Transition {
  return {
    duration: 0.6,
    delay: i * 0.09,
    ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
  };
}

const pillTransition: Transition = {
  duration: 0.4,
  ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
  delay: 0.2,
};

function KpiCard({ item, index }: { item: KpiStripItem; index: number }) {
  const tone = item.tone ?? "neutral";
  const prefersReduced = useReducedMotion();
  const { onMove, onLeave } = useCardTilt(3.5);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32, scale: 0.96 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 32, scale: 0.96 }}
      transition={cardTransition(index)}
      style={{ height: "100%" }}
    >
      <div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{ height: "100%" }}
      >
        <Card
          className={cn(
            "premium-surface rounded-[24px] border-0 py-0 overflow-hidden spotlight-container",
            toneBorderClass[tone]
          )}
          style={{ height: "100%", willChange: "transform" }}
        >
          <CardContent className="flex h-full flex-col gap-3 p-6" style={{ position: "relative", zIndex: 2 }}>
            <p className="section-kicker">{item.label}</p>
            <motion.p
              className={cn(
                "metric-emphasis font-black leading-none tracking-tight tabular-nums",
                "text-[2.6rem]",
                toneValueStyles[tone]
              )}
              key={item.value}
              initial={prefersReduced ? {} : { opacity: 0, y: 10, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 + index * 0.07 }}
            >
              {item.value}
            </motion.p>
            {item.trendLabel ? (
              <motion.div
                className="mt-auto pt-1"
                initial={{ opacity: 0, y: 8 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                transition={pillTransition}
              >
                <span className={tonePillClass[tone]}>
                  <TrendIcon tone={tone} />
                  {item.trendLabel}
                </span>
              </motion.div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}

function TrendIcon({ tone }: { tone: NonNullable<KpiStripItem["tone"]> }) {
  if (tone === "positive") return <ArrowUpRight className="size-3" />;
  if (tone === "negative") return <ArrowDownRight className="size-3" />;
  return <ArrowRight className="size-3" />;
}

export default function KpiStrip({
  items,
  className,
}: {
  items: KpiStripItem[];
  className?: string;
}) {
  return (
    <div className={cn("grid gap-4 md:grid-cols-2 xl:grid-cols-4", className)}>
      {items.map((item, i) => (
        <KpiCard key={item.id} item={item} index={i} />
      ))}
    </div>
  );
}
