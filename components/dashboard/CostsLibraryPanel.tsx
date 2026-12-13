"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, Copy, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import DataTable, { type DataColumn } from "../shared/DataTable";
import EmptyState from "../shared/EmptyState";
import FilterBar from "../shared/FilterBar";
import type { Cost } from "../../types/finance";

type Props = {
  selectedPeriodLabel: string;
  sortedMonthlyCosts: Cost[];
  sortedFixedCosts: Cost[];
  totalVisibleCosts: number;
  formatCurrency: (value: number) => string;
  resolveCategoryName: (cost: Cost) => string;
  onDuplicateCost: (cost: Cost) => void;
  onEditCost: (cost: Cost) => void;
  onDeleteCost: (cost: Cost) => void;
  libraryEmptyMessage: string;
  focusCostId?: number | null;
};

type SortKey = "name" | "category" | "amount" | "period";

export default function CostsLibraryPanel({
  selectedPeriodLabel,
  sortedMonthlyCosts,
  sortedFixedCosts,
  totalVisibleCosts,
  formatCurrency,
  resolveCategoryName,
  onDuplicateCost,
  onEditCost,
  onDeleteCost,
  libraryEmptyMessage,
  focusCostId = null,
}: Props) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "fixed" | "variable">("all");
  const [sortKey, setSortKey] = useState<SortKey>("amount");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const filteredRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const result = sortedMonthlyCosts.filter((cost) => {
      const categoryName = resolveCategoryName(cost).toLowerCase();
      const matchesQuery =
        !normalizedQuery ||
        cost.name.toLowerCase().includes(normalizedQuery) ||
        categoryName.includes(normalizedQuery) ||
        cost.period.includes(normalizedQuery);

      const matchesType =
        typeFilter === "all" || (typeFilter === "fixed" ? cost.is_fixed : !cost.is_fixed);

      return matchesQuery && matchesType;
    });

    return [...result].sort((left, right) => {
      const factor = sortDirection === "asc" ? 1 : -1;
      if (sortKey === "amount") return (left.amount - right.amount) * factor;
      if (sortKey === "period") return left.period.localeCompare(right.period) * factor;
      if (sortKey === "category") return resolveCategoryName(left).localeCompare(resolveCategoryName(right)) * factor;
      return left.name.localeCompare(right.name) * factor;
    });
  }, [query, resolveCategoryName, sortDirection, sortKey, sortedMonthlyCosts, typeFilter]);

  const visibleTotal = filteredRows.reduce((sum, cost) => sum + cost.amount, 0);

  const toggleSelection = (id: number) => {
    setSelectedIds((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));
  };

  const allVisibleSelected = filteredRows.length > 0 && filteredRows.every((row) => selectedIds.includes(row.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds((current) => current.filter((id) => !filteredRows.some((row) => row.id === id)));
      return;
    }

    setSelectedIds((current) => Array.from(new Set([...current, ...filteredRows.map((row) => row.id)])));
  };

  const selectedRows = filteredRows.filter((row) => selectedIds.includes(row.id));

  const cycleSort = (nextKey: SortKey) => {
    if (sortKey === nextKey) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(nextKey);
      setSortDirection(nextKey === "name" || nextKey === "category" || nextKey === "period" ? "asc" : "desc");
    }
  };

  const columns: DataColumn<Cost>[] = [
    {
      id: "select",
      header: (
        <input
          type="checkbox"
          checked={allVisibleSelected}
          aria-label="Select all visible expenses"
          onChange={toggleSelectAll}
        />
      ),
      className: "w-10",
      headerClassName: "w-10",
      cell: (cost) => (
        <input
          type="checkbox"
          checked={selectedIds.includes(cost.id)}
          aria-label={`Select ${cost.name}`}
          onChange={() => toggleSelection(cost.id)}
        />
      ),
    },
    {
      id: "expense",
      header: <SortButton label="Expense" active={sortKey === "name"} onClick={() => cycleSort("name")} />,
      cell: (cost) => (
        <div id={`cost-row-${cost.id}`} className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[var(--text-primary)]">{cost.name}</span>
            {cost.id === focusCostId ? (
              <Badge variant="outline" className="border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                Focused
              </Badge>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge
              variant="outline"
              className={cost.is_fixed ? "bg-[var(--info-soft)] text-[var(--info)]" : "bg-[var(--warning-soft)] text-[var(--warning)]"}
            >
              {cost.is_fixed ? "Recurring" : "One-off"}
            </Badge>
            <Badge variant="outline" className="bg-[var(--bg-soft)] text-[var(--text-secondary)]">
              {cost.period}
            </Badge>
            {cost.includes_vat ? (
              <Badge variant="outline" className="bg-[var(--success-soft)] text-[var(--success)]">
                ex-VAT saved
              </Badge>
            ) : null}
          </div>
        </div>
      ),
    },
    {
      id: "category",
      header: <SortButton label="Category" active={sortKey === "category"} onClick={() => cycleSort("category")} />,
      cell: (cost) => (
        <div className="space-y-1">
          <p className="font-medium text-[var(--text-primary)]">{resolveCategoryName(cost)}</p>
          <p className="text-xs text-[var(--text-muted)]">
            {cost.is_fixed
              ? `Runs from ${cost.start_period || cost.period}${cost.end_period ? ` to ${cost.end_period}` : ""}`
              : `Applied in ${cost.period}`}
          </p>
        </div>
      ),
    },
    {
      id: "amount",
      header: <SortButton label="Amount" active={sortKey === "amount"} onClick={() => cycleSort("amount")} />,
      headerClassName: "text-right",
      className: "text-right",
      cell: (cost) => (
        <span className="metric-emphasis text-lg font-black text-[var(--text-primary)]">{formatCurrency(cost.amount)}</span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      headerClassName: "text-right",
      className: "text-right",
      cell: (cost) => (
        <div className="flex justify-end gap-2">
          <IconAction label="Duplicate" onClick={() => onDuplicateCost(cost)} icon={<Copy className="size-3.5" />} />
          <IconAction label="Edit" onClick={() => onEditCost(cost)} icon={<Pencil className="size-3.5" />} />
          <IconAction label="Delete" onClick={() => onDeleteCost(cost)} icon={<Trash2 className="size-3.5" />} danger />
        </div>
      ),
    },
  ];

  return (
    <div className="panel">
      <div className="section-head">
        <div>
          <h3 className="section-title">Expense Library</h3>
          <p className="section-text">
            Review, filter, and act on the expenses affecting {selectedPeriodLabel}.
          </p>
        </div>
      </div>

      <div className="summary-grid mb-5">
        <SummaryTile label="Visible expenses" value={String(filteredRows.length)} detail="Rows matching your current view" />
        <SummaryTile label="Visible spend" value={formatCurrency(visibleTotal)} detail="Amount represented in the table" />
        <SummaryTile label="Recurring items" value={String(sortedFixedCosts.length)} detail="Expenses carrying across months" />
        <SummaryTile label="Current view total" value={formatCurrency(totalVisibleCosts)} detail="Active costs for this period" />
      </div>

      <FilterBar
        title="Filter and review"
        description="Use search, type filters, and sorting before you duplicate, edit, or clean up records."
        searchValue={query}
        searchPlaceholder="Search by name, period, or category"
        onSearchChange={setQuery}
        chips={[
          { id: "all", label: "All expenses" },
          { id: "fixed", label: "Recurring only" },
          { id: "variable", label: "One-off only" },
        ]}
        activeChip={typeFilter}
        onChipSelect={(id) => setTypeFilter(id as typeof typeFilter)}
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={selectedRows.length === 0}
              onClick={() => selectedRows.forEach((row) => onDuplicateCost(row))}
            >
              Duplicate selected
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setSelectedIds([])}>
              Clear selection
            </Button>
          </>
        }
      />

      <div className="mt-5">
        <DataTable
          columns={columns}
          rows={filteredRows}
          getRowId={(row) => String(row.id)}
          rowClassName={(row) =>
            row.id === focusCostId ? "bg-[color-mix(in_srgb,var(--accent-soft)_68%,transparent)]" : undefined
          }
          empty={
            <EmptyState
              title="No expenses match the current view"
              message={libraryEmptyMessage}
            />
          }
        />
      </div>
    </div>
  );
}

function SortButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-secondary)]"
    >
      {label}
      <ArrowUpDown className={`size-3 ${active ? "text-[var(--accent)]" : ""}`} />
    </button>
  );
}

function SummaryTile({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="surface-card">
      <p style={{ margin: 0, fontSize: "12px", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.12em" }}>
        {label}
      </p>
      <p style={{ margin: "8px 0 6px", fontSize: "28px", fontWeight: 900, color: "var(--text-primary)" }}>{value}</p>
      <p style={{ margin: 0, fontSize: "12px", color: "var(--text-muted)", lineHeight: 1.5 }}>{detail}</p>
    </div>
  );
}

function IconAction({
  label,
  icon,
  onClick,
  danger = false,
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      aria-label={label}
      className={
        danger
          ? "border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)] hover:bg-[var(--danger-soft)]"
          : "border-[var(--border)] bg-[var(--bg-panel)] text-[var(--text-secondary)] hover:bg-[var(--bg-soft)]"
      }
      onClick={onClick}
    >
      {icon}
    </Button>
  );
}
