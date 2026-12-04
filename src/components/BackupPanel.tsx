import { useState } from "react";
import { applyBackup, createBackupFile, downloadBackup, parseBackup } from "../backup";

type BackupPanelProps = {
  onDone: () => void;
};

export function BackupPanel({ onDone }: BackupPanelProps) {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <section className="continue-card">
      <h2>Backup</h2>
      <p>Save a file of the puzzles and scores on this phone, or add a file you saved before. Nothing is uploaded.</p>
      {message ? (
        <p className="status-line" role="status">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="error-banner" role="alert">
          {error}
        </p>
      ) : null}
      <div className="win-actions">
        <button
          type="button"
          className="action"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            setError(null);
            void createBackupFile()
              .then((file) => {
                downloadBackup(file);
                setMessage("Saved a backup file on this phone. It has the puzzles and scores.");
              })
              .catch(() => setError("The backup could not be saved."))
              .finally(() => setBusy(false));
          }}
        >
          Save a backup file
        </button>
        <label className="action">
          Add a backup file
          <input
            className="file-input"
            type="file"
            accept="application/json,.json"
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              setBusy(true);
              setError(null);
              void file
                .text()
                .then((text) => {
                  const parsed: unknown = JSON.parse(text);
                  const backup = parseBackup(parsed);
                  if (!backup) throw new Error("unreadable");
                  return applyBackup(backup);
                })
                .then((result) => {
                  const puzzles = result.addedPuzzles === 1 ? "1 puzzle" : `${result.addedPuzzles} puzzles`;
                  setMessage(`Added ${puzzles}. Scores and players from the file are on this phone.`);
                  onDone();
                })
                .catch(() => setError("That file could not be read. Choose a picture-puzzle backup."))
                .finally(() => setBusy(false));
            }}
          />
        </label>
      </div>
    </section>
  );
}
