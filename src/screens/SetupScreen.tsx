import { useMemo, useState } from "react";
import { BottomNav } from "../components/BottomNav";
import { HoldButton } from "../components/HoldButton";
import { SavePuzzleForm } from "../components/SavePuzzleForm";
import { describeLayout, LAYOUTS, PRESETS, layoutForCount, stepCount, type Layout } from "../layouts";
import { defaultPuzzleName } from "../library";
import type { Picture } from "../picture";
import type { PuzzleKind } from "../types";

type SetupScreenProps = {
  picture: Picture;
  busy: string | null;
  puzzleId: string | null;
  puzzleName: string | null;
  onBack: () => void;
  onHome: () => void;
  onLibrary: () => void;
  onLeaderboard: () => void;
  onSave: (name: string) => Promise<void>;
  onStart: (kind: PuzzleKind, layout: Layout) => void;
};

export function SetupScreen({
  picture,
  busy,
  puzzleId,
  puzzleName,
  onBack,
  onHome,
  onLibrary,
  onLeaderboard,
  onSave,
  onStart,
}: SetupScreenProps) {
  const previewUrl = useMemo(() => picture.canvas.toDataURL("image/jpeg", 0.85), [picture]);
  const [kind, setKind] = useState<PuzzleKind>("jigsaw");
  const [presetId, setPresetId] = useState<(typeof PRESETS)[number]["id"] | "custom">("easy");
  const [count, setCount] = useState(4);
  const layout = layoutForCount(count);
  const atStart = count === LAYOUTS[0]?.count;
  const atEnd = count === LAYOUTS.at(-1)?.count;

  return (
    <div className="shell with-nav">
      <div className="play-header">
        <button type="button" className="header-button" onClick={onBack}>
          Back
        </button>
        <h1 tabIndex={-1}>Make the puzzle</h1>
      </div>
      {busy ? (
        <p className="status-line" role="status">
          {busy}
        </p>
      ) : null}
      <div className="setup-layout">
        <img className="preview-frame" src={previewUrl} alt="The photo that will become the puzzle" />
        <div>
          <div className="choice-row" role="group" aria-label="Puzzle type">
            <button
              type="button"
              className={kind === "jigsaw" ? "choice selected" : "choice"}
              aria-pressed={kind === "jigsaw"}
              onClick={() => setKind("jigsaw")}
            >
              Jigsaw
            </button>
            <button
              type="button"
              className={kind === "sliding" ? "choice selected" : "choice"}
              aria-pressed={kind === "sliding"}
              onClick={() => setKind("sliding")}
            >
              Sliding
            </button>
          </div>
          <div className="level-stack" role="group" aria-label="How hard">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={presetId === preset.id ? "level-choice selected" : "level-choice"}
                aria-pressed={presetId === preset.id}
                onClick={() => {
                  setPresetId(preset.id);
                  setCount(preset.count);
                }}
              >
                <span className="level-name">{preset.label}</span>
                <span className="level-pieces">{preset.pieces}</span>
              </button>
            ))}
          </div>
          <div className="choice-row">
            <button
              type="button"
              className={presetId === "custom" ? "choice selected" : "choice"}
              aria-pressed={presetId === "custom"}
              onClick={() => setPresetId("custom")}
            >
              Pick a number
              <span>{presetId === "custom" ? count : "You choose"}</span>
            </button>
          </div>
          {presetId === "custom" ? (
            <div className="count-panel">
              <HoldButton label="Fewer pieces" disabled={atStart} onTick={() => setCount((current) => stepCount(current, -1))}>
                −
              </HoldButton>
              <p className="count-readout">{layout.count}</p>
              <HoldButton label="More pieces" disabled={atEnd} onTick={() => setCount((current) => stepCount(current, 1))}>
                +
              </HoldButton>
            </div>
          ) : null}
          <p className="lede">{describeLayout(layout)}</p>
          <div
            className="shape-preview"
            style={{
              gridTemplateColumns: `repeat(${layout.cols}, 1fr)`,
              aspectRatio: `${layout.cols} / ${layout.rows}`,
            }}
            aria-hidden="true"
          >
            {Array.from({ length: layout.count }, (_, index) => (
              <span key={index} />
            ))}
          </div>
          <button type="button" className="action primary start-button" disabled={busy !== null} onClick={() => onStart(kind, layout)}>
            Start puzzle
          </button>
          <SavePuzzleForm initialName={puzzleName ?? defaultPuzzleName(picture.name)} saved={puzzleId !== null} onSave={onSave} />
        </div>
      </div>
      <BottomNav current="other" onHome={onHome} onPuzzles={onLibrary} onScores={onLeaderboard} />
    </div>
  );
}
