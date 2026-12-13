"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Command, FileSearch, LayoutDashboard, Receipt, TrendingUp } from "lucide-react";
import type { SearchResult } from "../../hooks/useGlobalSearch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  query: string;
  setQuery: (q: string) => void;
  amountFilter: number | null;
  setAmountFilter: (v: number | null) => void;
  results: SearchResult[];
  formatCurrency: (v: number) => string;
};

const quickActions = [
  {
    id: "route-dashboard",
    label: "Open Overview",
    hint: "Review the current operating cockpit",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "route-costs",
    label: "Log or review costs",
    hint: "Jump into the expenses workspace",
    href: "/operations/costs",
    icon: Receipt,
  },
  {
    id: "route-revenue",
    label: "Update revenue",
    hint: "Open the revenue entry page",
    href: "/operations/revenue",
    icon: TrendingUp,
  },
  {
    id: "route-insights",
    label: "Inspect anomalies",
    hint: "Open analysis and issue detection",
    href: "/insights/anomalies",
    icon: FileSearch,
  },
];

export default function GlobalSearch({
  isOpen,
  onClose,
  query,
  setQuery,
  amountFilter,
  setAmountFilter,
  results,
  formatCurrency,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);

  const commandItems = useMemo(() => {
    const recordItems = results.map((result) => ({
      id: result.id,
      kind: "record" as const,
      label: result.label,
      hint: result.sublabel,
      amount: formatCurrency(result.amount),
      result,
    }));

    return [...quickActions.map((action) => ({ ...action, kind: "route" as const })), ...recordItems];
  }, [formatCurrency, results]);

  useEffect(() => {
    if (!isOpen) return;
    const timeout = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timeout);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (commandItems.length === 0) return;

      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((index) => (index + 1) % commandItems.length);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((index) => (index - 1 + commandItems.length) % commandItems.length);
      } else if (event.key === "Enter") {
        event.preventDefault();
        const activeItem = commandItems[activeIndex];
        if (activeItem) {
          runCommand(activeItem, router, onClose);
        }
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [activeIndex, commandItems, isOpen, onClose, router]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="modal-card premium-surface"
        style={{ width: "min(760px, 100%)", maxHeight: "80vh", display: "flex", flexDirection: "column" }}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <p className="section-kicker">Command palette</p>
            <h2 className="mt-1 text-xl font-semibold text-[var(--text-primary)]">Navigate, review, and act faster</h2>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>

        <div className="mb-4 flex flex-col gap-3">
          <div className="flex gap-3">
            <label className="relative block min-w-0 flex-1">
              <Command className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                ref={inputRef}
                className="field h-11 pl-10"
                style={{ fontSize: "15px" }}
                placeholder='Search records or type "costs", "revenue", "insights"...'
                value={query}
                onChange={(event) => {
                  setActiveIndex(0);
                  setQuery(event.target.value);
                }}
                aria-label="Command palette search"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">Amount filter</span>
            {[null, 1000, 5000, 10000].map((value) => {
              const label = value === null ? "All records" : `${formatCurrency(value)}+`;
              const isActive = amountFilter === value;

              return (
                <button
                  key={label}
                  type="button"
                  className={cn("chip", isActive && "active")}
                  onClick={() => {
                    setActiveIndex(0);
                    setAmountFilter(value);
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="app-scroll-shadow flex-1 overflow-y-auto pr-1">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">Recommended actions</p>
            <p className="text-xs text-[var(--text-muted)]">Use ↑ ↓ and Enter</p>
          </div>

          <div className="grid gap-2">
            {commandItems.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={cn(
                  "content-card text-left",
                  index === activeIndex && "border-[var(--accent-border)] bg-[var(--accent-soft)]"
                )}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => runCommand(item, router, onClose)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 space-y-2">
                    <div className="flex items-center gap-2">
                      {item.kind === "route" ? (
                        <item.icon className="size-4 text-[var(--accent)]" />
                      ) : (
                        <Badge
                          variant="outline"
                          className={cn(
                            "rounded-full border-transparent",
                            item.result.type === "revenue"
                              ? "bg-[var(--success-soft)] text-[var(--success)]"
                              : "bg-[var(--info-soft)] text-[var(--info)]"
                          )}
                        >
                          {item.result.type === "revenue" ? "Revenue" : "Cost"}
                        </Badge>
                      )}
                      <span className="truncate font-semibold text-[var(--text-primary)]">{item.label}</span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">{item.hint}</p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    {item.kind === "record" ? (
                      <span className="metric-emphasis text-lg font-black text-[var(--text-primary)]">{item.amount}</span>
                    ) : null}
                    <ArrowRight className="size-4 text-[var(--text-muted)]" />
                  </div>
                </div>
              </button>
            ))}
          </div>

          {commandItems.length === 0 ? (
            <div className="empty-state mt-4">
              <h4 className="empty-title">No matching commands</h4>
              <p className="empty-text">Try a broader search term or remove the amount filter.</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function runCommand(
  item: (typeof quickActions)[number] | { kind: "record"; id: string; label: string; hint: string; amount: string; result: SearchResult },
  router: ReturnType<typeof useRouter>,
  onClose: () => void
) {
  if ("href" in item) {
    router.push(item.href);
    onClose();
    return;
  }

  const recordId = item.result.id.split("_")[1];

  if (item.result.type === "revenue") {
    router.push("/operations/revenue");
  } else {
    router.push(`/operations/costs?focusCost=${recordId}`);
  }

  onClose();
}
