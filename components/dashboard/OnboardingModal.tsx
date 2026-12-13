"use client";

import { useState } from "react";
import { supabase } from "../../app/supabase";

type Props = {
  selectedPeriod: string;
  selectedMonth: string;
  selectedYear: number;
  onComplete: () => void;
  onDismiss: () => void;
};

export default function OnboardingModal({
  selectedPeriod,
  selectedMonth,
  selectedYear,
  onComplete,
  onDismiss,
}: Props) {
  const [step, setStep] = useState(1);

  // Step 2 — Revenue
  const [revenueAmount, setRevenueAmount] = useState("");
  const [isSavingRevenue, setIsSavingRevenue] = useState(false);
  const [revenueError, setRevenueError] = useState("");

  // Step 3 — Cost
  const [costName, setCostName] = useState("");
  const [costAmount, setCostAmount] = useState("");
  const [isSavingCost, setIsSavingCost] = useState(false);
  const [costError, setCostError] = useState("");

  const handleDismiss = () => {
    localStorage.setItem("pnl_onboarding_v1", "done");
    onDismiss();
  };

  const handleSaveRevenue = async () => {
    const amount = Number(revenueAmount);
    if (!revenueAmount.trim() || isNaN(amount) || amount <= 0) {
      setRevenueError("Please enter a valid revenue amount.");
      return;
    }
    setRevenueError("");
    setIsSavingRevenue(true);

    const { error } = await supabase
      .from("revenues")
      .upsert([{ amount, period: selectedPeriod, month: selectedMonth }], {
        onConflict: "period",
      });

    setIsSavingRevenue(false);

    if (error) {
      setRevenueError("Failed to save. Please try again.");
      return;
    }

    setStep(3);
  };

  const handleSaveCost = async () => {
    const amount = Number(costAmount);
    if (!costName.trim() || !costAmount.trim() || isNaN(amount) || amount <= 0) {
      setCostError("Please fill in both cost name and amount.");
      return;
    }
    setCostError("");
    setIsSavingCost(true);

    const { error } = await supabase.from("costs").insert([
      {
        name: costName.trim(),
        amount,
        category: "General & Administrative",
        month: selectedMonth,
        year: selectedYear,
        period: selectedPeriod,
        is_fixed: false,
        is_active: true,
        updated_at: new Date().toISOString(),
      },
    ]);

    setIsSavingCost(false);

    if (error) {
      setCostError("Failed to save. Please try again.");
      return;
    }

    localStorage.setItem("pnl_onboarding_v1", "done");
    onComplete();
  };

  const handleSkipCost = () => {
    localStorage.setItem("pnl_onboarding_v1", "done");
    onComplete();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card" style={{ width: "min(560px, 100%)" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "24px",
          }}
        >
          <div>
            <div
              style={{
                display: "flex",
                gap: "6px",
                marginBottom: "12px",
              }}
            >
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  style={{
                    width: s === step ? "24px" : "8px",
                    height: "8px",
                    borderRadius: "999px",
                    background: s <= step ? "#0f172a" : "#e7eaf1",
                    transition: "all 0.2s ease",
                  }}
                />
              ))}
            </div>
            <p
              style={{
                margin: 0,
                fontSize: "13px",
                fontWeight: 800,
                color: "#64748b",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
              }}
            >
              Step {step} of 3
            </p>
          </div>
          <button
            onClick={handleDismiss}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "20px",
              color: "#94a3b8",
              padding: "4px",
              lineHeight: 1,
            }}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Step 1 — Welcome */}
        {step === 1 && (
          <>
            <h2
              style={{
                margin: "0 0 12px",
                fontSize: "28px",
                fontWeight: 900,
                lineHeight: 1.1,
              }}
            >
              Welcome to P&L Dashboard
            </h2>
            <p style={{ margin: "0 0 20px", color: "#64748b", lineHeight: 1.65 }}>
              Track your business profitability in minutes. Here&apos;s what you can do:
            </p>
            <div style={{ display: "grid", gap: "10px", marginBottom: "28px" }}>
              {[
                {
                  icon: "⚡",
                  title: "Instant profit calculation",
                  desc: "Revenue minus costs, calculated in real time.",
                },
                {
                  icon: "📊",
                  title: "Smart cost insights",
                  desc: "Fixed vs variable cost analysis and category breakdowns.",
                },
                {
                  icon: "🔮",
                  title: "Revenue forecasting",
                  desc: "Linear projections based on your historical trends.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  style={{
                    display: "flex",
                    gap: "14px",
                    alignItems: "flex-start",
                    padding: "14px",
                    background: "#f8fafc",
                    borderRadius: "14px",
                    border: "1px solid #e7eaf1",
                  }}
                >
                  <span style={{ fontSize: "20px", lineHeight: 1 }}>{item.icon}</span>
                  <div>
                    <p style={{ margin: 0, fontWeight: 800, fontSize: "15px" }}>{item.title}</p>
                    <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: "13px" }}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <button
              className="btn btn-primary"
              style={{ width: "100%" }}
              onClick={() => setStep(2)}
            >
              Get started →
            </button>
          </>
        )}

        {/* Step 2 — Revenue */}
        {step === 2 && (
          <>
            <h2
              style={{
                margin: "0 0 8px",
                fontSize: "26px",
                fontWeight: 900,
                lineHeight: 1.1,
              }}
            >
              Set your first revenue
            </h2>
            <p style={{ margin: "0 0 20px", color: "#64748b", fontSize: "15px" }}>
              Enter how much revenue you made this period ({selectedPeriod}).
            </p>
            <div style={{ marginBottom: "16px" }}>
              <label className="label">Revenue amount ($)</label>
              <input
                type="number"
                className="field"
                placeholder="e.g. 25000"
                value={revenueAmount}
                onChange={(e) => setRevenueAmount(e.target.value)}
                autoFocus
              />
              {revenueError && (
                <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#be123c" }}>
                  {revenueError}
                </p>
              )}
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => void handleSaveRevenue()}
                disabled={isSavingRevenue}
              >
                {isSavingRevenue ? "Saving..." : "Save revenue →"}
              </button>
              <button
                className="btn btn-muted"
                onClick={() => setStep(3)}
              >
                Skip
              </button>
            </div>
          </>
        )}

        {/* Step 3 — Cost */}
        {step === 3 && (
          <>
            <h2
              style={{
                margin: "0 0 8px",
                fontSize: "26px",
                fontWeight: 900,
                lineHeight: 1.1,
              }}
            >
              Add your first cost
            </h2>
            <p style={{ margin: "0 0 20px", color: "#64748b", fontSize: "15px" }}>
              What was your biggest expense this period?
            </p>
            <div className="form-grid-2" style={{ marginBottom: "16px" }}>
              <div>
                <label className="label">Cost name</label>
                <input
                  type="text"
                  className="field"
                  placeholder="e.g. Office Rent"
                  value={costName}
                  onChange={(e) => setCostName(e.target.value)}
                  autoFocus
                />
              </div>
              <div>
                <label className="label">Amount ($)</label>
                <input
                  type="number"
                  className="field"
                  placeholder="e.g. 2000"
                  value={costAmount}
                  onChange={(e) => setCostAmount(e.target.value)}
                />
              </div>
            </div>
            {costError && (
              <p style={{ margin: "0 0 12px", fontSize: "13px", color: "#be123c" }}>
                {costError}
              </p>
            )}
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => void handleSaveCost()}
                disabled={isSavingCost}
              >
                {isSavingCost ? "Saving..." : "Save & finish"}
              </button>
              <button
                className="btn btn-muted"
                onClick={handleSkipCost}
              >
                Skip
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
