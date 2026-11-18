// Szablony poziomu 3 („Trudniejsze”), część druga – działy, w których po pierwszej partii (poziom-3.ts) poziom 3
// miał nadal tylko 3–4 zadania (18.11.2026). Niezależne sprawdzenie: tests/templates-poziom3.test.ts (sekcja „część druga”).
import { frac, fracAnswer, joinTerms, paren, term, type OpenTemplate } from "@/data/templates/engine";
import type { Rng } from "@/lib/random";
import type { Point } from "@/types/plot";

// ── V – wykres funkcji: zbiór argumentów, dla których f ma dany znak ──

/** Łamana na ⟨−5, 5⟩ (wierzchołki w x nieparzystych) o miejscach zerowych w liczbach całkowitych. */
function polylineIntegerZeros(r: Rng): Point[] | null {
  const pts: Point[] = [];
  for (const x of [-5, -3, -1, 1, 3, 5]) {
    const prev = pts.length ? pts[pts.length - 1][1] : null;
    let y = r.int(-4, 4);
    // odcinek przecinający oś – symetrycznie, żeby miejsce zerowe wypadło w jego środku (liczba całkowita)
    if (prev !== null && prev * y < 0) y = -prev;
    if (prev !== null && y === prev) return null;
    pts.push([x, y]);
  }
  return pts;
}

export const graphSignSet: OpenTemplate = {
  id: "p3-wykres-znak-funkcji",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const pts = polylineIntegerZeros(r);
    if (!pts) return null;
    const positive = r.pick([true, false]);
    const strict = r.pick([true, false]);
    const value = (x: number) => {
      for (let i = 1; i < pts.length; i++) {
        const [[x0, y0], [x1, y1]] = [pts[i - 1], pts[i]];
        if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
      }
      return pts[pts.length - 1][1];
    };
    const ok = (x: number) => {
      const v = value(x);
      return positive ? (strict ? v > 0 : v >= 0) : strict ? v < 0 : v <= 0;
    };
    // siatka co 1/2 – miejsca zerowe są całkowite, więc końce przedziałów leżą w węzłach
    const grid: number[] = [];
    for (let x = -5; x <= 5; x += 0.5) grid.push(x);
    const runs: [number, number][] = [];
    for (let i = 0; i < grid.length; i++) {
      if (!ok(grid[i])) continue;
      const start = i;
      while (i + 1 < grid.length && ok(grid[i + 1])) i++;
      runs.push([grid[start], grid[i]]);
    }
    if (runs.length < 1 || runs.length > 3) return null;
    if (runs.some(([a, b]) => a === b)) return null; // pojedynczy punkt (wykres dotyka osi) – pomijamy
    if (runs.length === 1 && runs[0][0] === -5 && runs[0][1] === 5) return null; // cała dziedzina – za łatwe
    const parts = runs.map(([a, b]) => {
      // przy nierówności ostrej przedział kończy się w miejscu zerowym (pół kratki dalej) i jest tam otwarty
      const lo = a === -5 ? "[-5" : strict ? `(${a - 0.5}` : `[${a}`;
      const hi = b === 5 ? "5]" : strict ? `${b + 0.5})` : `${b}]`;
      return `${lo}, ${hi}`;
    });
    const answer = parts.join(" ∪ ");
    const sign = positive ? (strict ? ">" : "\\ge") : strict ? "<" : "\\le";
    return {
      prompt: `Na rysunku przedstawiono wykres funkcji $f$ określonej na przedziale $\\langle -5, 5\\rangle$. Wykres jest łamaną, której wierzchołki mają współrzędne całkowite.\n\nPodaj zbiór wszystkich argumentów $x$, dla których $f(x) ${sign} 0$.`,
      answers: [answer],
      answerLabel: "x \\in",
      figure: { x: [-5.5, 5.5], y: [-4.5, 4.5], lines: [pts], dots: [{ at: pts[0] }, { at: pts[pts.length - 1] }] },
      hints: [
        "Zaznacz miejsca zerowe – tam wykres przecina oś $Ox$.",
        `Szukasz części wykresu ${positive ? "nad" : "pod"} osią $Ox$${strict ? " (bez punktów na osi)" : " razem z punktami na osi"}; pamiętaj o końcach dziedziny.`,
      ],
      solution: [{ step: `Odczytujemy z wykresu: $x \\in ${answer.replace(/∪/g, "\\cup")}$.`, points: 1 }],
    };
  },
};

// ── VI – funkcja liniowa: trójkąt odcięty przez prostą ──

export const interceptTriangle: OpenTemplate = {
  id: "p3-trojkat-pod-prosta",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const a = r.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
    const b = r.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
    // punkty prostej x/a + y/b = 1: (t·a, (1 − t)·b) dla całkowitych t ≠ 0, 1 – żaden nie leży na osi
    const [t1, t2] = r.shuffle([-2, -1, 2, 3]);
    const A = [t1 * a, (1 - t1) * b];
    const B = [t2 * a, (1 - t2) * b];
    return {
      prompt: `Prosta $k$ przechodzi przez punkty $A = (${A[0]}, ${A[1]})$ i $B = (${B[0]}, ${B[1]})$. Oblicz pole trójkąta, który prosta $k$ tworzy z osiami układu współrzędnych.`,
      answers: [fracAnswer(Math.abs(a * b), 2)],
      answerLabel: "P =",
      hints: ["Wyznacz równanie prostej $y = ax + b$ z dwóch punktów.", "Trójkąt ma wierzchołki w $(0, 0)$ i w punktach przecięcia prostej z osiami."],
      solution: [
        { step: `Prosta przecina oś $Ox$ w punkcie $(${a}, 0)$, a oś $Oy$ – w punkcie $(0, ${b})$.`, points: 1 },
        { step: `$P = \\frac{1}{2} \\cdot ${Math.abs(a)} \\cdot ${Math.abs(b)} = ${frac(Math.abs(a * b), 2)}$.`, points: 1 },
      ],
    };
  },
};

// ── III – układ sprzeczny z parametrem ──

export const inconsistentSystem: OpenTemplate = {
  id: "p3-uklad-sprzeczny",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const a = r.pick([1, 2, 3, -1, -2]);
    const b = r.pick([-4, -3, -2, -1, 1, 2, 3, 4]);
    const c = r.int(-6, 6);
    const k = r.pick([-3, -2, 2, 3]);
    const e = k * c + r.pick([-3, -2, -1, 1, 2, 3]);
    // druga prosta równoległa do pierwszej: (k·a)x + m·y = e, m = k·b, ale e ≠ k·c – proste różne
    const m = k * b;
    return {
      prompt: `Wyznacz wartość parametru $m$, dla której układ równań\n\n$$\\begin{cases} ${joinTerms([term(a, "x"), term(b, "y")])} = ${c} \\\\ ${term(k * a, "x")} + my = ${e} \\end{cases}$$\n\njest sprzeczny.`,
      answers: [String(m)],
      answerLabel: "m =",
      hints: ["Układ dwóch równań liniowych jest sprzeczny, gdy opisuje dwie różne proste równoległe.", "Współczynniki przy $x$ i przy $y$ muszą być proporcjonalne."],
      solution: [
        { step: `Proporcjonalność współczynników: $\\frac{${k * a}}{${a}} = \\frac{m}{${b}}$, więc $m = ${k} \\cdot ${paren(b)} = ${m}$.`, points: 1 },
        { step: `Pierwsze równanie pomnożone przez $${k}$ ma prawą stronę $${k * c} \\ne ${e}$ – układ jest sprzeczny.`, points: 1 },
      ],
    };
  },
};

// ── VII – twierdzenie cosinusów: kąt z trzech boków ──

export const largestAngle: OpenTemplate = {
  id: "p3-kat-z-trzech-bokow",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    // trójkąty o bokach całkowitych z kątem 60° albo 120° naprzeciw boku c
    const [a, b, c, angle] = r.pick([
      [3, 5, 7, 120],
      [7, 8, 13, 120],
      [5, 16, 19, 120],
      [5, 8, 7, 60],
      [3, 8, 7, 60],
      [8, 15, 13, 60],
      [7, 15, 13, 60],
      [5, 21, 19, 60],
    ] as const);
    const s = r.pick([1, 1, 2, 3]);
    const [x, y, z] = [a * s, b * s, c * s];
    return {
      prompt:
        angle === 120
          ? `Boki trójkąta mają długości $${x}$, $${y}$ i $${z}$. Oblicz miarę największego kąta tego trójkąta (w stopniach).`
          : `Boki trójkąta mają długości $${x}$, $${y}$ i $${z}$. Oblicz miarę kąta leżącego naprzeciw boku o długości $${z}$ (w stopniach).`,
      answers: [String(angle)],
      answerLabel: "\\gamma =",
      hints: ["Twierdzenie cosinusów: $c^2 = a^2 + b^2 - 2ab\\cos\\gamma$.", "Wylicz $\\cos\\gamma$ i odczytaj kąt."],
      solution: [
        { step: `$${z * z} = ${x * x} + ${y * y} - 2 \\cdot ${x} \\cdot ${y} \\cos\\gamma$, więc $\\cos\\gamma = ${angle === 120 ? "-\\frac{1}{2}" : "\\frac{1}{2}"}$.`, points: 1 },
        { step: `$\\gamma = ${angle}^\\circ$.`, points: 1 },
      ],
    };
  },
};

// ── Zadania otwarte z pełnym rozwiązaniem (arkusze losowe: pozycje 2 i 4 pkt) ──

export const priceBeforeChanges: OpenTemplate = {
  id: "p3-cena-przed-zmianami",
  difficulty: "sredni",
  make: (r) => {
    const up = r.pick([10, 20, 25, 30, 40, 50]);
    const down = r.pick([10, 20, 25, 30, 40, 50]);
    const start = 20 * r.int(5, 60);
    const end = (start * (100 + up) * (100 - down)) / 10000;
    if (!Number.isInteger(end) || end === start) return null;
    const dec = (n: number) => String(n / 100).replace(".", "{,}");
    const [f1, f2] = [dec(100 + up), dec(100 - down)];
    return {
      prompt: `Cenę kurtki podniesiono o $${up}\\%$, a po miesiącu nową cenę obniżono o $${down}\\%$. Po tych dwóch zmianach kurtka kosztuje $${end}$ zł. Oblicz cenę kurtki przed zmianami.`,
      answers: [String(start)],
      answerLabel: "x =",
      hints: ["Oznacz cenę początkową przez $x$ i zapisz cenę po każdej zmianie.", `Po podwyżce: $${f1}x$, po obniżce: $${f2} \\cdot ${f1}x$.`],
      solution: [
        { step: `Cena po zmianach: $x \\cdot ${f1} \\cdot ${f2} = ${end}$.`, points: 1 },
        { step: `$x = ${start}$ zł.`, points: 1 },
      ],
    };
  },
};

export const sumOfSquaresMinimum: OpenTemplate = {
  id: "p3-najmniejsza-suma-kwadratow",
  difficulty: "zaawansowany",
  make: (r) => {
    const a = r.int(1, 4);
    const s = 2 * r.int(3, 30);
    if (s % (a + 1) !== 0) return null;
    // x + y = s, minimum x² + a·y²: f(x) = x² + a(s − x)², wierzchołek x = a·s / (a + 1)
    const x = (a * s) / (a + 1);
    const y = s - x;
    const min = x * x + a * y * y;
    const fn = a === 1 ? "x^2 + y^2" : `x^2 + ${a}y^2`;
    return {
      prompt: `Liczby rzeczywiste $x$ i $y$ spełniają warunek $x + y = ${s}$. Wyznacz najmniejszą wartość wyrażenia $${fn}$ oraz liczby $x$ i $y$, dla których ta wartość jest osiągana. W polu odpowiedzi wpisz najmniejszą wartość.`,
      answers: [String(min)],
      answerLabel: "\\min =",
      hints: [`Wyznacz $y = ${s} - x$ i podstaw do wyrażenia – dostaniesz funkcję kwadratową zmiennej $x$.`, "Najmniejszą wartość funkcja kwadratowa o ramionach w górę przyjmuje w wierzchołku."],
      solution: [
        { step: `$y = ${s} - x$, więc $f(x) = x^2 + ${a === 1 ? "" : a}(${s} - x)^2 = ${a + 1}x^2 - ${2 * a * s}x + ${a * s * s}$, $x \\in \\mathbb{R}$.`, points: 1 },
        { step: `Współczynnik przy $x^2$ jest dodatni – minimum w wierzchołku.`, points: 1 },
        { step: `$x_w = \\frac{${2 * a * s}}{${2 * (a + 1)}} = ${x}$, $y = ${y}$.`, points: 1 },
        { step: `Najmniejsza wartość: $${x}^2 + ${a === 1 ? "" : `${a} \\cdot `}${y}^2 = ${min}$.`, points: 1 },
      ],
    };
  },
};

// ── VIII – romb: wysokość z przekątnych ──

export const rhombusHeight: OpenTemplate = {
  id: "p3-romb-wysokosc",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const [p, q, s] = r.pick([
      [3, 4, 5],
      [5, 12, 13],
      [8, 15, 17],
      [6, 8, 10],
      [9, 12, 15],
      [7, 24, 25],
    ] as const);
    const k = r.pick([1, 2]);
    const [d1, d2, side] = [2 * p * k, 2 * q * k, s * k];
    const area = (d1 * d2) / 2;
    return {
      prompt: `Przekątne rombu mają długości $${d1}$ i $${d2}$. Oblicz wysokość tego rombu.`,
      answers: [fracAnswer(area, side)],
      answerLabel: "h =",
      hints: ["Przekątne rombu dzielą się na połowy pod kątem prostym – bok policzysz z twierdzenia Pitagorasa.", "Pole rombu to $\\frac{d_1 d_2}{2}$, ale też $a \\cdot h$."],
      solution: [
        { step: `Bok: $a = \\sqrt{${p * k}^2 + ${q * k}^2} = ${side}$.`, points: 1 },
        { step: `$P = \\frac{${d1} \\cdot ${d2}}{2} = ${area}$, więc $h = \\frac{P}{a} = ${frac(area, side)}$.`, points: 1 },
      ],
    };
  },
};
