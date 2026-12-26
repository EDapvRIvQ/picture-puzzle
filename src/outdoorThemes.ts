import type { Theme } from "./themes";

export const bayou: Theme = {
  id: "bayou",
  name: "Bayou Marsh",
  themeColor: "#1f6f66",
  ink: "#143028",
  card: "#f3fff8",
  hero: "#f3fff8",
  page: "linear-gradient(180deg, #c8efe4 0% 38%, #7ec8b0 38% 62%, #9ad8c8 62% 100%)",
  pageSize: "100% 100%",
  freezePage: true,
  pageStops: ["#c8efe4", "#7ec8b0", "#9ad8c8"],
  eyebrow: "#143028",
  hint: "#143028",
  link: "#143028",
  focus: "#0f4a44",
  line: "#1f6f66",
  input: "#f3fff8",
  errorBg: "#ffe1d6",
  errorInk: "#7a2e12",
  winBg: "#1f6f66",
  winInk: "#ffffff",
  accent: "#c47a2a",
  pulse: "rgba(196, 122, 42, 0.28)",
  tileOutline: "#c47a2a",
  photoBg: "#d7f3ea",
  photoFade: "#f3fff8",
  shadow: "0 7px 0 #1a4f48",
  previewBg: "#ffffff",
  tile: "#d7f3ea",
  slot: "rgba(20, 48, 40, 0.35)",
  titleShadow: "0 1px 0 rgba(255, 255, 255, 0.75)",
  board: "#f7fff9",
  boardRadius: "14px",
  boardRing: "0 0 0 6px #1f6f66",
  selectedBg: "#d7f3ea",
  selectedBorder: "#143028",
  btnRadius: "16px",
  btnBorder: "3px solid #1f6f66",
  btnBg: "#f3fff8",
  btnInk: "#143028",
  btnShadow: "0 7px 0 #1a4f48",
  btnHeaderShadow: "0 5px 0 #1a4f48",
  primaryBg: "#1f6f66",
  primaryInk: "#ffffff",
  primaryBorder: "3px solid #0f4a44",
  primaryShadow: "0 7px 0 #0f4a44",
  secondaryBg: "#8a5a12",
  secondaryInk: "#fffaf3",
  secondaryBorder: "3px solid #5c3b0c",
  secondaryShadow: "0 7px 0 #5c3b0c",
  lightBg: "#f3fff8",
  lightInk: "#143028",
  lightBorder: "3px solid #1f6f66",
  lightShadow: "0 7px 0 #1a4f48",
  shapes: `
    html[data-theme="bayou"] .sky-piece {
      border-radius: 40% 40% 18% 18%;
      background: #2f8f84;
      opacity: 0.38;
    }
    html[data-theme="bayou"] .sky-piece::before,
    html[data-theme="bayou"] .sky-piece::after {
      width: 18px;
      height: 42px;
      border-radius: 40%;
      top: -16px;
      background: #1f6f66;
    }
    html[data-theme="bayou"] .p2,
    html[data-theme="bayou"] .p5 {
      background: #c8efe4;
    }
  `,
};

export const meadow: Theme = {
  id: "meadow",
  name: "Sunny Meadow",
  themeColor: "#3d8a32",
  ink: "#2a3a12",
  card: "#fffdf2",
  hero: "#fffdf2",
  page: "linear-gradient(180deg, #9ad8ff 0% 42%, #ffe9a0 42% 58%, #8ed36a 58% 100%)",
  pageSize: "100% 100%",
  freezePage: true,
  pageStops: ["#9ad8ff", "#ffe9a0", "#8ed36a"],
  eyebrow: "#2a3a12",
  hint: "#2a3a12",
  link: "#2a3a12",
  focus: "#245c22",
  line: "#3d8a32",
  input: "#fffdf2",
  errorBg: "#ffe1d6",
  errorInk: "#7a2e12",
  winBg: "#2f6d32",
  winInk: "#ffffff",
  accent: "#d97820",
  pulse: "rgba(217, 120, 32, 0.28)",
  tileOutline: "#d97820",
  photoBg: "#e7f6c8",
  photoFade: "#fff4c8",
  shadow: "0 7px 0 #3d6a22",
  previewBg: "#ffffff",
  tile: "#e7f6c8",
  slot: "rgba(42, 58, 18, 0.32)",
  titleShadow: "0 1px 0 rgba(255, 255, 255, 0.75)",
  board: "#fffef6",
  boardRadius: "18px",
  boardRing: "0 0 0 6px #3d8a32",
  selectedBg: "#fff4c8",
  selectedBorder: "#2a3a12",
  btnRadius: "18px",
  btnBorder: "3px solid #3d8a32",
  btnBg: "#fffdf2",
  btnInk: "#2a3a12",
  btnShadow: "0 7px 0 #3d6a22",
  btnHeaderShadow: "0 5px 0 #3d6a22",
  primaryBg: "#2f6d32",
  primaryInk: "#ffffff",
  primaryBorder: "3px solid #1c4520",
  primaryShadow: "0 7px 0 #1c4520",
  secondaryBg: "#8a3d0c",
  secondaryInk: "#fffaf3",
  secondaryBorder: "3px solid #8a3d0c",
  secondaryShadow: "0 7px 0 #8a3d0c",
  lightBg: "#fffdf2",
  lightInk: "#2a3a12",
  lightBorder: "3px solid #3d8a32",
  lightShadow: "0 7px 0 #3d6a22",
  shapes: `
    html[data-theme="meadow"] .sky-piece {
      border-radius: 50%;
      background: #ffffff;
      opacity: 0.5;
    }
    html[data-theme="meadow"] .sky-piece::before,
    html[data-theme="meadow"] .sky-piece::after {
      content: none;
    }
    html[data-theme="meadow"] .p1 {
      left: 78%;
      top: 8%;
      width: 88px;
      height: 88px;
      background: #ffe56a;
      opacity: 0.92;
    }
    html[data-theme="meadow"] .p4,
    html[data-theme="meadow"] .p6 {
      width: 120px;
      height: 54px;
      border-radius: 40px;
      background: #ffffff;
    }
  `,
};

export const night: Theme = {
  id: "night",
  name: "Starry Night",
  themeColor: "#12182e",
  ink: "#f4f7ff",
  card: "#1c2444",
  hero: "#1c2444",
  page: "radial-gradient(circle at 80% 12%, #243056, #12182e 48%, #0b1020 78%)",
  pageSize: "100% 100%",
  freezePage: true,
  pageStops: ["#0b1020", "#12182e", "#243056"],
  eyebrow: "#ffd15c",
  hint: "#f4f7ff",
  link: "#c9dcff",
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
  boardRadius: "12px",
  boardRing: "0 0 0 2px #9db6ff, 0 0 0 7px rgba(157, 182, 255, 0.4)",
  selectedBg: "#2a3358",
  selectedBorder: "#ffd15c",
  btnRadius: "10px",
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
    html[data-theme="night"] .sky-piece {
      border-radius: 50%;
      background: #fff4c2;
      opacity: 0.55;
    }
    html[data-theme="night"] .sky-piece::before,
    html[data-theme="night"] .sky-piece::after {
      content: none;
    }
    html[data-theme="night"] .p3,
    html[data-theme="night"] .p6,
    html[data-theme="night"] .p7 {
      width: 18px;
      height: 18px;
      background: #d6e2ff;
    }
    html[data-theme="night"] .p1 {
      left: 84%;
      top: 8%;
      width: 72px;
      height: 72px;
      background: #f4f0d0;
      opacity: 0.9;
    }
  `,
};

export const trail: Theme = {
  id: "trail",
  name: "Forest Trail",
  themeColor: "#2f6a38",
  ink: "#1a2814",
  card: "#f6ffe8",
  hero: "#f6ffe8",
  page: "linear-gradient(165deg, #d8efb8, #8fbf6a 46%, #b7d98a 100%)",
  pageSize: "100% 100%",
  freezePage: true,
  pageStops: ["#d8efb8", "#8fbf6a", "#b7d98a"],
  eyebrow: "#1a2814",
  hint: "#1a2814",
  link: "#1a2814",
  focus: "#1c4520",
  line: "#2f6a38",
  input: "#f6ffe8",
  errorBg: "#ffe1d6",
  errorInk: "#7a2e12",
  winBg: "#2f6a38",
  winInk: "#ffffff",
  accent: "#c47a2a",
  pulse: "rgba(196, 122, 42, 0.28)",
  tileOutline: "#c47a2a",
  photoBg: "#e4f5d4",
  photoFade: "#f6ffe8",
  shadow: "0 6px 0 #1a2e14",
  previewBg: "#ffffff",
  tile: "#e4f5d4",
  slot: "rgba(26, 40, 20, 0.35)",
  titleShadow: "0 1px 0 rgba(255, 255, 255, 0.75)",
  board: "#f7f3e4",
  boardRadius: "10px",
  boardRing: "0 0 0 4px #c4a574, 0 0 0 9px #6b3e1e",
  selectedBg: "#dff6cf",
  selectedBorder: "#1a2814",
  btnRadius: "12px",
  btnBorder: "3px solid #1a2e14",
  btnBg: "#f6ffe8",
  btnInk: "#1a2814",
  btnShadow: "0 6px 0 #1a2e14",
  btnHeaderShadow: "0 4px 0 #1a2e14",
  primaryBg: "#2f6a38",
  primaryInk: "#ffffff",
  primaryBorder: "3px solid #1c4520",
  primaryShadow: "0 6px 0 #1c4520",
  secondaryBg: "#8a5a12",
  secondaryInk: "#fffaf3",
  secondaryBorder: "3px solid #5c3b0c",
  secondaryShadow: "0 6px 0 #5c3b0c",
  lightBg: "#f6ffe8",
  lightInk: "#1a2814",
  lightBorder: "3px solid #1a2e14",
  lightShadow: "0 6px 0 #1a2e14",
  shapes: `
    html[data-theme="trail"] .sky-piece {
      border-radius: 8% 80% 12% 70%;
      background: #2f8a45;
      opacity: 0.42;
    }
    html[data-theme="trail"] .sky-piece::before,
    html[data-theme="trail"] .sky-piece::after {
      width: 28px;
      height: 16px;
      border-radius: 8% 80% 12% 70%;
      top: -4px;
      left: 16px;
      right: auto;
      background: #1f6a32;
    }
    html[data-theme="trail"] .p3,
    html[data-theme="trail"] .p6 {
      background: #c4a574;
      border-radius: 40%;
    }
  `,
};

export const OUTDOOR_THEMES: readonly Theme[] = [bayou, meadow, night, trail];
