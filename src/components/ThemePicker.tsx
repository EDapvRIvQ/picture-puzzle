import { THEMES, type ThemeId } from "../themes";

type ThemePickerProps = {
  themeId: ThemeId;
  onTheme: (id: ThemeId) => void;
};

export function ThemePicker({ themeId, onTheme }: ThemePickerProps) {
  return (
    <section className="theme-picker-block" aria-labelledby="theme-picker-label">
      <h2 id="theme-picker-label">Pick a look</h2>
      <div className="theme-picker">
        {THEMES.map((theme) => {
          const selected = theme.id === themeId;
          return (
            <button
              key={theme.id}
              type="button"
              className="theme-tile"
              aria-pressed={selected}
              aria-label={theme.name}
              onClick={() => onTheme(theme.id)}
            >
              <span className="theme-swatch" style={{ background: theme.page }} aria-hidden="true">
                <span
                  className="theme-swatch-frame"
                  style={{
                    background: theme.board,
                    borderRadius: theme.boardRadius,
                    boxShadow: theme.boardRing,
                  }}
                >
                  <span className="theme-swatch-board" style={{ background: theme.card }} />
                </span>
                <span
                  className="theme-swatch-button"
                  style={{
                    background: theme.primaryBg,
                    color: theme.primaryInk,
                    borderRadius: theme.btnRadius,
                    border: theme.primaryBorder,
                  }}
                >
                  Go
                </span>
              </span>
              <span className="theme-tile-name">{theme.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
