import { libraryImage, saveLibraryPuzzle } from "./library";
import { pictureFromCanvas, pictureFromSvg, svgDataUrl, type Picture } from "./picture";
import { THEME_PICTURES } from "./pictureThemes";

export const STARTER_GROUPS = [
  { id: "pictures", title: "Pictures", blurb: "A sunny day, a kitty, a boat, and a rainbow." },
  { id: "nature", title: "Nature", blurb: "Trees, hills, and sky." },
  { id: "animals", title: "Animals", blurb: "A duck and a turtle." },
  { id: "wildlife", title: "Wildlife", blurb: "A fox, an owl, and an otter." },
  { id: "space", title: "Space", blurb: "A rocket and a planet." },
  { id: "trucks", title: "Trucks", blurb: "Trucks, a fire truck, and a tractor." },
  { id: "bayou", title: "Bayou", blurb: "Drawings of a Louisiana bayou." },
] as const;

export type StarterGroup = (typeof STARTER_GROUPS)[number]["id"];

export type Starter = {
  id: string;
  name: string;
  group: StarterGroup;
  createdAt: number;
  svg?: string;
  draw?: () => Picture;
};

const SEEDED_KEY = "picture-puzzle-starters-seeded";
const SEEDED_VERSION = "3";
const cache = new Map<string, Picture>();

function blank(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 900;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not draw the picture");
  return { canvas, ctx };
}

function drawSunny(): Picture {
  const { canvas, ctx } = blank();
  const sky = ctx.createLinearGradient(0, 0, 0, 620);
  sky.addColorStop(0, "#7ec8f8");
  sky.addColorStop(1, "#e7f7ff");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffe56a";
  ctx.beginPath();
  ctx.arc(220, 180, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f2b830";
  ctx.lineWidth = 12;
  for (let ray = 0; ray < 8; ray += 1) {
    const angle = (ray / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(220 + Math.cos(angle) * 110, 180 + Math.sin(angle) * 110);
    ctx.lineTo(220 + Math.cos(angle) * 150, 180 + Math.sin(angle) * 150);
    ctx.stroke();
  }
  ctx.fillStyle = "#67b15a";
  ctx.beginPath();
  ctx.moveTo(0, 620);
  ctx.quadraticCurveTo(400, 520, 1200, 680);
  ctx.lineTo(1200, 900);
  ctx.lineTo(0, 900);
  ctx.fill();
  ctx.fillStyle = "#ff7eb6";
  for (const flower of [
    { x: 280, y: 740 },
    { x: 620, y: 780 },
    { x: 940, y: 730 },
  ]) {
    for (let petal = 0; petal < 5; petal += 1) {
      const angle = (petal / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(flower.x + Math.cos(angle) * 28, flower.y + Math.sin(angle) * 28, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ffe56a";
    ctx.beginPath();
    ctx.arc(flower.x, flower.y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff7eb6";
  }
  return pictureFromCanvas(canvas, "Sunny");
}

function drawKitty(): Picture {
  const { canvas, ctx } = blank();
  ctx.fillStyle = "#ffe8c7";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f4a261";
  ctx.beginPath();
  ctx.arc(600, 500, 250, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(400, 360);
  ctx.lineTo(470, 180);
  ctx.lineTo(560, 360);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(800, 360);
  ctx.lineTo(730, 180);
  ctx.lineTo(640, 360);
  ctx.fill();
  ctx.fillStyle = "#2c2118";
  ctx.beginPath();
  ctx.arc(510, 470, 28, 0, Math.PI * 2);
  ctx.arc(690, 470, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ef7d32";
  ctx.beginPath();
  ctx.moveTo(600, 520);
  ctx.lineTo(570, 560);
  ctx.lineTo(630, 560);
  ctx.fill();
  ctx.strokeStyle = "#2c2118";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(600, 590, 36, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.strokeStyle = "#c47a4a";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(360, 540);
  ctx.lineTo(180, 520);
  ctx.moveTo(360, 570);
  ctx.lineTo(170, 600);
  ctx.moveTo(840, 540);
  ctx.lineTo(1020, 520);
  ctx.moveTo(840, 570);
  ctx.lineTo(1030, 600);
  ctx.stroke();
  return pictureFromCanvas(canvas, "Kitty");
}

function drawBoat(): Picture {
  const { canvas, ctx } = blank();
  const sky = ctx.createLinearGradient(0, 0, 0, 520);
  sky.addColorStop(0, "#5cc8ff");
  sky.addColorStop(1, "#d9f3ff");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#1f6f8a";
  ctx.beginPath();
  ctx.moveTo(0, 620);
  ctx.quadraticCurveTo(300, 540, 600, 640);
  ctx.quadraticCurveTo(900, 740, 1200, 600);
  ctx.lineTo(1200, 900);
  ctx.lineTo(0, 900);
  ctx.fill();
  ctx.fillStyle = "#ef7d32";
  ctx.beginPath();
  ctx.moveTo(280, 640);
  ctx.lineTo(920, 640);
  ctx.lineTo(800, 780);
  ctx.lineTo(400, 780);
  ctx.fill();
  ctx.fillStyle = "#fffaf3";
  ctx.beginPath();
  ctx.moveTo(600, 240);
  ctx.lineTo(760, 620);
  ctx.lineTo(440, 620);
  ctx.fill();
  ctx.fillStyle = "#2c2118";
  ctx.fillRect(584, 240, 24, 420);
  return pictureFromCanvas(canvas, "Boat");
}

function drawRainbow(): Picture {
  const { canvas, ctx } = blank();
  ctx.fillStyle = "#d9f3ff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const bands = ["#ef7d32", "#ffe56a", "#6ee7a8", "#5cc8ff", "#b388eb"];
  bands.forEach((color, index) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 42;
    ctx.beginPath();
    ctx.arc(600, 780, 460 - index * 52, Math.PI, 0);
    ctx.stroke();
  });
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(250, 620, 120, 60, 0, 0, Math.PI * 2);
  ctx.ellipse(360, 640, 90, 48, 0, 0, Math.PI * 2);
  ctx.ellipse(900, 640, 130, 64, 0, 0, Math.PI * 2);
  ctx.ellipse(1020, 660, 90, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#67b15a";
  ctx.fillRect(0, 800, canvas.width, 100);
  return pictureFromCanvas(canvas, "Rainbow");
}

const themeStarters: Starter[] = THEME_PICTURES.map((picture, index) => ({
  id: picture.id,
  name: picture.name,
  group: picture.theme,
  createdAt: 5 + index,
  svg: picture.svg,
}));

export const STARTERS: Starter[] = [
  { id: "starter-sunny", name: "Sunny", group: "pictures", createdAt: 4, draw: drawSunny },
  { id: "starter-kitty", name: "Kitty", group: "pictures", createdAt: 3, draw: drawKitty },
  { id: "starter-boat", name: "Boat", group: "pictures", createdAt: 2, draw: drawBoat },
  { id: "starter-rainbow", name: "Rainbow", group: "pictures", createdAt: 1, draw: drawRainbow },
  ...themeStarters,
];

export function starterPicture(id: string): Picture {
  const cached = cache.get(id);
  if (cached) return cached;
  const starter = STARTERS.find((item) => item.id === id);
  if (!starter?.draw) throw new Error("Unknown starter puzzle");
  const picture = starter.draw();
  cache.set(id, picture);
  return picture;
}

export async function loadStarterPicture(id: string): Promise<Picture> {
  const cached = cache.get(id);
  if (cached) return cached;
  const starter = STARTERS.find((item) => item.id === id);
  if (!starter) throw new Error("Unknown starter puzzle");
  let picture: Picture | null = null;
  if (starter.svg) picture = await pictureFromSvg(starter.svg, starter.name);
  else if (starter.draw) picture = starter.draw();
  if (!picture) throw new Error("Unknown starter puzzle");
  cache.set(id, picture);
  return picture;
}

export function starterPreviewUrl(starter: Starter): string {
  if (starter.svg) return svgDataUrl(starter.svg);
  return starterPicture(starter.id).canvas.toDataURL("image/jpeg", 0.8);
}

export async function seedStartersOnce(): Promise<void> {
  try {
    if (localStorage.getItem(SEEDED_KEY) === SEEDED_VERSION) return;
  } catch {
    // Keep going. The pictures can still be saved.
  }
  for (const starter of STARTERS) {
    const existing = await libraryImage(starter.id);
    if (existing) continue;
    await saveLibraryPuzzle(starter.name, await loadStarterPicture(starter.id), {
      id: starter.id,
      createdAt: starter.createdAt,
    });
  }
  try {
    localStorage.setItem(SEEDED_KEY, SEEDED_VERSION);
  } catch {
    // The pictures are already saved.
  }
}
