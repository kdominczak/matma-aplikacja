import type { ResultCard } from "@/lib/challenge";

// Karta wyniku arkusza – obraz 1080×1920 (pion 9:16, jak relacja na Instagramie albo TikToku) rysowany na canvasie
// z danych `ResultCard` (src/lib/challenge.ts). Zawsze grafit i złoto, niezależnie od motywu aplikacji – to wizytówka.
// Najważniejsza treść trzyma się środka: górne i dolne ~250 px relacji zasłania interfejs aplikacji społecznościowych.

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1920;

const GOLD = "#d4af37";
const GRAPHITE = "#0b0f19";
const SAGE = "#7cc6a1";
const MARGIN = 96;
const INNER = CARD_WIDTH - 2 * MARGIN;
const white = (alpha: number) => `rgba(255, 255, 255, ${alpha})`;

interface Fonts {
  display: string;
  body: string;
}

/** Kroje aplikacji (zmienne next/font na <html>); bez nich – systemowy bezszeryfowy. */
function appFonts(): Fonts {
  const style = getComputedStyle(document.documentElement);
  const read = (name: string) => style.getPropertyValue(name).trim() || "system-ui, sans-serif";
  return { display: read("--font-outfit"), body: read("--font-inter") };
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

/** Tekst z odstępami między literami (wersaliki nagłówków) – `ctx.letterSpacing` nie działa w starszych WebView. */
function spacedText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  let cursor = x;
  for (const char of text) {
    ctx.fillText(char, cursor, y);
    cursor += ctx.measureText(char).width + spacing;
  }
}

function spacedWidth(ctx: CanvasRenderingContext2D, text: string, spacing: number): number {
  return [...text].reduce((sum, char) => sum + ctx.measureText(char).width + spacing, -spacing);
}

/** Dzieli tekst na linie nie szersze niż `maxWidth` (najwyżej `maxLines`, ostatnia z wielokropkiem). */
function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (!line || ctx.measureText(next).width <= maxWidth) {
      line = next;
      continue;
    }
    lines.push(line);
    line = word;
  }
  if (line) lines.push(line);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
  kept[maxLines - 1] = `${last.trimEnd()}…`;
  return kept;
}

/** Zmniejsza krój, aż tekst zmieści się w szerokości (kod arkusza, długi czas). */
function fitFont(ctx: CanvasRenderingContext2D, text: string, weight: number, size: number, family: string, maxWidth: number): number {
  let px = size;
  ctx.font = `${weight} ${px}px ${family}`;
  while (px > 24 && ctx.measureText(text).width > maxWidth) {
    px -= 4;
    ctx.font = `${weight} ${px}px ${family}`;
  }
  return px;
}

function background(ctx: CanvasRenderingContext2D) {
  const base = ctx.createLinearGradient(0, 0, CARD_WIDTH * 0.6, CARD_HEIGHT);
  base.addColorStop(0, "#18202f");
  base.addColorStop(0.45, "#111827");
  base.addColorStop(1, GRAPHITE);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // złote światło w prawym górnym rogu i chłodny cień w lewym dolnym – jak panel na ekranie głównym
  const glow = ctx.createRadialGradient(CARD_WIDTH, 120, 0, CARD_WIDTH, 120, 980);
  glow.addColorStop(0, "rgba(212, 175, 55, 0.26)");
  glow.addColorStop(1, "rgba(212, 175, 55, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  const shade = ctx.createRadialGradient(0, CARD_HEIGHT, 0, 0, CARD_HEIGHT, 900);
  shade.addColorStop(0, "rgba(71, 85, 105, 0.32)");
  shade.addColorStop(1, "rgba(71, 85, 105, 0)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
}

/** Rysuje kartę na płótnie 1080×1920. Kroje muszą być już wczytane (`renderResultCard` o to dba). */
export function drawResultCard(ctx: CanvasRenderingContext2D, card: ResultCard, fonts: Fonts) {
  background(ctx);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  // ── znak i poziom ──
  const logoY = 270;
  roundRect(ctx, MARGIN, logoY, 100, 100, 28);
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.fillStyle = GRAPHITE;
  ctx.font = `800 68px ${fonts.display}`;
  ctx.textAlign = "center";
  ctx.fillText("Σ", MARGIN + 50, logoY + 74);
  ctx.textAlign = "left";
  // napis marki: „EZ” w złocie, reszta biała
  ctx.font = `800 56px ${fonts.display}`;
  let wordX = MARGIN + 124;
  for (const [part, color] of [
    ["mat", "#ffffff"],
    ["EZ", GOLD],
    ["matyka", "#ffffff"],
  ] as const) {
    ctx.fillStyle = color;
    ctx.fillText(part, wordX, logoY + 70);
    wordX += ctx.measureText(part).width;
  }

  ctx.font = `700 28px ${fonts.body}`;
  const level = card.level.toUpperCase();
  const levelWidth = spacedWidth(ctx, level, 3) + 56;
  roundRect(ctx, CARD_WIDTH - MARGIN - levelWidth, logoY + 18, levelWidth, 64, 32);
  ctx.fillStyle = white(0.1);
  ctx.fill();
  ctx.fillStyle = white(0.75);
  spacedText(ctx, level, CARD_WIDTH - MARGIN - levelWidth + 28, logoY + 60, 3);

  // ── wynik ──
  ctx.fillStyle = white(0.55);
  ctx.font = `700 34px ${fonts.body}`;
  const kicker = card.kicker.toUpperCase();
  const kickerSpacing = spacedWidth(ctx, kicker, 5) > INNER ? 2 : 5;
  spacedText(ctx, kicker, MARGIN, 520, kickerSpacing);

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 400px ${fonts.display}`;
  const digits = String(card.percent);
  ctx.fillText(digits, MARGIN - 14, 880);
  const digitsWidth = ctx.measureText(digits).width;
  ctx.fillStyle = white(0.45);
  ctx.font = `800 190px ${fonts.display}`;
  ctx.fillText("%", MARGIN + digitsWidth + 6, 880);

  ctx.fillStyle = white(0.85);
  ctx.font = `700 76px ${fonts.display}`;
  ctx.fillText(card.points, MARGIN, 990);

  // pasek wyniku: złoto do wyniku, kreska w miejscu progu zdania
  const barY = 1050;
  roundRect(ctx, MARGIN, barY, INNER, 28, 14);
  ctx.fillStyle = white(0.1);
  ctx.fill();
  if (card.percent > 0) {
    roundRect(ctx, MARGIN, barY, Math.max(28, (INNER * Math.min(card.percent, 100)) / 100), 28, 14);
    ctx.fillStyle = GOLD;
    ctx.fill();
  }
  if (card.pass) {
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, MARGIN + INNER * 0.3 - 3, barY - 12, 6, 52, 3);
    ctx.fill();
    // stan względem progu: szałwia i „ptaszek” po zdaniu, spokojna biel przed – bez czerwieni na wizytówce
    const tone = card.pass.passed ? SAGE : white(0.7);
    const textY = barY + 110;
    if (card.pass.passed) {
      // znaczek rysowany kreską (w krojach aplikacji nie każdy symbol ma swój znak)
      ctx.strokeStyle = tone;
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(MARGIN + 4, textY - 16);
      ctx.lineTo(MARGIN + 18, textY - 2);
      ctx.lineTo(MARGIN + 44, textY - 30);
      ctx.stroke();
    }
    ctx.fillStyle = tone;
    ctx.font = `700 42px ${fonts.body}`;
    ctx.fillText(card.pass.text, MARGIN + (card.pass.passed ? 64 : 0), textY);
  }

  // ── trzy liczby ──
  const tilesY = 1230;
  const gap = 24;
  const tileWidth = (INNER - gap * (card.stats.length - 1)) / card.stats.length;
  card.stats.forEach((stat, index) => {
    const x = MARGIN + index * (tileWidth + gap);
    roundRect(ctx, x, tilesY, tileWidth, 176, 36);
    ctx.fillStyle = white(0.07);
    ctx.fill();
    ctx.fillStyle = white(0.5);
    ctx.font = `700 26px ${fonts.body}`;
    spacedText(ctx, stat.label.toUpperCase(), x + 30, tilesY + 58, 3);
    ctx.fillStyle = "#ffffff";
    fitFont(ctx, stat.value, 800, 62, fonts.display, tileWidth - 60);
    ctx.fillText(stat.value, x + 30, tilesY + 136);
  });

  // ── wyzwanie: jak znaleźć ten sam arkusz ──
  const boxY = 1450;
  const boxHeight = 230;
  roundRect(ctx, MARGIN, boxY, INNER, boxHeight, 44);
  ctx.fillStyle = "rgba(38, 33, 18, 0.85)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(212, 175, 55, 0.6)";
  ctx.stroke();

  ctx.fillStyle = GOLD;
  ctx.font = `800 30px ${fonts.body}`;
  spacedText(ctx, "POBIJ MÓJ WYNIK", MARGIN + 44, boxY + 70, 5);
  ctx.fillStyle = white(0.6);
  ctx.font = `600 30px ${fonts.body}`;
  ctx.textAlign = "right";
  ctx.fillText(card.find.label, CARD_WIDTH - MARGIN - 44, boxY + 70);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  if (card.find.code) {
    const mono = "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace";
    ctx.font = `800 104px ${mono}`;
    const spacing = 14;
    const width = spacedWidth(ctx, card.find.value, spacing);
    spacedText(ctx, card.find.value, MARGIN + (INNER - width) / 2, boxY + 184, spacing);
  } else {
    ctx.font = `700 50px ${fonts.display}`;
    const lines = wrapLines(ctx, card.find.value, INNER - 88, 2);
    lines.forEach((line, index) => ctx.fillText(line, MARGIN + 44, boxY + (lines.length === 1 ? 162 : 138) + index * 60));
  }

  // ── stopka ──
  ctx.fillStyle = white(0.6);
  ctx.font = `600 34px ${fonts.body}`;
  ctx.textAlign = "center";
  ctx.fillText(card.site ? `${card.site}  ·  zakładka Arkusze` : "matEZmatyka  ·  zakładka Arkusze", CARD_WIDTH / 2, 1750);
  if (card.disclaimer) {
    ctx.fillStyle = white(0.35);
    ctx.font = `500 26px ${fonts.body}`;
    ctx.fillText(card.disclaimer, CARD_WIDTH / 2, 1800);
  }
  ctx.textAlign = "left";
}

/** Karta wyniku jako PNG 1080×1920 – do udostępnienia albo zapisania. */
export async function renderResultCard(card: ResultCard): Promise<Blob> {
  const fonts = appFonts();
  // kroje wczytane dla polskich znaków i cyfr – inaczej canvas narysowałby je krojem zastępczym
  await Promise.all([
    document.fonts.load(`800 100px ${fonts.display}`, "Σ0123456789%matEZykąęółśż"),
    document.fonts.load(`700 40px ${fonts.display}`, "0123456789/pkt"),
    document.fonts.load(`700 40px ${fonts.body}`, "ĄĆĘŁŃÓŚŹŻąćęłńóśźż"),
    document.fonts.load(`600 40px ${fonts.body}`, "ąćęłńóśźż"),
  ]).catch(() => {});

  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Nie udało się przygotować karty wyniku.");
  drawResultCard(ctx, card, fonts);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Nie udało się zapisać karty wyniku."))), "image/png"));
}
