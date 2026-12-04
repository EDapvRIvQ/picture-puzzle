export const STICKERS = ["⭐", "🌈", "🎈", "🍓", "🚀", "🌟"] as const;

export type StickerBook = Record<string, string[]>;

const KEY = "picture-puzzle-stickers";
const MAX_STICKERS = 18;

export function nextSticker(owned: number): string {
  return STICKERS[owned % STICKERS.length] ?? "⭐";
}

export function awardSticker(book: StickerBook, playerId: string): { book: StickerBook; sticker: string } {
  const owned = book[playerId] ?? [];
  const sticker = nextSticker(owned.length);
  const next = [...owned, sticker].slice(-MAX_STICKERS);
  return { sticker, book: { ...book, [playerId]: next } };
}

export function loadStickers(): StickerBook {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const book: StickerBook = {};
    for (const [id, value] of Object.entries(parsed)) {
      if (!Array.isArray(value)) continue;
      const stickers = value.filter((item): item is string => typeof item === "string" && item.length > 0 && item.length <= 8);
      if (stickers.length > 0) book[id] = stickers.slice(-MAX_STICKERS);
    }
    return book;
  } catch {
    return {};
  }
}

export function saveStickers(book: StickerBook): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(book));
  } catch {
    // Stickers can stay on the page when storage is blocked.
  }
}
