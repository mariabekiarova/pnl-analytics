"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { months } from "../../utils/period";

type MonthData = {
  month: string;
  revenue: number;
  costs: number;
  profit: number;
  profitMargin: number | null;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  selectedYear: number;
  selectedMonth: string;
  onSelectMonth: (month: string) => void;
  monthData: MonthData[];
  formatCurrency: (v: number) => string;
};

export default function ExploreMode({
  isOpen,
  onClose,
  selectedYear,
  selectedMonth,
  onSelectMonth,
  monthData,
  formatCurrency,
}: Props) {
  const [focusedIndex, setFocusedIndex] = useState(() =>
    months.indexOf(selectedMonth)
  );
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    setFocusedIndex(months.indexOf(selectedMonth));
  }, [selectedMonth]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setFocusedIndex((i) => Math.min(i + 1, 11));
      if (e.key === "ArrowLeft") setFocusedIndex((i) => Math.max(i - 1, 0));
      if (e.key === "Enter") {
        onSelectMonth(months[focusedIndex]);
        onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, focusedIndex, onClose, onSelectMonth]);

  const focusedData = monthData[focusedIndex];
  const focusedMonth = months[focusedIndex];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="explore-mode-overlay no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Financial Year Explorer"
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, backdropFilter: "blur(0px)" }}
          animate={prefersReduced ? { opacity: 1 } : { opacity: 1, backdropFilter: "blur(20px)" }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Close button */}
          <motion.button
            onClick={onClose}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: "absolute",
              top: 24,
              right: 28,
              background: "rgba(255,255,255,0.10)",
              border: "1px solid rgba(255,255,255,0.14)",
              borderRadius: "50%",
              width: 40,
              height: 40,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "#fff",
              transition: "background 0.2s ease",
            }}
            aria-label="Close explorer"
          >
            <X size={18} />
          </motion.button>

          {/* Header */}
          <motion.div
            style={{
              position: "absolute",
              top: 24,
              left: 28,
              color: "rgba(255,255,255,0.5)",
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            Financial Year Explorer — {selectedYear}
          </motion.div>

          {/* Main content area */}
          <div style={{ width: "100%", maxWidth: 900, padding: "0 24px" }}>
            {/* Focused month stats */}
            <AnimatePresence mode="wait">
              <motion.div
                key={focusedMonth}
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.97 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  textAlign: "center",
                  marginBottom: 48,
                }}
              >
                <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "13px", fontWeight: 700, letterSpacing: "0.08em", marginBottom: 8 }}>
                  {focusedMonth} {selectedYear}
                </p>
                {focusedData ? (
                  <div style={{ display: "flex", justifyContent: "center", gap: 40, flexWrap: "wrap" }}>
                    <Stat label="Revenue" value={formatCurrency(focusedData.revenue)} color="rgba(255,255,255,0.9)" />
                    <Stat label="Costs" value={formatCurrency(focusedData.costs)} color="rgba(255,255,255,0.7)" />
                    <Stat
                      label="Profit"
                      value={formatCurrency(focusedData.profit)}
                      color={focusedData.profit >= 0 ? "#3bffa1" : "#f43f5e"}
                    />
                    {focusedData.profitMargin !== null && (
                      <Stat
                        label="Margin"
                        value={`${focusedData.profitMargin.toFixed(1)}%`}
                        color={
                          focusedData.profitMargin >= 15
                            ? "#3bffa1"
                            : focusedData.profitMargin >= 5
                            ? "#fbbf24"
                            : "#f43f5e"
                        }
                      />
                    )}
                  </div>
                ) : (
                  <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "15px" }}>No data for this month</p>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Timeline */}
            <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
              <button
                onClick={() => setFocusedIndex((i) => Math.max(i - 1, 0))}
                disabled={focusedIndex === 0}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "rgba(255,255,255,0.5)",
                  cursor: "pointer",
                  padding: 8,
                  flexShrink: 0,
                  opacity: focusedIndex === 0 ? 0.2 : 1,
                }}
                aria-label="Previous month"
              >
                <ChevronLeft size={20} />
              </button>

              <div className="explore-timeline" style={{ flex: 1 }}>
                {months.map((month, i) => {
                  const data = monthData[i];
                  const isActive = i === focusedIndex;
                  const isSelected = month === selectedMonth;
                  const hasData = !!data && (data.revenue > 0 || data.costs > 0);

                  return (
                    <motion.div
                      key={month}
                      className={`explore-month-node ${isActive ? "active" : ""}`}
                      onClick={() => {
                        setFocusedIndex(i);
                        onSelectMonth(month);
                        onClose();
                      }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: i * 0.04,
                        ease: [0.16, 1, 0.3, 1],
                        duration: 0.4,
                      }}
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          letterSpacing: "0.06em",
                          color: isActive ? "#fff" : "rgba(255,255,255,0.5)",
                        }}
                      >
                        {month.substring(0, 3).toUpperCase()}
                      </span>

                      {/* Profit indicator bar */}
                      <div
                        style={{
                          width: 40,
                          height: 3,
                          borderRadius: 999,
                          background: hasData
                            ? data.profit >= 0
                              ? "#3bffa1"
                              : "#f43f5e"
                            : "rgba(255,255,255,0.12)",
                        }}
                      />

                      {isSelected && (
                        <div
                          style={{
                            width: 5,
                            height: 5,
                            borderRadius: "50%",
                            background: "#fff",
                            position: "absolute",
                            bottom: 8,
                          }}
                        />
                      )}
                    </motion.div>
                  );
                })}
              </div>

              <button
                onClick={() => setFocusedIndex((i) => Math.min(i + 1, 11))}
                disabled={focusedIndex === 11}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "rgba(255,255,255,0.5)",
                  cursor: "pointer",
                  padding: 8,
                  flexShrink: 0,
                  opacity: focusedIndex === 11 ? 0.2 : 1,
                }}
                aria-label="Next month"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <motion.p
              style={{
                textAlign: "center",
                marginTop: 24,
                color: "rgba(255,255,255,0.3)",
                fontSize: "12px",
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              ← → to navigate · Enter to select · Esc to close
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ textAlign: "center" }}>
      <p style={{ margin: 0, fontSize: "11px", color: "rgba(255,255,255,0.4)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
        {label}
      </p>
      <p style={{ margin: "6px 0 0", fontSize: "28px", fontWeight: 900, color, lineHeight: 1 }}>
        {value}
      </p>
    </div>
  );
}
