"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Search } from "lucide-react";
import { useAnimatedNumber } from "../../hooks/useAnimatedNumber";
import Tooltip from "../shared/Tooltip";

type Props = {
  profit: number;
  revenue: number;
  totalCosts: number;
  profitMargin: number | null;
  selectedPeriodLabel: string;
  formatCurrency: (v: number) => string;
  onOpenSearch: () => void;
};

export default function StickySummaryBar({
  profit,
  revenue,
  totalCosts,
  profitMargin,
  selectedPeriodLabel,
  formatCurrency,
  onOpenSearch,
}: Props) {
  const animProfit = useAnimatedNumber(profit);
  const animRevenue = useAnimatedNumber(revenue);
  const animCosts = useAnimatedNumber(totalCosts);

  const profitColor = profit >= 0 ? "var(--success)" : "var(--danger)";
  const marginColor =
    profitMargin === null
      ? "var(--text-primary)"
      : profitMargin >= 15
      ? "var(--success)"
      : profitMargin >= 5
      ? "var(--warning)"
      : "var(--danger)";

  return (
    <div
      className="no-print sticky-summary-bar"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 40,
      }}
      role="status"
      aria-label="Period financial summary"
    >
      <div
        style={{
          maxWidth: "1320px",
          margin: "0 auto",
          padding: "9px 24px",
          display: "flex",
          alignItems: "center",
          gap: "20px",
          flexWrap: "wrap",
        }}
      >
        {/* Period label */}
        <AnimatePresence mode="wait">
          <motion.span
            key={selectedPeriodLabel}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontSize: "11px",
              fontWeight: 700,
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.09em",
              whiteSpace: "nowrap",
            }}
          >
            {selectedPeriodLabel}
          </motion.span>
        </AnimatePresence>

        {/* Metrics row */}
        <div style={{ display: "flex", gap: "18px", flexWrap: "wrap", flex: 1 }}>
          <Tooltip content="Total revenue recorded for the selected period.">
            <SummaryPill
              label="Revenue"
              value={formatCurrency(animRevenue)}
              color="var(--text-primary)"
            />
          </Tooltip>
          <Tooltip content="Sum of all active costs for the selected period.">
            <SummaryPill
              label="Costs"
              value={formatCurrency(animCosts)}
              color="var(--text-primary)"
            />
          </Tooltip>
          <Tooltip content="Profit = Revenue − Total Costs. Negative means you're losing money this period.">
            <SummaryPill
              label="Profit"
              value={formatCurrency(animProfit)}
              color={profitColor}
              bold
            />
          </Tooltip>
          {profitMargin !== null && (
            <Tooltip content="Profit Margin = Profit ÷ Revenue × 100. Healthy businesses target ≥ 15%.">
              <SummaryPill
                label="Margin"
                value={`${profitMargin.toFixed(1)}%`}
                color={marginColor}
              />
            </Tooltip>
          )}
        </div>

        {/* Search button */}
        <motion.button
          onClick={onOpenSearch}
          aria-label="Open global search"
          className="sticky-search-btn"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 400, damping: 22 }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 14px",
            borderRadius: "999px",
            border: "1px solid var(--border)",
            background: "var(--bg-surface)",
            color: "var(--text-secondary)",
            fontSize: "13px",
            fontWeight: 700,
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          <Search size={12} strokeWidth={2.5} />
          Search
          <kbd
            style={{
              fontSize: "10px",
              padding: "2px 5px",
              borderRadius: "4px",
              background: "var(--bg-soft)",
              border: "1px solid var(--border)",
              fontFamily: "monospace",
              lineHeight: 1.4,
            }}
          >
            /
          </kbd>
        </motion.button>
      </div>
    </div>
  );
}

function SummaryPill({
  label,
  value,
  color,
  bold,
}: {
  label: string;
  value: string;
  color: string;
  bold?: boolean;
}) {
  return (
    <motion.div
      className="sticky-pill"
      style={{ display: "flex", alignItems: "baseline", gap: "6px" }}
      whileHover={{ y: -1 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
    >
      <span
        style={{
          fontSize: "11px",
          color: "var(--text-muted)",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
        }}
      >
        {label}
      </span>
      <motion.span
        className="sticky-value"
        key={value}
        initial={{ opacity: 0.6, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        style={{
          fontSize: "14px",
          fontWeight: bold ? 900 : 700,
          color,
          fontFamily: bold
            ? "var(--font-serif), 'Playfair Display', Georgia, serif"
            : undefined,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </motion.span>
    </motion.div>
  );
}
