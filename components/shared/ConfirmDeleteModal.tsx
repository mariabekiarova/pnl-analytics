import type { Cost } from "../../types/finance";

type ConfirmDeleteModalProps = {
  deleteTarget: Cost | null;
  softInk: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function ConfirmDeleteModal({
  deleteTarget,
  softInk,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  if (!deleteTarget) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <h3
          style={{
            margin: 0,
            fontSize: "28px",
            lineHeight: 1.1,
            fontWeight: 900,
          }}
        >
          Delete cost?
        </h3>

        <p style={{ margin: "12px 0 0", color: softInk, lineHeight: 1.7 }}>
          You are about to delete <strong>{deleteTarget.name}</strong>. This action
          cannot be undone from the page.
        </p>

        <div className="modal-actions">
          <button className="btn btn-muted" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}