"use client";

const MAX_CHARS = 200;

type Props = {
  note: string;
  setNote: (v: string) => void;
  saveNote: () => void;
  isSaving: boolean;
  selectedPeriodLabel: string;
};

export default function MonthNotePanel({
  note,
  setNote,
  saveNote,
  isSaving,
  selectedPeriodLabel,
}: Props) {
  const remaining = MAX_CHARS - note.length;

  return (
    <div className="panel">
      <div className="section-head">
        <div>
          <h3 className="section-title">Month Note</h3>
          <p className="section-text">
            Add a private annotation for {selectedPeriodLabel}. Shown in comparison and summary.
          </p>
        </div>
      </div>

      <textarea
        value={note}
        onChange={(e) => {
          if (e.target.value.length <= MAX_CHARS) setNote(e.target.value);
        }}
        placeholder={`Notes for ${selectedPeriodLabel}…`}
        className="field"
        rows={4}
        style={{ resize: "vertical", fontFamily: "inherit" }}
      />

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "10px",
        }}
      >
        <span
          style={{
            fontSize: "12px",
            color: remaining < 20 ? "#be123c" : "#94a3b8",
            fontWeight: 600,
          }}
        >
          {remaining} characters remaining
        </span>
        <button
          className="btn btn-primary btn-small"
          onClick={saveNote}
          disabled={isSaving}
        >
          {isSaving ? "Saving…" : "Save Note"}
        </button>
      </div>
    </div>
  );
}
