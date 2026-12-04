import { useEffect, useState } from "react";

type SavePuzzleFormProps = {
  initialName: string;
  saved: boolean;
  onSave: (name: string) => Promise<void>;
};

export function SavePuzzleForm({ initialName, saved, onSave }: SavePuzzleFormProps) {
  const [name, setName] = useState(initialName);
  const [editing, setEditing] = useState(!saved);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setName(initialName);
  }, [initialName]);

  if (saved && !editing) {
    return (
      <div className="save-row">
        <p>Saved as {initialName}. It stays on this phone.</p>
        <button type="button" className="header-button" onClick={() => setEditing(true)}>
          Edit name
        </button>
      </div>
    );
  }

  return (
    <form
      className="save-puzzle"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);
        setBusy(true);
        void onSave(name)
          .then(() => {
            setNote("Saved in My puzzles. It stays on this phone.");
            setEditing(false);
          })
          .catch(() => setError("This puzzle could not be saved on this phone."))
          .finally(() => setBusy(false));
      }}
    >
      <label className="name-field">
        Puzzle name
        <input
          value={name}
          maxLength={24}
          autoComplete="off"
          aria-label="Puzzle name"
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <button type="submit" className="action" disabled={busy}>
        {saved ? "Save name" : "Save in My puzzles"}
      </button>
      <p className="hint">The photo stays on this phone. It is not uploaded.</p>
      {note ? <p className="status-line">{note}</p> : null}
      {error ? (
        <p className="error-banner" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
