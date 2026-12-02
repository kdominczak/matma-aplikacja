// Obraz podglądu linku (Open Graph, 1200×630) → public/og.png. Rysowany na canvasie w zbudowanej stronie, żeby
// użyć krojów aplikacji (Outfit, Inter z next/font). Uruchom po buildzie: `npm run build && npm run og:image`.
// Plik jest w repozytorium – generuj ponownie tylko przy zmianie wyglądu albo hasła.

import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const PORT = 4174;
const OUT = "public/og.png";

async function waitForServer(url: string) {
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // serwer jeszcze wstaje
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("Serwer z out/ nie wstał – najpierw `npm run build`.");
}

/** Rysowanie w przeglądarce (canvas) – wszystko w jednej funkcji, bo Playwright przenosi ją do strony. */
function draw(): string {
  const W = 1200;
  const H = 630;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const style = getComputedStyle(document.documentElement);
  const display = style.getPropertyValue("--font-outfit").trim() || "system-ui, sans-serif";
  const body = style.getPropertyValue("--font-inter").trim() || "system-ui, sans-serif";
  const GOLD = "#d4af37";
  const white = (a: number) => `rgba(255,255,255,${a})`;
  const round = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  // tło jak panel na ekranie głównym: grafit, złote światło w rogu, chłodny cień
  const base = ctx.createLinearGradient(0, 0, W, H);
  base.addColorStop(0, "#18202f");
  base.addColorStop(0.5, "#111827");
  base.addColorStop(1, "#0b0f19");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W, 0, 0, W, 0, 760);
  glow.addColorStop(0, "rgba(212,175,55,0.28)");
  glow.addColorStop(1, "rgba(212,175,55,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // znak
  round(72, 64, 64, 64, 18);
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.fillStyle = "#0b0f19";
  ctx.font = `800 44px ${display}`;
  ctx.textAlign = "center";
  ctx.fillText("Σ", 104, 112);
  ctx.textAlign = "left";
  // napis marki: „EZ” w złocie (pętla bez nazwanych funkcji – kod idzie do przeglądarki jako tekst)
  ctx.font = `800 42px ${display}`;
  let wordX = 152;
  for (const [part, color] of [
    ["mat", "#ffffff"],
    ["EZ", GOLD],
    ["matyka", "#ffffff"],
  ]) {
    ctx.fillStyle = color;
    ctx.fillText(part, wordX, 110);
    wordX += ctx.measureText(part).width;
  }

  // hasło
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 64px ${display}`;
  ctx.fillText("Ile punktów masz", 72, 262);
  ctx.fillText("dziś na maturze?", 72, 336);
  ctx.fillStyle = white(0.72);
  ctx.font = `500 26px ${body}`;
  ctx.fillText("Zadania z każdego działu, arkusze CKE z kluczem,", 72, 404);
  ctx.fillText("szacowany wynik i korepetytor AI.", 72, 440);
  ctx.fillStyle = white(0.45);
  ctx.font = `600 20px ${body}`;
  ctx.fillText("Matura z matematyki · poziom podstawowy i rozszerzony", 72, 556);

  // karta wyniku po prawej (ilustracja ekranu: przedział na tle progu i celu)
  const [cx, cy, cw, ch] = [760, 170, 368, 290];
  round(cx, cy, cw, ch, 32);
  ctx.fillStyle = white(0.07);
  ctx.fill();
  ctx.strokeStyle = white(0.1);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = white(0.5);
  ctx.font = `700 16px ${body}`;
  let x = cx + 32;
  for (const char of "SZACOWANY WYNIK") {
    ctx.fillText(char, x, cy + 54);
    x += ctx.measureText(char).width + 2.5;
  }
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 76px ${display}`;
  ctx.fillText("24–33", cx + 30, cy + 140);
  const scoreWidth = ctx.measureText("24–33").width;
  ctx.fillStyle = white(0.5);
  ctx.font = `600 24px ${display}`;
  ctx.fillText("/ 50 pkt", cx + 30 + scoreWidth + 12, cy + 140);
  const [bx, by, bw] = [cx + 32, cy + 184, cw - 64];
  round(bx, by, bw, 14, 7);
  ctx.fillStyle = white(0.1);
  ctx.fill();
  round(bx, by, bw * 0.66, 14, 7);
  ctx.fillStyle = "rgba(212,175,55,0.35)";
  ctx.fill();
  round(bx, by, bw * 0.48, 14, 7);
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.fillStyle = white(0.5);
  ctx.fillRect(bx + bw * 0.3 - 1.5, by - 7, 3, 28);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(bx + bw * 0.6 - 1.5, by - 7, 3, 28);
  // podpisy pod swoimi kreskami
  ctx.font = `600 17px ${body}`;
  ctx.fillStyle = white(0.6);
  ctx.textAlign = "center";
  ctx.fillText("próg 15 pkt", bx + bw * 0.3, by + 52);
  ctx.fillText("cel 30 pkt", bx + bw * 0.6 + 34, by + 52);
  return canvas.toDataURL("image/png");
}

async function main() {
  const server = spawn(process.execPath, ["scripts/serve-out.mjs", String(PORT)], { stdio: "ignore" });
  try {
    await waitForServer(`http://localhost:${PORT}/`);
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      await page.goto(`http://localhost:${PORT}/regulamin/`);
      await page.evaluate(async () => {
        const style = getComputedStyle(document.documentElement);
        const display = style.getPropertyValue("--font-outfit").trim();
        const body = style.getPropertyValue("--font-inter").trim();
        await Promise.all([
          document.fonts.load(`800 64px ${display}`, "Ile punktów masz dziś na maturze? Σ matEZmatyka 24–33"),
          document.fonts.load(`500 26px ${body}`, "Zadania z każdego działu, arkusze CKE ąęółśżźćń"),
          document.fonts.load(`700 16px ${body}`, "SZACOWANY WYNIK"),
          document.fonts.load(`600 20px ${body}`, "Matura z matematyki · poziom"),
        ]);
      });
      // tsx (esbuild) opakowuje nazwane funkcje pomocnikiem __name – w przeglądarce go nie ma
      await page.evaluate("window.__name = (fn) => fn");
      const dataUrl = await page.evaluate(draw);
      writeFileSync(OUT, Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64"));
      console.log(`✓ ${OUT} (1200×630)`);
    } finally {
      await browser.close();
    }
  } finally {
    server.kill();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
