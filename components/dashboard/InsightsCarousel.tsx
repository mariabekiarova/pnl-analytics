"use client";

import { useEffect, useRef, useState } from "react";
import type { CategoryBreakdownItem, PeriodSnapshot } from "../../types/finance";

type InsightCard = {
  id: string;
  label: string;
  value: string;
  explanation: string;
  tone: "positive" | "negative" | "warning" | "neutral";
};

type Props = {
  currentSnapshot: PeriodSnapshot;
  previousSnapshot: PeriodSnapshot;
  categoryBreakdown: CategoryBreakdownItem[];
  formatCurrency: (v: number) => string;
  periodLabel: string;
};

// ─── Card derivation ──────────────────────────────────────────────────────────

function buildCards(
  snap: PeriodSnapshot,
  prev: PeriodSnapshot,
  breakdown: CategoryBreakdownItem[],
  fmt: (v: number) => string,
  periodLabel: string
): InsightCard[] {
  const cards: InsightCard[] = [];
  const hasPrevData = prev.revenue > 0 || prev.totalCosts > 0;

  if (snap.revenue > 0) {
    cards.push({
      id: "revenue",
      label: "Revenue",
      value: fmt(snap.revenue),
      explanation: `Top-line income for ${periodLabel}`,
      tone: "neutral",
    });
  }

  if (hasPrevData && prev.revenue > 0) {
    const pct = ((snap.revenue - prev.revenue) / prev.revenue) * 100;
    const sign = pct >= 0 ? "+" : "";
    cards.push({
      id: "revenue-mom",
      label: "Revenue vs last month",
      value: `${sign}${pct.toFixed(1)}%`,
      explanation:
        pct >= 0
          ? "Revenue grew vs previous period"
          : "Revenue declined vs previous period",
      tone: pct >= 0 ? "positive" : "negative",
    });
  }

  if (snap.totalCosts > 0) {
    const sub =
      snap.fixedCosts > 0 && snap.variableCosts > 0
        ? `${fmt(snap.fixedCosts)} fixed · ${fmt(snap.variableCosts)} variable`
        : `All operating expenses for ${periodLabel}`;
    cards.push({
      id: "costs",
      label: "Total Costs",
      value: fmt(snap.totalCosts),
      explanation: sub,
      tone: "neutral",
    });
  }

  if (snap.revenue > 0 || snap.totalCosts > 0) {
    cards.push({
      id: "profit",
      label: "Profit",
      value: fmt(snap.profit),
      explanation:
        snap.profit > 0
          ? "Business is operating in the green"
          : snap.profit < 0
          ? "Costs exceed revenue this period"
          : "Revenue exactly covers costs",
      tone:
        snap.profit > 0 ? "positive" : snap.profit < 0 ? "negative" : "neutral",
    });
  }

  if (hasPrevData) {
    const delta = snap.profit - prev.profit;
    const sign = delta >= 0 ? "+" : "";
    cards.push({
      id: "profit-mom",
      label: "Profit vs last month",
      value: `${sign}${fmt(delta)}`,
      explanation:
        delta >= 0
          ? "Profit improved from previous period"
          : "Profit fell from previous period",
      tone: delta >= 0 ? "positive" : "negative",
    });
  }

  if (snap.profitMargin !== null) {
    const m = snap.profitMargin;
    const tone: InsightCard["tone"] =
      m >= 20 ? "positive" : m >= 8 ? "warning" : "negative";
    cards.push({
      id: "margin",
      label: "Profit Margin",
      value: `${m.toFixed(1)}%`,
      explanation:
        m >= 20
          ? "Healthy margin — strong pricing power"
          : m >= 8
          ? "Below the 20% healthy threshold"
          : "Critically low — review cost structure",
      tone,
    });
  }

  if (breakdown.length > 0) {
    const top = breakdown[0];
    cards.push({
      id: "top-category",
      label: "Top cost driver",
      value: top.categoryName,
      explanation: `${top.percentage.toFixed(0)}% of costs · ${fmt(top.total)}`,
      tone: "neutral",
    });
    cards.push({
      id: "action",
      label: "Action",
      value: `Review ${top.categoryName}`,
      explanation: `${top.categoryName} is your largest cost centre this period`,
      tone: "neutral",
    });
  }

  if (snap.costToRevenueRatio !== null) {
    const ratio = snap.costToRevenueRatio;
    cards.push({
      id: "cost-ratio",
      label: "Cost-to-revenue",
      value: `${ratio.toFixed(1)}%`,
      explanation:
        ratio <= 60
          ? "Costs well-contained relative to revenue"
          : ratio <= 80
          ? "Costs rising relative to revenue"
          : "Costs consuming most of revenue",
      tone: ratio <= 60 ? "positive" : ratio <= 80 ? "warning" : "negative",
    });
  }

  if (snap.fixedCosts > 0 && snap.variableCosts > 0) {
    const fixedPct = (snap.fixedCosts / snap.totalCosts) * 100;
    cards.push({
      id: "cost-structure",
      label: "Cost structure",
      value: `${fixedPct.toFixed(0)}% fixed`,
      explanation:
        fixedPct > 70
          ? "High fixed base — scale revenue to improve margins"
          : "Balanced fixed and variable cost mix",
      tone: "neutral",
    });
  }

  if (snap.revenue === 0 && snap.totalCosts > 0) {
    cards.push({
      id: "missing-revenue",
      label: "Data gap",
      value: "No revenue logged",
      explanation: "Add revenue for this period to unlock margin analysis",
      tone: "warning",
    });
  }

  return cards;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const PAUSE_MS  = 4000; // ms to hold still between steps
const TRANS_MS  = 680;  // ms for the slide transition
const CARD_SLOT = 228;  // card width (216px) + gap (12px)

// ─── Component ────────────────────────────────────────────────────────────────

export default function InsightsCarousel({
  currentSnapshot,
  previousSnapshot,
  categoryBreakdown,
  formatCurrency,
  periodLabel,
}: Props) {
  const cards = buildCards(
    currentSnapshot,
    previousSnapshot,
    categoryBreakdown,
    formatCurrency,
    periodLabel
  );

  if (cards.length < 2) return null;

  return <StepCarousel cards={cards} />;
}

// ─── Chevron SVGs ─────────────────────────────────────────────────────────────

function ChevronLeft() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M9 11L5 7l4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Inner stateful component ─────────────────────────────────────────────────

function StepCarousel({ cards }: { cards: InsightCard[] }) {
  // Two copies: step through [0 … cards.length], then snap back to 0.
  // At step === cards.length the user sees the first card of the second copy,
  // which looks identical to step 0 of the first copy — the loop is invisible.
  const repeated = [...cards, ...cards];

  const [step, setStep]                 = useState(0);
  const [transEnabled, setTransEnabled] = useState(false);

  const isPausedRef  = useRef(false);
  const pendingRef   = useRef(false);          // true when advance fired while paused
  const advanceFnRef = useRef<() => void>(() => {}); // stable ref, set each effect run
  const stepRef      = useRef(0);              // mirrors step state for effect-internal use

  // ── Auto-step timer loop ─────────────────────────────────────────────────
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    function schedule() {
      timer = setTimeout(tryAdvance, PAUSE_MS);
    }

    function tryAdvance() {
      timer = null;
      if (isPausedRef.current) {
        pendingRef.current = true;
        return;
      }
      doAdvance();
    }

    function doAdvance() {
      pendingRef.current = false;
      goForward();
      // After transition completes, re-schedule
      timer = setTimeout(schedule, TRANS_MS + 60);
    }

    function goForward() {
      const next = stepRef.current + 1;

      if (next < cards.length) {
        stepRef.current = next;
        setTransEnabled(true);
        setStep(next);
      } else {
        // Slide into second copy's card 0, then snap back invisibly
        stepRef.current = next; // === cards.length
        setTransEnabled(true);
        setStep(next);

        timer = setTimeout(() => {
          setTransEnabled(false);
          stepRef.current = 0;
          setStep(0);
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              setTransEnabled(true);
            });
          });
        }, TRANS_MS + 60);
      }
    }

    advanceFnRef.current = doAdvance;

    schedule();
    return () => {
      if (timer) clearTimeout(timer);
      advanceFnRef.current = () => {};
    };
  }, [cards.length]);

  // ── Manual navigation ────────────────────────────────────────────────────
  // Moves one card in the requested direction using the same index logic.
  // Resets the auto-timer by cancelling the pending advance and re-scheduling
  // after PAUSE_MS, so the auto-step doesn't fire immediately after a click.

  function navigate(direction: "prev" | "next") {
    // Cancel any pending auto-advance so we get a fresh PAUSE_MS after the click
    pendingRef.current = false;

    if (direction === "next") {
      const next = stepRef.current + 1;

      if (next < cards.length) {
        stepRef.current = next;
        setTransEnabled(true);
        setStep(next);
      } else {
        // Slide to copy-2 position 0, then snap back
        stepRef.current = next;
        setTransEnabled(true);
        setStep(next);

        setTimeout(() => {
          setTransEnabled(false);
          stepRef.current = 0;
          setStep(0);
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              setTransEnabled(true);
            });
          });
        }, TRANS_MS + 60);
      }
    } else {
      // prev — step back, wrapping via the same two-copy logic
      const prev = stepRef.current - 1;

      if (prev >= 0) {
        stepRef.current = prev;
        setTransEnabled(true);
        setStep(prev);
      } else {
        // We're at 0 — jump invisibly to the last card of copy 1, then slide back
        setTransEnabled(false);
        stepRef.current = cards.length; // last card of copy 2... use copy-1 last
        // Actually: snap to copy-2's equivalent of the last position so we can
        // slide left (decrease) back into the visible range.
        // Pattern: set step = cards.length (first card of copy 2) without transition,
        // then step back to cards.length - 1 (last card of copy 1).
        setStep(cards.length);
        stepRef.current = cards.length;

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            const target = cards.length - 1;
            stepRef.current = target;
            setTransEnabled(true);
            setStep(target);
          });
        });
      }
    }

    // Re-schedule auto-timer: fire advanceFnRef after PAUSE_MS
    setTimeout(() => {
      if (!isPausedRef.current) {
        advanceFnRef.current();
      } else {
        pendingRef.current = true;
      }
    }, PAUSE_MS);
  }

  // ── Hover pause / resume ─────────────────────────────────────────────────

  function handleMouseEnter() {
    isPausedRef.current = true;
  }

  function handleMouseLeave() {
    isPausedRef.current = false;
    if (pendingRef.current) {
      advanceFnRef.current();
    }
  }

  return (
    <div
      className="ic-shell"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Left arrow */}
      <button
        className="ic-arrow ic-arrow-left"
        onClick={() => navigate("prev")}
        aria-label="Previous insights"
      >
        <ChevronLeft />
      </button>

      {/* Scrolling track */}
      <div
        className="insights-carousel"
        aria-label="Financial insights"
      >
        <div
          className="ic-track"
          style={{
            transform: `translateX(${-(step * CARD_SLOT)}px)`,
            transition: transEnabled
              ? `transform ${TRANS_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`
              : "none",
          }}
        >
          {repeated.map((card, i) => (
            <article
              key={`${card.id}-${i}`}
              className={`ic-card ic-tone-${card.tone}`}
            >
              <span className="ic-label">{card.label}</span>
              <span className="ic-value">{card.value}</span>
              <span className="ic-explanation">{card.explanation}</span>
            </article>
          ))}
        </div>
      </div>

      {/* Right arrow */}
      <button
        className="ic-arrow ic-arrow-right"
        onClick={() => navigate("next")}
        aria-label="Next insights"
      >
        <ChevronRight />
      </button>
    </div>
  );
}
