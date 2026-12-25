export const SNAP_NEAR_PAD = 36;
export const SNAP_MISS_PAD = 56;

export function snapPad(minSide: number): number {
  return Math.max(SNAP_NEAR_PAD, minSide * 0.58);
}

export function missPad(minSide: number): number {
  return Math.max(SNAP_MISS_PAD, minSide * 1.05);
}

export function pointerInSlot(
  clientX: number,
  clientY: number,
  rect: { left: number; right: number; top: number; bottom: number },
  pad: number,
): boolean {
  return clientX >= rect.left - pad && clientX <= rect.right + pad && clientY >= rect.top - pad && clientY <= rect.bottom + pad;
}

export function shouldSnap(
  clientX: number,
  clientY: number,
  rect: { left: number; right: number; top: number; bottom: number; width: number; height: number },
): boolean {
  const minSide = Math.min(rect.width, rect.height);
  return pointerInSlot(clientX, clientY, rect, snapPad(minSide));
}

export function isNearMiss(
  clientX: number,
  clientY: number,
  rect: { left: number; right: number; top: number; bottom: number; width: number; height: number },
): boolean {
  if (shouldSnap(clientX, clientY, rect)) return false;
  const minSide = Math.min(rect.width, rect.height);
  return pointerInSlot(clientX, clientY, rect, missPad(minSide));
}
