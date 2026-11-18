import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ChoiceQuestion, ExamSheet, ExamTask } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Arkusz diagnostyczny CKE, matura z matematyki w formule 2023, poziom podstawowy, wrzesień 2022 – MMAP-P0-100-2209
// (26 zadań, 46 pkt, 180 min). Treść przepisana z PDF CKE, klucz i schematy punktowania z „Zasad oceniania”.
// Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: rysunki odtworzone z danych zadania (diagram płac – słupki z podpisami, bez kratki);
// zad. 12.2 – do sprawdzenia wpisuje się a i b; zad. 23 – liczba wiatraków i największy zysk.

const LABEL = "CKE · arkusz diagnostyczny wrzesień 2022";
const TF_PROMPT = "Oceń prawdziwość poniższych stwierdzeń. Wybierz P, jeśli stwierdzenie jest prawdziwe, albo F – jeśli jest fałszywe.";
const TF_OPTIONS: [string, string, string, string] = ["1. P · 2. P", "1. P · 2. F", "1. F · 2. P", "1. F · 2. F"];
const FINISH = "Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.";
const id = (n: string) => `cke-2022-wrzesien-diagnostyczna-${n}`;

function closed(n: string, prompt: string, options: [string, string, string, string], correct: OptionKey, explanation: string, extra: { figure?: Plot; truefalse?: boolean } = {}): PracticeTask {
  return {
    kind: "closed",
    id: id(n),
    difficulty: "sredni",
    points: 1,
    question: {
      id: id(n),
      label: LABEL,
      prompt,
      options: { A: options[0], B: options[1], C: options[2], D: options[3] },
      correct,
      explanation,
      ...(extra.figure ? { figure: extra.figure } : {}),
      ...(extra.truefalse ? { format: "truefalse" as const } : {}),
    },
  };
}

const truefalse = (n: string, intro: string, s1: string, s2: string, correct: OptionKey, explanation: string, figure?: Plot) =>
  closed(n, `${intro}${intro ? "\n\n" : ""}${TF_PROMPT}\n\n1. ${s1}\n\n2. ${s2}`, TF_OPTIONS, correct, explanation, { figure, truefalse: true });

function open(n: string, prompt: string, answers: string[], steps: string[], extra: Partial<Pick<OpenQuestion, "answerLabel" | "format" | "figure">> = {}): PracticeTask {
  const solution = steps.map((step) => ({ step, points: 1 }));
  return { kind: "open", id: id(n), difficulty: "sredni", points: solution.length, task: { id: id(n), label: LABEL, prompt, points: solution.length, answers, solution, ...extra } };
}

function choice(n: string, points: number, q: Omit<ChoiceQuestion, "id" | "label">): ExamTask {
  return { kind: "choice", id: id(n), difficulty: "sredni", points, choice: { id: id(n), label: LABEL, ...q } };
}

const label = (at: Point, text: string, anchor?: "start" | "middle" | "end") => ({ at, text, ...(anchor ? { anchor } : {}) });
const rad = (deg: number) => (deg * Math.PI) / 180;
const onCircle = (deg: number, r = 1, c: Point = [0, 0]): Point => [c[0] + r * Math.cos(rad(deg)), c[1] + r * Math.sin(rad(deg))];
const arc = (from: number, to: number, r = 1, c: Point = [0, 0], steps = 24): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => onCircle(from + ((to - from) * i) / steps, r, c));

// ── Rysunki ──

// 8: (−∞, −4] ∪ [0, +∞) na osi od −7 do 3
const ticks8 = Array.from({ length: 11 }, (_, i) => i - 7);
const F8: Plot = {
  axes: false,
  x: [-7.6, 4],
  y: [-0.9, 0.8],
  fills: [
    [
      [-7.5, 0],
      [-4, 0],
      [-4, 0.45],
      [-7.5, 0.45],
    ],
    [
      [0, 0],
      [3.5, 0],
      [3.5, 0.45],
      [0, 0.45],
    ],
  ],
  lines: [
    [
      [-7.5, 0],
      [3.7, 0],
    ],
    [
      [3.5, 0.12],
      [3.7, 0],
      [3.5, -0.12],
    ],
    ...ticks8.map((t): Point[] => [
      [t, -0.1],
      [t, 0.1],
    ]),
  ],
  dots: [{ at: [-4, 0] }, { at: [0, 0] }],
  labels: [...ticks8.map((t) => label([t, -0.6], t < 0 ? `−${-t}` : String(t))), label([3.75, -0.6], "x")],
};

// 10: łamana na [−5, 4), punkt (4, 0) nie należy do wykresu
const P10: Point[] = [
  [-5, 2],
  [-4, 0],
  [-3, -2],
  [-2, 1],
  [-1, 4],
  [0, 0],
  [1, -4],
  [4, 0],
];
const F10: Plot = {
  x: [-5.5, 5.5],
  y: [-4.5, 4.5],
  lines: [P10],
  dots: P10.map((at, i) => ({ at, ...(i === P10.length - 1 ? { open: true } : {}) })),
  labels: [label([2.6, 2], "y = f(x)")],
};

// 12: przekrój basenu – głębokość 1,2 m przy płytszym brzegu, 1,8 m dla x = 15, 3,6 m dla x = 25
const F12: Plot = {
  axes: false,
  x: [-2.2, 26.2],
  y: [-5.4, 2.2],
  fills: [
    [
      [0, 0],
      [25, 0],
      [25, -3.6],
      [15, -1.8],
      [0, -1.2],
    ],
  ],
  lines: [
    [
      [0, 0],
      [25, 0],
      [25, -3.6],
      [15, -1.8],
      [0, -1.2],
      [0, 0],
    ],
    [
      [0, 0.9],
      [8.5, 0.9],
    ],
    [
      [8.5, 0],
      [8.5, -1.2 - 0.04 * 8.5],
    ],
    [
      [0, -4.4],
      [25, -4.4],
    ],
  ],
  labels: [label([4.25, 1.3], "x"), label([9.2, -0.75], "y"), label([-1.2, -0.6], "1,2 m", "end"), label([12.5, -4.95], "25 m")],
};

// 20: A (230°), B (330°), C (130°) na okręgu o środku O; ∢ABO = 40°, ∢OBC = 10°
const A20 = onCircle(230);
const B20 = onCircle(330);
const C20 = onCircle(130);
const F20: Plot = {
  axes: false,
  x: [-1.35, 1.55],
  y: [-1.25, 1.25],
  lines: [arc(0, 360, 1, [0, 0], 72), [A20, B20, C20, A20], [A20, [0, 0], B20], [[0, 0], C20]],
  dots: [{ at: [0, 0] }],
  labels: [
    label([A20[0] - 0.12, A20[1] - 0.08], "A"),
    label([B20[0] + 0.12, B20[1] - 0.08], "B"),
    label([C20[0] - 0.02, C20[1] + 0.13], "C"),
    label([0.08, -0.12], "O"),
    label([B20[0] - 0.42, B20[1] + 0.1], "40°"),
    label([B20[0] + 0.12, B20[1] + 0.3], "10°", "start"),
  ],
};

// 22: trójkąt ABC, |AB| = 4, |BC| = 4,6, dwusieczna kąta B przecina AC w D, |AD| = 3,2
const A22: Point = [0, 0];
const B22: Point = [4, 0];
const C22: Point = [5.3, 4.4];
const D22: Point = [A22[0] + (C22[0] - A22[0]) * (3.2 / 6.88), A22[1] + (C22[1] - A22[1]) * (3.2 / 6.88)];
const F22: Plot = {
  axes: false,
  x: [-0.6, 6],
  y: [-0.6, 4.9],
  lines: [
    [A22, B22, C22, A22],
    [B22, [D22[0] - (B22[0] - D22[0]) * 0.25, D22[1] - (B22[1] - D22[1]) * 0.25]],
  ],
  labels: [
    label([-0.3, -0.25], "A"),
    label([4.2, -0.3], "B"),
    label([5.5, 4.5], "C"),
    label([D22[0] - 0.3, D22[1] + 0.15], "D"),
    label([2, -0.4], "4"),
    label([0.9, 1.4], "3,2"),
    label([5.1, 2.1], "4,6"),
  ],
};

// 24: diagram płac – słupki (liczba pracowników co 10, podpisy płac pod słupkami)
const PAY: [number, number][] = [
  [4000, 75],
  [4800, 50],
  [5000, 20],
  [6000, 10],
  [7000, 5],
];
const F24: Plot = {
  axes: false,
  x: [-0.6, 10.8],
  y: [-1.4, 8.8],
  fills: PAY.map(([, n], i): Point[] => {
    const c = 1 + i * 2.2;
    return [
      [c - 0.55, 0],
      [c + 0.55, 0],
      [c + 0.55, n / 10],
      [c - 0.55, n / 10],
    ];
  }),
  lines: [
    [
      [0, 0],
      [10.4, 0],
    ],
  ],
  labels: [
    ...PAY.map(([pay], i) => label([1 + i * 2.2, -0.6], String(pay))),
    ...PAY.map(([, n], i) => label([1 + i * 2.2, n / 10 + 0.4], String(n))),
    label([5.2, -1.3], "płaca miesięczna brutto (zł)"),
  ],
};

// ── Zadania ──

const T10 =
  "Na rysunku, w kartezjańskim układzie współrzędnych $(x, y)$, przedstawiono wykres funkcji $f$ określonej dla każdego $x \\in [-5, 4)$. Na tym wykresie zaznaczono punkty o współrzędnych całkowitych.";
const T12 =
  "Basen ma długość $25$ m. W najpłytszym miejscu jego głębokość jest równa $1{,}2$ m. Przekrój podłużny tego basenu przedstawiono poglądowo na rysunku. Głębokość $y$ basenu zmienia się wraz z odległością $x$ od brzegu w sposób opisany funkcją:\n\n$$y = \\begin{cases} ax + b & \\text{dla } 0 \\le x \\le 15 \\text{ m} \\\\ 0{,}18x - 0{,}9 & \\text{dla } 15 \\text{ m} \\le x \\le 25 \\text{ m} \\end{cases}$$\n\nOdległość $x$ jest mierzona od płytszego brzegu w poziomie na powierzchni wody (zobacz rysunek). Wielkości $x$ i $y$ są wyrażone w metrach.";
const T13 = "Funkcja kwadratowa $f$ jest określona wzorem $f(x) = -(x - 1)^2 + 2$.";
const T14 = "Dany jest ciąg $(a_n)$ określony wzorem $a_n = \\frac{7^n}{21}$ dla każdej liczby naturalnej $n \\ge 1$.";
const T16 = "Dany jest ciąg $(a_n)$ określony wzorem $a_n = 3n - 1$ dla każdej liczby naturalnej $n \\ge 1$.";
const T24 =
  "Firma $\\mathcal{F}$ zatrudnia $160$ osób. Rozkład płac brutto pracowników tej firmy przedstawia poniższy diagram. Na osi poziomej podano – wyrażoną w złotych – miesięczną płacę brutto, a na osi pionowej podano liczbę pracowników firmy $\\mathcal{F}$, którzy otrzymują płacę miesięczną w danej wysokości.";

const TASKS: [string, ExamTask][] = [
  [
    "1",
    closed(
      "1",
      `${FINISH}\n\nWartość wyrażenia $(1 + 3 \\cdot 2^{-1})^{-2}$ jest równa`,
      ["$\\frac{25}{4}$", "$\\frac{4}{25}$", "$\\frac{36}{49}$", "$\\frac{40}{9}$"],
      "B",
      "$1 + \\frac{3}{2} = \\frac{5}{2}$, a $\\left(\\frac{5}{2}\\right)^{-2} = \\frac{4}{25}$.",
    ),
  ],
  [
    "2",
    closed(
      "2",
      `${FINISH}\n\nWartość wyrażenia $2\\log_5 5 + 1 - \\frac{1}{2}\\log_5 625$ jest równa`,
      ["$1$", "$5$", "$10$", "$25$"],
      "A",
      "$2 \\cdot 1 + 1 - \\frac{1}{2} \\cdot 4 = 1$.",
    ),
  ],
  [
    "3",
    closed(
      "3",
      `${FINISH}\n\nWszystkich różnych liczb naturalnych czterocyfrowych, które są nieparzyste i podzielne przez $25$, jest`,
      ["$9 \\cdot 9 \\cdot 2$", "$9 \\cdot 10 \\cdot 2$", "$9 \\cdot 9 \\cdot 4$", "$9 \\cdot 10 \\cdot 4$"],
      "B",
      "Liczba nieparzysta podzielna przez $25$ kończy się na $25$ albo $75$; pierwsza cyfra – $9$ możliwości, druga – $10$: $9 \\cdot 10 \\cdot 2$.",
    ),
  ],
  [
    "4",
    closed(
      "4",
      `${FINISH}\n\nDla każdej liczby rzeczywistej $x \\ne 1$ wyrażenie $\\frac{2}{x - 1} - 5$ jest równe`,
      ["$\\frac{-5x + 1}{x - 1}$", "$\\frac{-5x + 7}{x - 1}$", "$\\frac{-5x + 3}{x - 1}$", "$\\frac{-5x - 3}{x - 1}$"],
      "B",
      "$\\frac{2 - 5(x - 1)}{x - 1} = \\frac{-5x + 7}{x - 1}$.",
    ),
  ],
  [
    "5",
    choice("5", 2, {
      prompt:
        "Dokończ zdanie. Wybierz **dwie** właściwe odpowiedzi spośród podanych.\n\nDla każdej liczby rzeczywistej $x$ i dla każdej liczby rzeczywistej $y$ wyrażenie $9 - (x^2 - 2xy + y^2)$ jest równe",
      options: [
        { key: "A", text: "$[3 - (x - 2y)]^2$" },
        { key: "B", text: "$[3 + (x - 2y)]^2$" },
        { key: "C", text: "$[3 - (x + 2y)]^2$" },
        { key: "D", text: "$[3 - (x - y)] \\cdot [3 + (x - y)]$" },
        { key: "E", text: "$[3 - (x + 2y)] \\cdot [3 + (x + 2y)]$" },
        { key: "F", text: "$-[(x - y) - 3] \\cdot [(x - y) + 3]$" },
      ],
      blanks: [{ label: "Właściwe odpowiedzi", answer: ["D", "F"] }],
      explanation: "$9 - (x - y)^2 = [3 - (x - y)][3 + (x - y)]$ (D), a $-[(x - y) - 3][(x - y) + 3] = -[(x - y)^2 - 9]$ to to samo (F).",
    }),
  ],
  [
    "6",
    open(
      "6",
      "Rozwiąż równanie\n\n$$3x^3 - 6x^2 - 27x + 54 = 0$$\n\nZapisz obliczenia.",
      ["-3; 2; 3"],
      [
        "Grupowanie wyrazów: $3x^2(x - 2) - 27(x - 2) = 3(x - 2)(x^2 - 9)$.",
        "Rozwiązanie jednego z równań: $x - 2 = 0$ albo $x^2 - 9 = 0$.",
        "$x = -3$ lub $x = 2$ lub $x = 3$.",
      ],
      { answerLabel: "x =" },
    ),
  ],
  [
    "7",
    closed(
      "7",
      `${FINISH}\n\nRównanie\n\n$$\\frac{(x^2 + x)(x + 3)(x - 1)}{x^2 - 1} = 0$$\n\nma w zbiorze liczb rzeczywistych dokładnie`,
      [
        "jedno rozwiązanie: $x = -3$.",
        "dwa rozwiązania: $x = -3$, $x = 0$.",
        "trzy rozwiązania: $x = -3$, $x = -1$, $x = 0$.",
        "cztery rozwiązania: $x = -3$, $x = -1$, $x = 0$, $x = 1$.",
      ],
      "B",
      "Licznik zeruje się dla $0$, $-1$, $-3$ i $1$, ale $x = \\pm 1$ nie należą do dziedziny ($x^2 - 1 \\ne 0$) – zostają $-3$ i $0$.",
    ),
  ],
  [
    "8",
    closed(
      "8",
      "Spośród nierówności A–D wybierz tę, której zbiór wszystkich rozwiązań zaznaczono na osi liczbowej.",
      ["$|x + 2| \\le 2$", "$|x - 2| \\le 2$", "$|x + 2| \\ge 2$", "$|x - 2| \\ge 2$"],
      "C",
      "Na osi: $(-\\infty, -4] \\cup [0, +\\infty)$ – punkty odległe od $-2$ o co najmniej $2$, czyli $|x + 2| \\ge 2$.",
      { figure: F8 },
    ),
  ],
  [
    "9",
    closed(
      "9",
      `Klient banku wypłacił z bankomatu kwotę $1040$ zł. Bankomat wydał kwotę w banknotach o nominałach $20$ zł, $50$ zł oraz $100$ zł. Banknotów $100$-złotowych było dwa razy więcej niż $50$-złotowych, a banknotów $20$-złotowych było o $2$ mniej niż $50$-złotowych.\n\nNiech $x$ oznacza liczbę banknotów $50$-złotowych, a $y$ – liczbę banknotów $20$-złotowych, które otrzymał ten klient.\n\n${FINISH}\n\nPoprawny układ równań prowadzący do obliczenia liczb $x$ i $y$ to`,
      [
        "$\\begin{cases} 20y + 50x + 100 \\cdot 2x = 1040 \\\\ y = x - 2 \\end{cases}$",
        "$\\begin{cases} 20y + 50x + 50x \\cdot 2 = 1040 \\\\ y = x - 2 \\end{cases}$",
        "$\\begin{cases} 20y + 50x + 100 \\cdot 2x = 1040 \\\\ x = y - 2 \\end{cases}$",
        "$\\begin{cases} 20y + 50x + 50x \\cdot 2 = 1040 \\\\ x = y - 2 \\end{cases}$",
      ],
      "A",
      "Banknotów $100$-złotowych jest $2x$ (wartość $100 \\cdot 2x$), a $20$-złotowych o $2$ mniej niż $50$-złotowych: $y = x - 2$.",
    ),
  ],
  ["10.1", open("10.1", `${T10}\n\nZapisz zbiór wartości funkcji $f$.`, ["[-4, 4]"], ["Najmniejsza wartość $-4$ (dla $x = 1$), największa $4$ (dla $x = -1$) – zbiór wartości $[-4, 4]$."], { figure: F10 })],
  [
    "10.2",
    truefalse(
      "10.2",
      T10,
      "Dla każdego argumentu z przedziału $(-4, -2)$ funkcja $f$ przyjmuje wartości ujemne.",
      "Funkcja $f$ ma trzy miejsca zerowe.",
      "C",
      "Na odcinku od $(-3, -2)$ do $(-2, 1)$ wykres przechodzi nad oś – np. tuż przed $-2$ wartości są dodatnie (F); miejsca zerowe: $-4$, $-\\frac{7}{3}$ i $0$, punkt $(4, 0)$ nie należy do wykresu (P).",
      F10,
    ),
  ],
  ["10.3", closed("10.3", `${T10}\n\n${FINISH}\n\nNajmniejsza wartość funkcji $f$ w przedziale $[-4, 0]$ jest równa`, ["$(-4)$", "$(-3)$", "$(-2)$", "$0$"], "C", "Na $[-4, 0]$ najniższy punkt wykresu to $(-3, -2)$.", { figure: F10 })],
  [
    "11",
    closed(
      "11",
      `W kartezjańskim układzie współrzędnych $(x, y)$ dane są: punkt $A = (8, 11)$ oraz okrąg o równaniu $(x - 3)^2 + (y + 1)^2 = 25$.\n\n${FINISH}\n\nOdległość punktu $A$ od środka tego okręgu jest równa`,
      ["$25$", "$13$", "$\\sqrt{125}$", "$\\sqrt{265}$"],
      "B",
      "Środek $S = (3, -1)$: $|AS| = \\sqrt{5^2 + 12^2} = 13$.",
    ),
  ],
  ["12.1", closed("12.1", `${T12}\n\n${FINISH}\n\nNajwiększa głębokość basenu jest równa`, ["$5{,}4$ m", "$3{,}6$ m", "$2{,}2$ m", "$1{,}8$ m"], "B", "Najgłębiej przy $x = 25$: $0{,}18 \\cdot 25 - 0{,}9 = 3{,}6$ m.", { figure: F12 })],
  [
    "12.2",
    open(
      "12.2",
      `${T12}\n\nOblicz wartość współczynnika $a$ oraz wartość współczynnika $b$. Zapisz obliczenia.\n\n(W aplikacji wpisz $a$ i $b$ w tej kolejności, oddzielone średnikiem.)`,
      ["0,04; 1,2"],
      ["Dla $x = 0$ głębokość jest najmniejsza: $b = 1{,}2$.", "Dla $x = 15$ oba wzory dają tę samą głębokość $0{,}18 \\cdot 15 - 0{,}9 = 1{,}8$: $15a + 1{,}2 = 1{,}8$, więc $a = 0{,}04$."],
      { answerLabel: "a;\\ b =", figure: F12 },
    ),
  ],
  ["13.1", closed("13.1", `${T13}\n\n${FINISH}\n\nWykresem funkcji $f$ jest parabola, której wierzchołek ma współrzędne`, ["$(1, 2)$", "$(-1, 2)$", "$(1, -2)$", "$(-1, -2)$"], "A", "Postać kanoniczna $a(x - p)^2 + q$: $p = 1$, $q = 2$.")],
  ["13.2", closed("13.2", `${T13}\n\n${FINISH}\n\nZbiorem wartości funkcji $f$ jest przedział`, ["$(-\\infty, 2]$", "$(-\\infty, 2)$", "$(2, +\\infty)$", "$[2, +\\infty)$"], "A", "Ramiona w dół, największa wartość $2$ (w wierzchołku) – zbiór $(-\\infty, 2]$.")],
  ["14.1", closed("14.1", `${T14}\n\n${FINISH}\n\nPięćdziesiątym wyrazem ciągu $(a_n)$ jest`, ["$\\frac{7^{49}}{3}$", "$\\frac{7^{50}}{3}$", "$\\frac{7^{51}}{3}$", "$\\frac{7^{52}}{3}$"], "A", "$a_{50} = \\frac{7^{50}}{21} = \\frac{7^{50}}{3 \\cdot 7} = \\frac{7^{49}}{3}$.")],
  [
    "14.2",
    truefalse(
      "14.2",
      T14,
      "Ciąg $(a_n)$ jest geometryczny.",
      "Suma trzech początkowych wyrazów ciągu $(a_n)$ jest równa $20$.",
      "B",
      "$\\frac{a_{n+1}}{a_n} = 7$ – ciąg geometryczny (P); $\\frac{7 + 49 + 343}{21} = \\frac{399}{21} = 19$ (F).",
    ),
  ],
  [
    "15",
    closed(
      "15",
      `Na płaszczyźnie, w kartezjańskim układzie współrzędnych $(x, y)$, dana jest prosta $k$ o równaniu $y = 3x + b$, przechodząca przez punkt $A = (-1, 3)$.\n\n${FINISH}\n\nWspółczynnik $b$ w równaniu tej prostej jest równy`,
      ["$0$", "$6$", "$(-10)$", "$8$"],
      "B",
      "$3 = 3 \\cdot (-1) + b$, więc $b = 6$.",
    ),
  ],
  [
    "16.1",
    choice("16.1", 1, {
      prompt: `${T16}\n\nDokończ zdanie tak, aby było prawdziwe. Wybierz odpowiedź A, B albo C oraz jej uzasadnienie 1., 2. albo 3.\n\nCiąg $(a_n)$ jest …, ponieważ dla każdej liczby naturalnej $n \\ge 1$ …`,
      options: [
        { key: "A", text: "rosnący" },
        { key: "B", text: "malejący" },
        { key: "C", text: "stały" },
        { key: "1", text: "$a_{n+1} - a_n = -1$" },
        { key: "2", text: "$a_{n+1} - a_n = 0$" },
        { key: "3", text: "$a_{n+1} - a_n = 3$" },
      ],
      blanks: [
        { label: "Ciąg jest", answer: ["A"], keys: ["A", "B", "C"] },
        { label: "ponieważ", answer: ["3"], keys: ["1", "2", "3"] },
      ],
      allOrNothing: true,
      explanation: "$a_{n+1} - a_n = 3(n + 1) - 1 - (3n - 1) = 3 > 0$ – ciąg rosnący.",
    }),
  ],
  ["16.2", closed("16.2", `${T16}\n\n${FINISH}\n\nNajmniejszą wartością $n$, dla której wyraz $a_n$ jest większy od $25$, jest`, ["$8$", "$9$", "$7$", "$26$"], "B", "$3n - 1 > 25$, czyli $n > \\frac{26}{3} \\approx 8{,}67$ – najmniejsze $n = 9$.")],
  [
    "16.3",
    closed(
      "16.3",
      `${T16}\n\n${FINISH}\n\nSuma $n$ początkowych wyrazów ciągu $(a_n)$ jest równa $57$ dla $n$ równego`,
      ["$6$", "$23$", "$5$", "$11$"],
      "A",
      "$S_n = \\frac{2 + 3n - 1}{2} \\cdot n = \\frac{n(3n + 1)}{2} = 57$, czyli $3n^2 + n - 114 = 0$ – $n = 6$.",
    ),
  ],
  [
    "17",
    closed(
      "17",
      `Na płaszczyźnie, w kartezjańskim układzie współrzędnych $(x, y)$, dane są:\n• prosta $k$ o równaniu $y = \\frac{1}{2}x + 5$\n• prosta $l$ o równaniu $y - 1 = -2x$.\n\n${FINISH}\n\nProste $k$ i $l$`,
      ["się pokrywają.", "nie mają punktów wspólnych.", "są prostopadłe.", "przecinają się pod kątem $30°$."],
      "C",
      "Współczynniki kierunkowe $\\frac{1}{2}$ i $-2$: iloczyn $-1$ – proste prostopadłe.",
    ),
  ],
  [
    "18",
    closed("18", `${FINISH}\n\nWartość wyrażenia $(1 - \\cos 20°) \\cdot (1 + \\cos 20°) - \\sin^2 20°$ jest równa`, ["$(-1)$", "$0$", "$1$", "$20$"], "B", "$1 - \\cos^2 20° - \\sin^2 20° = 1 - 1 = 0$."),
  ],
  [
    "19",
    closed(
      "19",
      `W pojemniku są wyłącznie kule białe i czerwone. Stosunek liczby kul białych do liczby kul czerwonych jest równy $4 : 5$. Z pojemnika losujemy jedną kulę.\n\n${FINISH}\n\nPrawdopodobieństwo wylosowania kuli białej jest równe`,
      ["$\\frac{4}{9}$", "$\\frac{4}{5}$", "$\\frac{1}{9}$", "$\\frac{1}{4}$"],
      "A",
      "Białych $4k$, czerwonych $5k$, wszystkich $9k$: $P = \\frac{4}{9}$.",
    ),
  ],
  [
    "20",
    closed(
      "20",
      `Punkty $A$, $B$ oraz $C$ leżą na okręgu o środku w punkcie $O$. Kąt $ABO$ ma miarę $40°$, a kąt $OBC$ ma miarę $10°$ (zobacz rysunek).\n\n${FINISH}\n\nMiara kąta $ACO$ jest równa`,
      ["$30°$", "$40°$", "$50°$", "$60°$"],
      "B",
      "Trójkąty $AOB$ i $BOC$ są równoramienne: $\\angle AOB = 100°$, więc kąt wpisany $ACB = 50°$; $\\angle OCB = \\angle OBC = 10°$, czyli $\\angle ACO = 50° - 10° = 40°$.",
      { figure: F20 },
    ),
  ],
  [
    "21",
    open(
      "21",
      "Dany jest trójkąt $ABC$ o bokach długości $6$, $7$ oraz $8$.\n\nOblicz cosinus największego kąta tego trójkąta. Zapisz obliczenia.",
      ["1/4"],
      ["Największy kąt leży naprzeciw boku $8$: $8^2 = 6^2 + 7^2 - 2 \\cdot 6 \\cdot 7 \\cos\\gamma$.", "$\\cos\\gamma = \\frac{21}{84} = \\frac{1}{4}$."],
      { answerLabel: "\\cos\\gamma =" },
    ),
  ],
  [
    "22",
    closed(
      "22",
      `W trójkącie $ABC$ bok $AB$ ma długość $4$, a bok $BC$ ma długość $4{,}6$. Dwusieczna kąta $ABC$ przecina bok $AC$ w punkcie $D$ takim, że $|AD| = 3{,}2$ (zobacz rysunek).\n\n${FINISH}\n\nOdcinek $CD$ ma długość`,
      ["$\\frac{64}{23}$", "$\\frac{16}{5}$", "$\\frac{23}{4}$", "$\\frac{92}{25}$"],
      "D",
      "Twierdzenie o dwusiecznej: $\\frac{|AD|}{|DC|} = \\frac{|AB|}{|BC|}$, więc $|DC| = \\frac{3{,}2 \\cdot 4{,}6}{4} = 3{,}68 = \\frac{92}{25}$.",
      { figure: F22 },
    ),
  ],
  [
    "23",
    open(
      "23",
      "Rodzinna firma stolarska produkuje małe wiatraki ogrodowe. Na podstawie analizy rzeczywistych wpływów i wydatków stwierdzono, że:\n• przychód $P$ (w złotych) z tygodniowej sprzedaży $x$ wiatraków można opisać funkcją $P(x) = 251x$\n• koszt $K$ (w złotych) produkcji $x$ wiatraków w ciągu jednego tygodnia można określić funkcją $K(x) = x^2 + 21x + 170$.\n\nTygodniowo w zakładzie można wyprodukować co najwyżej $150$ wiatraków.\n\nOblicz, ile tygodniowo wiatraków należy sprzedać, aby zysk zakładu w ciągu jednego tygodnia był największy. Oblicz ten największy zysk. Zapisz obliczenia.\n\nWskazówka: przyjmij, że zysk jest różnicą przychodu i kosztów.\n\n(W aplikacji wpisz liczbę wiatraków i największy zysk, oddzielone średnikiem.)",
      ["115; 13055"],
      [
        "Zysk $Z(x) = P(x) - K(x)$.",
        "$Z(x) = -x^2 + 230x - 170$.",
        "Dziedzina $x \\in [0, 150]$ (liczby całkowite), wierzchołek $p = 115$ należy do dziedziny.",
        "Największy zysk $Z(115) = 13\\,055$ zł przy sprzedaży $115$ wiatraków.",
      ],
      { answerLabel: "x;\\ Z =" },
    ),
  ],
  [
    "24.1",
    closed("24.1", `${T24}\n\n${FINISH}\n\nŚrednia miesięczna płaca brutto w firmie $\\mathcal{F}$ jest równa`, ["$4\\,593{,}75$ zł", "$4\\,800{,}00$ zł", "$5\\,360{,}00$ zł", "$2\\,399{,}33$ zł"], "A", "$\\frac{75 \\cdot 4000 + 50 \\cdot 4800 + 20 \\cdot 5000 + 10 \\cdot 6000 + 5 \\cdot 7000}{160} = \\frac{735\\,000}{160} = 4593{,}75$ zł.", { figure: F24 }),
  ],
  ["24.2", closed("24.2", `${T24}\n\n${FINISH}\n\nMediana miesięcznej płacy pracowników firmy $\\mathcal{F}$ jest równa`, ["$4\\,000$ zł", "$4\\,800$ zł", "$5\\,000$ zł", "$5\\,500$ zł"], "B", "$80.$ i $81.$ płaca w uporządkowanym zestawie (narastająco $75$, $125$, …) to $4800$ zł.", { figure: F24 })],
  [
    "24.3",
    closed(
      "24.3",
      `${T24}\n\n${FINISH}\n\nLiczba pracowników firmy $\\mathcal{F}$, których miesięczna płaca brutto nie przewyższa $5\\,000$ zł, stanowi (w zaokrągleniu do $1\\%$)`,
      ["$91\\%$ liczby wszystkich pracowników tej firmy.", "$78\\%$ liczby wszystkich pracowników tej firmy.", "$53\\%$ liczby wszystkich pracowników tej firmy.", "$22\\%$ liczby wszystkich pracowników tej firmy."],
      "A",
      "$75 + 50 + 20 = 145$ pracowników, $\\frac{145}{160} \\approx 0{,}906$ – około $91\\%$.",
      { figure: F24 },
    ),
  ],
  [
    "25",
    open(
      "25",
      "Każda z krawędzi podstawy trójkątnej ostrosłupa ma długość $10\\sqrt{3}$, a każda jego krawędź boczna ma długość $15$.\n\nOblicz wysokość tego ostrosłupa. Zapisz obliczenia.",
      ["5√5"],
      [
        "Spodek wysokości to środek okręgu opisanego na podstawie: $R = \\frac{10\\sqrt{3}}{\\sqrt{3}} = 10$.",
        "Twierdzenie Pitagorasa: $H^2 + 10^2 = 15^2$.",
        "$H = \\sqrt{125} = 5\\sqrt{5}$.",
      ],
      { answerLabel: "H =" },
    ),
  ],
  [
    "26",
    open(
      "26",
      "Wykaż, że dla każdej liczby naturalnej $n$ liczba $10n^2 + 30n + 8$ przy dzieleniu przez $5$ daje resztę $3$.",
      [],
      ["$10n^2 + 30n + 8 = 5(2n^2 + 6n + 1) + 3$.", "$2n^2 + 6n + 1$ jest liczbą całkowitą, więc reszta z dzielenia przez $5$ jest równa $3$."],
      { format: "proof" },
    ),
  ],
];

export const CKE_2022_WRZESIEN_DIAGNOSTYCZNA: ExamSheet = {
  id: "cke-2022-wrzesien-diagnostyczna",
  kind: "cke",
  series: "diagnostyczna",
  year: 2022,
  session: "wrzesień",
  formula: "2023",
  title: "Arkusz diagnostyczny wrzesień 2022",
  subtitle: "Arkusz diagnostyczny CKE · poziom podstawowy",
  level: "podstawowy",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/diagnostyczne/matematyka/MMAP-P0-100-2209.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/diagnostyczne/matematyka/MMAP-P0-100-200-300-400-660-700-Q00-2209-zasady.pdf",
  },
};

export const TOPICS_2022_WRZESIEN_DIAGNOSTYCZNA: Record<string, string> = {
  "1": "potegi-i-pierwiastki", "2": "logarytmy", "3": "kombinatoryka", "4": "rownania-wymierne", "5": "wzory-skroconego-mnozenia",
  "6": "rownania-wymierne", "7": "rownania-wymierne", "8": "wartosc-bezwzgledna", "9": "uklady-rownan", "10.1": "wykres-funkcji",
  "10.2": "wykres-funkcji", "10.3": "wykres-funkcji", "11": "rownanie-okregu", "12.1": "funkcja-liniowa", "12.2": "funkcja-liniowa",
  "13.1": "funkcja-kwadratowa", "13.2": "funkcja-kwadratowa", "14.1": "ciagi", "14.2": "ciagi", "15": "funkcja-liniowa",
  "16.1": "ciagi", "16.2": "ciagi", "16.3": "ciagi", "17": "punkty-i-proste", "18": "trygonometria", "19": "prawdopodobienstwo",
  "20": "okrag-i-kolo", "21": "twierdzenie-cosinusow", "22": "trojkaty-i-czworokaty", "23": "optymalizacja", "24.1": "statystyka",
  "24.2": "statystyka", "24.3": "statystyka", "25": "geometria-przestrzenna", "26": "wzory-skroconego-mnozenia",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2022_WRZESIEN_DIAGNOSTYCZNA: Record<string, CkeHelp> = {
  [id("1")]: h(["$2^{-1} = \\frac{1}{2}$ – policz najpierw nawias.", "Potęga $-2$: odwróć ułamek i podnieś do kwadratu."], "Wykładnik ujemny to odwrotność, nie liczba ujemna."),
  [id("2")]: h(["$\\log_5 5 = 1$, a $625 = 5^4$.", "Policz każdy składnik osobno: $2 \\cdot 1 + 1 - \\frac{1}{2} \\cdot 4$."]),
  [id("3")]: h(["Na jakie dwie cyfry kończy się liczba podzielna przez $25$?", "Nieparzyste końcówki: $25$ i $75$; pierwsza cyfra – bez zera, druga – dowolna."]),
  [id("4")]: h(["Sprowadź do wspólnego mianownika $x - 1$.", "$5 = \\frac{5(x - 1)}{x - 1}$ – uważaj na znak przy odejmowaniu."], "Odejmujesz całe $5(x - 1) = 5x - 5$, więc $+5$ w liczniku."),
  [id("6")]: h(["Pogrupuj wyrazy: pierwsze dwa i ostatnie dwa.", "$3x^2(x - 2) - 27(x - 2)$ – wyłącz $(x - 2)$."]),
  [id("7")]: h(["Najpierw dziedzina: mianownik $x^2 - 1 \\ne 0$.", "Rozwiązania licznika, które należą do dziedziny."], "$x = 1$ i $x = -1$ zerują też mianownik – nie są rozwiązaniami."),
  [id("8")]: h(["Odczytaj z osi zbiór: dwie półproste z pełnymi końcami.", "$|x - a| \\ge r$ to punkty odległe od $a$ o co najmniej $r$ – gdzie jest środek luki?"]),
  [id("9")]: h(["Zapisz liczby banknotów przez $x$: $100$-złotowych jest $2x$.", "Wartość banknotów $100$-złotowych to $100 \\cdot 2x$, a $y$ jest o $2$ mniejsze od $x$."], "„O $2$ mniej niż $50$-złotowych” to $y = x - 2$, a nie $x = y - 2$."),
  [id("10.1")]: h(["Zbiór wartości – patrz na oś $Oy$: najniższy i najwyższy punkt wykresu.", "Sprawdź, czy skrajne wartości są osiągane (pełne punkty)."]),
  [id("10.2")]: h(["Odczytaj wartości na odcinku od $(-3, -2)$ do $(-2, 1)$.", "Policz punkty wspólne wykresu z osią $Ox$ – pusta kropka się nie liczy."]),
  [id("10.3")]: h(["Ogranicz się do części wykresu nad przedziałem $[-4, 0]$.", "Znajdź tam najniżej położony punkt."]),
  [id("11")]: h(["Odczytaj środek okręgu z równania $(x - a)^2 + (y - b)^2 = r^2$.", "Odległość punktów: $\\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$."], "Środek to $(3, -1)$, nie $(-3, 1)$."),
  [id("12.1")]: h(["Głębokość rośnie razem z $x$ – największa przy drugim brzegu.", "Podstaw $x = 25$ do drugiego wzoru."]),
  [id("12.2")]: h(["Dla $x = 0$ głębokość to $1{,}2$ m – stąd $b$.", "Dla $x = 15$ oba wzory muszą dać tę samą głębokość."]),
  [id("13.1")]: h(["Porównaj z postacią kanoniczną $a(x - p)^2 + q$.", "Wierzchołek to $(p, q)$ – uważaj na znak przy $p$."], "$(x - 1)^2$ oznacza $p = 1$, a nie $-1$."),
  [id("13.2")]: h(["Ramiona w górę czy w dół? Sprawdź znak przy nawiasie.", "Zbiór wartości kończy się w wierzchołku – czy $2$ należy do zbioru?"]),
  [id("14.1")]: h(["Podstaw $n = 50$.", "$21 = 3 \\cdot 7$ – skróć $7$."]),
  [id("14.2")]: h(["Policz iloraz $\\frac{a_{n+1}}{a_n}$.", "$a_1 = \\frac{7}{21}$, $a_2 = \\frac{49}{21}$, $a_3 = \\frac{343}{21}$ – dodaj."]),
  [id("15")]: h(["Punkt $A$ leży na prostej – jego współrzędne spełniają równanie.", "$3 = 3 \\cdot (-1) + b$."]),
  [id("16.2")]: h(["Rozwiąż nierówność $3n - 1 > 25$.", "$n$ jest liczbą naturalną – weź najmniejszą większą od wyniku."]),
  [id("16.3")]: h(["Ciąg arytmetyczny: $a_1 = 2$, $r = 3$.", "$S_n = \\frac{a_1 + a_n}{2} \\cdot n = 57$ – albo sprawdź odpowiedzi."]),
  [id("17")]: h(["Zapisz prostą $l$ w postaci $y = ax + b$.", "Porównaj współczynniki kierunkowe – jaki jest ich iloczyn?"]),
  [id("18")]: h(["Wymnóż nawiasy – wzór skróconego mnożenia.", "$1 - \\cos^2 20° = \\sin^2 20°$ (jedynka trygonometryczna)."]),
  [id("19")]: h(["Na $4$ kule białe przypada $5$ czerwonych – ile wszystkich w takiej „porcji”?", "Prawdopodobieństwo = białe / wszystkie."], "Stosunek $4 : 5$ to nie prawdopodobieństwo $\\frac{4}{5}$ – dzielisz przez wszystkie kule."),
  [id("20")]: h(["$|OA| = |OB| = |OC|$ – trójkąty $AOB$ i $BOC$ są równoramienne.", "Kąt wpisany $ACB$ jest połową kąta środkowego $AOB$."]),
  [id("21")]: h(["Największy kąt leży naprzeciw najdłuższego boku.", "Twierdzenie cosinusów: $8^2 = 6^2 + 7^2 - 2 \\cdot 6 \\cdot 7 \\cos\\gamma$."]),
  [id("22")]: h(["Twierdzenie o dwusiecznej: $\\frac{|AD|}{|DC|} = \\frac{|AB|}{|BC|}$.", "Wylicz $|DC|$ z proporcji."]),
  [id("23")]: h(["Zysk to przychód minus koszt: $Z(x) = 251x - (x^2 + 21x + 170)$.", "Funkcja kwadratowa o ramionach w dół – sprawdź, czy wierzchołek mieści się w dziedzinie $[0, 150]$."]),
  [id("24.1")]: h(["Średnia ważona: każdą płacę pomnóż przez liczbę pracowników.", "Podziel sumę przez $160$."], "Średnia z pięciu kwot na osi to nie średnia płaca – liczba pracowników się liczy."),
  [id("24.2")]: h(["Mediana ze $160$ płac to średnia $80.$ i $81.$ płacy w kolejności.", "Licz narastająco: $75$, $125$, …"]),
  [id("24.3")]: h(["„Nie przewyższa $5000$ zł” – płace $4000$, $4800$ i $5000$.", "Podziel liczbę tych pracowników przez $160$."]),
  [id("25")]: h(["W ostrosłupie o równych krawędziach bocznych spodek wysokości to środek okręgu opisanego na podstawie.", "Promień okręgu opisanego na trójkącie równobocznym: $R = \\frac{a\\sqrt{3}}{3}$."]),
};
