import type { StrokeItem } from "@/types/scratch";

// „Pismo odręczne” do zdjęć brudnopisu w ewaluacji: prosta czcionka jednokreskowa (cyfry, x, c, Δ, znaki działań)
// z lekkim, powtarzalnym drżeniem ręki. Z tych kresek powstają zwykłe notatki brudnopisu (StrokeItem), które
// rysuje ten sam kod co aplikacja (src/components/scratch/scratch-export.ts) – model dostaje takie zdjęcie jak uczeń.

type Point = [number, number];
interface Glyph {
  /** Szerokość znaku w jednostkach wysokości. */
  w: number;
  /** Kreski: punkty w pudełku znaku (x w prawo, y w dół, 0–1 = wysokość cyfry). */
  s: Point[][];
}

function ellipse(cx: number, cy: number, rx: number, ry: number, steps = 14): Point[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = -Math.PI / 2 + (i / steps) * Math.PI * 2;
    return [cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)] as Point;
  });
}

const GLYPHS: Record<string, Glyph> = {
  "0": { w: 0.6, s: [ellipse(0.3, 0.5, 0.26, 0.5)] },
  "1": { w: 0.42, s: [[[0.06, 0.25], [0.26, 0.02], [0.26, 1]]] },
  "2": { w: 0.6, s: [[[0.05, 0.25], [0.15, 0.06], [0.33, 0], [0.5, 0.07], [0.55, 0.25], [0.45, 0.45], [0.05, 1], [0.58, 1]]] },
  "3": { w: 0.6, s: [[[0.05, 0.12], [0.25, 0], [0.48, 0.05], [0.55, 0.22], [0.42, 0.42], [0.25, 0.48], [0.45, 0.53], [0.57, 0.72], [0.48, 0.93], [0.25, 1], [0.03, 0.9]]] },
  "4": { w: 0.6, s: [[[0.45, 1], [0.45, 0], [0.02, 0.68], [0.58, 0.68]]] },
  "5": { w: 0.6, s: [[[0.55, 0], [0.12, 0], [0.08, 0.45], [0.3, 0.38], [0.5, 0.45], [0.58, 0.68], [0.48, 0.93], [0.25, 1], [0.03, 0.9]]] },
  "6": { w: 0.6, s: [[[0.52, 0.05], [0.3, 0], [0.1, 0.2], [0.05, 0.6], [0.15, 0.92], [0.33, 1], [0.52, 0.9], [0.56, 0.68], [0.45, 0.5], [0.25, 0.48], [0.07, 0.6]]] },
  "7": { w: 0.58, s: [[[0.03, 0], [0.56, 0], [0.22, 1]]] },
  "8": { w: 0.6, s: [[[0.3, 0.48], [0.1, 0.38], [0.08, 0.15], [0.3, 0], [0.5, 0.15], [0.48, 0.38], [0.3, 0.48], [0.07, 0.62], [0.08, 0.88], [0.3, 1], [0.53, 0.88], [0.55, 0.62], [0.3, 0.48]]] },
  "9": { w: 0.6, s: [[[0.53, 0.35], [0.35, 0.5], [0.12, 0.42], [0.07, 0.2], [0.28, 0], [0.5, 0.08], [0.55, 0.3], [0.5, 0.75], [0.32, 1], [0.08, 0.95]]] },
  x: { w: 0.55, s: [[[0.05, 0.45], [0.5, 1]], [[0.5, 0.45], [0.05, 1]]] },
  c: { w: 0.5, s: [[[0.45, 0.52], [0.25, 0.45], [0.06, 0.6], [0.06, 0.88], [0.25, 1], [0.46, 0.93]]] },
  "=": { w: 0.6, s: [[[0.05, 0.5], [0.55, 0.5]], [[0.05, 0.75], [0.55, 0.75]]] },
  "+": { w: 0.6, s: [[[0.3, 0.38], [0.3, 0.92]], [[0.04, 0.65], [0.56, 0.65]]] },
  "-": { w: 0.5, s: [[[0.06, 0.65], [0.44, 0.65]]] },
  Δ: { w: 0.7, s: [[[0.35, 0], [0.02, 1], [0.68, 1], [0.35, 0]]] },
  ",": { w: 0.25, s: [[[0.14, 0.88], [0.08, 1.12]]] },
  " ": { w: 0.35, s: [] },
};

/** Powtarzalny generator liczb (to samo zdjęcie przy każdym uruchomieniu – wyniki da się porównywać). */
function random(seed: number) {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0) % 10_000) / 10_000;
  };
}

/** Zagęszcza łamaną (gładsza kreska, drżenie rozkłada się wzdłuż niej). */
function densify(points: Point[], step: number): Point[] {
  const out: Point[] = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const parts = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / step));
    for (let k = 1; k <= parts; k++) out.push([ax + ((bx - ax) * k) / parts, ay + ((by - ay) * k) / parts]);
  }
  return out;
}

/**
 * Linijka „pisma” od punktu `at` (lewy górny róg, jednostki kartki), wysokość cyfr `size`. `^2` – wykładnik,
 * `_1` – indeks dolny (mniejsze, podniesione albo obniżone). Znaki spoza czcionki – błąd (żeby nie zgubić treści).
 */
export function handwrite(text: string, at: [number, number], size: number, seed = 1, id = "pismo"): StrokeItem[] {
  const jitter = random(seed);
  const strokes: StrokeItem[] = [];
  let x = at[0];
  for (let i = 0; i < text.length; i++) {
    let char = text[i];
    let scale = 1;
    let shift = 0;
    if ((char === "^" || char === "_") && i + 1 < text.length) {
      scale = 0.6;
      shift = char === "^" ? -0.25 : 0.55;
      char = text[++i];
    }
    const glyph = GLYPHS[char];
    if (!glyph) throw new Error(`handwrite: brak znaku „${char}” w czcionce`);
    const h = size * scale;
    const top = at[1] + size * shift + (jitter() - 0.5) * size * 0.08;
    for (const stroke of glyph.s) {
      const points = densify(stroke, 0.12).map(([gx, gy]): [number, number] => [
        x + gx * h + (jitter() - 0.5) * h * 0.05,
        top + gy * h + (jitter() - 0.5) * h * 0.05,
      ]);
      strokes.push({ id: `${id}-${strokes.length}`, kind: "stroke", points, color: "ink", width: 2.6, erase: false });
    }
    x += (glyph.w + 0.12) * h;
  }
  return strokes;
}

/** Kilka linijek jedna pod drugą (odstęp 1,7 wysokości cyfr). */
export function handwriteLines(lines: string[], at: [number, number], size: number, seed = 1): StrokeItem[] {
  return lines.flatMap((line, index) => handwrite(line, [at[0], at[1] + index * size * 1.7], size, seed + index * 101, `linia${index}`));
}
