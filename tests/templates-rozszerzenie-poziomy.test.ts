// Szablony poziomów 1–3 matury rozszerzonej (src/data/templates/rozszerzenie-poziomy.ts). NIEZALEŻNA weryfikacja:
// liczby z treści, wynik siłowo – przeszukiwanie, wyliczanie przypadków, przybliżenia numeryczne.
import { describe, expect, it } from "vitest";
import { generatedTasks } from "@/data/templates";
import { evaluate, matchesAnswer, readIntervals, type Interval } from "@/lib/calc";

function openOf(topicId: string, family: string) {
  const list = generatedTasks(topicId).open.filter((q) => q.family === family);
  expect(list.length, family).toBe(6);
  return list;
}
const accepts = (answers: string[], value: number) =>
  matchesAnswer(String(Math.round(value * 1e9) / 1e9).replace(".", ","), answers);
const inside = (x: number, list: Interval[]) =>
  list.some(({ lo, hi }) => (lo.closed ? x >= lo.value : x > lo.value) && (hi.closed ? x <= hi.value : x < hi.value));
/** Wyrażenie z treści (LaTeX bez ułamków) jako funkcja zmiennej `v`: „2x^3 - x + 4” → f(x). */
const polyFn = (tex: string, v = "x") => (x: number) => evaluate(tex.replace(/\s+/g, "").replace(new RegExp(v, "g"), `(${x})`));
const nums = (s: string) => (s.match(/-?\d+/g) ?? []).map(Number);

describe("matura rozszerzona – algebra", () => {
  it("równanie trzeciego stopnia: pierwiastki z przeszukania (i każdy jest pojedynczy – trzy różne)", () => {
    for (const q of openOf("rz-wielomiany", "rzp-wielomian-pierwiastki")) {
      const f = polyFn(q.prompt.match(/\$(.+) = 0\$/)![1]);
      const roots: number[] = [];
      for (let x = -60; x <= 60; x++) if (Math.abs(f(x)) < 1e-9) roots.push(x);
      expect(roots, q.id).toHaveLength(3);
      expect(matchesAnswer(roots.join("; "), q.answers), q.id).toBe(true);
    }
  });

  it("jedno rozwiązanie: m z przeszukania (Δ = 0)", () => {
    for (const q of openOf("rz-parametr", "rzp-parametr-jedno-rozwiazanie")) {
      const found: number[] = [];
      for (let m = -300; m <= 300; m++) {
        const eq = q.prompt.match(/\$(x\^2 .+) = 0\$/)![1].replace("m", `(${m})`);
        // współczynniki z wartości wielomianu w 0, 1, -1
        const f = polyFn(eq);
        const c = f(0);
        const b = (f(1) - f(-1)) / 2;
        const a = f(1) - b - c;
        if (Math.abs(b * b - 4 * a * c) < 1e-9 && (!q.prompt.includes("dodatnią") || m > 0)) found.push(m);
      }
      expect(found, q.id).toHaveLength(1);
      expect(q.answers, q.id).toEqual([String(found[0])]);
    }
  });

  it("dwa różne pierwiastki tego samego znaku: zbiór m z rozwiązywania równań na siatce", () => {
    for (const q of openOf("rz-parametr", "rzp-parametr-dwa-dodatnie")) {
      const [sign, coef] = q.prompt.match(/x\^2 ([+-]) (\d+)x \+ m/)!.slice(1);
      const b = (sign === "-" ? -1 : 1) * Number(coef);
      const positive = q.prompt.includes("dodatnie");
      const list = readIntervals(q.answers[0])!;
      for (let m = -10; m <= 100; m += 0.25) {
        const delta = b * b - 4 * m;
        let ok = false;
        if (delta > 1e-12) {
          const x1 = (-b - Math.sqrt(delta)) / 2;
          const x2 = (-b + Math.sqrt(delta)) / 2;
          ok = positive ? x1 > 0 && x2 > 0 : x1 < 0 && x2 < 0;
        }
        expect(inside(m, list), `${q.id} m=${m}`).toBe(ok);
      }
    }
  });

  it("granica √(k²n² + an) − kn: przybliżenie dla dużego n", () => {
    for (const q of openOf("rz-granice", "rzp-granica-roznica-pierwiastkow")) {
      const inner = q.prompt.match(/\\sqrt\{(.+?)\}/)![1];
      const kMatch = q.prompt.match(/\} - (\d*)n\\right/)!;
      const k = kMatch[1] ? Number(kMatch[1]) : 1;
      const n = 1e6;
      const value = Math.sqrt(polyFn(inner, "n")(n)) - k * n;
      expect(Math.abs(evaluate(q.answers[0].replace("/", "/")) - value), q.id).toBeLessThan(1e-3);
    }
  });

  it("szereg geometryczny: suma częściowa 2000 wyrazów", () => {
    for (const q of openOf("rz-granice", "rzp-szereg-geometryczny")) {
      const [a1, a2] = q.prompt.match(/a_1 = (-?\d+)\$ i \$a_2 = (-?\d+)/)!.slice(1).map(Number);
      const ratio = a2 / a1;
      expect(Math.abs(ratio), q.id).toBeLessThan(1);
      let sum = 0;
      let term = a1;
      for (let i = 0; i < 2000; i++) {
        sum += term;
        term *= ratio;
      }
      expect(accepts(q.answers, sum), `${q.id} ${sum}`).toBe(true);
    }
  });

  it("styczna: wyraz wolny z pochodnej liczonej numerycznie", () => {
    for (const q of openOf("rz-pochodna", "rzp-styczna-os-oy")) {
      const f = polyFn(q.prompt.match(/f\(x\) = (.+?)\$/)![1]);
      const x0 = Number(q.prompt.match(/współrzędnej \$(-?\d+)\$/)![1]);
      const h = 1e-5;
      const slope = (f(x0 + h) - f(x0 - h)) / (2 * h);
      const b = f(x0) - slope * x0;
      expect(Math.abs(Number(q.answers[0]) - b), q.id).toBeLessThan(1e-4);
    }
  });
});

describe("matura rozszerzona – trygonometria i geometria", () => {
  const angle = (tex: string) => {
    if (tex === "\\pi") return Math.PI;
    const m = tex.match(/^\\frac\{(\d*)\\pi\}\{(\d+)\}$/)!;
    return ((m[1] ? Number(m[1]) : 1) * Math.PI) / Number(m[2]);
  };

  it("wartości sin i cos: Math.sin / Math.cos", () => {
    for (const q of openOf("rz-trygonometria", "rzp-trygonometria-wartosci")) {
      const m = q.prompt.match(/\$(\d*)\\sin (\\frac\{\d*\\pi\}\{\d+\}|\\pi) ([+-]) (\d*)\\cos (\\frac\{\d*\\pi\}\{\d+\}|\\pi)\$/)!;
      const k = m[1] ? Number(m[1]) : 1;
      const l = (m[3] === "-" ? -1 : 1) * (m[4] ? Number(m[4]) : 1);
      const value = k * Math.sin(angle(m[2])) + l * Math.cos(angle(m[5]));
      expect(accepts(q.answers, value), `${q.id} ${value}`).toBe(true);
    }
  });

  it("liczba rozwiązań równania kwadratowego w sin x: zera na gęstej siatce", () => {
    for (const q of openOf("rz-trygonometria", "rzp-trygonometria-liczba-rozwiazan")) {
      const expr = q.prompt.match(/\$(.+) = 0\$/)![1].replace(/\\sin\^2 x/g, "S^2").replace(/\\sin x/g, "S");
      const h = (x: number) => evaluate(expr.replace(/\s+/g, "").replace(/S/g, `(${Math.sin(x).toFixed(15)})`));
      const [lo, hi] = q.prompt.includes("\\langle -\\pi") ? [-1, 1] : [0, Number(q.prompt.match(/\\langle 0, (\d*)\\pi/)![1] || 1)];
      const steps = 3600;
      let count = 0;
      for (let i = lo * steps; i <= hi * steps; i++) if (Math.abs(h((i * Math.PI) / steps)) < 1e-9) count++;
      expect(q.answers, q.id).toEqual([String(count)]);
    }
  });

  const heron = (a: number, b: number, c: number) => {
    const s = (a + b + c) / 2;
    return Math.sqrt(s * (s - a) * (s - b) * (s - c));
  };

  it("promień okręgu wpisanego: r = P / p (Heron)", () => {
    for (const q of openOf("rz-planimetria", "rzp-promien-wpisanego")) {
      const [a, b, c] = nums(q.prompt.match(/długości (.+?)\. Oblicz/)![1]);
      expect(accepts(q.answers, heron(a, b, c) / ((a + b + c) / 2)), q.id).toBe(true);
    }
  });

  it("promień okręgu opisanego: z twierdzenia sinusów (kąt z twierdzenia cosinusów)", () => {
    for (const q of openOf("rz-planimetria", "rzp-promien-opisanego")) {
      const [a, b, c] = nums(q.prompt.match(/długości (.+?)\. Oblicz/)![1]);
      const alpha = Math.acos((b * b + c * c - a * a) / (2 * b * c));
      expect(accepts(q.answers, a / (2 * Math.sin(alpha))), q.id).toBe(true);
    }
  });

  it("odległość prostych równoległych: punkt jednej prostej i najbliższy punkt drugiej (przeszukanie po prostej)", () => {
    for (const q of openOf("rz-geometria-analityczna", "rzp-odleglosc-rownoleglych")) {
      const [l1, l2] = [...q.prompt.matchAll(/\$([^$]+) = 0\$/g)].map((m) => m[1]);
      const f1 = (x: number, y: number) => evaluate(l1.replace(/\s+/g, "").replace(/x/g, `(${x})`).replace(/y/g, `(${y})`));
      const f2 = (x: number, y: number) => evaluate(l2.replace(/\s+/g, "").replace(/x/g, `(${x})`).replace(/y/g, `(${y})`));
      // gradient (A, B) i punkty: na prostej 1 i parametryzacja prostej 2
      const A = f1(1, 0) - f1(0, 0);
      const B = f1(0, 1) - f1(0, 0);
      const P = B !== 0 ? [0, -f1(0, 0) / B] : [-f1(0, 0) / A, 0];
      const Q0 = B !== 0 ? [0, -f2(0, 0) / B] : [-f2(0, 0) / A, 0];
      const dir = [B, -A];
      let best = Infinity;
      // szukanie minimum odległości: siatka, potem zagęszczenie wokół najlepszego
      let [from, to] = [-100, 100];
      for (let round = 0; round < 6; round++) {
        let bestT = from;
        for (let i = 0; i <= 2000; i++) {
          const s = from + ((to - from) * i) / 2000;
          const d = Math.hypot(Q0[0] + s * dir[0] - P[0], Q0[1] + s * dir[1] - P[1]);
          if (d < best) [best, bestT] = [d, s];
        }
        const span = (to - from) / 1000;
        [from, to] = [bestT - span, bestT + span];
      }
      expect(accepts(q.answers, best), `${q.id} ${best}`).toBe(true);
    }
  });

  it("cięciwa: punkty przecięcia z rozwiązania równania kwadratowego", () => {
    for (const q of openOf("rz-geometria-analityczna", "rzp-cieciwa-okregu")) {
      const [axis, val] = q.prompt.match(/\$([xy]) = (-?\d+)\$/)!.slice(1);
      const circle = q.prompt.match(/okrąg o równaniu \$(.+) = 0\$/)![1].replace(/\s+/g, "");
      const g = (u: number) => evaluate(axis === "y" ? circle.replace(/x/g, `(${u})`).replace(/y/g, `(${val})`) : circle.replace(/y/g, `(${u})`).replace(/x/g, `(${val})`));
      // g(u) = u² + pu + s
      const s = g(0);
      const p = (g(1) - g(-1)) / 2;
      const delta = p * p - 4 * s;
      expect(delta, q.id).toBeGreaterThan(0);
      expect(accepts(q.answers, Math.sqrt(delta)), q.id).toBe(true);
    }
  });

  it("sześcian: krawędź z przeszukania", () => {
    for (const q of openOf("rz-stereometria", "rzp-szescian")) {
      const given = Number(q.prompt.match(/równ[ae] \$(\d+)\$/)![1]);
      const askSurface = q.prompt.startsWith("Objętość");
      let a = 1;
      while ((askSurface ? a ** 3 : 6 * a * a) < given) a++;
      expect(q.answers, q.id).toEqual([String(askSurface ? 6 * a * a : a ** 3)]);
    }
  });

  it("przekątna prostopadłościanu: odległość przeciwległych wierzchołków", () => {
    for (const q of openOf("rz-stereometria", "rzp-przekatna-prostopadloscianu")) {
      const [x, y, z] = nums(q.prompt.match(/długości (.+?)\. Oblicz/)![1]);
      expect(accepts(q.answers, Math.hypot(x, y, z)), q.id).toBe(true);
    }
  });

  it("stożek: objętość albo pole z trójkąta osiowego", () => {
    for (const q of openOf("rz-stereometria", "rzp-stozek")) {
      const [first, second] = nums(q.prompt);
      const value = q.prompt.startsWith("Tworząca")
        ? (Math.PI * second * second * Math.sqrt(first * first - second * second)) / 3
        : (() => {
            const radius = Math.sqrt(second * second - first * first);
            return Math.PI * radius * radius + Math.PI * radius * second;
          })();
      expect(accepts(q.answers, value), `${q.id} ${value}`).toBe(true);
    }
  });
});

describe("matura rozszerzona – kombinatoryka i prawdopodobieństwo", () => {
  it("uściski, kolejka, przekątne – wyliczenie wprost", () => {
    for (const q of openOf("rz-kombinatoryka", "rzp-zliczanie-podstawy")) {
      const n = nums(q.prompt)[0];
      let count = 0;
      if (q.prompt.includes("uściskiem")) {
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) count++;
      } else if (q.prompt.includes("kolejce")) {
        const perms = (left: number): number => (left === 0 ? 1 : left * perms(left - 1));
        count = perms(n);
      } else {
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (j - i !== 1 && !(i === 0 && j === n - 1)) count++;
      }
      expect(q.answers, q.id).toEqual([String(count)]);
    }
  });

  it("suma cyfr: przegląd wszystkich liczb", () => {
    for (const q of openOf("rz-kombinatoryka", "rzp-suma-cyfr")) {
      const k = q.prompt.includes("trzycyfrowych") ? 3 : 4;
      const s = nums(q.prompt)[0];
      let count = 0;
      for (let x = 10 ** (k - 1); x < 10 ** k; x++) if ([...String(x)].reduce((sum, d) => sum + Number(d), 0) === s) count++;
      expect(q.answers, q.id).toEqual([String(count)]);
    }
  });

  it("dwie kule: wszystkie pary", () => {
    for (const q of openOf("rz-prawdopodobienstwo", "rzp-dwie-kule")) {
      const [w, c] = nums(q.prompt);
      const balls = [...Array(w).fill("b"), ...Array(c).fill("c")];
      let all = 0;
      let good = 0;
      for (let i = 0; i < balls.length; i++)
        for (let j = i + 1; j < balls.length; j++) {
          all++;
          if (q.prompt.includes("obie wylosowane") ? balls[i] === "b" && balls[j] === "b" : balls[i] !== balls[j]) good++;
        }
      expect(accepts(q.answers, good / all), q.id).toBe(true);
    }
  });

  it("schemat Bernoulliego: wszystkie ciągi rzutów", () => {
    for (const q of openOf("rz-prawdopodobienstwo", "rzp-bernoulli-szostki")) {
      const [n, k] = nums(q.prompt);
      let good = 0;
      for (let code = 0; code < 6 ** n; code++) {
        let sixes = 0;
        for (let i = 0, c = code; i < n; i++, c = Math.floor(c / 6)) if (c % 6 === 5) sixes++;
        if (sixes === k) good++;
      }
      expect(accepts(q.answers, good / 6 ** n), q.id).toBe(true);
    }
  });
});
