export default function AppFooter() {
  return (
    <footer className="footer">
      <div className="footer-card">
        <div>
          <p
            style={{
              margin: 0,
              fontSize: "14px",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              fontWeight: 800,
              color: "#0f172a",
            }}
          >
            P&amp;L Dashboard
          </p>
          <p style={{ margin: "8px 0 0", fontSize: "14px", color: "#64748b" }}>
            Financial clarity for growing businesses.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            gap: "20px",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <a href="#overview" className="footer-link">Overview</a>
          <span style={{ color: "#cbd5e1" }}>·</span>
          <a href="#insights" className="footer-link">Insights</a>
          <span style={{ color: "#cbd5e1" }}>·</span>
          <a href="#summary" className="footer-link">Summary</a>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" }}>
          <span
            className="status-badge badge-period"
            style={{ fontSize: "12px" }}
          >
            v1.0
          </span>
          <span style={{ fontSize: "12px", color: "#94a3b8" }}>© 2026</span>
        </div>
      </div>
    </footer>
  );
}
