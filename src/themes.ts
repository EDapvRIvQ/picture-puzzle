import { OUTDOOR_THEMES } from "./outdoorThemes";
import { loadThemeChoice, saveThemeChoice } from "./storage";

export const THEME_IDS = ["classic", "ocean", "jungle", "space", "farm", "candy", "bayou", "meadow", "night", "trail"] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export type Theme = {
  id: ThemeId;
  name: string;
  themeColor: string;
  ink: string;
  card: string;
  hero: string;
  page: string;
  pageSize: string;
  freezePage: boolean;
  pageStops: readonly string[];
  eyebrow: string;
  hint: string;
  link: string;
  focus: string;
  line: string;
  input: string;
  errorBg: string;
  errorInk: string;
  winBg: string;
  winInk: string;
  accent: string;
  pulse: string;
  tileOutline: string;
  photoBg: string;
  photoFade: string;
  shadow: string;
  previewBg: string;
  tile: string;
  slot: string;
  titleShadow: string;
  board: string;
  boardRadius: string;
  boardRing: string;
  selectedBg: string;
  selectedBorder: string;
  btnRadius: string;
  btnBorder: string;
  btnBg: string;
  btnInk: string;
  btnShadow: string;
  btnHeaderShadow: string;
  primaryBg: string;
  primaryInk: string;
  primaryBorder: string;
  primaryShadow: string;
  secondaryBg: string;
  secondaryInk: string;
  secondaryBorder: string;
  secondaryShadow: string;
  lightBg: string;
  lightInk: string;
  lightBorder: string;
  lightShadow: string;
  shapes: string;
};

export type ColorPair = {
  label: string;
  foreground: string;
  background: string;
};

const classic: Theme = {
  id: "classic",
  name: "Classic",
  themeColor: "#5cc8ff",
  ink: "#2c2118",
  card: "#fffaf3",
  hero: "#fffaf3",
  page: "linear-gradient(135deg, #ff7eb6, #5cc8ff 50%, #6ee7a8)",
  pageSize: "300% 300%",
  freezePage: false,
  pageStops: ["#ff7eb6", "#5cc8ff", "#6ee7a8"],
  eyebrow: "#2f7d4a",
  hint: "#5c4636",
  link: "#7a4b2a",
  focus: "#1f6f8a",
  line: "#ead8c2",
  input: "#fffaf3",
  errorBg: "#ffe1d6",
  errorInk: "#7a2e12",
  winBg: "#2f7d4a",
  winInk: "#ffffff",
  accent: "#ef7d32",
  pulse: "rgba(239, 125, 50, 0.2)",
  tileOutline: "rgba(239, 125, 50, 0.8)",
  photoBg: "#f3e6d4",
  photoFade: "#ffe1b5",
  shadow: "0 8px 0 #ead8c2",
  previewBg: "#ffffff",
  tile: "#efe2d1",
  slot: "rgba(90, 58, 30, 0.28)",
  titleShadow: "0 1px 0 rgba(255, 255, 255, 0.7)",
  board: "#f6ecdf",
  boardRadius: "16px",
  boardRing: "none",
  selectedBg: "#fff1dc",
  selectedBorder: "#2c2118",
  btnRadius: "18px",
  btnBorder: "3px solid transparent",
  btnBg: "#fffaf3",
  btnInk: "#2c2118",
  btnShadow: "0 8px 0 #ead8c2",
  btnHeaderShadow: "0 5px 0 #ead8c2",
  primaryBg: "#c2410c",
  primaryInk: "#fffaf3",
  primaryBorder: "3px solid transparent",
  primaryShadow: "0 8px 0 #8a320c",
  secondaryBg: "#2f7d4a",
  secondaryInk: "#fffaf3",
  secondaryBorder: "3px solid transparent",
  secondaryShadow: "0 8px 0 #1f5a34",
  lightBg: "#fffaf3",
  lightInk: "#2c2118",
  lightBorder: "3px solid transparent",
  lightShadow: "0 6px 0 rgba(255, 255, 255, 0.35)",
  shapes: "",
};

const ocean: Theme = {
  id: "ocean",
  name: "Ocean",
  themeColor: "#0b6e8a",
  ink: "#062433",
  card: "#f3fbff",
  hero: "#f3fbff",
  page: "linear-gradient(180deg, #d7f3ff, #7ec8e3 55%, #b8ebe0)",
  pageSize: "300% 300%",
  freezePage: false,
  pageStops: ["#d7f3ff", "#7ec8e3", "#b8ebe0"],
  eyebrow: "#062433",
  hint: "#062433",
  link: "#062433",
  focus: "#064e63",
  line: "#0b6e8a",
  input: "#f3fbff",
  errorBg: "#ffe1d6",
  errorInk: "#7a2e12",
  winBg: "#0b6e8a",
  winInk: "#ffffff",
  accent: "#0b6e8a",
  pulse: "rgba(11, 110, 138, 0.28)",
  tileOutline: "#0b6e8a",
  photoBg: "#d7f3ff",
  photoFade: "#ffffff",
  shadow: "0 6px 0 #8ecae6",
  previewBg: "#ffffff",
  tile: "#d3f1fb",
  slot: "rgba(6, 36, 51, 0.35)",
  titleShadow: "0 1px 0 rgba(255, 255, 255, 0.75)",
  board: "#fffdf8",
  boardRadius: "22px",
  boardRing: "0 0 0 7px #0b6e8a",
  selectedBg: "#c5ecf8",
  selectedBorder: "#062433",
  btnRadius: "999px",
  btnBorder: "3px solid #0b6e8a",
  btnBg: "#f3fbff",
  btnInk: "#062433",
  btnShadow: "0 6px 0 #8ecae6",
  btnHeaderShadow: "0 4px 0 #8ecae6",
  primaryBg: "#0b6e8a",
  primaryInk: "#ffffff",
  primaryBorder: "3px solid transparent",
  primaryShadow: "0 6px 0 #064e63",
  secondaryBg: "#0e6b5c",
  secondaryInk: "#ffffff",
  secondaryBorder: "3px solid transparent",
  secondaryShadow: "0 6px 0 #08483e",
  lightBg: "#f3fbff",
  lightInk: "#062433",
  lightBorder: "3px solid #0b6e8a",
  lightShadow: "0 6px 0 #8ecae6",
  shapes: `
    html[data-theme="ocean"] .sky-piece {
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.72);
      opacity: 0.4;
    }
    html[data-theme="ocean"] .sky-piece::before,
    html[data-theme="ocean"] .sky-piece::after {
      border-radius: 50%;
      width: 22px;
      height: 22px;
      top: 12px;
      left: 46px;
      right: auto;
      background: rgba(255, 255, 255, 0.9);
    }
    html[data-theme="ocean"] .p2,
    html[data-theme="ocean"] .p5 {
      width: 46px;
      height: 46px;
      background: rgba(255, 255, 255, 0.55);
    }
  `,
};

const jungle: Theme = {
  id: "jungle",
  name: "Jungle",
  themeColor: "#1f7a3a",
  ink: "#14240f",
  card: "#f4ffe8",
  hero: "#f4ffe8",
  page: "linear-gradient(165deg, #efe7c4, #d8f5c8 42%, #8fd18a)",
  pageSize: "300% 300%",
  freezePage: false,
  pageStops: ["#efe7c4", "#d8f5c8", "#8fd18a"],
  eyebrow: "#14240f",
  hint: "#14240f",
  link: "#14240f",
  focus: "#145c32",
  line: "#1a2e14",
  input: "#f4ffe8",
  errorBg: "#ffe1d6",
  errorInk: "#7a2e12",
  winBg: "#1f7a3a",
  winInk: "#ffffff",
  accent: "#1f7a3a",
  pulse: "rgba(31, 122, 58, 0.28)",
  tileOutline: "#1f7a3a",
  photoBg: "#d8f5c8",
  photoFade: "#efe7c4",
  shadow: "0 6px 0 #1a2e14",
  previewBg: "#ffffff",
  tile: "#e4f5d4",
  slot: "rgba(20, 36, 15, 0.35)",
  titleShadow: "0 1px 0 rgba(255, 255, 255, 0.75)",
  board: "#f6f1e4",
  boardRadius: "10px",
  boardRing: "0 0 0 4px #c4a574, 0 0 0 9px #6b3e1e",
  selectedBg: "#dff6cf",
  selectedBorder: "#14240f",
  btnRadius: "12px",
  btnBorder: "3px solid #1a2e14",
  btnBg: "#f4ffe8",
  btnInk: "#14240f",
  btnShadow: "0 6px 0 #1a2e14",
  btnHeaderShadow: "0 4px 0 #1a2e14",
  primaryBg: "#1f7a3a",
  primaryInk: "#ffffff",
  primaryBorder: "3px solid #0f3d1d",
  primaryShadow: "0 6px 0 #0f3d1d",
  secondaryBg: "#8a5a12",
  secondaryInk: "#fffaf3",
  secondaryBorder: "3px solid #5c3b0c",
  secondaryShadow: "0 6px 0 #5c3b0c",
  lightBg: "#f4ffe8",
  lightInk: "#14240f",
  lightBorder: "3px solid #1a2e14",
  lightShadow: "0 6px 0 #1a2e14",
  shapes: `
    html[data-theme="jungle"] .sky-piece {
      border-radius: 4% 86% 8% 80%;
      background: #2f8f45;
      opacity: 0.4;
    }
    html[data-theme="jungle"] .sky-piece::before,
    html[data-theme="jungle"] .sky-piece::after {
      width: 36px;
      height: 18px;
      border-radius: 4% 86% 8% 80%;
      top: -6px;
      left: 18px;
      right: auto;
      background: #176b32;
    }
    html[data-theme="jungle"] .p3,
    html[data-theme="jungle"] .p6 {
      background: #8fd18a;
    }
  `,
};

const space: Theme = {
  id: "space",
  name: "Space",
  themeColor: "#0b1026",
  ink: "#f4f7ff",
  card: "#1c2444",
  hero: "#1c2444",
  page: "radial-gradient(circle at 18% 12%, #1a2370, #12182e 46%, #0b1026 72%)",
  pageSize: "300% 300%",
  freezePage: false,
  pageStops: ["#0b1026", "#1a2370", "#12182e"],
  eyebrow: "#ffd15c",
  hint: "#f4f7ff",
  link: "#9ad7ff",
  focus: "#ffd15c",
  line: "#9db6ff",
  input: "#2a3358",
  errorBg: "#3a1420",
  errorInk: "#ffd7df",
  winBg: "#ffd15c",
  winInk: "#1a1404",
  accent: "#ffd15c",
  pulse: "rgba(255, 209, 92, 0.35)",
  tileOutline: "#ffd15c",
  photoBg: "#1c2444",
  photoFade: "#12182e",
  shadow: "0 0 0 3px rgba(157, 182, 255, 0.45)",
  previewBg: "#0d1224",
  tile: "#1c2444",
  slot: "rgba(244, 247, 255, 0.35)",
  titleShadow: "0 1px 0 rgba(0, 0, 0, 0.45)",
  board: "#0d1224",
  boardRadius: "10px",
  boardRing: "0 0 0 2px #9db6ff, 0 0 0 7px rgba(157, 182, 255, 0.4)",
  selectedBg: "#2a3358",
  selectedBorder: "#ffd15c",
  btnRadius: "8px",
  btnBorder: "2px solid #9db6ff",
  btnBg: "#243056",
  btnInk: "#f4f7ff",
  btnShadow: "0 0 0 3px rgba(157, 182, 255, 0.45)",
  btnHeaderShadow: "0 0 0 3px rgba(157, 182, 255, 0.45)",
  primaryBg: "#ffd15c",
  primaryInk: "#1a1404",
  primaryBorder: "2px solid #1a1404",
  primaryShadow: "0 0 0 3px rgba(255, 209, 92, 0.55)",
  secondaryBg: "#9eb6ff",
  secondaryInk: "#0b1026",
  secondaryBorder: "2px solid #0b1026",
  secondaryShadow: "0 0 0 3px rgba(158, 182, 255, 0.5)",
  lightBg: "#243056",
  lightInk: "#f4f7ff",
  lightBorder: "2px solid #9db6ff",
  lightShadow: "0 0 0 3px rgba(157, 182, 255, 0.45)",
  shapes: `
    html[data-theme="space"] .sky-piece {
      border-radius: 0;
      background: #fff4c2;
      opacity: 0.55;
      clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
    }
    html[data-theme="space"] .sky-piece::before,
    html[data-theme="space"] .sky-piece::after {
      content: none;
    }
    html[data-theme="space"] .p3,
    html[data-theme="space"] .p6,
    html[data-theme="space"] .p7 {
      width: 28px;
      height: 28px;
      background: #d6e2ff;
    }
  `,
};

const farm: Theme = {
  id: "farm",
  name: "Farm",
  themeColor: "#2f6d32",
  ink: "#3a2412",
  card: "#fff8e8",
  hero: "#fff8e8",
  page: "linear-gradient(180deg, #c9ecff 0% 46%, #f6e7a8 46% 70%, #b7e38d 70% 100%)",
  pageSize: "100% 100%",
  freezePage: true,
  pageStops: ["#c9ecff", "#f6e7a8", "#b7e38d"],
  eyebrow: "#3a2412",
  hint: "#3a2412",
  link: "#6b3a1f",
  focus: "#6b3a1f",
  line: "#6b3a1f",
  input: "#fff8e8",
  errorBg: "#ffe1d6",
  errorInk: "#7a2e12",
  winBg: "#2f6d32",
  winInk: "#fffaf3",
  accent: "#b13324",
  pulse: "rgba(177, 51, 36, 0.28)",
  tileOutline: "#b13324",
  photoBg: "#f6e7a8",
  photoFade: "#fff8e8",
  shadow: "0 7px 0 #6b3a1f",
  previewBg: "#ffffff",
  tile: "#f6e7a8",
  slot: "rgba(58, 36, 18, 0.35)",
  titleShadow: "0 1px 0 rgba(255, 255, 255, 0.75)",
  board: "#fffaf3",
  boardRadius: "8px",
  boardRing: "0 0 0 7px #b13324",
  selectedBg: "#f6e7a8",
  selectedBorder: "#6b3a1f",
  btnRadius: "16px",
  btnBorder: "3px solid #6b3a1f",
  btnBg: "#fff8e8",
  btnInk: "#3a2412",
  btnShadow: "0 7px 0 #6b3a1f",
  btnHeaderShadow: "0 5px 0 #6b3a1f",
  primaryBg: "#b13324",
  primaryInk: "#fffaf3",
  primaryBorder: "3px solid #6b3a1f",
  primaryShadow: "0 7px 0 #6e1d14",
  secondaryBg: "#2f6d32",
  secondaryInk: "#fffaf3",
  secondaryBorder: "3px solid #6b3a1f",
  secondaryShadow: "0 7px 0 #1c4520",
  lightBg: "#fff8e8",
  lightInk: "#3a2412",
  lightBorder: "3px solid #6b3a1f",
  lightShadow: "0 7px 0 #6b3a1f",
  shapes: `
    html[data-theme="farm"] .sky-piece {
      border-radius: 50%;
      background: #ffffff;
      opacity: 0.45;
    }
    html[data-theme="farm"] .sky-piece::before,
    html[data-theme="farm"] .sky-piece::after {
      content: none;
    }
    html[data-theme="farm"] .p1 {
      left: 82%;
      top: 6%;
      width: 96px;
      height: 96px;
      background: #ffd15c;
      opacity: 0.9;
    }
    html[data-theme="farm"] .p4,
    html[data-theme="farm"] .p6 {
      width: 130px;
      height: 64px;
      border-radius: 40px;
      background: #ffffff;
    }
  `,
};

const candy: Theme = {
  id: "candy",
  name: "Candy",
  themeColor: "#c4256a",
  ink: "#4a1942",
  card: "#fffafc",
  hero: "#fffafc",
  page: "linear-gradient(135deg, #ffd6ea, #fff1c9 50%, #e4d4ff)",
  pageSize: "300% 300%",
  freezePage: false,
  pageStops: ["#ffd6ea", "#fff1c9", "#e4d4ff"],
  eyebrow: "#8a1848",
  hint: "#4a1942",
  link: "#8a1848",
  focus: "#8a1848",
  line: "#c4256a",
  input: "#fffafc",
  errorBg: "#ffe1d6",
  errorInk: "#7a2e12",
  winBg: "#c4256a",
  winInk: "#ffffff",
  accent: "#c4256a",
  pulse: "rgba(196, 37, 106, 0.28)",
  tileOutline: "#c4256a",
  photoBg: "#ffd6ea",
  photoFade: "#fff1c9",
  shadow: "0 8px 0 #e7a0d4",
  previewBg: "#ffffff",
  tile: "#ffe1f0",
  slot: "rgba(74, 25, 66, 0.35)",
  titleShadow: "0 1px 0 rgba(255, 255, 255, 0.75)",
  board: "#fffafc",
  boardRadius: "24px",
  boardRing: "0 0 0 4px #ffffff, 0 0 0 9px #ff8ec8",
  selectedBg: "#ffe1f0",
  selectedBorder: "#c4256a",
  btnRadius: "28px",
  btnBorder: "4px solid #c4256a",
  btnBg: "#fffafc",
  btnInk: "#4a1942",
  btnShadow: "0 8px 0 #e7a0d4",
  btnHeaderShadow: "0 5px 0 #e7a0d4",
  primaryBg: "#c4256a",
  primaryInk: "#ffffff",
  primaryBorder: "4px solid #ffffff",
  primaryShadow: "0 8px 0 #8a1848",
  secondaryBg: "#6d28d9",
  secondaryInk: "#ffffff",
  secondaryBorder: "4px solid #ffffff",
  secondaryShadow: "0 8px 0 #4c1d95",
  lightBg: "#fffafc",
  lightInk: "#4a1942",
  lightBorder: "4px solid #c4256a",
  lightShadow: "0 8px 0 #e7a0d4",
  shapes: `
    html[data-theme="candy"] .sky-piece {
      border-radius: 42%;
      background: #ff8ec8;
      opacity: 0.4;
    }
    html[data-theme="candy"] .sky-piece::before,
    html[data-theme="candy"] .sky-piece::after {
      border-radius: 50%;
      width: 20px;
      height: 20px;
      background: #ffffff;
    }
    html[data-theme="candy"] .p2 {
      background: #c9a6ff;
      border-radius: 50%;
    }
    html[data-theme="candy"] .p3 {
      background: #ffe08a;
    }
    html[data-theme="candy"] .p5 {
      background: #9af0e0;
      border-radius: 46% 46% 40% 40%;
    }
  `,
};

export const THEMES: readonly Theme[] = [classic, ocean, jungle, space, farm, candy, ...OUTDOOR_THEMES];

export function themeById(id: ThemeId): Theme {
  const theme = THEMES.find((item) => item.id === id);
  if (!theme) throw new Error(`Missing theme ${id}`);
  return theme;
}

function isThemeId(value: string | null | undefined): value is ThemeId {
  return THEME_IDS.some((id) => id === value);
}

export function resolveThemeId(value: string | null | undefined): ThemeId {
  return isThemeId(value) ? value : "classic";
}

export function loadTheme(): ThemeId {
  return resolveThemeId(loadThemeChoice());
}

export function saveTheme(id: ThemeId): void {
  saveThemeChoice(id);
}

function channel(hex: string, start: number): number {
  const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const color = hex.trim().toLowerCase();
  if (!/^#[0-9a-f]{6}$/.test(color)) throw new Error(`Expected a 6-digit color, received ${hex}`);
  return 0.2126 * channel(color, 1) + 0.7152 * channel(color, 3) + 0.0722 * channel(color, 5);
}

export function contrastRatio(foreground: string, background: string): number {
  const lighter = Math.max(luminance(foreground), luminance(background));
  const darker = Math.min(luminance(foreground), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

export function readablePairs(theme: Theme): ColorPair[] {
  const onPage = (label: string, foreground: string): ColorPair[] =>
    theme.pageStops.map((background, index) => ({
      label: `${label} on page ${index + 1}`,
      foreground,
      background,
    }));
  return [
    ...onPage("ink", theme.ink),
    ...onPage("eyebrow", theme.eyebrow),
    ...onPage("hint", theme.hint),
    ...onPage("link", theme.link),
    { label: "ink on card", foreground: theme.ink, background: theme.card },
    { label: "ink on hero", foreground: theme.ink, background: theme.hero },
    { label: "ink on board", foreground: theme.ink, background: theme.board },
    { label: "ink on input", foreground: theme.ink, background: theme.input },
    { label: "button", foreground: theme.btnInk, background: theme.btnBg },
    { label: "selected", foreground: theme.btnInk, background: theme.selectedBg },
    { label: "primary", foreground: theme.primaryInk, background: theme.primaryBg },
    { label: "secondary", foreground: theme.secondaryInk, background: theme.secondaryBg },
    { label: "light", foreground: theme.lightInk, background: theme.lightBg },
    { label: "link on card", foreground: theme.link, background: theme.card },
    { label: "hint on card", foreground: theme.hint, background: theme.card },
    { label: "eyebrow on card", foreground: theme.eyebrow, background: theme.card },
    { label: "error", foreground: theme.errorInk, background: theme.errorBg },
    { label: "win", foreground: theme.winInk, background: theme.winBg },
  ];
}

function pressedShadow(shadow: string): string {
  return shadow.replace(/^0 (\d+)px/, (_match, size: string) => `0 ${Math.max(2, Math.round(Number(size) / 2))}px`);
}

function themeBlock(theme: Theme): string {
  const prefix = `html[data-theme="${theme.id}"]`;
  const motion = theme.freezePage ? "animation: none;" : "";
  return `
    ${prefix} { color-scheme: ${theme.id === "space" || theme.id === "night" ? "dark" : "light"}; }
    ${prefix} body {
      background: ${theme.page};
      background-size: ${theme.pageSize};
      color: ${theme.ink};
      ${motion}
    }
    ${prefix} .eyebrow { color: ${theme.eyebrow}; }
    ${prefix} .hint { color: ${theme.hint}; }
    ${prefix} .text-button { color: ${theme.link}; }
    ${prefix} .hero { background: ${theme.hero}; color: ${theme.ink}; }
    ${prefix} .home-hero { background: none; box-shadow: none; }
    ${prefix} .play-header h1 { text-shadow: ${theme.titleShadow}; }
    ${prefix} .grownups { background: ${theme.card}; color: ${theme.ink}; }
    ${prefix} .error-banner { background: ${theme.errorBg}; color: ${theme.errorInk}; }
    ${prefix} .status-line,
    ${prefix} .continue-card { background: ${theme.card}; color: ${theme.ink}; }
    ${prefix} .continue-card { box-shadow: ${theme.shadow}; }
    ${prefix} .home-name { background: none; box-shadow: none; }
    ${prefix} .score-row { background: ${theme.card}; color: ${theme.ink}; box-shadow: ${theme.shadow}; }
    ${prefix} .guide > div { background: ${theme.hero}; color: ${theme.ink}; }
    ${prefix} .action,
    ${prefix} .header-button,
    ${prefix} .hold-button,
    ${prefix} .choice,
    ${prefix} .start-button {
      border: ${theme.btnBorder};
      border-radius: ${theme.btnRadius};
      background: ${theme.btnBg};
      color: ${theme.btnInk};
      box-shadow: ${theme.btnShadow};
    }
    ${prefix} .header-button,
    ${prefix} .hold-button { box-shadow: ${theme.btnHeaderShadow}; }
    ${prefix} .action.primary,
    ${prefix} .start-button {
      background: ${theme.primaryBg};
      color: ${theme.primaryInk};
      border: ${theme.primaryBorder};
      box-shadow: ${theme.primaryShadow};
    }
    ${prefix} .action.secondary {
      background: ${theme.secondaryBg};
      color: ${theme.secondaryInk};
      border: ${theme.secondaryBorder};
      box-shadow: ${theme.secondaryShadow};
    }
    ${prefix} .action.light {
      background: ${theme.lightBg};
      color: ${theme.lightInk};
      border: ${theme.lightBorder};
      box-shadow: ${theme.lightShadow};
    }
    ${prefix} .action:active,
    ${prefix} .header-button:active,
    ${prefix} .choice:active,
    ${prefix} .hold-button:active,
    ${prefix} .start-button:active { box-shadow: ${pressedShadow(theme.btnShadow)}; }
    ${prefix} .action.primary:active,
    ${prefix} .start-button:active { box-shadow: ${pressedShadow(theme.primaryShadow)}; }
    ${prefix} .action.secondary:active { box-shadow: ${pressedShadow(theme.secondaryShadow)}; }
    ${prefix} .action.light:active { box-shadow: ${pressedShadow(theme.lightShadow)}; }
    ${prefix} .choice.selected { border-color: ${theme.selectedBorder}; background: ${theme.selectedBg}; }
    ${prefix} .name-field input { border-color: ${theme.line}; background: ${theme.input}; color: ${theme.ink}; }
    ${prefix} .photo-card { background: ${theme.photoBg}; box-shadow: ${theme.shadow}; }
    ${prefix} .photo-placeholder { background: linear-gradient(135deg, ${theme.photoBg}, ${theme.photoFade}); }
    ${prefix} .preview-frame,
    ${prefix} .guide img { background: ${theme.previewBg}; box-shadow: ${theme.shadow}; }
    ${prefix} .shape-preview span { background: ${theme.accent}; }
    ${prefix} .board,
    ${prefix} .sliding-grid {
      background: ${theme.board};
      border-radius: ${theme.boardRadius};
      box-shadow: ${theme.boardRing};
    }
    ${prefix} .slot { border-color: ${theme.slot}; }
    ${prefix} .slot.pulse { border-color: ${theme.accent}; background: ${theme.pulse}; }
    ${prefix} .sliding-tile,
    ${prefix} .empty-tile { background-color: ${theme.tile}; }
    ${prefix} .sliding-tile:not(:disabled):hover { outline-color: ${theme.tileOutline}; }
    ${prefix} .win-banner { background: ${theme.winBg}; color: ${theme.winInk}; }
    ${prefix} :focus-visible { outline-color: ${theme.focus}; }
    ${prefix} .theme-tile { background: ${theme.card}; color: ${theme.ink}; box-shadow: ${theme.shadow}; border-color: transparent; }
    ${prefix} .theme-tile[aria-pressed="true"] { border-color: ${theme.ink}; }
    ${theme.shapes}
  `;
}

export function themeStyles(): string {
  const painted = THEMES.filter((theme) => theme.id !== "classic").map((theme) => themeBlock(theme)).join("\n");
  return `
    /* Theme art is original CSS: gradients, circles, leaves, stars, and rounded candies. */
    ${painted}
    @media print {
      html[data-theme] body {
        background: white;
        color: #000000;
        animation: none;
      }
    }
  `;
}

export function applyTheme(id: ThemeId, doc: Document = document): void {
  const theme = themeById(id);
  let style = doc.getElementById("puzzle-themes");
  if (!style) {
    style = doc.createElement("style");
    style.id = "puzzle-themes";
    doc.head.appendChild(style);
  }
  style.textContent = themeStyles();
  doc.documentElement.dataset.theme = theme.id;
  doc.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme.themeColor);
}
