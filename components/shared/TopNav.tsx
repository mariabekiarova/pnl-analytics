"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import DarkModeToggle from "@/components/ui/DarkModeToggle";
import { Button } from "@/components/ui/button";
import type { Currency } from "../../hooks/useCurrency";
import type { BusinessModel } from "../../hooks/useBusinessModel";
import type { Business } from "../../hooks/useBusinessSwitcher";
import BusinessSwitcher from "../dashboard/BusinessSwitcher";
import { months } from "../../utils/period";
import { useScrollCompression } from "../../hooks/useScrollCompression";

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard" },
  { label: "Transactions", href: "/operations" },
  { label: "Analysis", href: "/insights" },
  { label: "Planning", href: "/planning" },
  { label: "Reports", href: "/reports" },
] as const;

const CURRENCIES: Currency[] = ["USD", "EUR", "GBP", "BGN"];
const BIZ_MODELS: BusinessModel[] = ["SaaS", "Ecommerce", "Agency", "Freelance", "Other"];

type Props = {
  selectedYear: number;
  selectedMonth: string;
  setSelectedYear: (y: number) => void;
  setSelectedMonth: (m: string) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  businessModel: BusinessModel;
  setBusinessModel: (m: BusinessModel) => void;
  bizSwitcher: {
    businesses: Business[];
    activeBusiness: Business;
    setActiveBusiness: (id: string) => void;
    addBusiness: (name: string) => void;
    showUpgradeModal: boolean;
    setShowUpgradeModal: (v: boolean) => void;
  };
  onOpenShortcuts: () => void;
};

const yearOptions = Array.from({ length: 7 }, (_, i) => new Date().getFullYear() - 2 + i);

export default function TopNav({
  selectedYear,
  selectedMonth,
  setSelectedYear,
  setSelectedMonth,
  currency,
  setCurrency,
  businessModel,
  setBusinessModel,
  bizSwitcher,
  onOpenShortcuts,
}: Props) {
  const pathname = usePathname();
  const compressed = useScrollCompression(70);

  return (
    <motion.nav
      className={`site-nav premium-shell ${compressed ? "compressed" : ""}`}
      animate={{
        paddingTop: compressed ? 8 : 0,
        paddingBottom: compressed ? 8 : 0,
      }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="site-nav-inner">
        {/* Left: business switcher + brand */}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
          <BusinessSwitcher
            businesses={bizSwitcher.businesses}
            activeBusiness={bizSwitcher.activeBusiness}
            onSwitch={bizSwitcher.setActiveBusiness}
            onAdd={bizSwitcher.addBusiness}
            showUpgradeModal={bizSwitcher.showUpgradeModal}
            onCloseUpgrade={() => bizSwitcher.setShowUpgradeModal(false)}
          />
          <div className="min-w-0">
            <AnimatePresence initial={false}>
              {!compressed && (
                <motion.p
                  className="section-kicker"
                  key="kicker"
                  initial={{ opacity: 0, y: -8, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: "auto" }}
                  exit={{ opacity: 0, y: -8, height: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  Financial operating system
                </motion.p>
              )}
            </AnimatePresence>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <motion.h1
                className="font-semibold tracking-tight text-[var(--text-primary)]"
                animate={{
                  fontSize: compressed ? "15px" : "20px",
                }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                style={{ margin: 0, lineHeight: 1.2 }}
              >
                P&amp;L Dashboard
              </motion.h1>
              <motion.div
                animate={{ scale: compressed ? 0.88 : 1, opacity: compressed ? 0.7 : 1 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <Badge
                  variant="outline"
                  className="rounded-full border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
                >
                  {businessModel}
                </Badge>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Right: grouped filter pills */}
        <div className="flex w-full flex-col gap-3 xl:w-auto xl:flex-row xl:items-center">
          <div className="filter-controls-row">
            {/* Period group */}
            <div className="filter-pill">
              <span className="filter-pill-label">Period</span>
              <div className="filter-pill-controls">
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="nav-filter-select"
                  aria-label="Month"
                >
                  {months.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <span className="filter-pill-sep" />
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="nav-filter-select"
                  aria-label="Year"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Currency group */}
            <div className="filter-pill">
              <span className="filter-pill-label">Currency</span>
              <div className="filter-pill-controls">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as Currency)}
                  className="nav-filter-select"
                  aria-label="Currency"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Business model group */}
            <div className="filter-pill">
              <span className="filter-pill-label">Model</span>
              <div className="filter-pill-controls">
                <select
                  value={businessModel}
                  onChange={(e) => setBusinessModel(e.target.value as BusinessModel)}
                  className="nav-filter-select"
                  aria-label="Business model"
                >
                  {BIZ_MODELS.map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Utility controls */}
          <div className="flex items-center gap-2">
            <DarkModeToggle className="premium-surface rounded-lg border-0" />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="premium-surface rounded-lg border-0 bg-[var(--bg-panel)] text-[var(--text-secondary)]"
              onClick={onOpenShortcuts}
            >
              Shortcuts
            </Button>
          </div>
        </div>

        {/* Nav links */}
        <nav className="nav-links no-print" aria-label="Main navigation">
          {NAV_ITEMS.map(({ label, href }, i) => {
            const isActive = pathname === href || pathname.startsWith(href + "/");
            return (
              <motion.div
                key={href}
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: i * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <Link href={href} className={`nav-chip ${isActive ? "active" : ""}`}>
                  {label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-indicator"
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: 999,
                        background: "var(--accent)",
                        zIndex: -1,
                      }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                </Link>
              </motion.div>
            );
          })}
        </nav>
      </div>
    </motion.nav>
  );
}
