import type { ActiveSection } from "../../hooks/useScrollSpy";

type SubNavLink = { id: string; label: string };

type Props = {
  activeSection: ActiveSection;
  costsCount: number;
};

function getSectionLinks(activeSection: ActiveSection, costsCount: number): SubNavLink[] {
  const map: Record<ActiveSection, SubNavLink[]> = {
    overview: [
      { id: "overview-summary", label: "Summary" },
      { id: "overview-health", label: "Health Score" },
      { id: "overview-glance", label: "At a Glance" },
    ],
    operations: [
      { id: "revenue", label: "Revenue" },
      { id: "categories", label: "Categories" },
      { id: "add-cost", label: "Add Cost" },
      { id: "month-comparison", label: "Month Comparison" },
    ],
    insights: [
      { id: "key-insights", label: "Key Insights" },
      { id: "analytics", label: "Analytics" },
      { id: "forecast", label: "Forecast" },
      { id: "scenario", label: "Scenario Planner" },
    ],
    library: [
      { id: "templates", label: "Templates" },
      { id: "filters", label: "Search & Filter" },
      { id: "costs-library", label: `Costs Library (${costsCount})` },
    ],
    summary: [
      { id: "executive-summary", label: "Executive Summary" },
      { id: "quarterly", label: "Quarterly" },
      { id: "yoy", label: "Year-over-Year" },
    ],
  };
  return map[activeSection] ?? [];
}

export default function SubNav({ activeSection, costsCount }: Props) {
  const links = getSectionLinks(activeSection, costsCount);

  if (links.length === 0) return null;

  return (
    <nav className="subnav no-print">
      <div className="subnav-inner">
        {links.map((link) => (
          <a key={link.id} href={`#${link.id}`} className="subnav-chip">
            {link.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
