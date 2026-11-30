export type EdgeSign = -1 | 0 | 1;

export type PieceEdges = {
  top: EdgeSign;
  right: EdgeSign;
  bottom: EdgeSign;
  left: EdgeSign;
};

function asSign(value: number): EdgeSign {
  if (value > 0) return 1;
  if (value < 0) return -1;
  return 0;
}

function opposite(sign: EdgeSign): EdgeSign {
  return asSign(-sign);
}

export function pieceEdges(rows: number, cols: number, rng: () => number): PieceEdges[] {
  const horizontal: EdgeSign[][] = [];
  for (let row = 0; row <= rows; row += 1) {
    const line: EdgeSign[] = [];
    for (let col = 0; col < cols; col += 1) {
      line.push(row === 0 || row === rows ? 0 : rng() < 0.5 ? 1 : -1);
    }
    horizontal.push(line);
  }

  const vertical: EdgeSign[][] = [];
  for (let row = 0; row < rows; row += 1) {
    const line: EdgeSign[] = [];
    for (let col = 0; col <= cols; col += 1) {
      line.push(col === 0 || col === cols ? 0 : rng() < 0.5 ? 1 : -1);
    }
    vertical.push(line);
  }

  const pieces: PieceEdges[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const topEdge = horizontal[row]?.[col] ?? 0;
      const bottomEdge = horizontal[row + 1]?.[col] ?? 0;
      const leftEdge = vertical[row]?.[col] ?? 0;
      const rightEdge = vertical[row]?.[col + 1] ?? 0;
      pieces.push({
        top: row === 0 ? 0 : opposite(topEdge),
        right: rightEdge,
        bottom: bottomEdge,
        left: col === 0 ? 0 : opposite(leftEdge),
      });
    }
  }
  return pieces;
}
