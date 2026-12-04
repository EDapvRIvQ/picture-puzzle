const COLORS = ["#ff7eb6", "#5cc8ff", "#6ee7a8", "#ef7d32", "#f2c14e", "#fffaf3"];

type CelebrationProps = {
  active: boolean;
};

export function Celebration({ active }: CelebrationProps) {
  if (!active) return null;
  return (
    <div className="confetti-layer" data-celebration="confetti" aria-hidden="true">
      {COLORS.flatMap((color, colorIndex) =>
        [0, 1, 2].map((copy) => {
          const index = colorIndex * 3 + copy;
          return (
            <span
              key={`${color}-${copy}`}
              className="confetti-piece"
              style={{
                left: `${(index * 37) % 100}%`,
                background: color,
                animationDelay: `${(index % 6) * 0.07}s`,
                animationDuration: `${1.15 + (index % 4) * 0.12}s`,
              }}
            />
          );
        }),
      )}
    </div>
  );
}
