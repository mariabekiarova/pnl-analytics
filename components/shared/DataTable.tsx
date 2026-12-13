"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export type DataColumn<T> = {
  id: string;
  header: React.ReactNode;
  className?: string;
  headerClassName?: string;
  cell: (row: T) => React.ReactNode;
};

import type { Transition } from "framer-motion";

function rowTransition(i: number): Transition {
  return {
    duration: 0.3,
    delay: Math.min(i * 0.04, 0.4),
    ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
  };
}

export default function DataTable<T>({
  columns,
  rows,
  getRowId,
  empty,
  rowClassName,
}: {
  columns: DataColumn<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  empty?: React.ReactNode;
  rowClassName?: (row: T) => string | undefined;
}) {
  if (rows.length === 0) {
    return empty ? <>{empty}</> : null;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-separate border-spacing-0 text-sm">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.id}
                className={cn(
                  "border-b border-[var(--border)] px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-secondary)] sticky top-0 bg-[var(--bg-panel)] z-10",
                  column.headerClassName
                )}
                style={{
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                }}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <motion.tr
              key={getRowId(row)}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={rowTransition(i)}
              className={cn(
                "transition-colors hover:bg-[color-mix(in_srgb,var(--bg-soft)_72%,transparent)]",
                rowClassName?.(row)
              )}
              style={{ willChange: "transform, opacity" }}
            >
              {columns.map((column) => (
                <td
                  key={column.id}
                  className={cn(
                    "border-b border-[color-mix(in_srgb,var(--border)_72%,transparent)] px-4 py-3 align-top",
                    column.className
                  )}
                >
                  {column.cell(row)}
                </td>
              ))}
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
