// Ikony strony (PWA, ekran główny telefonu, Apple): złote Σ na graficie – ten sam kształt co ikona Androida
// (scripts/android-assets.mjs). Użycie: node scripts/web-icons.mjs → public/icons/*.png
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const SIGMA = "M37,32 H71 V43 H66.5 L65,38.5 H48 L60,54 L48,69.5 H65 L66.5,65 H71 V76 H37 V72 L51,54 L37,36 Z";
const GRAPHITE = "#0b0f19";

/** `inset` – margines tła wokół Σ (maskable: Σ w bezpiecznym kole 80%, tło do krawędzi). `radius` – zaokrąglenie rogów. */
const svg = (size, { radius, view }) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${view}">
  <defs>
    <radialGradient id="glow" cx="0.5" cy="0.42" r="0.62">
      <stop offset="0" stop-color="#232b3b"/><stop offset="1" stop-color="${GRAPHITE}"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f3dc8a"/><stop offset="0.55" stop-color="#d4af37"/><stop offset="1" stop-color="#a98520"/>
    </linearGradient>
  </defs>
  <rect x="-20" y="-20" width="148" height="148" rx="${radius}" fill="url(#glow)"/>
  <path d="${SIGMA}" fill="url(#gold)"/>
</svg>`;

mkdirSync("public/icons", { recursive: true });
const jobs = [
  // zwykła ikona: Σ wypełnia kafelek (widok 18..90 jak w ikonie adaptacyjnej, bez zaokrągleń – kształt nadaje system)
  ["icon-192.png", 192, { radius: 0, view: "18 18 72 72" }],
  ["icon-512.png", 512, { radius: 0, view: "18 18 72 72" }],
  // maskable: system przycina do koła/zaokrąglonego kwadratu – Σ mniejsze, w bezpiecznym polu
  ["maskable-512.png", 512, { radius: 0, view: "4 4 100 100" }],
  // ekran główny iPhone'a
  ["apple-touch-icon.png", 180, { radius: 0, view: "14 14 80 80" }],
];
for (const [name, size, opts] of jobs) {
  await sharp(Buffer.from(svg(size, opts))).png().toFile(`public/icons/${name}`);
  console.log(`✓ public/icons/${name} (${size}×${size})`);
}
