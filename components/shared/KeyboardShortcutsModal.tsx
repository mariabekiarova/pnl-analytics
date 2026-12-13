"use client";

type Props = {
  onClose: () => void;
};

const shortcuts = [
  { key: "1", description: "Jump to Overview" },
  { key: "2", description: "Jump to Operations" },
  { key: "3", description: "Jump to Insights" },
  { key: "4", description: "Jump to Library" },
  { key: "5", description: "Jump to Summary" },
  { key: "?", description: "Open this shortcuts panel" },
  { key: "Esc", description: "Close this panel" },
];

export default function KeyboardShortcutsModal({ onClose }: Props) {
  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      style={{ zIndex: 200 }}
    >
      <div
        className="modal-box"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: "420px" }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <h3 style={{ margin: 0, fontSize: "20px", fontWeight: 900 }}>
            Keyboard Shortcuts
          </h3>
          <button
            className="btn btn-muted btn-small"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div style={{ display: "grid", gap: "10px" }}>
          {shortcuts.map(({ key, description }) => (
            <div
              key={key}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "10px 14px",
                background: "#f8fafc",
                borderRadius: "10px",
                border: "1px solid #e7eaf1",
              }}
            >
              <span style={{ fontSize: "14px", color: "#475569", fontWeight: 600 }}>
                {description}
              </span>
              <kbd
                style={{
                  display: "inline-block",
                  padding: "3px 10px",
                  background: "#0f172a",
                  color: "white",
                  borderRadius: "6px",
                  fontSize: "13px",
                  fontWeight: 800,
                  fontFamily: "monospace",
                  letterSpacing: "0.03em",
                }}
              >
                {key}
              </kbd>
            </div>
          ))}
        </div>

        <p
          style={{
            margin: "18px 0 0",
            fontSize: "12px",
            color: "#94a3b8",
            textAlign: "center",
          }}
        >
          Shortcuts are disabled when typing in input fields.
        </p>
      </div>
    </div>
  );
}
