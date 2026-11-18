// Szablony poziomu 3, część druga (src/data/templates/poziom-3-cd.ts). NIEZALEŻNA weryfikacja: liczby z treści
// albo z rysunku, wynik policzony siłowo – bez obliczeń szablonu.
import { describe, expect, it } from "vitest";
import { generatedTasks } from "@/data/templates";
import { matchesAnswer, readIntervals, type Interval } from "@/lib/calc";

function openOf(topicId: string, family: string) {
  const list = generatedTasks(topicId).open.filter((q) => q.family === family);
  expect(list.length, family).toBe(6);
  return list;
}
const inside = (x: number, list: Interval[]) =>
  list.some(({ lo, hi }) => (lo.closed ? x >= lo.value : x > lo.value) && (hi.closed ? x <= hi.value : x < hi.value));

describe("poziom 3, część druga", () => {
  it("znak funkcji z wykresu: przedziały z odpowiedzi = zbiór z gęstej siatki (z miejscami zerowymi)", () => {
    for (const q of openOf("wykres-funkcji", "p3-wykres-znak-funkcji")) {
      const pts = q.figure!.lines[0];
      const valueAt = (x: number) => {
        for (let i = 1; i < pts.length; i++) {
          const [[x0, y0], [x1, y1]] = [pts[i - 1], pts[i]];
          if (x >= x0 && x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
        }
        throw new Error("poza dziedziną");
      };
      const op = q.prompt.match(/f\(x\) (>|<|\\ge|\\le) 0/)![1];
      const holds = (v: number) => (op === ">" ? v > 1e-12 : op === "<" ? v < -1e-12 : op === "\\ge" ? v >= -1e-12 : v <= 1e-12);
      const list = readIntervals(q.answers[0])!;
      expect(list, q.id).not.toBeNull();
      for (let i = 0; i <= 640; i++) {
        const x = -5 + i / 64;
        expect(inside(x, list), `${q.id} x=${x}`).toBe(holds(valueAt(x)));
      }
      // poza dziedziną nic
      expect(inside(-5.25, list) || inside(5.25, list), q.id).toBe(false);
    }
  });

  it("trójkąt pod prostą: pole z punktów przecięcia prostej przez A i B z osiami", () => {
    for (const q of openOf("funkcja-liniowa", "p3-trojkat-pod-prosta")) {
      const [x1, y1, x2, y2] = q.prompt.match(/A = \((-?\d+), (-?\d+)\)\$ i \$B = \((-?\d+), (-?\d+)\)/)!.slice(1).map(Number);
      const slope = (y2 - y1) / (x2 - x1);
      const yIntercept = y1 - slope * x1;
      const xIntercept = -yIntercept / slope;
      const area = Math.abs(xIntercept * yIntercept) / 2;
      expect(matchesAnswer(String(area).replace(".", ","), q.answers), q.id).toBe(true);
    }
  });

  it("układ sprzeczny: jedyne m z przeszukania (wyznacznik 0 i układ bez rozwiązań)", () => {
    for (const q of openOf("uklady-rownan", "p3-uklad-sprzeczny")) {
      const m = q.prompt.match(/\\begin\{cases\} (.+) = (-?\d+) \\\\ (.+) \+ my = (-?\d+) \\end/)!;
      const coef = (expr: string, v: string) => {
        const t = expr.replace(/\s+/g, "").match(new RegExp(`([+-]?\\d*)${v}`))![1];
        return t === "" || t === "+" ? 1 : t === "-" ? -1 : Number(t);
      };
      const [a, b, c] = [coef(m[1], "x"), coef(m[1], "y"), Number(m[2])];
      const [d, e] = [coef(m[3], "x"), Number(m[4])];
      const found: number[] = [];
      for (let mm = -60; mm <= 60; mm++) {
        if (a * mm - b * d !== 0) continue; // jedno rozwiązanie
        // proste równoległe: sprzeczny, gdy nie są tą samą prostą (proporcja wyrazów wolnych inna)
        if (a * e !== d * c) found.push(mm);
      }
      expect(found, q.id).toHaveLength(1);
      expect(q.answers, q.id).toEqual([String(found[0])]);
    }
  });

  it("kąt z trzech boków: z twierdzenia cosinusów (acos)", () => {
    for (const q of openOf("twierdzenie-cosinusow", "p3-kat-z-trzech-bokow")) {
      const [x, y, z] = q.prompt.match(/długości \$(\d+)\$, \$(\d+)\$ i \$(\d+)\$/)!.slice(1).map(Number);
      const sides = [x, y, z];
      // kąt naprzeciw z (w pytaniu o największy kąt – naprzeciw najdłuższego boku)
      const opposite = q.prompt.includes("największego") ? Math.max(...sides) : z;
      const [p, r] = sides.filter((s, i) => i !== sides.indexOf(opposite));
      const angle = (Math.acos((p * p + r * r - opposite * opposite) / (2 * p * r)) * 180) / Math.PI;
      expect(Number(q.answers[0]), q.id).toBeCloseTo(angle, 6);
      expect(x + y > z && x + z > y && y + z > x, q.id).toBe(true);
    }
  });

  it("cena przed dwiema zmianami: przeszukanie cen całkowitych", () => {
    for (const q of openOf("potegi-i-pierwiastki", "p3-cena-przed-zmianami")) {
      const [up, down, end] = q.prompt.match(/o \$(\d+)\\%\$, a .* o \$(\d+)\\%\$\. .* kosztuje \$(\d+)\$/)!.slice(1).map(Number);
      const found: number[] = [];
      for (let x = 1; x <= 5000; x++) if (Math.abs(x * (1 + up / 100) * (1 - down / 100) - end) < 1e-9) found.push(x);
      expect(found, q.id).toHaveLength(1);
      expect(q.answers, q.id).toEqual([String(found[0])]);
      expect(q.solution.reduce((s, x) => s + x.points, 0)).toBe(2);
    }
  });

  it("najmniejsza wartość x² + a·y² przy x + y = s: przeszukanie co 0,001", () => {
    for (const q of openOf("optymalizacja", "p3-najmniejsza-suma-kwadratow")) {
      const s = Number(q.prompt.match(/x \+ y = (\d+)/)![1]);
      const aMatch = q.prompt.match(/x\^2 \+ (\d*)y\^2/)!;
      const a = aMatch[1] ? Number(aMatch[1]) : 1;
      let best = Infinity;
      for (let x = -s; x <= 2 * s; x += 0.001) best = Math.min(best, x * x + a * (s - x) ** 2);
      expect(Number(q.answers[0]), q.id).toBeCloseTo(best, 3);
      expect(q.solution.reduce((sum, x) => sum + x.points, 0)).toBe(4);
    }
  });

  it("wysokość rombu: h = pole / bok, bok z połówek przekątnych", () => {
    for (const q of openOf("trojkaty-i-czworokaty", "p3-romb-wysokosc")) {
      const [d1, d2] = q.prompt.match(/długości \$(\d+)\$ i \$(\d+)\$/)!.slice(1).map(Number);
      const side = Math.hypot(d1 / 2, d2 / 2);
      const h = (d1 * d2) / 2 / side;
      expect(matchesAnswer(String(h).replace(".", ","), q.answers) || matchesAnswer(String(Math.round(h * 1e9) / 1e9).replace(".", ","), q.answers), q.id).toBe(true);
    }
  });
});
