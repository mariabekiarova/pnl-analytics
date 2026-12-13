"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarRange, CircleDollarSign, Layers3, Repeat, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Category } from "../../types/finance";
import type { BulkCostInput } from "../../hooks/useDashboardData";
import { buildPeriod, months } from "../../utils/period";

type Props = {
  editingCostId: number | null;
  name: string;
  setName: (value: string) => void;
  amount: string;
  setAmount: (value: string) => void;
  includesVat: boolean;
  setIncludesVat: (value: boolean) => void;
  selectedCategoryId: string;
  setSelectedCategoryId: (value: string) => void;
  categories: Category[];
  year: number;
  setYear: (value: number) => void;
  yearOptions: number[];
  month: string;
  setMonth: (value: string) => void;
  isFixed: boolean;
  setIsFixed: (value: boolean) => void;
  fixedStartPeriod: string;
  setFixedStartPeriod: (value: string) => void;
  fixedEndPeriod: string;
  setFixedEndPeriod: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
  onSaveBulk: (rows: BulkCostInput[]) => Promise<void>;
  isSavingCost: boolean;
};

type BulkRow = {
  name: string;
  amount: string;
  includesVat: boolean;
  categoryId: string;
  isFixed: boolean;
  period: string;
};

function makeBulkRow(defaultPeriod: string, defaultCategoryId: string): BulkRow {
  return {
    name: "",
    amount: "",
    includesVat: false,
    categoryId: defaultCategoryId,
    isFixed: false,
    period: defaultPeriod,
  };
}

export default function CostFormPanel({
  editingCostId,
  name,
  setName,
  amount,
  setAmount,
  includesVat,
  setIncludesVat,
  selectedCategoryId,
  setSelectedCategoryId,
  categories,
  year,
  setYear,
  yearOptions,
  month,
  setMonth,
  isFixed,
  setIsFixed,
  fixedStartPeriod,
  setFixedStartPeriod,
  fixedEndPeriod,
  setFixedEndPeriod,
  onSave,
  onCancel,
  onSaveBulk,
  isSavingCost,
}: Props) {
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [bulkRows, setBulkRows] = useState<BulkRow[]>([]);
  const defaultPeriod = buildPeriod(year, month);
  const defaultCategoryId = categories[0]?.id ?? "";

  useEffect(() => {
    if (bulkRows.length === 0) {
      setBulkRows(Array.from({ length: 4 }, () => makeBulkRow(defaultPeriod, defaultCategoryId)));
    }
  }, [bulkRows.length, defaultCategoryId, defaultPeriod]);

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.name.localeCompare(b.name)),
    [categories]
  );

  const grossNumber = Number(amount);
  const netAmount =
    includesVat && !Number.isNaN(grossNumber) && grossNumber > 0 ? Math.round(grossNumber / 1.2) : null;

  const startPeriod = splitPeriod(fixedStartPeriod || defaultPeriod);
  const endPeriod = splitPeriod(fixedEndPeriod || "");
  const validationMessage = getValidationMessage(name, amount, isFixed, fixedStartPeriod, fixedEndPeriod);

  useEffect(() => {
    setIncludesVat(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingCostId]);

  const updateBulkRow = (index: number, field: keyof BulkRow, value: string | boolean) => {
    setBulkRows((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, [field]: value } : row)));
  };

  const addBulkRow = () => {
    setBulkRows((current) => [...current, makeBulkRow(defaultPeriod, defaultCategoryId)]);
  };

  const handleSaveBulk = async () => {
    const mapped: BulkCostInput[] = bulkRows
      .filter((row) => row.name.trim() && row.amount.trim())
      .map((row) => {
        const [rowYearRaw, rowMonthRaw] = row.period.split("-");
        const rowYear = Number(rowYearRaw) || year;
        const rowMonthIndex = Number(rowMonthRaw) - 1;
        const rowMonth = months[rowMonthIndex] || month;
        const rawAmount = Number(row.amount);
        const finalAmount = row.includesVat ? Math.round(rawAmount / 1.2) : rawAmount;
        return {
          name: row.name,
          amount: finalAmount,
          categoryId: row.categoryId,
          isFixed: row.isFixed,
          period: row.period,
          month: rowMonth,
          year: rowYear,
        };
      });

    await onSaveBulk(mapped);
    setBulkRows(Array.from({ length: 4 }, () => makeBulkRow(defaultPeriod, defaultCategoryId)));
  };

  return (
    <div className="panel">
      <div className="section-head">
        <div>
          <h3 className="section-title">
            {editingCostId !== null ? "Update Expense" : isBulkMode ? "Bulk Expense Import" : "Add Expense"}
          </h3>
          <p className="section-text">
            {isBulkMode
              ? "Bring in multiple rows at once with safer defaults and VAT awareness."
              : "Log one-off or recurring expenses without exposing raw accounting mechanics."}
          </p>
        </div>

        {editingCostId === null ? (
          <div className="flex gap-2">
            <Button
              type="button"
              variant={!isBulkMode ? "default" : "outline"}
              size="sm"
              onClick={() => setIsBulkMode(false)}
            >
              Guided entry
            </Button>
            <Button
              type="button"
              variant={isBulkMode ? "default" : "outline"}
              size="sm"
              onClick={() => setIsBulkMode(true)}
            >
              Bulk import
            </Button>
          </div>
        ) : null}
      </div>

      {isBulkMode ? (
        <>
          <div className="helper-callout mb-4">
            <strong style={{ display: "block", marginBottom: "6px" }}>Fast import, safer defaults</strong>
            <span className="muted">
              Use this for monthly batches. Recurring rows still map to the same fixed-cost logic already used by the
              app.
            </span>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px", minWidth: "720px" }}>
              <thead>
                <tr>
                  {["Expense", "Amount", "VAT", "Category", "Timing", "Period"].map((header) => (
                    <th
                      key={header}
                      style={{
                        textAlign: "left",
                        padding: "10px 12px",
                        color: "var(--text-secondary)",
                        fontWeight: 700,
                        borderBottom: "2px solid var(--border)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bulkRows.map((row, index) => (
                  <tr key={`${row.period}-${index}`} style={{ borderBottom: "1px solid var(--border)" }}>
                    <td style={{ padding: "8px 12px" }}>
                      <input
                        type="text"
                        className="field"
                        style={{ fontSize: "13px", padding: "9px 11px" }}
                        placeholder="Expense name"
                        value={row.name}
                        onChange={(event) => updateBulkRow(index, "name", event.target.value)}
                      />
                    </td>
                    <td style={{ padding: "8px 12px" }}>
                      <input
                        type="number"
                        className="field"
                        style={{ fontSize: "13px", padding: "9px 11px" }}
                        placeholder="0"
                        value={row.amount}
                        onChange={(event) => updateBulkRow(index, "amount", event.target.value)}
                      />
                    </td>
                    <td style={{ padding: "8px 12px" }}>
                      <label className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                        <input
                          type="checkbox"
                          checked={row.includesVat}
                          onChange={(event) => updateBulkRow(index, "includesVat", event.target.checked)}
                        />
                        Includes VAT
                      </label>
                    </td>
                    <td style={{ padding: "8px 12px" }}>
                      <select
                        className="select"
                        style={{ fontSize: "13px", padding: "9px 11px" }}
                        value={row.categoryId}
                        onChange={(event) => updateBulkRow(index, "categoryId", event.target.value)}
                      >
                        <option value="">Uncategorized</option>
                        {sortedCategories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td style={{ padding: "8px 12px" }}>
                      <select
                        className="select"
                        style={{ fontSize: "13px", padding: "9px 11px" }}
                        value={row.isFixed ? "fixed" : "variable"}
                        onChange={(event) => updateBulkRow(index, "isFixed", event.target.value === "fixed")}
                      >
                        <option value="variable">One-off</option>
                        <option value="fixed">Recurring</option>
                      </select>
                    </td>
                    <td style={{ padding: "8px 12px" }}>
                      <input
                        type="text"
                        className="field"
                        style={{ fontSize: "13px", padding: "9px 11px" }}
                        placeholder={defaultPeriod}
                        value={row.period}
                        onChange={(event) => updateBulkRow(index, "period", event.target.value)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="actions-row">
            <Button type="button" onClick={() => void handleSaveBulk()} disabled={isSavingCost}>
              {isSavingCost ? "Saving..." : "Save import"}
            </Button>
            <Button type="button" variant="outline" onClick={addBulkRow}>
              Add row
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="mb-5 grid gap-3 md:grid-cols-3">
            <ChoiceCard
              icon={<CircleDollarSign className="size-4" />}
              title="One-off expense"
              description="Apply this cost to a single month."
              active={!isFixed}
              onClick={() => setIsFixed(false)}
            />
            <ChoiceCard
              icon={<Repeat className="size-4" />}
              title="Recurring expense"
              description="Carry this cost across future months."
              active={isFixed}
              onClick={() => {
                setIsFixed(true);
                if (!fixedStartPeriod) setFixedStartPeriod(defaultPeriod);
              }}
            />
            <div className="content-card flex flex-col justify-between gap-3">
              <div>
                <p className="section-kicker">Current destination</p>
                <p className="mt-2 text-lg font-semibold text-[var(--text-primary)]">{buildPeriod(year, month)}</p>
              </div>
              <Badge
                variant="outline"
                className="w-fit rounded-full border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
              >
                Smart defaults enabled
              </Badge>
            </div>
          </div>

          <div className="form-grid-2">
            <div>
              <label className="label">What is this expense?</label>
              <input
                type="text"
                placeholder="e.g. Payroll, Hosting, Insurance"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="field"
              />
            </div>

            <div>
              <label className="label">Amount</label>
              <input
                type="number"
                placeholder="Enter the total amount"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className="field"
              />
              <label className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={includesVat}
                  onChange={(event) => setIncludesVat(event.target.checked)}
                />
                This amount includes VAT
              </label>
              {includesVat && netAmount !== null ? (
                <div
                  style={{
                    marginTop: "10px",
                    borderRadius: "14px",
                    border: "1px solid var(--success-border)",
                    background: "var(--success-soft)",
                    padding: "12px 14px",
                  }}
                >
                  <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "var(--success)" }}>
                    Net expense saved to reports: {netAmount.toLocaleString()}
                  </p>
                  <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--text-secondary)" }}>
                    The app keeps the existing ex-VAT calculation logic unchanged.
                  </p>
                </div>
              ) : null}
            </div>

            <div>
              <label className="label">Category</label>
              <select
                value={selectedCategoryId}
                onChange={(event) => setSelectedCategoryId(event.target.value)}
                className="select"
              >
                <option value="">Uncategorized</option>
                {sortedCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <p style={{ margin: "6px 0 0", fontSize: "12px", color: "var(--text-muted)" }}>
                Categories improve trends, anomaly detection, and reporting.
              </p>
            </div>

            <div>
              <label className="label">{isFixed ? "First month to apply" : "Month to apply"}</label>
              <div className="grid grid-cols-2 gap-3">
                <select value={month} onChange={(event) => setMonth(event.target.value)} className="select">
                  {months.map((monthOption) => (
                    <option key={monthOption} value={monthOption}>
                      {monthOption}
                    </option>
                  ))}
                </select>
                <select value={year} onChange={(event) => setYear(Number(event.target.value))} className="select">
                  {yearOptions.map((yearOption) => (
                    <option key={yearOption} value={yearOption}>
                      {yearOption}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="content-card">
              <div className="mb-3 flex items-center gap-2">
                <CalendarRange className="size-4 text-[var(--accent)]" />
                <strong className="text-sm text-[var(--text-primary)]">Reporting logic</strong>
              </div>
              <p className="text-sm leading-6 text-[var(--text-secondary)]">
                {isFixed
                  ? "This recurring expense will remain active from the chosen start month until you optionally end it."
                  : "This one-off expense will apply only to the selected month."}
              </p>
            </div>

            <div className="content-card">
              <div className="mb-3 flex items-center gap-2">
                <Layers3 className="size-4 text-[var(--accent)]" />
                <strong className="text-sm text-[var(--text-primary)]">Destination period</strong>
              </div>
              <p className="text-sm leading-6 text-[var(--text-secondary)]">
                This entry will save against <strong>{buildPeriod(year, month)}</strong>.
              </p>
            </div>
          </div>

          {isFixed ? (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <PeriodControl
                label="Recurring start"
                period={{ ...startPeriod, year: startPeriod.year === "" ? "" : Number(startPeriod.year) }}
                yearOptions={yearOptions}
                onChange={(next) => setFixedStartPeriod(next.year !== "" ? buildPeriod(next.year, next.month) : "")}
              />

              <PeriodControl
                label="Recurring end"
                optional
                period={{ ...endPeriod, year: endPeriod.year === "" ? "" : Number(endPeriod.year) }}
                yearOptions={yearOptions}
                onChange={(next) => setFixedEndPeriod(next.year && next.month ? buildPeriod(next.year, next.month) : "")}
              />
            </div>
          ) : null}

          {validationMessage ? (
            <div
              style={{
                marginTop: "16px",
                borderRadius: "14px",
                border: "1px solid var(--warning-border)",
                background: "var(--warning-soft)",
                padding: "12px 14px",
              }}
            >
              <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "var(--warning)" }}>{validationMessage}</p>
            </div>
          ) : (
            <div
              style={{
                marginTop: "16px",
                borderRadius: "14px",
                border: "1px solid var(--accent-border)",
                background: "var(--accent-soft)",
                padding: "12px 14px",
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <Sparkles className="size-4 text-[var(--accent)]" />
              <p style={{ margin: 0, fontSize: "13px", color: "var(--text-secondary)" }}>
                Your existing cost logic stays intact. This redesign only makes period and VAT choices easier to use.
              </p>
            </div>
          )}

          <div className="actions-row">
            <Button type="button" onClick={onSave} disabled={isSavingCost || Boolean(validationMessage)}>
              {isSavingCost ? "Saving..." : editingCostId !== null ? "Update expense" : "Save expense"}
            </Button>

            {editingCostId !== null ? (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel edit
              </Button>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}

function ChoiceCard({
  icon,
  title,
  description,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="content-card text-left"
      style={{
        borderColor: active ? "var(--accent-border)" : undefined,
        background: active ? "var(--accent-soft)" : undefined,
      }}
      onClick={onClick}
    >
      <div className="mb-3 flex items-center gap-2 text-[var(--accent)]">{icon}</div>
      <p style={{ margin: 0, fontWeight: 800, fontSize: "15px", color: "var(--text-primary)" }}>{title}</p>
      <p style={{ margin: "6px 0 0", fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.6 }}>
        {description}
      </p>
    </button>
  );
}

function PeriodControl({
  label,
  period,
  yearOptions,
  onChange,
  optional = false,
}: {
  label: string;
  period: { year: number | ""; month: string };
  yearOptions: number[];
  onChange: (next: { year: number | ""; month: string }) => void;
  optional?: boolean;
}) {
  return (
    <div className="content-card">
      <label className="label">{label}</label>
      <div className="grid grid-cols-2 gap-3">
        <select
          value={period.month}
          onChange={(event) => onChange({ ...period, month: event.target.value })}
          className="select"
        >
          {optional ? <option value="">No end month</option> : null}
          {months.map((monthOption) => (
            <option key={monthOption} value={monthOption}>
              {monthOption}
            </option>
          ))}
        </select>
        <select
          value={period.year}
          onChange={(event) => onChange({ ...period, year: event.target.value ? Number(event.target.value) : "" })}
          className="select"
        >
          {optional ? <option value="">No end year</option> : null}
          {yearOptions.map((yearOption) => (
            <option key={yearOption} value={yearOption}>
              {yearOption}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function splitPeriod(period: string) {
  if (!period) return { year: "" as number | "", month: "" };

  const [year, monthIndex] = period.split("-");
  const month = months[Number(monthIndex) - 1] ?? "";
  return {
    year: year ? Number(year) : "",
    month,
  };
}

function getValidationMessage(
  name: string,
  amount: string,
  isFixed: boolean,
  fixedStartPeriod: string,
  fixedEndPeriod: string
) {
  if (!name.trim()) return "Add an expense name so the record is usable in reports and search.";

  const parsedAmount = Number(amount);
  if (!amount.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
    return "Enter a positive amount before saving.";
  }

  if (isFixed && fixedStartPeriod && fixedEndPeriod && fixedStartPeriod > fixedEndPeriod) {
    return "Recurring end month must be after the recurring start month.";
  }

  return "";
}
