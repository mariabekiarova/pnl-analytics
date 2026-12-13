"use client";

import { useState } from "react";
import type { Alert } from "../../hooks/useAlerts";

type Props = {
  alerts: Alert[];
};

export default function AlertBanner({ alerts }: Props) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  const visible = alerts.filter((a) => !dismissed.has(a.id));
  if (visible.length === 0) return null;

  const dismiss = (id: string) =>
    setDismissed((prev) => new Set([...prev, id]));

  return (
    <div
      style={{ display: "grid", gap: "8px", marginBottom: "16px" }}
      role="alert"
      aria-live="polite"
    >
      {visible.map((alert) => {
        const isCritical = alert.type === "critical";
        return (
          <div
            key={alert.id}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "12px",
              padding: "14px 18px",
              borderRadius: "14px",
              border: `1px solid ${isCritical ? "var(--danger-border)" : "var(--warning-border)"}`,
              background: isCritical ? "var(--danger-soft)" : "var(--warning-soft)",
              borderLeft: `4px solid ${isCritical ? "var(--danger)" : "var(--warning)"}`,
            }}
          >
            <span style={{ fontSize: "18px", flexShrink: 0, marginTop: "1px" }}>
              {isCritical ? "🔴" : "🟡"}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                margin: 0,
                fontWeight: 700,
                fontSize: "14px",
                color: isCritical ? "var(--danger)" : "var(--warning)",
              }}>
                {alert.title}
              </p>
              <p style={{ margin: "4px 0 0", fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                {alert.message}
              </p>
            </div>
            <button
              onClick={() => dismiss(alert.id)}
              aria-label={`Dismiss ${alert.title}`}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--text-muted)",
                fontSize: "16px",
                padding: "2px",
                flexShrink: 0,
              }}
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}
