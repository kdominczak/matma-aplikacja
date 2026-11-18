// Szablony poziomu 3 (src/data/templates/poziom-3.ts). NIEZALEŻNA weryfikacja: liczby odczytane z treści wariantu,
// wynik policzony siłowo (przeszukiwanie, podstawienie, wyliczenie przypadków) – bez obliczeń szablonu.
import { describe, expect, it } from "vitest";
import { generatedTasks } from "@/data/templates";
import { matchesAnswer } from "@/lib/calc";

function openOf(topicId: string, family: string) {
  const list = generatedTasks(topicId).open.filter((q) => q.family === family);
  expect(list.length, family).toBeGreaterThanOrEqual(6);
  return list;
}

const nums = (text: string) => (text.match(/-?\d+/g) ?? []).map(Number);
/** „- 3” / „+ 3” w treści (znak oddzielony spacją) → liczba ze znakiem. */
const signedNum = (s: string) => Number(s.replace(/\s+/g, ""));
const accepts = (answers: string[], value: number) => matchesAnswer(String(Math.round(value * 1e9) / 1e9).replace(".", ","), answers) || matchesAnswer(String(value), answers);

describe("poziom 3 – liczby i wyrażenia", () => {
  it("potęgi dwójki: poprawna odpowiedź = wartość ilorazu, dystraktory – inne", () => {
    const list = generatedTasks("potegi-i-pierwiastki").closed.filter((q) => q.family === "p3-potegi-dwojki");
    expect(list.length).toBe(8);
    for (const q of list) {
      const [, a, b, c] = q.prompt.match(/2\^\{(\d+)\} \\cdot 4\^\{(\d+)\}\}\{8\^\{(\d+)\}/)!.map(Number);
      const exponent = a + 2 * b - 3 * c;
      const shown = (opt: string) => Number(opt.match(/\^\{(-?\d+)\}/)![1]);
      expect(shown(q.options[q.correct]), q.id).toBe(exponent);
      for (const key of ["A", "B", "C", "D"] as const) if (key !== q.correct) expect(shown(q.options[key])).not.toBe(exponent);
    }
  });

  it("kombinacja logarytmów: wartość z podstawienia liczb", () => {
    for (const q of openOf("logarytmy", "p3-log-kombinacja")) {
      const m = q.prompt.match(/2\\log_\{(\d+)\} (\d+) \+ \\log_\{\d+\} (\d+) - \\log_\{\d+\} (\d+)/)!;
      const [n, a, b, c] = m.slice(1).map(Number);
      const value = Math.log((a * a * b) / c) / Math.log(n);
      expect(accepts(q.answers, value), q.id).toBe(true);
    }
  });

  it("suma liczb całkowitych z |x - a| < b (≤ b) – przeszukiwanie", () => {
    for (const q of openOf("wartosc-bezwzgledna", "p3-wartosc-suma-calkowitych")) {
      const m = q.prompt.match(/\|x ([+-] \d+)\| (<|\\le) (\d+)/)!;
      const shift = signedNum(m[1]);
      const bound = Number(m[3]);
      let sum = 0;
      for (let x = -100; x <= 100; x++) if (m[2] === "<" ? Math.abs(x + shift) < bound : Math.abs(x + shift) <= bound) sum += x;
      expect(q.answers, q.id).toEqual([String(sum)]);
    }
  });

  it("a + b i ab: rozwiązanie równania kwadratowego i podstawienie", () => {
    for (const q of openOf("wzory-skroconego-mnozenia", "p3-wzory-a-plus-b")) {
      const [s, p] = q.prompt.match(/a \+ b = (-?\d+)\$ oraz \$a \\cdot b = (-?\d+)/)!.slice(1).map(Number);
      const disc = Math.sqrt(s * s - 4 * p);
      const [a, b] = [(s + disc) / 2, (s - disc) / 2];
      const value = q.prompt.includes("a^2 + b^2") ? a * a + b * b : (a - b) ** 2;
      expect(accepts(q.answers, value), q.id).toBe(true);
    }
  });
});

describe("poziom 3 – równania i nierówności", () => {
  it("układ nierówności liniowych: liczba rozwiązań całkowitych", () => {
    for (const q of openOf("nierownosci-liniowe", "p3-uklad-nierownosci-liniowych")) {
      const m = q.prompt.match(/3x ([+-] \d+) > (-?\d+)\$ oraz \$2x ([+-] \d+) \\le (-?\d+)/)!;
      const [s1, r1, s2, r2] = [signedNum(m[1]), Number(m[2]), signedNum(m[3]), Number(m[4])];
      let count = 0;
      for (let x = -100; x <= 100; x++) if (3 * x + s1 > r1 && 2 * x + s2 <= r2) count++;
      expect(q.answers, q.id).toEqual([String(count)]);
    }
  });

  it("nierówność kwadratowa: liczba rozwiązań całkowitych z podstawienia", () => {
    for (const q of openOf("nierownosci-kwadratowe", "p3-nierownosc-kwadratowa-calkowite")) {
      const m = q.prompt.match(/\$(.+) (\\le|\\ge) 0\$/)!;
      const terms = m[1].replace(/ /g, "").replace(/-/g, "+-").split("+").filter(Boolean);
      let [A, B, C] = [0, 0, 0];
      for (const t of terms) {
        if (t.includes("x^2")) A = t === "x^2" ? 1 : t === "-x^2" ? -1 : Number(t.replace("x^2", ""));
        else if (t.includes("x")) B = t === "x" ? 1 : t === "-x" ? -1 : Number(t.replace("x", ""));
        else C = Number(t);
      }
      let count = 0;
      for (let x = -100; x <= 100; x++) {
        const v = A * x * x + B * x + C;
        if (m[2] === "\\le" ? v <= 0 : v >= 0) count++;
      }
      expect(q.answers, q.id).toEqual([String(count)]);
    }
  });

  it("równanie wymierne: wynik spełnia równanie i należy do dziedziny", () => {
    for (const q of openOf("rownania-wymierne", "p3-rownanie-wymierne-krzyz")) {
      const m = q.prompt.match(/\\frac\{x ([+-] \d+)\}\{x ([+-] \d+)\} = \\frac\{x ([+-] \d+)\}\{x ([+-] \d+)\}/)!;
      const [a, b, c, d] = m.slice(1).map(signedNum);
      const [num, den] = q.answers[0].includes("/") ? q.answers[0].split("/").map(Number) : [Number(q.answers[0]), 1];
      const x = num / den;
      expect(Math.abs(x + b) > 1e-9 && Math.abs(x + d) > 1e-9, q.id).toBe(true);
      expect(Math.abs((x + a) / (x + b) - (x + c) / (x + d)), q.id).toBeLessThan(1e-9);
    }
  });

  it("równanie wykładnicze: podstawienie wyniku", () => {
    for (const q of openOf("funkcja-wykladnicza-i-logarytmiczna", "p3-rownanie-wykladnicze")) {
      const m = q.prompt.match(/\$(\d+)\^\{x ([+-] \d+)\} = (\d+)\^\{x ([+-] \d+)\}/)!;
      const [base, shiftL, big, shiftR] = [Number(m[1]), signedNum(m[2]), Number(m[3]), signedNum(m[4])];
      const [num, den] = q.answers[0].includes("/") ? q.answers[0].split("/").map(Number) : [Number(q.answers[0]), 1];
      const x = num / den;
      expect(Math.abs((x + shiftL) * Math.log(base) - (x + shiftR) * Math.log(big)), q.id).toBeLessThan(1e-9);
    }
  });
});

describe("poziom 3 – funkcje", () => {
  it("funkcja liniowa z dwóch wartości: interpolacja", () => {
    for (const q of openOf("funkcja-liniowa", "p3-liniowa-z-dwoch-wartosci")) {
      const [p, fp, q2, fq, t] = nums(q.prompt.replace(/f\((-?\d+)\) = (-?\d+)/g, " $1 $2 ").replace(/Oblicz \$f\((-?\d+)\)/, " $1 "));
      const value = fp + ((fq - fp) / (q2 - p)) * (t - p);
      expect(accepts(q.answers, value), q.id).toBe(true);
    }
  });

  it("minimum funkcji przesuniętej: najmniejsza wartość na gęstej siatce", () => {
    for (const q of openOf("przeksztalcenia-wykresow", "p3-przesuniecie-minimum")) {
      const f = q.prompt.match(/f\(x\) = x\^2 ([+-] \d+)x ([+-] \d+)\$/) ?? q.prompt.match(/f\(x\) = x\^2 ([+-] \d+)x\$/) ?? q.prompt.match(/f\(x\) = x\^2 ([+-] \d+)\$/);
      const g = q.prompt.match(/g\(x\) = f\(x ([+-] \d+)\) ([+-] \d+)\$/)!;
      const fx = q.prompt.match(/f\(x\) = ([^$]+)\$/)![1];
      const coef = (pattern: RegExp) => {
        const mm = fx.replace(/ /g, "").match(pattern);
        return mm ? Number(mm[1] === "+" || mm[1] === "" ? 1 : mm[1] === "-" ? -1 : mm[1]) : 0;
      };
      const B = coef(/x\^2([+-]\d*)x/);
      const C = coef(/(?:x|\^2)([+-]\d+)$/);
      expect(f, q.id).not.toBeNull();
      const dq = signedNum(g[2]);
      let min = Infinity;
      for (let x = -40; x <= 40; x += 0.5) min = Math.min(min, x * x + B * x + C + dq);
      expect(q.answers, q.id).toEqual([String(min)]);
    }
  });

  it("tangens kąta → (sin ± cos)²: z kąta liczonego przez arcus tangens", () => {
    for (const q of openOf("trygonometria", "p3-tryg-kwadrat-sumy")) {
      const t = q.prompt.match(/tg\}\\alpha = (\\frac\{(\d+)\}\{(\d+)\}|(\d+))\$/)!;
      const tan = t[4] ? Number(t[4]) : Number(t[2]) / Number(t[3]);
      const alpha = Math.atan(tan);
      const plus = q.prompt.includes("\\sin\\alpha + \\cos\\alpha");
      const value = (Math.sin(alpha) + (plus ? 1 : -1) * Math.cos(alpha)) ** 2;
      const [num, den] = q.answers[0].split("/").map(Number);
      expect(Math.abs(num / (den ?? 1) - value), q.id).toBeLessThan(1e-9);
    }
  });

  it("największy iloczyn: przeszukanie przedziału", () => {
    for (const q of openOf("optymalizacja", "p3-najwiekszy-iloczyn")) {
      const k1 = q.prompt.match(/równa \$(\d+)\$/);
      let best = -Infinity;
      if (k1) {
        const s = Number(k1[1]);
        for (let x = 0; x <= s; x += 0.25) best = Math.max(best, x * (s - x));
      } else {
        const [s, k] = q.prompt.match(/x\((\d+) - (\d+)x\)/)!.slice(1).map(Number);
        for (let x = 0; x <= s / k; x += 1 / 12) best = Math.max(best, x * (s - k * x));
      }
      expect(Math.abs(Number(q.answers[0]) - best), q.id).toBeLessThan(1e-6);
    }
  });
});

describe("poziom 3 – geometria, kombinatoryka, statystyka", () => {
  it("łuki w stosunku p : q : r – największy kąt wpisany", () => {
    for (const q of openOf("okrag-i-kolo", "p3-luki-trojkat")) {
      const parts = q.prompt.match(/stosunku \$(\d+) : (\d+) : (\d+)\$/)!.slice(1).map(Number);
      const sum = parts.reduce((s, x) => s + x, 0);
      expect(q.answers, q.id).toEqual([String((Math.max(...parts) / sum) * 180)]);
    }
  });

  it("pole trójkąta z wierzchołków – wzór Herona", () => {
    for (const q of openOf("punkty-i-proste", "p3-pole-trojkata-wspolrzedne")) {
      const [x1, y1, x2, y2, x3, y3] = nums(q.prompt.split("Oblicz")[0]);
      const d = (ax: number, ay: number, bx: number, by: number) => Math.hypot(bx - ax, by - ay);
      const [a, b, c] = [d(x1, y1, x2, y2), d(x2, y2, x3, y3), d(x3, y3, x1, y1)];
      const s = (a + b + c) / 2;
      const heron = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
      const [num, den] = q.answers[0].split("/").map(Number);
      expect(Math.abs(num / (den ?? 1) - heron), q.id).toBeLessThan(1e-6);
    }
  });

  it("okrąg w postaci ogólnej: promień z odległości punktów spełniających równanie", () => {
    for (const q of openOf("rownanie-okregu", "p3-okrag-postac-ogolna")) {
      const eq = q.prompt.match(/\$(.+) = 0\$/)![1].replace(/ /g, "");
      const get = (re: RegExp) => {
        const mm = eq.match(re);
        return mm ? Number(mm[1] === "+" ? 1 : mm[1] === "-" ? -1 : mm[1]) : 0;
      };
      const D = get(/y\^2([+-]\d*)x/);
      const E = get(/([+-]\d*)y(?!\^)/);
      const F = get(/([+-]\d+)$/);
      const r = Math.sqrt((D * D) / 4 + (E * E) / 4 - F);
      expect(q.answers, q.id).toEqual([String(r)]);
    }
  });

  it("objętość ostrosłupa prawidłowego czworokątnego z krawędzi", () => {
    for (const q of openOf("geometria-przestrzenna", "p3-ostroslup-objetosc")) {
      const a = Number(q.prompt.match(/boku \$(\d+)\$/)![1]);
      const e = q.prompt.match(/długość \$(\\sqrt\{(\d+)\}|(\d+))\$/)!;
      const edge2 = e[2] ? Number(e[2]) : Number(e[3]) ** 2;
      const H = Math.sqrt(edge2 - (a * a) / 2);
      const [num, den] = q.answers[0].split("/").map(Number);
      expect(Math.abs(num / (den ?? 1) - (a * a * H) / 3), q.id).toBeLessThan(1e-9);
    }
  });

  it("liczby o różnych cyfrach z warunkiem: wyliczenie wszystkich liczb", () => {
    const list = generatedTasks("kombinatoryka").closed.filter((q) => q.family === "p3-cyfry-rozne-warunek");
    expect(list.length).toBe(6);
    for (const q of list) {
      const len = q.prompt.includes("trzycyfrowych") ? 3 : 4;
      const test = q.prompt.includes("nieparzystych") ? (n: number) => n % 2 === 1 : q.prompt.includes("parzystych") ? (n: number) => n % 2 === 0 : (n: number) => n % 5 === 0;
      let count = 0;
      for (let n = 10 ** (len - 1); n < 10 ** len; n++) if (test(n) && new Set(String(n)).size === len) count++;
      expect(q.options[q.correct], q.id).toBe(`$${count}$`);
    }
  });

  it("dwie kostki: prawdopodobieństwo z 36 wyników", () => {
    const list = generatedTasks("prawdopodobienstwo").open.filter((q) => q.family === "p3-dwie-kostki");
    expect(list.length).toBe(8);
    for (const q of list) {
      const k = Number(q.prompt.match(/\$(\d+)\$\.$/)?.[1] ?? 0);
      const test = q.prompt.includes("nieparzystą")
        ? (a: number, b: number) => (a * b) % 2 === 1
        : q.prompt.includes("iloczyn")
          ? (a: number, b: number) => (a * b) % k === 0
          : q.prompt.includes("większa")
            ? (a: number, b: number) => a + b > k
            : (a: number, b: number) => (a + b) % k === 0;
      let count = 0;
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (test(a, b)) count++;
      expect(matchesAnswer(`${count}/36`, q.answers), q.id).toBe(true);
    }
  });

  it("średnia po dopisaniu liczby: nowa suma minus dawna", () => {
    for (const q of openOf("statystyka", "p3-srednia-po-dopisaniu")) {
      const [n, m, m2] = nums(q.prompt);
      expect(q.answers, q.id).toEqual([String((n + 1) * m2 - n * m)]);
      expect(((n * m + Number(q.answers[0])) / (n + 1)).toFixed(6)).toBe(m2.toFixed(6));
    }
  });
});
