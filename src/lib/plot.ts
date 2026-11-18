import type { Plot, Point } from "@/types/plot";

/** Próbkuje funkcję do łamanej – dane wykresu zostają zwykłymi liczbami (serializowalne). */
export function sample(fn: (x: number) => number, from: number, to: number, steps = 60): Point[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / steps;
    return [x, fn(x)];
  });
}

/** Fragment osi do zamalowania: końce (±Infinity – do krawędzi rysunku), `open` – kraniec nie należy (puste kółko). */
export interface NumberLinePart {
  from: number;
  to: number;
  fromOpen?: boolean;
  toOpen?: boolean;
}

/**
 * Oś liczbowa do lekcji (przedziały, wartość bezwzględna): zamalowane fragmenty, pełne/puste kółka na końcach
 * i podpisane liczby. `points` – pojedyncze zaznaczone liczby (np. rozwiązania równania).
 */
export function numberLine(range: [number, number], parts: NumberLinePart[], ticks: number[], points: number[] = []): Plot {
  const [lo, hi] = range;
  const clamp = (v: number) => Math.max(lo + 0.1, Math.min(hi - 0.35, v));
  const h = 0.13;
  return {
    axes: false,
    fontScale: 1.35,
    x: [lo, hi],
    y: [-1, 0.6],
    fills: parts.map(({ from, to }): Point[] => {
      const [a, b] = [clamp(from), clamp(to)];
      return [
        [a, -h],
        [b, -h],
        [b, h],
        [a, h],
      ];
    }),
    lines: [
      [
        [lo + 0.05, 0],
        [hi - 0.15, 0],
      ],
      [
        [hi - 0.4, 0.13],
        [hi - 0.15, 0],
        [hi - 0.4, -0.13],
      ],
      ...ticks.map((t): Point[] => [
        [t, -0.08],
        [t, 0.08],
      ]),
    ],
    dots: [
      ...parts.flatMap(({ from, to, fromOpen, toOpen }) => [
        ...(Number.isFinite(from) ? [{ at: [from, 0] as Point, open: Boolean(fromOpen) }] : []),
        ...(Number.isFinite(to) ? [{ at: [to, 0] as Point, open: Boolean(toOpen) }] : []),
      ]),
      ...points.map((p) => ({ at: [p, 0] as Point })),
    ],
    labels: [...ticks.map((t) => ({ at: [t, -0.7] as Point, text: (t < 0 ? `−${-t}` : String(t)).replace(".", ",") })), { at: [hi - 0.2, -0.7] as Point, text: "x" }],
  };
}
