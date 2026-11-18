// Matura rozszerzona – szablony do poziomów 1–3 (18.11.2026). Po wprowadzeniu poziomów działy rz-… miały po 2–3 zadania
// na niektórych poziomach. Wynik liczony w kodzie; niezależne sprawdzenie siłowe: tests/templates-rozszerzenie-poziomy.test.ts.
import { frac, fracAnswer, gcd, joinTerms, paren, term, type OpenTemplate } from "@/data/templates/engine";

const t = (coef: number, variable: string) => (coef === 0 ? "" : term(coef, variable));
const binom = (n: number, k: number) => {
  let out = 1;
  for (let i = 1; i <= k; i++) out = (out * (n - k + i)) / i;
  return out;
};
/** Liczba razy π jako odpowiedź do wpisania: 12π, 32π/3. */
const piAnswer = (num: number, den: number) => {
  const g = gcd(num, den) || 1;
  const [n, d] = [num / g, den / g];
  return d === 1 ? `${n}π` : `${n}π/${d}`;
};
const piTex = (num: number, den: number) => {
  const g = gcd(num, den) || 1;
  const [n, d] = [num / g, den / g];
  return d === 1 ? `${n}\\pi` : `\\frac{${n}\\pi}{${d}}`;
};

// ── Wielomiany ──

export const cubicRoots: OpenTemplate = {
  id: "rzp-wielomian-pierwiastki",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const roots = r.shuffle([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]).slice(0, 3);
    const [a, b, c] = roots;
    const s1 = a + b + c;
    const s2 = a * b + a * c + b * c;
    const s3 = a * b * c;
    const sorted = [...roots].sort((x, y) => x - y);
    return {
      prompt: `Rozwiąż równanie $${joinTerms(["x^3", t(-s1, "x^2"), t(s2, "x"), String(-s3)])} = 0$.`,
      answers: [sorted.join("; ")],
      answerLabel: "x =",
      hints: ["Pierwiastków całkowitych szukaj wśród dzielników wyrazu wolnego.", "Gdy znajdziesz jeden pierwiastek $p$, podziel wielomian przez $(x - p)$ i rozwiąż równanie kwadratowe."],
      solution: [
        { step: `$W(${roots[0]}) = 0$, więc $W(x) = (x ${roots[0] < 0 ? "+" : "-"} ${Math.abs(roots[0])})(${joinTerms(["x^2", t(-(b + c), "x"), String(b * c)])})$.`, points: 1 },
        { step: `$x \\in \\{${sorted.join(", ")}\\}$.`, points: 1 },
      ],
    };
  },
};

// ── Równania z parametrem ──

export const oneRootParameter: OpenTemplate = {
  id: "rzp-parametr-jedno-rozwiazanie",
  difficulty: "podstawowy",
  format: "short",
  make: (r) => {
    if (r.pick([true, false])) {
      const b = 2 * r.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
      return {
        prompt: `Wyznacz wartość parametru $m$, dla której równanie $x^2 ${b < 0 ? "-" : "+"} ${Math.abs(b)}x + m = 0$ ma dokładnie jedno rozwiązanie.`,
        answers: [String((b * b) / 4)],
        answerLabel: "m =",
        hints: ["Równanie kwadratowe ma jedno rozwiązanie, gdy $\\Delta = 0$.", `$\\Delta = ${b * b} - 4m$.`],
        solution: [{ step: `$\\Delta = ${b * b} - 4m = 0$, więc $m = ${(b * b) / 4}$.`, points: 1 }],
      };
    }
    const k = r.int(1, 9);
    return {
      prompt: `Wyznacz dodatnią wartość parametru $m$, dla której równanie $x^2 + mx + ${k * k} = 0$ ma dokładnie jedno rozwiązanie.`,
      answers: [String(2 * k)],
      answerLabel: "m =",
      hints: ["Równanie kwadratowe ma jedno rozwiązanie, gdy $\\Delta = 0$.", `$\\Delta = m^2 - ${4 * k * k}$.`],
      solution: [{ step: `$m^2 - ${4 * k * k} = 0$, $m = \\pm ${2 * k}$ – dodatnia: $m = ${2 * k}$.`, points: 1 }],
    };
  },
};

export const twoSameSignRoots: OpenTemplate = {
  id: "rzp-parametr-dwa-dodatnie",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const k = r.int(1, 9);
    const positive = r.pick([true, false]);
    // x² ∓ 2kx + m = 0: dwa różne pierwiastki tego samego znaku ⇔ Δ > 0 i x₁x₂ = m > 0 (znak sumy ustalony przez k)
    return {
      prompt: `Wyznacz wszystkie wartości parametru $m$, dla których równanie $x^2 ${positive ? "-" : "+"} ${2 * k}x + m = 0$ ma dwa różne rozwiązania ${positive ? "dodatnie" : "ujemne"}.`,
      answers: [`(0, ${k * k})`],
      answerLabel: "m \\in",
      hints: ["Potrzebne trzy warunki: $\\Delta > 0$ oraz znaki sumy i iloczynu pierwiastków (wzory Viète'a).", `Suma pierwiastków to $${positive ? "" : "-"}${2 * k}$, a iloczyn – $m$.`],
      solution: [
        { step: `$\\Delta = ${4 * k * k} - 4m > 0 \\iff m < ${k * k}$.`, points: 1 },
        { step: `$x_1 + x_2 = ${positive ? "" : "-"}${2 * k} ${positive ? ">" : "<"} 0$, $x_1 x_2 = m > 0$, więc $m \\in (0, ${k * k})$.`, points: 1 },
      ],
    };
  },
};

// ── Granice i szeregi ──

export const sqrtDifferenceLimit: OpenTemplate = {
  id: "rzp-granica-roznica-pierwiastkow",
  difficulty: "sredni",
  format: "short",
  make: (r) => {
    const k = r.pick([1, 1, 2, 3]);
    const a = r.pick([-9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const inner = joinTerms([t(k * k, "n^2"), t(a, "n")]);
    return {
      prompt: `Oblicz granicę $\\lim\\limits_{n \\to \\infty} \\left(\\sqrt{${inner}} - ${k === 1 ? "" : k}n\\right)$.`,
      answers: [fracAnswer(a, 2 * k)],
      answerLabel: "g =",
      hints: ["Pomnóż i podziel przez sumę $\\sqrt{\\ldots} + " + (k === 1 ? "" : k) + "n$ (wzór $a^2 - b^2$).", "W mianowniku wyłącz $n$ przed nawias."],
      solution: [
        { step: `$\\sqrt{${inner}} - ${k === 1 ? "" : k}n = \\frac{${a}n}{\\sqrt{${inner}} + ${k === 1 ? "" : k}n}$.`, points: 1 },
        { step: `Po podzieleniu przez $n$: granica $\\frac{${a}}{${2 * k}} = ${frac(a, 2 * k)}$.`, points: 1 },
      ],
    };
  },
};

export const geometricSeriesSum: OpenTemplate = {
  id: "rzp-szereg-geometryczny",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const d = r.int(2, 5);
    const p = r.pick([-4, -3, -2, -1, 1, 2, 3, 4].filter((x) => Math.abs(x) < d));
    const s = r.pick([-4, -3, -2, -1, 1, 2, 3, 4]);
    const [a1, a2] = [d * s, p * s];
    // q = a2 / a1 = p / d, suma = a1 / (1 − q) = a1·d / (d − p)
    return {
      prompt: `Oblicz sumę wszystkich wyrazów nieskończonego ciągu geometrycznego $(a_n)$, w którym $a_1 = ${a1}$ i $a_2 = ${a2}$.`,
      answers: [fracAnswer(a1 * d, d - p)],
      answerLabel: "S =",
      hints: ["Iloraz: $q = \\frac{a_2}{a_1}$ – sprawdź, czy $|q| < 1$.", "$S = \\frac{a_1}{1 - q}$."],
      solution: [
        { step: `$q = \\frac{${a2}}{${a1}} = ${frac(p, d)}$, $|q| < 1$.`, points: 1 },
        { step: `$S = \\frac{${a1}}{1 - ${p < 0 ? `\\left(${frac(p, d)}\\right)` : frac(p, d)}} = ${frac(a1 * d, d - p)}$.`, points: 1 },
      ],
    };
  },
};

// ── Pochodna ──

export const tangentIntercept: OpenTemplate = {
  id: "rzp-styczna-os-oy",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const [a, b, c, e] = [r.pick([-2, -1, 1, 2]), r.int(-4, 4), r.int(-6, 6), r.int(-9, 9)];
    const x0 = r.pick([-2, -1, 1, 2, 3]);
    const f = (x: number) => a * x ** 3 + b * x ** 2 + c * x + e;
    const slope = 3 * a * x0 * x0 + 2 * b * x0 + c;
    const intercept = f(x0) - slope * x0;
    return {
      prompt: `Funkcja $f$ jest określona wzorem $f(x) = ${joinTerms([t(a, "x^3"), t(b, "x^2"), t(c, "x"), String(e)])}$. Styczna do wykresu funkcji $f$ w punkcie o pierwszej współrzędnej $${x0}$ przecina oś $Oy$ w punkcie $(0, b)$. Oblicz $b$.`,
      answers: [String(intercept)],
      answerLabel: "b =",
      hints: ["Styczna w punkcie $x_0$: $y = f'(x_0)(x - x_0) + f(x_0)$.", "Punkt przecięcia z osią $Oy$ – podstaw $x = 0$."],
      solution: [
        { step: `$f(${x0}) = ${f(x0)}$, $f'(${x0}) = ${slope}$.`, points: 1 },
        { step: `$y = ${slope}(x - ${paren(x0)}) + ${paren(f(x0))}$, dla $x = 0$: $b = ${intercept}$.`, points: 1 },
      ],
    };
  },
};

// ── Trygonometria ──

/** Kąt kπ/d: [licznik, mianownik] – zapis w LaTeX. */
const angleTex = (n: number, d: number) => (d === 1 ? (n === 1 ? "\\pi" : `${n}\\pi`) : n === 1 ? `\\frac{\\pi}{${d}}` : `\\frac{${n}\\pi}{${d}}`);
/** Wartości ×2 (całkowite): sin dla kątów o sinusie wymiernym, cos – o cosinusie wymiernym. */
const SIN2: [number, number, number][] = [
  [1, 6, 1],
  [5, 6, 1],
  [7, 6, -1],
  [11, 6, -1],
  [1, 2, 2],
  [3, 2, -2],
];
const COS2: [number, number, number][] = [
  [1, 3, 1],
  [2, 3, -1],
  [4, 3, -1],
  [5, 3, 1],
  [1, 1, -2],
];

export const trigExactValues: OpenTemplate = {
  id: "rzp-trygonometria-wartosci",
  difficulty: "podstawowy",
  format: "short",
  make: (r) => {
    const [sn, sd, s2] = r.pick(SIN2);
    const [cn, cd, c2] = r.pick(COS2);
    const k = r.int(1, 4);
    const l = r.pick([-2, -1, 1, 2]);
    // wartość = k·sin + l·cos = (k·s2 + l·c2) / 2
    const doubled = k * s2 + l * c2;
    const lPart = l < 0 ? `- ${l === -1 ? "" : -l}` : `+ ${l === 1 ? "" : l}`;
    return {
      prompt: `Oblicz wartość wyrażenia $${k === 1 ? "" : k}\\sin ${angleTex(sn, sd)} ${lPart}\\cos ${angleTex(cn, cd)}$.`,
      answers: [fracAnswer(doubled, 2)],
      answerLabel: "",
      hints: ["Sprowadź kąty do pierwszej ćwiartki wzorami redukcyjnymi – uważaj na znak w danej ćwiartce.", "$\\sin\\frac{\\pi}{6} = \\frac{1}{2}$, $\\cos\\frac{\\pi}{3} = \\frac{1}{2}$."],
      solution: [
        { step: `$\\sin ${angleTex(sn, sd)} = ${frac(s2, 2)}$, $\\cos ${angleTex(cn, cd)} = ${frac(c2, 2)}$.`, points: 1 },
        { step: `Wartość wyrażenia: $${frac(doubled, 2)}$.`, points: 1 },
      ],
    };
  },
};

export const trigQuadraticCount: OpenTemplate = {
  id: "rzp-trygonometria-liczba-rozwiazan",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    // pierwiastki w sin x (×2): z {−2, −1, 0, 1, 2}, czyli sin x ∈ {−1, −½, 0, ½, 1}
    const [p, q] = r.shuffle([-2, -1, 0, 1, 2]).slice(0, 2);
    // A·(s − p/2)(s − q/2) = 0 z całkowitymi współczynnikami
    const A = p % 2 !== 0 && q % 2 !== 0 ? 4 : 2;
    const B = (-A * (p + q)) / 2;
    const C = (A * p * q) / 4;
    const [left, right, label] = r.pick([
      [0, 2, "\\langle 0, 2\\pi\\rangle"],
      [0, 1, "\\langle 0, \\pi\\rangle"],
      [-1, 1, "\\langle -\\pi, \\pi\\rangle"],
      [0, 3, "\\langle 0, 3\\pi\\rangle"],
    ] as const);
    // rozwiązania sin x = v dla v ∈ {0, ±½, ±1} są wielokrotnościami π/6 – liczymy po kątach jπ/6
    let count = 0;
    for (let j = left * 6; j <= right * 6; j++) {
      const s2 = Math.round(2 * Math.sin((j * Math.PI) / 6));
      if (Math.abs(2 * Math.sin((j * Math.PI) / 6) - s2) < 1e-9 && (s2 === p || s2 === q)) count++;
    }
    return {
      prompt: `Ile rozwiązań ma równanie $${joinTerms([t(A, "\\sin^2 x"), t(B, "\\sin x"), String(C)])} = 0$ w przedziale $${label}$?`,
      answers: [String(count)],
      hints: ["Podstaw $t = \\sin x$ i rozwiąż równanie kwadratowe; pamiętaj, że $t \\in \\langle -1, 1\\rangle$.", "Dla każdej wartości $t$ policz rozwiązania równania $\\sin x = t$ w przedziale – pomoże wykres sinusa."],
      solution: [
        { step: `$\\sin x = ${frac(p, 2)}$ lub $\\sin x = ${frac(q, 2)}$.`, points: 1 },
        { step: `Liczba rozwiązań w przedziale $${label}$: $${count}$.`, points: 1 },
      ],
    };
  },
};

// ── Planimetria ──

/** Trójkąty o bokach całkowitych i polu całkowitym (Heron). */
const HERON: [number, number, number, number][] = [
  [3, 4, 5, 6],
  [5, 12, 13, 30],
  [13, 14, 15, 84],
  [5, 5, 6, 12],
  [5, 5, 8, 12],
  [10, 10, 12, 48],
  [9, 10, 17, 36],
  [8, 15, 17, 60],
  [7, 15, 20, 42],
  [10, 13, 13, 60],
];

export const incircleRadius: OpenTemplate = {
  id: "rzp-promien-wpisanego",
  difficulty: "sredni",
  format: "short",
  make: (r) => {
    const [a, b, c, area] = r.pick(HERON);
    const k = r.pick([1, 1, 2]);
    const [x, y, z, P] = [a * k, b * k, c * k, area * k * k];
    const s = (x + y + z) / 2;
    return {
      prompt: `Boki trójkąta mają długości $${x}$, $${y}$ i $${z}$. Oblicz promień okręgu wpisanego w ten trójkąt.`,
      answers: [fracAnswer(P, s)],
      answerLabel: "r =",
      hints: ["Pole trójkąta policzysz ze wzoru Herona albo z wysokości.", "$r = \\frac{P}{p}$, gdzie $p$ to połowa obwodu."],
      solution: [
        { step: `$p = ${s}$, $P = \\sqrt{${s} \\cdot ${s - x} \\cdot ${s - y} \\cdot ${s - z}} = ${P}$.`, points: 1 },
        { step: `$r = \\frac{${P}}{${s}} = ${frac(P, s)}$.`, points: 1 },
      ],
    };
  },
};

export const circumcircleRadius: OpenTemplate = {
  id: "rzp-promien-opisanego",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const [a, b, c, area] = r.pick(HERON);
    const k = r.pick([1, 1, 2]);
    const [x, y, z, P] = [a * k, b * k, c * k, area * k * k];
    return {
      prompt: `Boki trójkąta mają długości $${x}$, $${y}$ i $${z}$. Oblicz promień okręgu opisanego na tym trójkącie.`,
      answers: [fracAnswer(x * y * z, 4 * P)],
      answerLabel: "R =",
      hints: ["Policz pole trójkąta (wzór Herona).", "$R = \\frac{abc}{4P}$."],
      solution: [
        { step: `$P = ${P}$.`, points: 1 },
        { step: `$R = \\frac{${x} \\cdot ${y} \\cdot ${z}}{4 \\cdot ${P}} = ${frac(x * y * z, 4 * P)}$.`, points: 1 },
      ],
    };
  },
};

// ── Geometria analityczna ──

const NORMALS: [number, number, number][] = [
  [3, 4, 5],
  [4, 3, 5],
  [5, 12, 13],
  [12, 5, 13],
  [6, 8, 10],
  [8, 15, 17],
  [1, 0, 1],
  [0, 1, 1],
];

export const parallelLinesDistance: OpenTemplate = {
  id: "rzp-odleglosc-rownoleglych",
  difficulty: "sredni",
  format: "short",
  make: (r) => {
    const [A0, B0, N] = r.pick(NORMALS);
    const sign = r.sign();
    const [A, B] = [A0, sign * B0];
    const C1 = r.int(-20, 20);
    const C2 = r.int(-20, 20);
    if (C1 === C2) return null;
    const line = (C: number) => `${joinTerms([t(A, "x"), t(B, "y"), String(C)])} = 0`;
    return {
      prompt: `Oblicz odległość między prostymi równoległymi o równaniach $${line(C1)}$ i $${line(C2)}$.`,
      answers: [fracAnswer(Math.abs(C1 - C2), N)],
      answerLabel: "d =",
      hints: ["Wybierz dowolny punkt jednej prostej i policz jego odległość od drugiej.", "Albo od razu: $d = \\frac{|C_1 - C_2|}{\\sqrt{A^2 + B^2}}$."],
      solution: [{ step: `$d = \\frac{|${C1} - ${paren(C2)}|}{\\sqrt{${A * A} + ${B * B}}} = ${frac(Math.abs(C1 - C2), N)}$.`, points: 1 }],
    };
  },
};

export const chordLength: OpenTemplate = {
  id: "rzp-cieciwa-okregu",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const [radius, off] = r.pick([
      [5, 3],
      [5, 4],
      [10, 6],
      [10, 8],
      [13, 5],
      [13, 12],
      [17, 8],
      [17, 15],
    ] as const);
    const [a, b] = [r.int(-5, 5), r.int(-5, 5)];
    const horizontal = r.pick([true, false]);
    const sign = r.sign();
    const D = -2 * a;
    const E = -2 * b;
    const F = a * a + b * b - radius * radius;
    const line = horizontal ? `y = ${b + sign * off}` : `x = ${a + sign * off}`;
    return {
      prompt: `Prosta o równaniu $${line}$ przecina okrąg o równaniu $${joinTerms(["x^2", "y^2", t(D, "x"), t(E, "y"), String(F)])} = 0$ w punktach $A$ i $B$. Oblicz długość cięciwy $AB$.`,
      answers: [String(2 * Math.sqrt(radius * radius - off * off))],
      answerLabel: "|AB| =",
      hints: ["Sprowadź równanie okręgu do postaci kanonicznej – odczytasz środek i promień.", "Połowa cięciwy, promień i odległość środka od prostej tworzą trójkąt prostokątny."],
      solution: [
        { step: `Środek $S = (${a}, ${b})$, promień $${radius}$; odległość $S$ od prostej: $${off}$.`, points: 1 },
        { step: `$|AB| = 2\\sqrt{${radius * radius} - ${off * off}} = ${2 * Math.sqrt(radius * radius - off * off)}$.`, points: 1 },
      ],
    };
  },
};

// ── Stereometria ──

export const cubeVolumeSurface: OpenTemplate = {
  id: "rzp-szescian",
  difficulty: "podstawowy",
  format: "short",
  make: (r) => {
    const a = r.int(2, 12);
    if (r.pick([true, false])) {
      return {
        prompt: `Objętość sześcianu jest równa $${a ** 3}$. Oblicz pole powierzchni całkowitej tego sześcianu.`,
        answers: [String(6 * a * a)],
        answerLabel: "P_c =",
        hints: ["Krawędź sześcianu to pierwiastek trzeciego stopnia z objętości.", "Pole powierzchni całkowitej: $6a^2$."],
        solution: [{ step: `$a = \\sqrt[3]{${a ** 3}} = ${a}$, $P_c = 6 \\cdot ${a}^2 = ${6 * a * a}$.`, points: 1 }],
      };
    }
    return {
      prompt: `Pole powierzchni całkowitej sześcianu jest równe $${6 * a * a}$. Oblicz objętość tego sześcianu.`,
      answers: [String(a ** 3)],
      answerLabel: "V =",
      hints: ["Jedna ściana ma pole $\\frac{P_c}{6}$.", "Krawędź to pierwiastek z pola ściany, a $V = a^3$."],
      solution: [{ step: `$a^2 = ${a * a}$, $a = ${a}$, $V = ${a ** 3}$.`, points: 1 }],
    };
  },
};

export const cuboidDiagonal: OpenTemplate = {
  id: "rzp-przekatna-prostopadloscianu",
  difficulty: "sredni",
  format: "short",
  make: (r) => {
    const edges = r.pick([
      [1, 2, 2],
      [2, 3, 6],
      [1, 4, 8],
      [4, 4, 7],
      [2, 6, 9],
      [6, 6, 7],
      [3, 4, 12],
      [2, 10, 11],
    ] as const);
    const k = r.pick([1, 1, 2]);
    const [x, y, z] = r.shuffle(edges.map((e) => e * k));
    const d = Math.sqrt(x * x + y * y + z * z);
    return {
      prompt: `Krawędzie prostopadłościanu mają długości $${x}$, $${y}$ i $${z}$. Oblicz długość przekątnej tego prostopadłościanu.`,
      answers: [String(d)],
      answerLabel: "d =",
      hints: ["Najpierw przekątna podstawy (Pitagoras), potem trójkąt z wysokością.", "$d = \\sqrt{a^2 + b^2 + c^2}$."],
      solution: [{ step: `$d = \\sqrt{${x * x} + ${y * y} + ${z * z}} = ${d}$.`, points: 1 }],
    };
  },
};

export const coneFromSlant: OpenTemplate = {
  id: "rzp-stozek",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const [p, q, l] = r.pick([
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
      [8, 6, 10],
      [4, 3, 5],
      [12, 5, 13],
      [9, 12, 15],
      [8, 15, 17],
    ] as const);
    const [radius, h] = [p, q];
    const askVolume = r.pick([true, false]);
    if (askVolume) {
      return {
        prompt: `Tworząca stożka ma długość $${l}$, a promień jego podstawy jest równy $${radius}$. Oblicz objętość tego stożka.`,
        answers: [piAnswer(radius * radius * h, 3)],
        answerLabel: "V =",
        hints: ["Wysokość, promień i tworząca tworzą trójkąt prostokątny.", "$V = \\frac{1}{3}\\pi r^2 h$."],
        solution: [
          { step: `$h = \\sqrt{${l * l} - ${radius * radius}} = ${h}$.`, points: 1 },
          { step: `$V = \\frac{1}{3}\\pi \\cdot ${radius}^2 \\cdot ${h} = ${piTex(radius * radius * h, 3)}$.`, points: 1 },
        ],
      };
    }
    return {
      prompt: `Wysokość stożka jest równa $${h}$, a tworząca ma długość $${l}$. Oblicz pole powierzchni całkowitej tego stożka.`,
      answers: [piAnswer(radius * radius + radius * l, 1)],
      answerLabel: "P_c =",
      hints: ["Promień podstawy policzysz z twierdzenia Pitagorasa.", "$P_c = \\pi r^2 + \\pi r l$."],
      solution: [
        { step: `$r = \\sqrt{${l * l} - ${h * h}} = ${radius}$.`, points: 1 },
        { step: `$P_c = \\pi \\cdot ${radius}^2 + \\pi \\cdot ${radius} \\cdot ${l} = ${piTex(radius * radius + radius * l, 1)}$.`, points: 1 },
      ],
    };
  },
};

// ── Kombinatoryka ──

export const basicCounting: OpenTemplate = {
  id: "rzp-zliczanie-podstawy",
  difficulty: "podstawowy",
  format: "short",
  make: (r) => {
    const kind = r.pick(["uscisk", "kolejka", "przekatne"] as const);
    if (kind === "uscisk") {
      const n = r.int(5, 20);
      return {
        prompt: `W spotkaniu uczestniczyło $${n}$ osób. Każda przywitała się uściskiem dłoni z każdą inną dokładnie raz. Ile było uścisków dłoni?`,
        answers: [String(binom(n, 2))],
        hints: ["Każdy uścisk to para osób – kolejność w parze nie ma znaczenia.", `$\\binom{${n}}{2} = \\frac{${n} \\cdot ${n - 1}}{2}$.`],
        solution: [{ step: `$\\binom{${n}}{2} = ${binom(n, 2)}$.`, points: 1 }],
      };
    }
    if (kind === "kolejka") {
      const n = r.int(4, 8);
      let f = 1;
      for (let i = 2; i <= n; i++) f *= i;
      return {
        prompt: `Na ile sposobów można ustawić $${n}$ ${n <= 4 ? "osoby" : "osób"} w kolejce?`,
        answers: [String(f)],
        hints: ["Na pierwszym miejscu może stanąć każda osoba, na drugim – każda z pozostałych…", `To permutacje: $${n}!$.`],
        solution: [{ step: `$${n}! = ${f}$.`, points: 1 }],
      };
    }
    const n = r.int(5, 20);
    return {
      prompt: `Ile przekątnych ma wielokąt wypukły o $${n}$ wierzchołkach?`,
      answers: [String((n * (n - 3)) / 2)],
      hints: ["Z każdego wierzchołka wychodzi przekątna do każdego wierzchołka oprócz niego samego i dwóch sąsiadów.", "Każdą przekątną policzysz w ten sposób dwa razy."],
      solution: [{ step: `$\\frac{${n} \\cdot ${n - 3}}{2} = ${(n * (n - 3)) / 2}$.`, points: 1 }],
    };
  },
};

export const digitSumCount: OpenTemplate = {
  id: "rzp-suma-cyfr",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const k = r.pick([3, 4]);
    const s = r.int(3, 8);
    // liczby k-cyfrowe o sumie cyfr s: pierwsza cyfra ≥ 1 → rozkłady s − 1 na k składników ≥ 0 (cyfry ≤ 9 automatycznie, bo s ≤ 9)
    const count = binom(s - 1 + k - 1, k - 1);
    return {
      prompt: `Ile jest liczb ${k === 3 ? "trzycyfrowych" : "czterocyfrowych"}, których suma cyfr jest równa $${s}$?`,
      answers: [String(count)],
      hints: ["Pierwsza cyfra jest co najmniej $1$ – odejmij ją i rozłóż resztę sumy na wszystkie cyfry.", `Rozmieszczenie $${s - 1}$ „jednostek” w $${k}$ miejscach: $\\binom{${s - 1} + ${k - 1}}{${k - 1}}$.`],
      solution: [
        { step: `Cyfry $c_1 - 1, c_2, \\ldots, c_${k}$ są nieujemne i mają sumę $${s - 1}$ (żadna nie przekroczy $9$).`, points: 1 },
        { step: `Liczba sposobów: $\\binom{${s - 1 + k - 1}}{${k - 1}} = ${count}$.`, points: 1 },
      ],
    };
  },
};

// ── Prawdopodobieństwo ──

export const twoBallsAtOnce: OpenTemplate = {
  id: "rzp-dwie-kule",
  difficulty: "podstawowy",
  format: "short",
  make: (r) => {
    const w = r.int(2, 8);
    const c = r.int(2, 8);
    const same = r.pick([true, false]);
    const all = binom(w + c, 2);
    const good = same ? binom(w, 2) : w * c;
    return {
      prompt: `W urnie ${w <= 4 ? "są" : "jest"} $${w}$ ${w <= 4 ? "kule białe" : "kul białych"} i $${c}$ ${c <= 4 ? "czarne" : "czarnych"}. Losujemy jednocześnie dwie kule. Oblicz prawdopodobieństwo, że ${same ? "obie wylosowane kule są białe" : "wylosowane kule są różnych kolorów"}.`,
      answers: [fracAnswer(good, all)],
      answerLabel: "P =",
      hints: [`Wszystkich par kul: $\\binom{${w + c}}{2}$.`, same ? `Par białych kul: $\\binom{${w}}{2}$.` : `Par „biała + czarna”: $${w} \\cdot ${c}$.`],
      solution: [{ step: `$P = \\frac{${good}}{${all}} = ${frac(good, all)}$.`, points: 1 }],
    };
  },
};

export const bernoulliSixes: OpenTemplate = {
  id: "rzp-bernoulli-szostki",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const n = r.int(3, 5);
    const k = r.int(1, n - 1);
    const num = binom(n, k) * 5 ** (n - k);
    const den = 6 ** n;
    return {
      prompt: `Rzucamy $${n}$ razy symetryczną sześcienną kostką do gry. Oblicz prawdopodobieństwo, że szóstka wypadnie dokładnie $${k}$ ${k === 1 ? "raz" : "razy"}.`,
      answers: [fracAnswer(num, den)],
      answerLabel: "P =",
      hints: ["To schemat Bernoulliego: $n$ prób, sukces – szóstka, $p = \\frac{1}{6}$.", "$P = \\binom{n}{k} p^k (1 - p)^{n - k}$."],
      solution: [
        { step: `$P = \\binom{${n}}{${k}} \\left(\\frac{1}{6}\\right)^{${k}} \\left(\\frac{5}{6}\\right)^{${n - k}}$.`, points: 1 },
        { step: `$P = ${frac(num, den)}$.`, points: 1 },
      ],
    };
  },
};
