"use client";

import { useState } from "react";
import type { Currency } from "../../hooks/useCurrency";
import type { BusinessModel } from "../../hooks/useBusinessModel";
import type { Business } from "../../hooks/useBusinessSwitcher";
import BusinessSwitcher from "./BusinessSwitcher";

type ActiveSection = "overview" | "operations" | "insights" | "library" | "summary";

type Props = {
  activeSection: ActiveSection;
  softInk: string;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  businessModel: BusinessModel;
  onChangeBusinessModel: (m: BusinessModel) => void;
  businesses: Business[];
  activeBusiness: Business;
  onSwitchBusiness: (id: string) => void;
  onAddBusiness: (name: string) => void;
  showUpgradeModal: boolean;
  onCloseUpgrade: () => void;
};

const CURRENCIES: Currency[] = ["USD", "EUR", "GBP", "BGN"];
const BUSINESS_MODELS: BusinessModel[] = ["SaaS", "Ecommerce", "Agency", "Freelance", "Other"];

export default function DashboardNav({
  activeSection,
  softInk,
  currency,
  setCurrency,
  businessModel,
  onChangeBusinessModel,
  businesses,
  activeBusiness,
  onSwitchBusiness,
  onAddBusiness,
  showUpgradeModal,
  onCloseUpgrade,
}: Props) {
  const [showModelPicker, setShowModelPicker] = useState(false);

  const toggleDark = () => {
    if (typeof document === "undefined") return;
    const nextIsDark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", nextIsDark);
    localStorage.setItem("pnl-theme", nextIsDark ? "dark" : "light");
  };

  const isDark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");

  return (
    <nav className="site-nav">
      <div className="site-nav-inner">
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <BusinessSwitcher
            businesses={businesses}
            activeBusiness={activeBusiness}
            onSwitch={onSwitchBusiness}
            onAdd={onAddBusiness}
            showUpgradeModal={showUpgradeModal}
            onCloseUpgrade={onCloseUpgrade}
          />
          <div>
            <p style={{ margin: 0, fontSize: "15px", fontWeight: 800, color: softInk, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Financial overview
            </p>
            <h1 style={{ margin: "2px 0 0", fontSize: "20px", fontWeight: 900 }}>
              P&amp;L Dashboard
            </h1>
          </div>
          <div style={{ position: "relative" }}>
            <button
              className="biz-model-badge no-print"
              onClick={() => setShowModelPicker((value) => !value)}
              title="Change business model"
            >
              {businessModel}
            </button>
            {showModelPicker ? (
              <div
                className="biz-switcher-dropdown"
                onMouseLeave={() => setShowModelPicker(false)}
              >
                <p style={{ margin: "0 0 6px", fontSize: "11px", fontWeight: 800, color: "#94a3b8", padding: "0 6px", textTransform: "uppercase" }}>
                  Business model
                </p>
                {BUSINESS_MODELS.map((model) => (
                  <button
                    key={model}
                    className={`biz-switcher-item ${model === businessModel ? "active" : ""}`}
                    onClick={() => {
                      onChangeBusinessModel(model);
                      setShowModelPicker(false);
                    }}
                  >
                    {model === businessModel ? "Current: " : ""}
                    {model}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="no-print" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <select
            value={currency}
            onChange={(event) => setCurrency(event.target.value as Currency)}
            className="select"
            style={{ padding: "6px 12px", fontSize: "13px", minWidth: "80px" }}
            aria-label="Currency"
          >
            {CURRENCIES.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>

          <button className="btn btn-muted btn-small" onClick={toggleDark} aria-label="Toggle dark mode" style={{ fontSize: "13px", padding: "6px 12px" }}>
            {isDark ? "Light" : "Dark"}
          </button>
        </div>

        <div className="nav-links no-print">
          {(["overview", "operations", "insights", "library", "summary"] as const).map((section) => (
            <a key={section} href={`#${section}`} className={`nav-chip ${activeSection === section ? "active" : ""}`}>
              {section.charAt(0).toUpperCase() + section.slice(1)}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
