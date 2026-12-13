"use client";

import type { Tier } from "../../hooks/useTier";

type Props = {
  feature: string;
  canAccess: boolean;
  requiredTier?: Tier;
  onUpgrade?: () => void;
  children: React.ReactNode;
  /** If true, renders a blurred overlay instead of hiding content */
  blur?: boolean;
};

export default function TierGate({ canAccess, requiredTier = "pro", onUpgrade, children, blur = true }: Props) {
  if (canAccess) return <>{children}</>;

  const tierLabel = requiredTier === "pro" ? "Pro" : "Scale";

  if (blur) {
    return (
      <div style={{ position: "relative" }}>
        <div style={{ filter: "blur(4px)", pointerEvents: "none", userSelect: "none", opacity: 0.6 }}>
          {children}
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            background: "rgba(var(--bg-panel-rgb, 255,255,255), 0.7)",
            backdropFilter: "blur(2px)",
            borderRadius: "16px",
            zIndex: 10,
          }}
        >
          <span style={{ fontSize: "22px" }}>🔒</span>
          <p style={{ margin: 0, fontWeight: 700, fontSize: "15px", color: "var(--text-primary)", textAlign: "center" }}>
            {tierLabel} feature
          </p>
          {onUpgrade && (
            <button className="btn btn-primary btn-small" onClick={onUpgrade}>
              Upgrade to {tierLabel}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="surface-card"
      style={{ textAlign: "center", padding: "32px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}
    >
      <span style={{ fontSize: "28px" }}>🔒</span>
      <p style={{ margin: 0, fontWeight: 700, fontSize: "16px" }}>{tierLabel} feature</p>
      <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "14px" }}>
        Upgrade to {tierLabel} to unlock this feature.
      </p>
      {onUpgrade && (
        <button className="btn btn-primary btn-small" onClick={onUpgrade}>
          Upgrade to {tierLabel}
        </button>
      )}
    </div>
  );
}
