import EmptyState from "../shared/EmptyState";

type CostSort =
  | "newest"
  | "oldest"
  | "amount-desc"
  | "amount-asc"
  | "name-asc"
  | "name-desc";

type CategoryBreakdownItem = {
  categoryName: string;
  total: number;
  percentage: number;
};

type Props = {
  costSearch: string;
  setCostSearch: (value: string) => void;
  costCategoryFilter: string;
  setCostCategoryFilter: (value: string) => void;
  costTypeFilter: string;
  setCostTypeFilter: (value: string) => void;
  costSort: CostSort;
  setCostSort: (value: CostSort) => void;
  allCategoryNames: string[];
  onClearFilters: () => void;
  categoryBreakdown: CategoryBreakdownItem[];
  selectedPeriodLabel: string;
  formatCurrency: (value: number) => string;
  navy: string;
  // categoryName -> budget amount
  categoryBudgets: Record<string, number>;
};

export default function LibraryFiltersPanel({
  costSearch,
  setCostSearch,
  costCategoryFilter,
  setCostCategoryFilter,
  costTypeFilter,
  setCostTypeFilter,
  costSort,
  setCostSort,
  allCategoryNames,
  onClearFilters,
  categoryBreakdown,
  selectedPeriodLabel,
  formatCurrency,
  navy,
  categoryBudgets,
}: Props) {
  return (
    <div className="panel">
      <div className="section-head">
        <div>
          <h3 className="section-title">Search &amp; Filter</h3>
          <p className="section-text">
            Narrow down visible records and make the data feel less jungle, more
            library.
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gap: "12px" }}>
        <input
          type="text"
          placeholder="Search by cost name"
          value={costSearch}
          onChange={(e) => setCostSearch(e.target.value)}
          className="field"
        />

        <select
          value={costCategoryFilter}
          onChange={(e) => setCostCategoryFilter(e.target.value)}
          className="select"
        >
          <option value="All">All categories</option>
          {allCategoryNames.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={costTypeFilter}
          onChange={(e) => setCostTypeFilter(e.target.value)}
          className="select"
        >
          <option value="All">All types</option>
          <option value="Fixed">Fixed only</option>
          <option value="Variable">Variable only</option>
        </select>

        <select
          value={costSort}
          onChange={(e) => setCostSort(e.target.value as CostSort)}
          className="select"
        >
          <option value="newest">Sort: Newest</option>
          <option value="oldest">Sort: Oldest</option>
          <option value="amount-desc">Sort: Amount high → low</option>
          <option value="amount-asc">Sort: Amount low → high</option>
          <option value="name-asc">Sort: Name A → Z</option>
          <option value="name-desc">Sort: Name Z → A</option>
        </select>

        <button className="btn btn-muted" onClick={onClearFilters}>
          Clear Filters
        </button>
      </div>

      <div style={{ marginTop: "24px" }}>
        <h4 style={{ margin: "0 0 12px", fontSize: "22px", fontWeight: 900 }}>
          Category Breakdown
        </h4>

        {categoryBreakdown.length === 0 ? (
          <EmptyState
            title="No category breakdown yet"
            message={`Add a few costs to ${selectedPeriodLabel} and the bars will appear here.`}
          />
        ) : (
          <div className="breakdown-stack">
            {categoryBreakdown.map((item) => (
              <div key={item.categoryName} className="content-card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "12px",
                    flexWrap: "wrap",
                    marginBottom: "8px",
                  }}
                >
                  <span style={{ fontSize: "18px", fontWeight: 900 }}>
                    {item.categoryName}
                  </span>
                  <span style={{ fontSize: "18px", fontWeight: 900 }}>
                    {formatCurrency(item.total)}
                  </span>
                </div>

                <div className="bar-track" style={{ marginBottom: "8px" }}>
                  <div
                    className="bar-fill"
                    style={{
                      width: `${item.percentage}%`,
                      backgroundColor: navy,
                    }}
                  />
                </div>

                <p style={{ margin: 0, color: "#64748b" }}>
                  Share of total costs: {item.percentage.toFixed(1)}%
                </p>

                {categoryBudgets[item.categoryName] != null && categoryBudgets[item.categoryName] > 0 && (() => {
                  const budget = categoryBudgets[item.categoryName];
                  const used = item.total;
                  const pct = Math.min((used / budget) * 100, 100);
                  const over = used > budget;
                  return (
                    <div style={{ marginTop: "10px" }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: "12px",
                          fontWeight: 700,
                          color: over ? "#be123c" : "#64748b",
                          marginBottom: "4px",
                        }}
                      >
                        <span>Budget: {formatCurrency(budget)}</span>
                        <span>{over ? `Over by ${formatCurrency(used - budget)}` : `${formatCurrency(budget - used)} remaining`}</span>
                      </div>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: over ? "#be123c" : "#16a34a",
                          }}
                        />
                      </div>
                    </div>
                  );
                })()}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}