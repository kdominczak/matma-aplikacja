import { AXIS_UNIT, axesOrigin, numberLineY, type ScratchTemplate } from "@/components/scratch/ScratchBackground";
import { buildScene, edgeSegment, lineEnds } from "@/components/scratch/scene";
import { colorOf, drawItem, markLabelPosition, type DrawContext } from "@/components/scratch/scratch-draw";
import type { ImageAttachment } from "@/lib/attachments";
import { shapeVertices } from "@/lib/geometry/shapes";
import { boxCorners } from "@/lib/geometry/transform";
import type { Vec } from "@/lib/geometry/vec";
import type { ScratchItem } from "@/types/scratch";

// „Sprawdź mój brudnopis”: notatki z brudnopisu → zdjęcie (JPEG) dla korepetytora AI. Rysujemy je od nowa tym samym
// kodem co ekran (scratch-draw.ts), ale na białej kartce i w kolorach jasnego motywu – model z obrazami najlepiej
// czyta ciemne pismo na białym tle. Kadr obejmuje tylko to, co jest na kartce (plus osie, jeśli uczeń rysował na
// układzie współrzędnych albo osi liczbowej). Wzory i podpisy boków (na ekranie – KaTeX nad płótnem) rysujemy
// zwykłym tekstem, a ich dokładny zapis LaTeX idzie do modelu w notce (`scratchNote`).

/** Pole brudnopisu w chwili sprawdzania: tło i rozmiar na ekranie (od nich zależy położenie osi). */
export interface ScratchField {
  template: ScratchTemplate;
  width: number;
  height: number;
}

/** Kadr w jednostkach kartki (1 = szerokość kartki). */
export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/** Szerokość kartki przy rysowaniu – grubości kresek (px) wyglądają jak na ekranie telefonu albo w brudnopisie obok zadania. */
const PAGE_WIDTH = 600;
/** Jak zdjęcia w korepetytorze (src/lib/attachments.ts): najdłuższy bok najwyżej 1280 px. */
const MAX_SIDE = 1280;
const MAX_SCALE = 2.5;
const PADDING = 0.05;
const MIN_SIZE: Vec = [0.3, 0.2];
const LABEL_FONT = "italic 600 18px 'Times New Roman', serif";
const FORMULA_FONT = "500 18px 'Times New Roman', serif";
const AXIS_COLOR = "#8b94a7";

/** Czy na kartce jest cokolwiek do sprawdzenia (sama gumka to jeszcze nie rozwiązanie). */
export function hasScratchContent(items: ScratchItem[]): boolean {
  return items.some((item) => !(item.kind === "stroke" && item.erase));
}

/** Przybliżona szerokość wzoru na kartce (jednostki kartki) – do kadru. */
function formulaWidth(tex: string): number {
  return Math.max(0.08, texToPlain(tex).length * 0.016);
}

/**
 * Kadr rysunku: wszystko, co uczeń narysował i napisał, z marginesem. Na układzie współrzędnych kadr obejmuje też
 * początek układu, a przy osi liczbowej – samą oś, żeby rysunek nie stracił odniesienia.
 */
export function scratchBounds(items: ScratchItem[], field?: ScratchField): Bounds | null {
  if (!hasScratchContent(items)) return null;
  const scene = buildScene(items);
  const points: Vec[] = [];
  for (const item of items) {
    if (item.kind === "stroke" && !item.erase) points.push(...item.points);
    else if (item.kind === "formula") points.push(item.at, [item.at[0] + formulaWidth(item.tex), item.at[1] + 0.05]);
    else if (item.kind === "angle" && "points" in item.anchor) points.push(...item.anchor.points);
  }
  for (const shape of scene.shapes.values()) points.push(...boxCorners(shape), ...shapeVertices(shape));
  for (const line of scene.lines.values()) {
    const ends = lineEnds(line, scene);
    points.push(ends.from, ends.to);
  }
  for (const item of items) {
    if (item.kind !== "mark" || !item.label) continue;
    const segment = edgeSegment(item.target, scene);
    if (segment) points.push(markLabelPosition(segment, PAGE_WIDTH).map((v) => v / PAGE_WIDTH) as Vec);
  }
  if (field && field.width > 0) {
    const [ox, oy] = axesOrigin(field.width, field.height);
    if (field.template === "axes") points.push([ox / field.width - 0.06, oy / field.width - 0.06], [ox / field.width + 0.06, oy / field.width + 0.06]);
    if (field.template === "numberline") {
      const y = numberLineY(field.height) / field.width;
      const xs = points.map((p) => p[0]);
      points.push([Math.min(...xs, ox / field.width), y - 0.04], [Math.max(...xs, ox / field.width), y + 0.05]);
    }
  }
  if (points.length === 0) return null;

  let minX = Math.min(...points.map((p) => p[0])) - PADDING;
  let maxX = Math.max(...points.map((p) => p[0])) + PADDING;
  let minY = Math.min(...points.map((p) => p[1])) - PADDING;
  let maxY = Math.max(...points.map((p) => p[1])) + PADDING;
  // pojedyncza kropka albo krótka kreska – kadr nie mniejszy niż kawałek kartki
  if (maxX - minX < MIN_SIZE[0]) [minX, maxX] = [(minX + maxX) / 2 - MIN_SIZE[0] / 2, (minX + maxX) / 2 + MIN_SIZE[0] / 2];
  if (maxY - minY < MIN_SIZE[1]) [minY, maxY] = [(minY + maxY) / 2 - MIN_SIZE[1] / 2, (minY + maxY) / 2 + MIN_SIZE[1] / 2];
  return { minX, minY, maxX, maxY };
}

const SYMBOLS: Record<string, string> = {
  cdot: "·", times: "×", div: ":", pm: "±", mp: "∓", le: "≤", leq: "≤", ge: "≥", geq: "≥", neq: "≠", ne: "≠", approx: "≈",
  infty: "∞", pi: "π", alpha: "α", beta: "β", gamma: "γ", delta: "δ", Delta: "Δ", varphi: "φ", phi: "φ", circ: "°", degree: "°",
  in: "∈", cup: "∪", cap: "∩", to: "→", Rightarrow: "⇒", Leftrightarrow: "⇔", angle: "∠", perp: "⊥", parallel: "∥", sqrt: "√",
  langle: "⟨", rangle: "⟩", mathbb: "", text: "", mathrm: "", left: "", right: "",
};
const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const SUBSCRIPT = "₀₁₂₃₄₅₆₇₈₉";

/** Pojedyncza liczba albo litera bez nawiasu („2”, „x”, „Δ”), wszystko inne – w nawiasie („(2a)”, „(a+b)”). */
const term = (text: string) => (/^(?:\d+(?:[.,]\d+)?|\p{L})$/u.test(text) ? text : `(${text})`);
/** Polecenia z budową (ułamek, pierwiastek) zamieniamy osobno – po symbolach. */
const STRUCTURAL = new Set(["frac", "dfrac", "tfrac", "cfrac", "sqrt"]);

/**
 * LaTeX → zwykły tekst do narysowania na zdjęciu: \frac{a}{b} → a/b, \sqrt{x} → √x, x^2 → x², \cdot → ·.
 * Tylko do podglądu na obrazie – dokładny zapis dostaje model w notce.
 */
export function texToPlain(tex: string): string {
  let text = tex
    .replace(/\{,\}/g, ",")
    .replace(/\\(?:left|right)(?![a-zA-Z])/g, "")
    // najpierw symbole (\Delta → Δ), żeby „\sqrt{\Delta}” dało „√Δ”, a nie „√(Δ)”
    .replace(/\\([a-zA-Z]+)/g, (command: string, name: string) => (STRUCTURAL.has(name) ? command : (SYMBOLS[name] ?? name)));
  for (let i = 0; i < 4; i++) {
    text = text
      .replace(/\\[cdt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a: string, b: string) => `${term(a)}/${term(b)}`)
      .replace(/\\sqrt\[([^\]]*)\]\{([^{}]*)\}/g, (_, n: string, a: string) => `${n}√${term(a)}`)
      .replace(/\\sqrt\{([^{}]*)\}/g, (_, a: string) => `√${term(a)}`)
      .replace(/\^\{([^{}]*)\}/g, (_, e: string) => (/^\d+$/.test(e) ? [...e].map((d) => SUPERSCRIPT[Number(d)]).join("") : `^${term(e)}`))
      .replace(/_\{([^{}]*)\}/g, (_, e: string) => (/^\d+$/.test(e) ? [...e].map((d) => SUBSCRIPT[Number(d)]).join("") : `_${term(e)}`));
  }
  return text
    .replace(/\^(\d)/g, (_, d: string) => SUPERSCRIPT[Number(d)])
    .replace(/_(\d)/g, (_, d: string) => SUBSCRIPT[Number(d)])
    .replace(/\\([a-zA-Z]+)/g, (_, name: string) => SYMBOLS[name] ?? name)
    .replace(/\\[,;:! ]/g, " ")
    .replace(/\\([{}%$])/g, "$1")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Notka dla modelu (nie pojawia się w dymku): skąd jest zdjęcie, a do tego dokładny zapis wzorów położonych na
 * kartce i podpisów boków – na zdjęciu są tylko przybliżonym tekstem.
 */
export function scratchNote(items: ScratchItem[]): string {
  const formulas = items.flatMap((item) => (item.kind === "formula" ? [`$${item.tex}$`] : []));
  const labels = items.flatMap((item) => (item.kind === "mark" && item.label.trim() ? [item.label.trim()] : []));
  const parts = [
    "[Zdjęcie to brudnopis z aplikacji: pismo odręczne ucznia, figury i linie narysowane narzędziami.",
    formulas.length ? `Wzory położone na kartce (dokładny zapis): ${formulas.join("; ")}.` : "",
    labels.length ? `Podpisy długości boków na rysunku: ${labels.join(", ")}.` : "",
  ].filter(Boolean);
  return `${parts.join(" ")}]`;
}

/** Osie układu współrzędnych albo oś liczbowa w kadrze – jak tło brudnopisu, ale spokojniej (bez kratki). */
function drawField(ctx: CanvasRenderingContext2D, field: ScratchField, bounds: Bounds) {
  if ((field.template !== "axes" && field.template !== "numberline") || field.width <= 0) return;
  const k = PAGE_WIDTH / field.width;
  const unit = AXIS_UNIT * k;
  const [originX, originY] = axesOrigin(field.width, field.height);
  const ox = originX * k;
  const oy = field.template === "axes" ? originY * k : numberLineY(field.height) * k;
  const [left, right, top, bottom] = [bounds.minX * PAGE_WIDTH, bounds.maxX * PAGE_WIDTH, bounds.minY * PAGE_WIDTH, bounds.maxY * PAGE_WIDTH];

  ctx.save();
  ctx.strokeStyle = AXIS_COLOR;
  ctx.fillStyle = AXIS_COLOR;
  ctx.lineWidth = 1.5;
  ctx.font = `600 ${Math.round(11 * Math.max(1, k))}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const tick = (x1: number, y1: number, x2: number, y2: number) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  // oś x (także oś liczbowa) ze strzałką i podziałką
  tick(left, oy, right, oy);
  ctx.beginPath();
  ctx.moveTo(right, oy);
  ctx.lineTo(right - 9, oy - 5);
  ctx.lineTo(right - 9, oy + 5);
  ctx.fill();
  for (let i = Math.ceil((left - ox) / unit) + 1; ox + i * unit < right - unit / 2; i++) {
    const x = ox + i * unit;
    tick(x, oy - 4, x, oy + 4);
    if (i !== 0 || field.template === "numberline") ctx.fillText(String(i), x, oy + 7);
  }
  ctx.textAlign = "right";
  ctx.fillText("x", right - 4, oy - 22);
  if (field.template === "axes") {
    tick(ox, top, ox, bottom);
    ctx.beginPath();
    ctx.moveTo(ox, top);
    ctx.lineTo(ox - 5, top + 9);
    ctx.lineTo(ox + 5, top + 9);
    ctx.fill();
    ctx.textBaseline = "middle";
    for (let i = Math.ceil((oy - bottom) / unit) + 1; oy - i * unit > top + unit / 2; i++) {
      if (i === 0) continue;
      const y = oy - i * unit;
      tick(ox - 4, y, ox + 4, y);
      ctx.fillText(String(i), ox - 7, y);
    }
    ctx.textAlign = "left";
    ctx.fillText("y", ox + 9, top + 10);
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillText("0", ox - 6, oy + 6);
  }
  ctx.restore();
}

/** Notatki brudnopisu jako obraz JPEG (data URL) – najwyżej 1280 px na dłuższym boku. `null` – pusta kartka. */
export function renderScratch(items: ScratchItem[], field?: ScratchField): string | null {
  const bounds = scratchBounds(items, field);
  if (!bounds) return null;
  const width = (bounds.maxX - bounds.minX) * PAGE_WIDTH;
  const height = (bounds.maxY - bounds.minY) * PAGE_WIDTH;
  const scale = Math.min(MAX_SCALE, MAX_SIDE / width, MAX_SIDE / height);
  const [pixelWidth, pixelHeight] = [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))];

  // notatki na przezroczystej warstwie – gumka (destination-out) ściera tylko pismo, a nie białe tło
  const layer = document.createElement("canvas");
  layer.width = pixelWidth;
  layer.height = pixelHeight;
  const ctx = layer.getContext("2d");
  if (!ctx) return null;
  ctx.scale(scale, scale);
  ctx.translate(-bounds.minX * PAGE_WIDTH, -bounds.minY * PAGE_WIDTH);
  const scene = buildScene(items);
  const dc: DrawContext = { isDark: false, width: PAGE_WIDTH, scene };
  // kolejność warstw jak na ekranie: pismo (z gumką), figury, linie, oznaczenia boków, kąty
  for (const item of items) if (item.kind === "stroke") drawItem(ctx, item, dc);
  for (const shape of scene.shapes.values()) drawItem(ctx, shape, dc);
  for (const line of scene.lines.values()) drawItem(ctx, line, dc);
  for (const item of items) if (item.kind === "mark") drawItem(ctx, item, dc);
  for (const item of items) if (item.kind === "angle") drawItem(ctx, item, dc);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = LABEL_FONT;
  for (const item of items) {
    if (item.kind !== "mark" || !item.label.trim()) continue;
    const segment = edgeSegment(item.target, scene);
    if (!segment) continue;
    const [x, y] = markLabelPosition(segment, PAGE_WIDTH);
    ctx.fillStyle = colorOf(item.color, false);
    ctx.fillText(item.label.trim(), x, y);
  }
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.font = FORMULA_FONT;
  ctx.fillStyle = colorOf("ink", false);
  for (const item of items) if (item.kind === "formula") ctx.fillText(texToPlain(item.tex), item.at[0] * PAGE_WIDTH + 4, item.at[1] * PAGE_WIDTH + 4);

  const out = document.createElement("canvas");
  out.width = pixelWidth;
  out.height = pixelHeight;
  const page = out.getContext("2d");
  if (!page) return null;
  page.fillStyle = "#ffffff";
  page.fillRect(0, 0, pixelWidth, pixelHeight);
  if (field) {
    page.save();
    page.scale(scale, scale);
    page.translate(-bounds.minX * PAGE_WIDTH, -bounds.minY * PAGE_WIDTH);
    drawField(page, field, bounds);
    page.restore();
  }
  page.drawImage(layer, 0, 0);
  return out.toDataURL("image/jpeg", 0.85);
}

/** Brudnopis jako załącznik do korepetytora: zdjęcie i notka z dokładnym zapisem wzorów (dla modelu). */
export function scratchAttachment(items: ScratchItem[], field?: ScratchField): ImageAttachment | null {
  const dataUrl = renderScratch(items, field);
  if (!dataUrl) return null;
  const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2, 10);
  return { kind: "image", id, name: "Brudnopis", dataUrl, note: scratchNote(items) };
}

/** Wiadomość do korepetytora razem ze zdjęciem: prośba o sprawdzenie, treść zadania i (opcjonalnie) uwaga ucznia. */
export function checkMessage(prompt: string | undefined, comment: string): string {
  const lines = ["Sprawdź moje rozwiązanie – jest na zdjęciu z brudnopisu."];
  if (prompt?.trim()) lines.push(`Zadanie:\n${prompt.trim()}`);
  if (comment.trim()) lines.push(comment.trim());
  return lines.join("\n\n");
}
