"use client";

import { useMemo, useState } from "react";
import { supabase } from "../../app/supabase";
import type { BusinessModel } from "../../hooks/useBusinessModel";
import type { Goals } from "../../hooks/useGoals";

type Props = {
  selectedPeriod: string;
  selectedMonth: string;
  selectedYear: number;
  onComplete: (model: BusinessModel, goals: Goals) => void;
  onDismiss: () => void;
};

const BUSINESS_MODELS: { value: BusinessModel; label: string; desc: string }[] = [
  { value: "SaaS", label: "SaaS", desc: "Subscription software with recurring revenue." },
  { value: "Ecommerce", label: "Ecommerce", desc: "Online retail with product sales and fulfillment costs." },
  { value: "Agency", label: "Agency", desc: "Client services, retainers, and project delivery." },
  { value: "Freelance", label: "Freelance", desc: "Independent client work and project-based income." },
  { value: "Other", label: "Other", desc: "A different operating model or mixed business." },
];

const TOTAL_STEPS = 3;

export default function SmartOnboardingWizard({
  selectedPeriod,
  selectedMonth,
  selectedYear,
  onComplete,
  onDismiss,
}: Props) {
  const [step, setStep] = useState(1);
  const [selectedModel, setSelectedModel] = useState<BusinessModel | null>(null);
  const [revenue, setRevenue] = useState("");
  const [costs, setCosts] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [targetRevenue, setTargetRevenue] = useState("");
  const [targetMargin, setTargetMargin] = useState("");

  const progressPct = ((step - 1) / TOTAL_STEPS) * 100;
  const setupPeriodLabel = `${selectedMonth} ${selectedYear}`;
  const seedContext = useMemo(
    () => ({
      period: selectedPeriod,
      month: selectedMonth,
      year: selectedYear,
    }),
    [selectedMonth, selectedPeriod, selectedYear],
  );

  const handleDismiss = () => {
    localStorage.setItem("pnl_onboarding_v2", "done");
    localStorage.setItem("pnl_onboarding_v1", "done");
    onDismiss();
  };

  const handleStep1Next = () => {
    if (!selectedModel) return;
    localStorage.setItem("pnl_business_model", selectedModel);
    setStep(2);
  };

  const handleStep2Next = async () => {
    const revenueAmount = Number(revenue);
    const costAmount = Number(costs);

    if (revenue && (Number.isNaN(revenueAmount) || revenueAmount < 0)) {
      setSaveError("Please enter a valid revenue amount.");
      return;
    }

    if (costs && (Number.isNaN(costAmount) || costAmount < 0)) {
      setSaveError("Please enter a valid cost amount.");
      return;
    }

    setSaveError("");

    if (revenue || costs) {
      setIsSaving(true);

      if (revenueAmount > 0) {
        await supabase.from("revenues").upsert(
          [{ amount: revenueAmount, period: seedContext.period, month: seedContext.month }],
          { onConflict: "period" },
        );
      }

      if (costAmount > 0) {
        await supabase.from("costs").insert([{
          name: `Initial costs (${seedContext.month})`,
          amount: costAmount,
          category: "General & Administrative",
          month: seedContext.month,
          year: seedContext.year,
          period: seedContext.period,
          is_fixed: false,
          is_active: true,
          updated_at: new Date().toISOString(),
        }]);
      }

      setIsSaving(false);
    }

    setStep(3);
  };

  const handleFinish = () => {
    const goals: Goals = {
      targetRevenue: Number(targetRevenue) || 0,
      targetMarginPct: Number(targetMargin) || 0,
      targetCostsCeiling: 0,
    };
    localStorage.setItem("pnl_goals_v1", JSON.stringify(goals));
    localStorage.setItem("pnl_onboarding_v2", "done");
    localStorage.setItem("pnl_onboarding_v1", "done");
    onComplete(selectedModel ?? "Other", goals);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card" style={{ width: "min(560px, 100%)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
          <div style={{ flex: 1 }}>
            <div style={{ height: "6px", background: "var(--muted)", borderRadius: "999px", overflow: "hidden", marginBottom: "12px" }}>
              <div style={{ height: "100%", width: `${progressPct}%`, background: "var(--foreground)", borderRadius: "999px", transition: "width 0.3s ease" }} />
            </div>
            <p style={{ margin: 0, fontSize: "12px", fontWeight: 800, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Step {step} of {TOTAL_STEPS}
            </p>
          </div>
          <button onClick={handleDismiss} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "20px", color: "var(--muted-foreground)", padding: "4px", marginLeft: "16px" }}>
            ×
          </button>
        </div>

        {step === 1 ? (
          <>
            <h2 style={{ margin: "0 0 8px", fontSize: "26px", fontWeight: 900, lineHeight: 1.1 }}>
              What type of business are you running?
            </h2>
            <p style={{ margin: "0 0 20px", color: "var(--muted-foreground)", fontSize: "15px" }}>
              This tunes the KPI labels, alerts, and default guidance to fit how the business operates.
            </p>
            <div style={{ display: "grid", gap: "10px", marginBottom: "24px" }}>
              {BUSINESS_MODELS.map((businessModel) => {
                const isSelected = selectedModel === businessModel.value;
                return (
                  <button
                    key={businessModel.value}
                    onClick={() => setSelectedModel(businessModel.value)}
                    style={{
                      display: "grid",
                      gap: "4px",
                      padding: "16px 18px",
                      borderRadius: "16px",
                      cursor: "pointer",
                      border: `1px solid ${isSelected ? "var(--foreground)" : "var(--border)"}`,
                      background: isSelected ? "var(--accent-soft)" : "var(--card)",
                      textAlign: "left",
                      transition: "0.15s ease",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                      <span style={{ fontWeight: 800, fontSize: "15px" }}>{businessModel.label}</span>
                      {isSelected ? <span className="status-dot" style={{ background: "var(--foreground)" }} /> : null}
                    </div>
                    <span style={{ fontSize: "13px", color: "var(--muted-foreground)" }}>{businessModel.desc}</span>
                  </button>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleStep1Next} disabled={!selectedModel}>
                Continue
              </button>
              <button className="btn btn-muted" onClick={() => { setSelectedModel("Other"); setStep(2); }}>
                Skip
              </button>
            </div>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <h2 style={{ margin: "0 0 8px", fontSize: "26px", fontWeight: 900, lineHeight: 1.1 }}>
              Seed the dashboard with real numbers
            </h2>
            <p style={{ margin: "0 0 20px", color: "var(--muted-foreground)", fontSize: "15px", lineHeight: 1.6 }}>
              You are setting up <strong>{setupPeriodLabel}</strong>. Any values you enter here will be saved to <strong>{seedContext.period}</strong> so the dashboard starts on the selected period, not a hidden previous month.
            </p>
            <div className="form-grid-2" style={{ marginBottom: "16px" }}>
              <div>
                <label className="label">Revenue for {setupPeriodLabel}</label>
                <input type="number" className="field" placeholder="e.g. 25000" value={revenue} onChange={(event) => setRevenue(event.target.value)} autoFocus />
              </div>
              <div>
                <label className="label">Total costs for {setupPeriodLabel}</label>
                <input type="number" className="field" placeholder="e.g. 15000" value={costs} onChange={(event) => setCosts(event.target.value)} />
              </div>
            </div>
            {saveError ? <p style={{ margin: "0 0 12px", fontSize: "13px", color: "var(--destructive)" }}>{saveError}</p> : null}
            <div style={{ display: "flex", gap: "10px" }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => void handleStep2Next()} disabled={isSaving}>
                {isSaving ? "Saving..." : "Continue"}
              </button>
              <button className="btn btn-muted" onClick={() => setStep(3)}>
                Skip
              </button>
            </div>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <h2 style={{ margin: "0 0 8px", fontSize: "26px", fontWeight: 900, lineHeight: 1.1 }}>
              Set goals for {selectedYear}
            </h2>
            <p style={{ margin: "0 0 20px", color: "var(--muted-foreground)", fontSize: "15px" }}>
              These targets show up in the overview so the dashboard tracks progress, not just historical numbers.
            </p>
            <div className="form-grid-2" style={{ marginBottom: "24px" }}>
              <div>
                <label className="label">Annual revenue goal</label>
                <input type="number" className="field" placeholder="e.g. 600000" value={targetRevenue} onChange={(event) => setTargetRevenue(event.target.value)} autoFocus />
              </div>
              <div>
                <label className="label">Target profit margin (%)</label>
                <input type="number" className="field" placeholder="e.g. 25" min={0} max={100} value={targetMargin} onChange={(event) => setTargetMargin(event.target.value)} />
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleFinish}>
                Finish setup
              </button>
              <button className="btn btn-muted" onClick={handleFinish}>
                Skip
              </button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
