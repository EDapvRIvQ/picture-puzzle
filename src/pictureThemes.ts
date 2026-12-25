export type ThemeId = "nature" | "animals" | "wildlife" | "space" | "trucks" | "bayou";

export type ThemePicture = {
  id: string;
  name: string;
  theme: ThemeId;
  svg: string;
};

export function isOriginalSvg(svg: string): boolean {
  const lower = svg.toLowerCase();
  if (!lower.startsWith("<svg")) return false;
  if (!lower.includes("viewbox")) return false;
  if (lower.includes("<image") || lower.includes("<script") || lower.includes("foreignobject")) return false;
  if (lower.includes("data:")) return false;
  if (/https?:\/\/(?!www\.w3\.org\/)/i.test(svg)) return false;
  return true;
}

function scene(body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">${body}</svg>`;
}

const forest = scene(`
  <rect width="1200" height="900" fill="#8fd4ff"/>
  <circle cx="980" cy="140" r="74" fill="#ffe56a"/>
  <ellipse cx="260" cy="150" rx="90" ry="42" fill="#ffffff"/>
  <ellipse cx="340" cy="170" rx="70" ry="36" fill="#ffffff"/>
  <rect y="640" width="1200" height="260" fill="#67b15a"/>
  <path d="M520 900 L600 700 L680 900 Z" fill="#d8b07a"/>
  <rect x="150" y="430" width="40" height="250" fill="#6b4423"/>
  <circle cx="170" cy="390" r="120" fill="#2f8a45"/>
  <circle cx="90" cy="460" r="78" fill="#3e9a55"/>
  <circle cx="250" cy="470" r="84" fill="#267a3c"/>
  <rect x="560" y="500" width="34" height="180" fill="#6b4423"/>
  <circle cx="576" cy="470" r="96" fill="#2f8a45"/>
  <rect x="930" y="390" width="46" height="290" fill="#5a3820"/>
  <circle cx="952" cy="340" r="140" fill="#1f7a3a"/>
  <circle cx="840" cy="430" r="90" fill="#46a35a"/>
  <circle cx="1060" cy="450" r="96" fill="#2f8a45"/>
  <g fill="#ef5d7a">
    <circle cx="80" cy="800" r="16"/>
    <circle cx="400" cy="760" r="16"/>
    <circle cx="760" cy="820" r="16"/>
    <circle cx="1120" cy="780" r="16"/>
  </g>
  <g fill="#ffe56a">
    <circle cx="80" cy="800" r="7"/>
    <circle cx="400" cy="760" r="7"/>
    <circle cx="760" cy="820" r="7"/>
    <circle cx="1120" cy="780" r="7"/>
  </g>
`);

const hills = scene(`
  <rect width="1200" height="900" fill="#b9e6ff"/>
  <circle cx="160" cy="160" r="70" fill="#ffe56a"/>
  <ellipse cx="860" cy="150" rx="110" ry="46" fill="#ffffff"/>
  <ellipse cx="980" cy="170" rx="80" ry="38" fill="#ffffff"/>
  <path d="M40 180 L70 150 L100 180" fill="none" stroke="#3d4654" stroke-width="8" stroke-linecap="round"/>
  <path d="M180 240 L210 210 L240 240" fill="none" stroke="#3d4654" stroke-width="8" stroke-linecap="round"/>
  <path d="M0 520 C220 390 360 600 620 470 C860 350 980 560 1200 430 L1200 900 L0 900 Z" fill="#8ed36a"/>
  <path d="M0 680 C240 560 420 760 720 640 C940 560 1060 720 1200 640 L1200 900 L0 900 Z" fill="#3e9a55"/>
  <ellipse cx="430" cy="760" rx="210" ry="58" fill="#3aa0c8"/>
  <ellipse cx="390" cy="748" rx="120" ry="24" fill="#8fd8ee"/>
  <circle cx="980" cy="790" r="18" fill="#ef5d7a"/>
  <circle cx="1040" cy="820" r="14" fill="#ffe56a"/>
`);

const duck = scene(`
  <rect width="1200" height="900" fill="#c5ecff"/>
  <rect y="520" width="1200" height="380" fill="#2f8fb8"/>
  <ellipse cx="360" cy="620" rx="70" ry="22" fill="#6ee7a8"/>
  <ellipse cx="900" cy="700" rx="90" ry="26" fill="#6ee7a8"/>
  <path d="M70 520 C90 360 110 360 130 520" fill="#2f8a45"/>
  <path d="M120 520 C140 320 160 320 180 520" fill="#3e9a55"/>
  <path d="M1020 520 C1040 340 1060 340 1080 520" fill="#2f8a45"/>
  <ellipse cx="620" cy="560" rx="230" ry="120" fill="#ffe56a"/>
  <circle cx="860" cy="430" r="96" fill="#ffe56a"/>
  <circle cx="900" cy="410" r="16" fill="#2c2118"/>
  <path d="M930 450 L1120 490 L930 520 Z" fill="#ef7d32"/>
  <ellipse cx="520" cy="540" rx="70" ry="36" fill="#f6c945"/>
  <path d="M470 640 Q620 760 780 640" fill="none" stroke="#f2b830" stroke-width="14" stroke-linecap="round"/>
`);

const turtle = scene(`
  <rect width="1200" height="900" fill="#f6d7a8"/>
  <rect y="700" width="1200" height="200" fill="#8ed36a"/>
  <circle cx="160" cy="180" r="28" fill="#ef5d7a"/>
  <circle cx="160" cy="180" r="10" fill="#ffe56a"/>
  <rect x="152" y="200" width="16" height="70" fill="#2f8a45"/>
  <ellipse cx="700" cy="500" rx="250" ry="160" fill="#2f8a45"/>
  <ellipse cx="700" cy="500" rx="180" ry="110" fill="#67b15a"/>
  <circle cx="620" cy="460" r="28" fill="#1f7a3a"/>
  <circle cx="710" cy="430" r="28" fill="#1f7a3a"/>
  <circle cx="790" cy="470" r="28" fill="#1f7a3a"/>
  <circle cx="660" cy="540" r="24" fill="#1f7a3a"/>
  <circle cx="760" cy="550" r="24" fill="#1f7a3a"/>
  <circle cx="430" cy="470" r="48" fill="#6b4423"/>
  <circle cx="414" cy="456" r="8" fill="#2c2118"/>
  <path d="M400 490 Q430 510 460 490" fill="none" stroke="#2c2118" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="520" cy="640" rx="46" ry="28" fill="#6b4423"/>
  <ellipse cx="880" cy="640" rx="46" ry="28" fill="#6b4423"/>
  <ellipse cx="560" cy="360" rx="40" ry="24" fill="#6b4423"/>
  <ellipse cx="840" cy="360" rx="40" ry="24" fill="#6b4423"/>
`);

const bigTruck = scene(`
  <rect width="1200" height="900" fill="#c9ecff"/>
  <circle cx="140" cy="130" r="64" fill="#ffe56a"/>
  <rect y="690" width="1200" height="210" fill="#8d939c"/>
  <rect y="760" width="1200" height="18" fill="#f2c14e"/>
  <rect x="180" y="360" width="520" height="250" rx="24" fill="#f2c14e"/>
  <rect x="210" y="300" width="460" height="80" rx="16" fill="#e07a3d"/>
  <rect x="700" y="400" width="280" height="210" rx="28" fill="#e23b3b"/>
  <rect x="760" y="440" width="150" height="80" rx="12" fill="#d9f3ff"/>
  <circle cx="340" cy="640" r="78" fill="#2c2118"/>
  <circle cx="340" cy="640" r="32" fill="#fffaf3"/>
  <circle cx="820" cy="640" r="78" fill="#2c2118"/>
  <circle cx="820" cy="640" r="32" fill="#fffaf3"/>
`);

const littleTruck = scene(`
  <rect width="1200" height="900" fill="#d9f3ff"/>
  <rect y="620" width="1200" height="280" fill="#67b15a"/>
  <rect y="700" width="760" height="70" fill="#c4a574"/>
  <rect x="80" y="430" width="360" height="180" rx="20" fill="#5cc8ff"/>
  <rect x="400" y="470" width="180" height="140" rx="24" fill="#2f6fdd"/>
  <rect x="440" y="500" width="90" height="60" rx="10" fill="#fffaf3"/>
  <circle cx="190" cy="630" r="58" fill="#2c2118"/>
  <circle cx="190" cy="630" r="22" fill="#fffaf3"/>
  <circle cx="500" cy="630" r="58" fill="#2c2118"/>
  <circle cx="500" cy="630" r="22" fill="#fffaf3"/>
  <rect x="900" y="360" width="36" height="280" fill="#6b4423"/>
  <circle cx="918" cy="300" r="120" fill="#2f8a45"/>
  <circle cx="820" cy="380" r="70" fill="#46a35a"/>
`);

const cypress = scene(`
  <defs>
    <linearGradient id="bayou-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f7c56b"/>
      <stop offset="1" stop-color="#ef8d6a"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="900" fill="url(#bayou-sky)"/>
  <circle cx="180" cy="140" r="64" fill="#ffe56a"/>
  <rect y="500" width="1200" height="400" fill="#1f6f66"/>
  <ellipse cx="620" cy="690" rx="460" ry="80" fill="#2f8f84"/>
  <rect x="210" y="150" width="54" height="420" rx="16" fill="#5a3820"/>
  <ellipse cx="236" cy="170" rx="150" ry="70" fill="#2f6b32"/>
  <ellipse cx="130" cy="230" rx="70" ry="120" fill="#3e8a45"/>
  <ellipse cx="330" cy="250" rx="64" ry="130" fill="#4f9a52"/>
  <path d="M120 180 C90 320 80 420 130 540 C150 430 160 320 190 180 Z" fill="#6d8f55"/>
  <path d="M300 160 C360 300 380 420 320 560 C290 430 280 300 250 160 Z" fill="#7ea362"/>
  <rect x="860" y="120" width="60" height="460" rx="18" fill="#4a2e18"/>
  <ellipse cx="890" cy="140" rx="160" ry="74" fill="#245e2c"/>
  <ellipse cx="760" cy="230" rx="78" ry="140" fill="#3e8a45"/>
  <ellipse cx="1020" cy="240" rx="72" ry="150" fill="#4f9a52"/>
  <path d="M760 150 C690 300 670 430 740 570 C770 440 790 300 830 150 Z" fill="#6d8f55"/>
  <path d="M1000 140 C1080 300 1100 440 1030 580 C990 440 980 300 940 150 Z" fill="#8eaf68"/>
  <path d="M390 620 L820 600 L760 760 L450 770 Z" fill="#8a5a32"/>
  <rect x="560" y="640" width="90" height="28" rx="8" fill="#c48a55"/>
  <ellipse cx="300" cy="640" rx="28" ry="16" fill="#6b4423"/>
  <rect x="286" y="620" width="16" height="48" rx="6" fill="#6b4423"/>
  <ellipse cx="1040" cy="660" rx="26" ry="14" fill="#6b4423"/>
  <rect x="1028" y="640" width="14" height="42" rx="6" fill="#6b4423"/>
  <ellipse cx="180" cy="760" rx="70" ry="22" fill="#6ee7a8"/>
`);

const heron = scene(`
  <rect width="1200" height="900" fill="#d5efe4"/>
  <rect y="560" width="1200" height="340" fill="#3e8f86"/>
  <path d="M0 430 L80 300 L140 430 L220 280 L300 430 L380 320 L460 430 L460 500 L0 500 Z" fill="#245e49"/>
  <ellipse cx="260" cy="700" rx="80" ry="28" fill="#6ee7a8"/>
  <circle cx="300" cy="680" r="12" fill="#ef5d7a"/>
  <ellipse cx="760" cy="760" rx="90" ry="30" fill="#6ee7a8"/>
  <circle cx="800" cy="740" r="12" fill="#ffe56a"/>
  <ellipse cx="430" cy="640" rx="70" ry="24" fill="#8ed36a"/>
  <rect x="690" y="470" width="36" height="150" fill="#fffaf3"/>
  <circle cx="760" cy="360" r="46" fill="#fffaf3"/>
  <path d="M790 360 L980 390 L790 410 Z" fill="#f2c14e"/>
  <circle cx="748" cy="348" r="7" fill="#2c2118"/>
  <path d="M700 500 C760 430 800 470 760 360" fill="none" stroke="#fffaf3" stroke-width="28" stroke-linecap="round"/>
  <path d="M690 610 L660 760" fill="none" stroke="#f2c14e" stroke-width="8" stroke-linecap="round"/>
  <path d="M720 610 L750 770" fill="none" stroke="#f2c14e" stroke-width="8" stroke-linecap="round"/>
  <path d="M640 760 L690 760" fill="none" stroke="#f2c14e" stroke-width="6" stroke-linecap="round"/>
  <path d="M730 770 L790 770" fill="none" stroke="#f2c14e" stroke-width="6" stroke-linecap="round"/>
`);

const fox = scene(`
  <rect width="1200" height="900" fill="#c9ecff"/>
  <circle cx="180" cy="150" r="70" fill="#ffe56a"/>
  <rect y="640" width="1200" height="260" fill="#67b15a"/>
  <ellipse cx="620" cy="560" rx="240" ry="140" fill="#ef7d32"/>
  <circle cx="860" cy="430" r="110" fill="#ef7d32"/>
  <path d="M790 360 L760 220 L860 340 Z" fill="#ef7d32"/>
  <path d="M930 360 L980 220 L900 340 Z" fill="#ef7d32"/>
  <path d="M800 350 L780 250 L850 340 Z" fill="#fff4e4"/>
  <path d="M920 350 L950 250 L890 340 Z" fill="#fff4e4"/>
  <circle cx="830" cy="420" r="14" fill="#2c2118"/>
  <circle cx="900" cy="420" r="14" fill="#2c2118"/>
  <ellipse cx="868" cy="470" rx="22" ry="14" fill="#2c2118"/>
  <path d="M380 560 Q300 500 280 430" fill="none" stroke="#ef7d32" stroke-width="36" stroke-linecap="round"/>
  <ellipse cx="270" cy="410" rx="48" ry="28" fill="#fff4e4"/>
`);

const owl = scene(`
  <rect width="1200" height="900" fill="#1c2444"/>
  <circle cx="980" cy="140" r="54" fill="#f4f0d0"/>
  <circle cx="220" cy="180" r="6" fill="#fff4c2"/>
  <circle cx="340" cy="120" r="4" fill="#fff4c2"/>
  <circle cx="500" cy="200" r="5" fill="#fff4c2"/>
  <rect y="700" width="1200" height="200" fill="#2f4a32"/>
  <rect x="560" y="520" width="80" height="220" fill="#6b4423"/>
  <ellipse cx="600" cy="430" rx="210" ry="180" fill="#c4a574"/>
  <circle cx="530" cy="400" r="62" fill="#fffaf3"/>
  <circle cx="670" cy="400" r="62" fill="#fffaf3"/>
  <circle cx="530" cy="400" r="22" fill="#2c2118"/>
  <circle cx="670" cy="400" r="22" fill="#2c2118"/>
  <path d="M600 450 L572 490 L628 490 Z" fill="#ef7d32"/>
  <path d="M430 300 L500 250 L470 340 Z" fill="#c4a574"/>
  <path d="M770 300 L700 250 L730 340 Z" fill="#c4a574"/>
`);

const otter = scene(`
  <rect width="1200" height="900" fill="#b9e6ff"/>
  <rect y="520" width="1200" height="380" fill="#3aa0c8"/>
  <ellipse cx="280" cy="640" rx="90" ry="28" fill="#6ee7a8"/>
  <ellipse cx="900" cy="720" rx="110" ry="30" fill="#6ee7a8"/>
  <ellipse cx="620" cy="540" rx="250" ry="110" fill="#8a5a32"/>
  <circle cx="860" cy="430" r="90" fill="#8a5a32"/>
  <circle cx="890" cy="410" r="12" fill="#2c2118"/>
  <ellipse cx="930" cy="450" rx="28" ry="16" fill="#c4a574"/>
  <ellipse cx="540" cy="620" rx="50" ry="24" fill="#6b4423"/>
  <ellipse cx="740" cy="630" rx="50" ry="24" fill="#6b4423"/>
  <path d="M380 540 Q300 500 260 560" fill="none" stroke="#8a5a32" stroke-width="28" stroke-linecap="round"/>
`);

const rocket = scene(`
  <rect width="1200" height="900" fill="#0b1026"/>
  <circle cx="180" cy="140" r="8" fill="#fff4c2"/>
  <circle cx="320" cy="220" r="5" fill="#d6e2ff"/>
  <circle cx="980" cy="160" r="7" fill="#fff4c2"/>
  <circle cx="860" cy="280" r="4" fill="#d6e2ff"/>
  <circle cx="1040" cy="420" r="90" fill="#f4f0d0"/>
  <circle cx="1000" cy="400" r="18" fill="#d9d3b0"/>
  <path d="M560 180 L680 520 L440 520 Z" fill="#f4f7ff"/>
  <rect x="500" y="500" width="200" height="180" rx="20" fill="#5cc8ff"/>
  <circle cx="600" cy="560" r="36" fill="#d9f3ff"/>
  <path d="M500 640 L440 760 L520 680 Z" fill="#ef7d32"/>
  <path d="M700 640 L760 760 L680 680 Z" fill="#ef7d32"/>
  <path d="M560 680 L600 820 L640 680 Z" fill="#ffe56a"/>
`);

const planet = scene(`
  <rect width="1200" height="900" fill="#12182e"/>
  <circle cx="240" cy="180" r="6" fill="#fff4c2"/>
  <circle cx="900" cy="140" r="5" fill="#d6e2ff"/>
  <circle cx="1040" cy="300" r="4" fill="#fff4c2"/>
  <circle cx="600" cy="460" r="210" fill="#7ec8e3"/>
  <ellipse cx="600" cy="460" rx="320" ry="70" fill="none" stroke="#ffd15c" stroke-width="28"/>
  <circle cx="520" cy="400" r="36" fill="#5aa8c4"/>
  <circle cx="680" cy="520" r="28" fill="#5aa8c4"/>
  <circle cx="180" cy="700" r="48" fill="#c4a574"/>
`);

const fireTruck = scene(`
  <rect width="1200" height="900" fill="#c9ecff"/>
  <circle cx="150" cy="140" r="64" fill="#ffe56a"/>
  <rect y="690" width="1200" height="210" fill="#8d939c"/>
  <rect y="760" width="1200" height="18" fill="#f2c14e"/>
  <rect x="160" y="380" width="620" height="240" rx="24" fill="#e23b3b"/>
  <rect x="780" y="430" width="240" height="190" rx="24" fill="#c4252a"/>
  <rect x="820" y="470" width="140" height="70" rx="10" fill="#d9f3ff"/>
  <rect x="220" y="300" width="280" height="90" rx="12" fill="#f2c14e"/>
  <circle cx="340" cy="650" r="72" fill="#2c2118"/>
  <circle cx="340" cy="650" r="28" fill="#fffaf3"/>
  <circle cx="860" cy="650" r="72" fill="#2c2118"/>
  <circle cx="860" cy="650" r="28" fill="#fffaf3"/>
`);

const tractor = scene(`
  <rect width="1200" height="900" fill="#b9e6ff"/>
  <circle cx="980" cy="140" r="70" fill="#ffe56a"/>
  <rect y="640" width="1200" height="260" fill="#67b15a"/>
  <rect x="280" y="420" width="360" height="180" rx="20" fill="#2f8a45"/>
  <rect x="620" y="360" width="180" height="160" rx="16" fill="#3e9a55"/>
  <rect x="660" y="390" width="100" height="70" rx="10" fill="#d9f3ff"/>
  <circle cx="360" cy="660" r="110" fill="#2c2118"/>
  <circle cx="360" cy="660" r="46" fill="#f2c14e"/>
  <circle cx="760" cy="690" r="70" fill="#2c2118"/>
  <circle cx="760" cy="690" r="28" fill="#f2c14e"/>
  <rect x="500" y="300" width="28" height="130" fill="#6b4423"/>
`);

const gator = scene(`
  <rect width="1200" height="900" fill="#d5efe4"/>
  <rect y="540" width="1200" height="360" fill="#3e8f86"/>
  <ellipse cx="260" cy="700" rx="90" ry="28" fill="#6ee7a8"/>
  <ellipse cx="980" cy="740" rx="80" ry="24" fill="#6ee7a8"/>
  <ellipse cx="560" cy="560" rx="280" ry="90" fill="#3e8a45"/>
  <ellipse cx="860" cy="500" rx="140" ry="70" fill="#3e8a45"/>
  <circle cx="920" cy="470" r="12" fill="#2c2118"/>
  <path d="M980 500 L1120 530 L980 550 Z" fill="#2f6b32"/>
  <ellipse cx="420" cy="640" rx="40" ry="22" fill="#2f6b32"/>
  <ellipse cx="640" cy="650" rx="40" ry="22" fill="#2f6b32"/>
  <path d="M300 560 Q220 500 180 560" fill="none" stroke="#3e8a45" stroke-width="28" stroke-linecap="round"/>
`);

const lily = scene(`
  <rect width="1200" height="900" fill="#c8efe4"/>
  <rect y="480" width="1200" height="420" fill="#2f8f84"/>
  <ellipse cx="320" cy="620" rx="140" ry="50" fill="#6ee7a8"/>
  <ellipse cx="700" cy="700" rx="180" ry="58" fill="#67b15a"/>
  <ellipse cx="980" cy="600" rx="120" ry="42" fill="#8ed36a"/>
  <circle cx="700" cy="680" r="22" fill="#ffe56a"/>
  <circle cx="320" cy="600" r="16" fill="#ff7eb6"/>
  <path d="M80 480 C100 300 120 300 140 480" fill="#2f8a45"/>
  <path d="M1080 480 C1100 280 1120 280 1140 480" fill="#3e9a55"/>
`);

export const THEME_PICTURES: ThemePicture[] = [
  { id: "starter-forest", name: "Forest", theme: "nature", svg: forest },
  { id: "starter-hills", name: "Hills", theme: "nature", svg: hills },
  { id: "starter-duck", name: "Duck", theme: "animals", svg: duck },
  { id: "starter-turtle", name: "Turtle", theme: "animals", svg: turtle },
  { id: "starter-fox", name: "Fox", theme: "wildlife", svg: fox },
  { id: "starter-owl", name: "Owl", theme: "wildlife", svg: owl },
  { id: "starter-otter", name: "Otter", theme: "wildlife", svg: otter },
  { id: "starter-rocket", name: "Rocket", theme: "space", svg: rocket },
  { id: "starter-planet", name: "Planet", theme: "space", svg: planet },
  { id: "starter-big-truck", name: "Big truck", theme: "trucks", svg: bigTruck },
  { id: "starter-little-truck", name: "Little truck", theme: "trucks", svg: littleTruck },
  { id: "starter-fire-truck", name: "Fire truck", theme: "trucks", svg: fireTruck },
  { id: "starter-tractor", name: "Tractor", theme: "trucks", svg: tractor },
  { id: "starter-cypress", name: "Cypress", theme: "bayou", svg: cypress },
  { id: "starter-heron", name: "Heron", theme: "bayou", svg: heron },
  { id: "starter-gator", name: "Gator", theme: "bayou", svg: gator },
  { id: "starter-lily", name: "Lily pads", theme: "bayou", svg: lily },
];
