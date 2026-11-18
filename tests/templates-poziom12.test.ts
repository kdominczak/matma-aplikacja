// Szablony poziomów 1–2 (src/data/templates/poziom-1-2.ts). NIEZALEŻNA weryfikacja: liczby odczytane z treści
// (albo z rysunku), wynik policzony siłowo – bez obliczeń szablonu.
import { describe, expect, it } from "vitest";
import { generatedTasks } from "@/data/templates";
import { matchesAnswer, readIntervals, type Interval } from "@/lib/calc";
import katex from "katex";

function openOf(topicId: string, family: string) {
  const list = generatedTasks(topicId).open.filter((q) => q.family === family);
  expect(list.length, family).toBe(6);
  return list;
}
function closedOf(topicId: string, family: string) {
  const list = generatedTasks(topicId).closed.filter((q) => q.family === family);
  expect(list.length, family).toBe(8);
  return list;
}

const signedNum = (s: string) => Number(s.replace(/\s+/g, ""));
const inside = (x: number, list: Interval[]) =>
  list.some(({ lo, hi }) => (lo.closed ? x >= lo.value : x > lo.value) && (hi.closed ? x <= hi.value : x < hi.value));
const compare = (a: number, op: string, b: number) => (op === "<" ? a < b : op === ">" ? a > b : op === "\\le" ? a <= b : a >= b);
/** Wartość ułamka w LaTeX („\\frac{3}{5}”, „-\\frac{3}{5}”, „2”). */
const texValue = (t: string) => {
  const m = t.match(/(-?)\\frac\{(\d+)\}\{(\d+)\}/);
  return m ? (m[1] ? -1 : 1) * (Number(m[2]) / Number(m[3])) : Number(t.replace(/\$/g, ""));
};

describe("poziom 1–2 – algebra", () => {
  it("nierówność kwadratowa: przedział z odpowiedzi = zbiór rozwiązań (sprawdzenie w punktach co 1/4)", () => {
    for (const q of openOf("nierownosci-kwadratowe", "p1-nierownosc-kwadratowa-prosta")) {
      const m = q.prompt.match(/\$x\^2 (?:([+-] \d+)x )?(<|>|\\le|\\ge) (\d+)\$/)!;
      const b = m[1] ? signedNum(m[1]) : 0;
      const c = Number(m[3]);
      const list = readIntervals(q.answers[0])!;
      expect(list, q.id).not.toBeNull();
      for (let x = -20; x <= 20; x += 0.25) expect(inside(x, list), `${q.id} x=${x}`).toBe(compare(x * x + b * x, m[2], c));
    }
  });

  it("równanie wymierne: jedyne rozwiązanie z przeszukania (licznik 0, mianownik ≠ 0)", () => {
    for (const q of openOf("rownania-wymierne", "p1-rownanie-wymierne-zero")) {
      const m = q.prompt.match(/\\frac\{(\d*)x(?: ([+-] \d+))?\}\{x ([+-] \d+)\}/)!;
      const a = m[1] ? Number(m[1]) : 1;
      const c = m[2] ? signedNum(m[2]) : 0;
      const d = signedNum(m[3]);
      const roots: number[] = [];
      for (let x = -50; x <= 50; x++) if (a * x + c === 0 && x + d !== 0) roots.push(x);
      expect(roots, q.id).toHaveLength(1);
      expect(matchesAnswer(String(roots[0]), q.answers), q.id).toBe(true);
    }
  });

  it("wierzchołek paraboli: najmniejsza/największa wartość z tablicowania", () => {
    for (const q of closedOf("funkcja-kwadratowa", "p1-wierzcholek-paraboli")) {
      const expr = q.prompt.match(/f\(x\) = (.+?)\$/)![1].replace(/\s+/g, "");
      const m = expr.match(/^(-?\d*)x\^2([+-]\d*)x([+-]\d+)?$/)!;
      const coef = (s: string) => (s === "" || s === "+" ? 1 : s === "-" ? -1 : Number(s));
      const [a, b, c] = [coef(m[1]), coef(m[2]), m[3] ? Number(m[3]) : 0];
      // wierzchołek ma całkowitą pierwszą współrzędną – szukamy ekstremum wśród liczb całkowitych
      const f = (x: number) => a * x * x + b * x + c;
      let best = -99;
      for (let x = -99; x <= 99; x++) if (a > 0 ? f(x) < f(best) : f(x) > f(best)) best = x;
      const y = f(best);
      expect(q.options[q.correct], q.id).toBe(`$(${best}, ${y})$`);
    }
  });
});

describe("poziom 1–2 – geometria i trygonometria", () => {
  it("funkcja trygonometryczna w trójkącie prostokątnym: z boków", () => {
    for (const q of closedOf("trygonometria", "p1-trojkat-prostokatny-funkcje")) {
      const [x, y, z] = q.prompt.match(/długości \$(\d+)\$ i \$(\d+)\$, a przeciwprostokątna – \$(\d+)\$/)!.slice(1).map(Number);
      expect(x * x + y * y, q.id).toBe(z * z);
      const fn = q.prompt.match(/\$(\\sin|\\cos|\\operatorname\{tg\})\\alpha\$/)![1];
      const value = fn === "\\sin" ? x / z : fn === "\\cos" ? y / z : x / y;
      expect(texValue(q.options[q.correct]), q.id).toBeCloseTo(value, 9);
      for (const key of ["A", "B", "C", "D"] as const) if (key !== q.correct) expect(Math.abs(texValue(q.options[key]) - value)).toBeGreaterThan(1e-9);
    }
  });

  it("kąt środkowy i wpisany: środkowy = 2 · wpisany", () => {
    for (const q of closedOf("okrag-i-kolo", "p2-kat-srodkowy-wpisany")) {
      const given = Number(q.prompt.match(/miarę \$(\d+)°\$/)![1]);
      const askInscribed = q.prompt.startsWith("Kąt środkowy");
      const value = askInscribed ? given / 2 : given * 2;
      expect(q.options[q.correct], q.id).toBe(`$${value}°$`);
    }
  });

  it("okrąg przez punkt: r² = |SP|²", () => {
    for (const q of openOf("rownanie-okregu", "p2-okrag-przez-punkt")) {
      const [a, b, x, y] = q.prompt.match(/S = \((-?\d+), (-?\d+)\)\$ przechodzi przez punkt \$P = \((-?\d+), (-?\d+)\)/)!.slice(1).map(Number);
      expect(q.answers, q.id).toEqual([String((x - a) ** 2 + (y - b) ** 2)]);
    }
  });

  it("prostokąt o danym obwodzie: największe pole z przeszukania (boki co 0,01)", () => {
    for (const q of openOf("optymalizacja", "p1-prostokat-najwieksze-pole")) {
      const perimeter = Number(q.prompt.match(/obwodzie \$(\d+)\$/)![1]);
      let best = 0;
      for (let x = 0; x <= perimeter / 2; x += 0.01) best = Math.max(best, x * (perimeter / 2 - x));
      expect(Number(q.answers[0]), q.id).toBeCloseTo(best, 2);
    }
  });
});

describe("poziom 1–2 – odczytywanie z wykresu", () => {
  /** Wartość łamanej z rysunku w punkcie x (interpolacja liniowa). */
  const valueAt = (pts: [number, number][], x: number) => {
    for (let i = 1; i < pts.length; i++) {
      const [[x0, y0], [x1, y1]] = [pts[i - 1], pts[i]];
      if (x >= x0 && x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
    throw new Error(`x = ${x} poza dziedziną`);
  };

  it("wartość, największa i najmniejsza wartość – z rysunku (gęste próbkowanie)", () => {
    for (const q of openOf("wykres-funkcji", "p1-wykres-wartosc")) {
      const pts = q.figure!.lines[0];
      const at = q.prompt.match(/zapisz \$f\((-?\d+)\)\$/);
      const samples: number[] = [];
      for (let x = -5; x <= 5; x += 0.01) samples.push(valueAt(pts, Math.min(x, 5)));
      const expected = at ? valueAt(pts, Number(at[1])) : q.prompt.includes("największą") ? Math.max(...samples) : Math.min(...samples);
      expect(Number(q.answers[0]), q.id).toBeCloseTo(expected, 6);
    }
  });

  it("liczba rozwiązań f(x) = k – zmiany znaku f − k na gęstej siatce i dotknięcia", () => {
    for (const q of openOf("wykres-funkcji", "p2-wykres-liczba-rozwiazan")) {
      const pts = q.figure!.lines[0];
      const k = q.prompt.includes("miejsc zerowych") ? 0 : Number(q.prompt.match(/f\(x\) = (-?\d+)\$/)![1]);
      // siatka co 1/64 zawiera wszystkie wierzchołki (x nieparzyste) – zero dokładne albo zmiana znaku między węzłami
      const xs: number[] = [];
      for (let i = 0; i <= 640; i++) xs.push(-5 + i / 64);
      const g = xs.map((x) => valueAt(pts, x) - k);
      let count = 0;
      for (let i = 0; i < g.length; i++) {
        if (Math.abs(g[i]) < 1e-12) count++;
        else if (i > 0 && Math.abs(g[i - 1]) >= 1e-12 && g[i - 1] * g[i] < 0) count++;
      }
      expect(q.answers, q.id).toEqual([String(count)]);
    }
  });

  it("rysunek i podpisy renderują się w KaTeX-u", () => {
    for (const family of ["p1-wykres-wartosc", "p2-wykres-liczba-rozwiazan"]) {
      for (const q of openOf("wykres-funkcji", family)) {
        expect(q.figure!.lines[0]).toHaveLength(6);
        if (q.answerLabel) expect(() => katex.renderToString(q.answerLabel!, { throwOnError: true }), q.id).not.toThrow();
      }
    }
  });
});
