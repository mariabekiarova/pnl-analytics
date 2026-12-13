"use client";

import { motion } from "framer-motion";
import CountUp from "react-countup";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  title: string;
  value: number;
  previousValue: number;
  prefix?: string;
  suffix?: string;
  isCurrency?: boolean;
};

function TrendIndicator({ value, previousValue }: { value: number; previousValue: number }) {
  if (previousValue === 0) return null;
  const delta = value - previousValue;
  const pct = Math.abs((delta / previousValue) * 100);
  const isUp = delta >= 0;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "2px",
        fontSize: "12px",
        fontWeight: 600,
        color: isUp ? "oklch(0.55 0.18 145)" : "oklch(0.55 0.22 27)",
        padding: "2px 6px",
        borderRadius: "999px",
        background: isUp ? "oklch(0.97 0.03 145)" : "oklch(0.97 0.03 27)",
      }}
      aria-label={`${isUp ? "up" : "down"} ${pct.toFixed(1)}% from previous period`}
    >
      {isUp ? (
        <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
          <path d="M5 1L9 8H1L5 1Z" />
        </svg>
      ) : (
        <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
          <path d="M5 9L1 2H9L5 9Z" />
        </svg>
      )}
      {pct.toFixed(1)}%
    </span>
  );
}

export default function KpiCard({
  title,
  value,
  previousValue,
  prefix = "",
  suffix = "",
  isCurrency = false,
}: Props) {
  const decimals = isCurrency ? 2 : 0;

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      style={{ height: "100%" }}
    >
      <Card style={{ height: "100%" }}>
        <CardHeader style={{ paddingBottom: "8px" }}>
          <CardTitle
            style={{
              fontSize: "12px",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              color: "var(--muted-foreground)",
            }}
          >
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "8px", flexWrap: "wrap" }}>
            <p
              style={{
                margin: 0,
                fontSize: "28px",
                fontWeight: 800,
                lineHeight: 1,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {prefix}
              <CountUp
                end={value}
                duration={1.2}
                decimals={decimals}
                separator=","
                preserveValue
              />
              {suffix}
            </p>
            <TrendIndicator value={value} previousValue={previousValue} />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
