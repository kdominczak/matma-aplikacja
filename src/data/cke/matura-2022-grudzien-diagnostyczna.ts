import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import { sample } from "@/lib/plot";
import type { ChoiceQuestion, ExamSheet, ExamTask } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Test diagnostyczny CKE z matematyki, poziom podstawowy, grudzień 2022 (formuła 2023, 46 pkt, 180 min) – arkusz
// MMAP-P0-100-2212. Treść przepisana z PDF CKE, klucz i schematy punktowania z „Zasad oceniania” – każdy próg
// schematu to kolejny krok za 1 pkt. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: w zad. 7.2 do sprawdzenia wpisuje się współczynnik a postaci kanonicznej, w zad. 20 –
// oba wymiary, w zad. 33 – numery donic; rysunki odtworzone z danych zadania (kąpielisko – uproszczony szkic).

const LABEL = "CKE · arkusz diagnostyczny grudzień 2022";
const TF_PROMPT = "Oceń prawdziwość poniższych stwierdzeń. Wybierz P, jeśli stwierdzenie jest prawdziwe, albo F – jeśli jest fałszywe.";
const TF_OPTIONS: [string, string, string, string] = ["1. P · 2. P", "1. P · 2. F", "1. F · 2. P", "1. F · 2. F"];
const FINISH = "Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.";
const id = (n: string) => `cke-2022-grudzien-diagnostyczna-${n}`;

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
const arc = (from: number, to: number, r = 1, c: Point = [0, 0], steps = 36): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => onCircle(from + ((to - from) * i) / steps, r, c));

// ── Rysunki ──

// 7: f(x) = 3(x − 5)² − 3
const F7: Plot = {
  x: [-7.5, 7.5],
  y: [-7.5, 7.5],
  lines: [sample((x) => 3 * (x - 5) ** 2 - 3, 3.5, 6.5, 60)],
  labels: [label([1.2, 2], "y = f(x)", "start")],
};

// 10: pary prostych o współczynnikach 1 i −1
const pair = (b1: number, b2: number): Plot => ({
  x: [-4.5, 4.5],
  y: [-4.5, 4.5],
  lines: [
    [
      [-3.5, -3.5 + b1],
      [3.5, 3.5 + b1],
    ],
    [
      [-3.5, 3.5 + b2],
      [3.5, -3.5 + b2],
    ],
  ],
});

// 19: okrąg o środku O, kąty AOC = 130°, BOA = 110° (BOC = 120°)
const A19 = onCircle(220);
const B19 = onCircle(330);
const C19 = onCircle(90);
const F19: Plot = {
  axes: false,
  x: [-1.3, 1.3],
  y: [-1.2, 1.25],
  lines: [arc(0, 360, 1, [0, 0], 96), [A19, B19, C19, A19], [A19, [0, 0], B19], [[0, 0], C19]],
  fills: [[A19, B19, C19]],
  labels: [
    label([A19[0] - 0.05, A19[1] - 0.12], "A", "end"),
    label([B19[0] + 0.05, B19[1] - 0.12], "B", "start"),
    label([C19[0], C19[1] + 0.07], "C"),
    label([0.06, 0.05], "O", "start"),
    label([-0.08, 0.15], "130°", "end"),
    label([0.05, -0.22], "110°"),
  ],
};

// 20: kąpielisko – prostokąt przy brzegu, trzy boki z liny
const F20: Plot = {
  axes: false,
  x: [-1.5, 11.5],
  y: [-2, 6.5],
  lines: [
    [
      [-1.2, 0],
      [11.2, 0],
    ],
  ],
  guides: [
    [
      [2, 0],
      [2, 4],
      [8, 4],
      [8, 0],
    ],
  ],
  labels: [label([1.7, 2], "a", "end"), label([5, 4.3], "b"), label([5, 1.8], "kąpielisko"), label([5, -1], "plaża"), label([9.6, 2.6], "woda", "start")],
};

// 21: kwadrat ABCD o boku 8 i koło o środku A i promieniu 8
const F21: Plot = {
  axes: false,
  x: [-9, 9.5],
  y: [-9, 9.5],
  lines: [
    arc(0, 360, 8, [0, 0], 96),
    [
      [0, 0],
      [8, 0],
      [8, 8],
      [0, 8],
      [0, 0],
    ],
  ],
  fills: [[[0, 0], ...arc(0, 90, 8)]],
  guides: [[[0, 0], onCircle(45, 8)]],
  labels: [label([-0.4, -0.9], "A", "end"), label([8.3, -0.9], "B", "start"), label([8.3, 8.4], "C", "start"), label([-0.3, 8.4], "D", "end"), label([4, -1], "8"), label([2.4, 3.6], "8", "end")],
};

// 22: |AD| = 4, |OD| = |BC| = 6, kąty ODA i BCO proste
const AO = Math.sqrt(52);
const OBdir: Point = [9 / Math.sqrt(117), -6 / Math.sqrt(117)];
const D22: Point = [-6 * OBdir[0], -6 * OBdir[1]];
const F22: Plot = {
  axes: false,
  x: [-8.2, 10.2],
  y: [-6.8, 4.3],
  lines: [
    [[-AO, 0], [9, 0], [9, -6], D22, [-AO, 0]],
  ],
  labels: [
    label([-AO - 0.2, -0.5], "A", "end"),
    label([9.3, -6.2], "B", "start"),
    label([9.3, 0.2], "C", "start"),
    label([D22[0], D22[1] + 0.35], "D"),
    label([0, 0.35], "O"),
    label([-6.5, 2], "4", "end"),
    label([-2.2, 2.2], "6", "start"),
    label([9.4, -3], "6", "start"),
  ],
};

// 23: równoległobok ABCD (|AC| = 16, |BD| = 12 w skali ½) i romb EFGH o bokach równoległych do przekątnych
const P23 = { A: [0, 0] as Point, B: [4.1, 0] as Point, C: [5.8, 5.5] as Point, D: [1.7, 5.5] as Point };
const t23 = 4 / 7;
const F23p: Point = [P23.B[0] * t23, 0];
const G23: Point = [P23.B[0] + (1 - t23) * (P23.C[0] - P23.B[0]), (1 - t23) * P23.C[1]];
const H23: Point = [P23.C[0] - F23p[0], P23.C[1]];
const E23: Point = [P23.C[0] - G23[0], P23.C[1] - G23[1]];
const F23: Plot = {
  axes: false,
  x: [-0.6, 6.4],
  y: [-0.6, 6.1],
  lines: [[P23.A, P23.B, P23.C, P23.D, P23.A], [E23, F23p, G23, H23, E23]],
  fills: [[E23, F23p, G23, H23]],
  guides: [[P23.A, P23.C], [P23.B, P23.D]],
  labels: [
    label([-0.1, -0.35], "A", "end"),
    label([4.2, -0.35], "B", "start"),
    label([5.9, 5.6], "C", "start"),
    label([1.6, 5.6], "D", "end"),
    label([E23[0] - 0.1, E23[1]], "E", "end"),
    label([F23p[0], -0.4], "F"),
    label([G23[0] + 0.1, G23[1]], "G", "start"),
    label([H23[0], 5.75], "H"),
    label([3.1, 2.75], "O", "start"),
  ],
};

// 25: sześciokąt foremny o boku 2, trójkąt ABE
const S3 = Math.sqrt(3);
const HX = { A: [0, 0] as Point, B: [2, 0] as Point, C: [3, S3] as Point, D: [2, 2 * S3] as Point, E: [0, 2 * S3] as Point, F: [-1, S3] as Point };
const F25: Plot = {
  axes: false,
  x: [-1.6, 3.6],
  y: [-0.6, 4.1],
  lines: [[HX.A, HX.B, HX.C, HX.D, HX.E, HX.F, HX.A], [HX.E, HX.B]],
  fills: [[HX.A, HX.B, HX.E]],
  labels: [
    label([0, -0.35], "A"),
    label([2, -0.35], "B"),
    label([3.15, S3], "C", "start"),
    label([2, 2 * S3 + 0.15], "D"),
    label([0, 2 * S3 + 0.15], "E"),
    label([-1.15, S3], "F", "end"),
  ],
};

// 26: trapez ABCD, AB ∥ CD, |AB| : |CD| = 3, wysokość 12, O – przecięcie przekątnych
const T26 = { A: [0, 0] as Point, B: [6, 0] as Point, C: [5.4, 4] as Point, D: [3.4, 4] as Point };
const F26: Plot = {
  axes: false,
  x: [-0.6, 7.4],
  y: [-0.6, 4.6],
  lines: [
    [T26.A, T26.B, T26.C, T26.D, T26.A],
    [
      [6.6, 0],
      [6.6, 4],
    ],
  ],
  guides: [[T26.A, T26.C], [T26.B, T26.D]],
  labels: [
    label([-0.1, -0.35], "A", "end"),
    label([6.1, -0.35], "B", "start"),
    label([5.5, 4.15], "C", "start"),
    label([3.3, 4.15], "D", "end"),
    label([4.4, 3.4], "O"),
    label([6.75, 2], "12", "start"),
  ],
};

// 30: sześcian ABCDEFGH o krawędzi 9 i ostrosłup ABCDW (W – środek ściany EFGH)
const Q = { A: [0, 0] as Point, B: [3, 0] as Point, C: [4.2, 1.2] as Point, D: [1.2, 1.2] as Point };
const up = (p: Point): Point => [p[0], p[1] + 3];
const W30: Point = [2.1, 3.6];
const F30: Plot = {
  axes: false,
  x: [-0.6, 5],
  y: [-0.6, 4.7],
  lines: [[Q.A, Q.B, up(Q.B), up(Q.A), Q.A], [Q.B, Q.C, up(Q.C), up(Q.B)], [up(Q.A), up(Q.D), up(Q.C)], [Q.A, W30, Q.B], [W30, Q.C]],
  guides: [[Q.A, Q.D, Q.C], [Q.D, up(Q.D)], [Q.D, W30], [up(Q.A), up(Q.C)], [up(Q.B), up(Q.D)]],
  fills: [[Q.A, Q.B, Q.C, Q.D]],
  labels: [
    label([-0.1, -0.35], "A", "end"),
    label([3.1, -0.35], "B", "start"),
    label([4.3, 1.2], "C", "start"),
    label([1.1, 1.35], "D", "end"),
    label([-0.1, 3], "E", "end"),
    label([3.1, 2.85], "F", "start"),
    label([4.3, 4.3], "G", "start"),
    label([1.1, 4.35], "H", "end"),
    label([2.1, 3.85], "W"),
    label([4.4, 2.7], "9", "start"),
  ],
};

const T7 =
  "W kartezjańskim układzie współrzędnych $(x, y)$ przedstawiono fragment wykresu funkcji kwadratowej $f(x) = ax^2 + bx + c$. Wierzchołek paraboli, która jest wykresem funkcji $f$, ma współrzędne $(5, -3)$. Jeden z punktów przecięcia paraboli z osią $Ox$ układu współrzędnych ma współrzędne $(4, 0)$.";
const T25 = "Dany jest sześciokąt foremny $ABCDEF$ o polu równym $6\\sqrt{3}$ (zobacz rysunek).";
const T30 =
  "Dany jest sześcian $ABCDEFGH$ o krawędzi długości $9$. Wierzchołki podstawy $ABCD$ sześcianu połączono odcinkami z punktem $W$, który jest punktem przecięcia przekątnych podstawy $EFGH$. Otrzymano w ten sposób ostrosłup prawidłowy czworokątny $ABCDW$ (zobacz rysunek).";

const TASKS: [string, ExamTask][] = [
  [
    "1",
    closed(
      "1",
      `${FINISH}\n\nLiczba $\\left(5 \\cdot 5^{\\frac{1}{2}}\\right)^{\\frac{1}{3}}$ jest równa`,
      ["$\\sqrt[6]{5}$", "$\\sqrt[3]{25}$", "$\\sqrt{5}$", "$\\sqrt[3]{5}$"],
      "C",
      "$5 \\cdot 5^{\\frac{1}{2}} = 5^{\\frac{3}{2}}$, a $\\left(5^{\\frac{3}{2}}\\right)^{\\frac{1}{3}} = 5^{\\frac{1}{2}} = \\sqrt{5}$.",
    ),
  ],
  [
    "2",
    closed(
      "2",
      `Pan Nowak kupił obligacje Skarbu Państwa za $40\\,000$ zł oprocentowane $7\\%$ w skali roku. Odsetki są naliczane i kapitalizowane co rok.\n\n${FINISH}\n\nWartość obligacji kupionych przez pana Nowaka będzie po dwóch latach równa`,
      ["$40\\,000 \\cdot (1{,}07)^2$ zł", "$40\\,000 \\cdot (1{,}7)^2$ zł", "$40\\,000 \\cdot 1{,}14$ zł", "$40\\,000 \\cdot 1{,}49$ zł"],
      "A",
      "Co rok kapitał rośnie $1{,}07$ razy – po dwóch latach $40\\,000 \\cdot 1{,}07^2$.",
    ),
  ],
  [
    "3",
    closed(
      "3",
      `Właściciel sklepu kupił w hurtowni $50$ par identycznych spodni po $x$ zł za parę i $40$ identycznych marynarek po $y$ zł za sztukę. Za zakupy w hurtowni zapłacił $8000$ zł. Po doliczeniu marży $50\\%$ na każdą parę spodni i $20\\%$ na każdą marynarkę ceny detaliczne spodni i marynarki były jednakowe.\n\n${FINISH}\n\nCenę pary spodni $x$ oraz cenę marynarki $y$, jakie trzeba zapłacić w hurtowni, można obliczyć z układu równań`,
      [
        "$\\begin{cases} x + y = 8000 \\\\ 0{,}5x = 0{,}2y \\end{cases}$",
        "$\\begin{cases} 50x + 40y = 8000 \\\\ 0{,}5x = 0{,}2y \\end{cases}$",
        "$\\begin{cases} 50x + 40y = 8000 \\\\ 1{,}5x = 1{,}2y \\end{cases}$",
        "$\\begin{cases} x + y = 8000 \\\\ 1{,}5x = 1{,}2y \\end{cases}$",
      ],
      "C",
      "Koszt zakupów: $50x + 40y = 8000$; ceny po marży: $1{,}5x$ i $1{,}2y$ są równe.",
    ),
  ],
  [
    "4",
    closed(
      "4",
      `Liczby rzeczywiste $x$ i $y$ są dodatnie oraz $x \\ne y$.\n\n${FINISH}\n\nWyrażenie $\\frac{1}{x - y} + \\frac{1}{x + y}$ można przekształcić do postaci`,
      ["$\\frac{2}{x - y}$", "$\\frac{2}{x^2 - y^2}$", "$\\frac{2x}{x^2 - y^2}$", "$\\frac{-2xy}{x + y}$"],
      "C",
      "Wspólny mianownik $(x - y)(x + y) = x^2 - y^2$, licznik $x + y + x - y = 2x$.",
    ),
  ],
  [
    "5",
    closed(
      "5",
      `${FINISH}\n\nWszystkich różnych liczb naturalnych czterocyfrowych, w których zapisie dziesiętnym wszystkie cyfry są różne, jest`,
      ["$9 \\cdot 8 \\cdot 7 \\cdot 6$", "$9 \\cdot 9 \\cdot 8 \\cdot 7$", "$10 \\cdot 9 \\cdot 8 \\cdot 7$", "$9 \\cdot 10 \\cdot 10 \\cdot 10$"],
      "B",
      "Pierwsza cyfra – $9$ możliwości (bez zera), druga – $9$ (już z zerem, bez pierwszej), dalej $8$ i $7$.",
    ),
  ],
  [
    "6",
    closed(
      "6",
      `Funkcja $f$ jest określona wzorem $f(x) = -\\log x$ dla wszystkich liczb rzeczywistych dodatnich $x$.\n\n${FINISH}\n\nWartość funkcji $f$ dla argumentu $x = \\sqrt{10}$ jest równa`,
      ["$2$", "$\\left(-\\frac{1}{2}\\right)$", "$\\frac{1}{2}$", "$(-2)$"],
      "B",
      "$\\log\\sqrt{10} = \\log 10^{\\frac{1}{2}} = \\frac{1}{2}$, więc $f(\\sqrt{10}) = -\\frac{1}{2}$.",
    ),
  ],
  ["7.1", open("7.1", `${T7}\n\nZapisz zbiór wszystkich wartości funkcji $f$.`, ["[-3, +∞)"], ["Wierzchołek $(5, -3)$, ramiona w górę: zbiór wartości $[-3, +\\infty)$."], { answerLabel: "ZW =", figure: F7 })],
  [
    "7.2",
    open(
      "7.2",
      `${T7}\n\nWyznacz wzór funkcji kwadratowej $f$ w postaci kanonicznej. Zapisz obliczenia.\n\n(W aplikacji wpisz współczynnik $a$ tej postaci.)`,
      ["3"],
      ["Postać kanoniczna z wierzchołkiem: $f(x) = a(x - 5)^2 - 3$.", "$f(4) = a - 3 = 0$, więc $a = 3$: $f(x) = 3(x - 5)^2 - 3$."],
      { answerLabel: "a =", figure: F7 },
    ),
  ],
  [
    "8",
    closed(
      "8",
      `Dana jest nierówność kwadratowa\n\n$$(3x - 9)(x + k) < 0$$\n\nz niewiadomą $x$ i parametrem $k \\in \\mathbb{R}$. Rozwiązaniem tej nierówności jest przedział $(-2, 3)$.\n\n${FINISH}\n\nLiczba $k$ jest równa`,
      ["$(-2)$", "$2$", "$(-3)$", "$3$"],
      "B",
      "Końce przedziału to pierwiastki: $3$ i $-k$, więc $-k = -2$, czyli $k = 2$.",
    ),
  ],
  [
    "9",
    choice("9", 1, {
      prompt:
        "Dana jest funkcja kwadratowa $f(x) = ax^2 + bx + c$, gdzie $a$, $b$ i $c$ są liczbami rzeczywistymi takimi, że $a \\ne 0$ oraz $c < 0$. Funkcja $f$ nie ma miejsc zerowych.\n\nDokończ zdanie tak, aby było prawdziwe. Wybierz odpowiedź A albo B oraz jej uzasadnienie 1., 2. albo 3.\n\nWykres funkcji $f$ leży w całości …, ponieważ …",
      options: [
        { key: "A", text: "nad osią $Ox$," },
        { key: "B", text: "pod osią $Ox$," },
        { key: "1", text: "$a < 0$ i $b^2 - 4ac < 0$." },
        { key: "2", text: "$a > 0$ i $b^2 - 4ac < 0$." },
        { key: "3", text: "$a < 0$ i $b^2 - 4ac = 0$." },
      ],
      blanks: [
        { label: "Wykres leży w całości", answer: ["B"], keys: ["A", "B"] },
        { label: "ponieważ", answer: ["1"], keys: ["1", "2", "3"] },
      ],
      allOrNothing: true,
      explanation: "$f(0) = c < 0$ i brak miejsc zerowych ($\\Delta < 0$) – cały wykres jest pod osią, więc ramiona w dół: $a < 0$.",
    }),
  ],
  [
    "10",
    choice("10", 1, {
      prompt: "Dany jest układ równań\n\n$$\\begin{cases} y = x - 1 \\\\ y = -x + 1 \\end{cases}$$\n\nNa którym z rysunków A–D przedstawiona jest interpretacja geometryczna tego układu równań? Wybierz właściwą odpowiedź spośród podanych.",
      options: [
        { key: "A", figure: pair(-1, 1) },
        { key: "B", figure: pair(-1, -1) },
        { key: "C", figure: pair(1, -1) },
        { key: "D", figure: pair(1, 1) },
      ],
      blanks: [{ label: "Rysunek", answer: ["A"] }],
      explanation: "Prosta $y = x - 1$ przecina oś $Oy$ w $-1$, a $y = -x + 1$ – w $1$; obie przechodzą przez $(1, 0)$ – rysunek A.",
    }),
  ],
  [
    "11",
    closed(
      "11",
      `Dany jest wielomian $W$ określony wzorem $W(x) = x^3 - 2x^2 - 3x + 6$ dla każdej liczby rzeczywistej $x$.\n\n${FINISH}\n\nWielomian $W$ przy rozkładzie na czynniki ma postać`,
      ["$W(x) = (x + 2)(x^2 - 3)$", "$W(x) = (x - 2)(x^2 - 3)$", "$W(x) = (x + 2)(x^2 + 3)$", "$W(x) = (x - 2)(x^2 + 3)$"],
      "B",
      "Grupowanie: $x^2(x - 2) - 3(x - 2) = (x - 2)(x^2 - 3)$.",
    ),
  ],
  [
    "12",
    closed(
      "12",
      `${FINISH}\n\nRównanie $\\frac{(4 - x)(2x - 3)}{(3x - 5)(3 - 2x)} = 0$ w zbiorze liczb rzeczywistych ma dokładnie`,
      ["jedno rozwiązanie.", "dwa rozwiązania.", "trzy rozwiązania.", "cztery rozwiązania."],
      "A",
      "Licznik zeruje się dla $x = 4$ i $x = \\frac{3}{2}$, ale $\\frac{3}{2}$ zeruje też mianownik – zostaje tylko $x = 4$.",
    ),
  ],
  [
    "13",
    closed(
      "13",
      `Dana jest nierówność\n\n$$2 - \\frac{x}{2} \\ge \\frac{x}{3} - 3$$\n\n${FINISH}\n\nNajwiększą liczbą całkowitą, która spełnia tę nierówność, jest`,
      ["$6$", "$5$", "$7$", "$(-6)$"],
      "A",
      "Po pomnożeniu przez $6$: $12 - 3x \\ge 2x - 18$, czyli $x \\le 6$.",
    ),
  ],
  [
    "14",
    open(
      "14",
      "Wykaż, że dla każdej liczby naturalnej $n$ liczba $5n^2 + 15n$ jest podzielna przez $10$.",
      [],
      [
        "$5n^2 + 15n = 5n(n + 3)$.",
        "Jeśli $n = 2k$, to $5n(n + 3) = 10k(2k + 3)$; jeśli $n = 2k + 1$, to $n + 3 = 2(k + 2)$ i $5n(n + 3) = 10(2k + 1)(k + 2)$ – w obu przypadkach liczba dzieli się przez $10$.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "15",
    truefalse(
      "15",
      "Dany jest ciąg $(a_n)$ określony wzorem $a_n = 2n^2 + n$ dla każdej liczby naturalnej $n \\ge 1$.",
      "Ciąg $(a_n)$ jest malejący.",
      "Ósmy wyraz ciągu $(a_n)$ jest równy $136$.",
      "C",
      "$a_1 = 3$, $a_2 = 10$ – ciąg rośnie (F); $a_8 = 2 \\cdot 64 + 8 = 136$ (P).",
    ),
  ],
  [
    "16",
    closed(
      "16",
      `Pięciowyrazowy ciąg $\\left(-3, \\frac{1}{2}, x, y, 11\\right)$ jest arytmetyczny.\n\n${FINISH}\n\nLiczby $x$ oraz $y$ są równe`,
      ["$x = 4$ oraz $y = \\frac{15}{2}$.", "$x = \\frac{15}{2}$ oraz $y = 4$.", "$x = -4$ oraz $y = \\frac{15}{2}$.", "$x = -\\frac{15}{2}$ oraz $y = 4$."],
      "A",
      "$r = \\frac{1}{2} - (-3) = \\frac{7}{2}$: $x = 4$, $y = \\frac{15}{2}$ (i dalej $11$).",
    ),
  ],
  [
    "17",
    choice("17", 2, {
      prompt:
        "Dany jest ciąg geometryczny $(a_n)$, określony dla każdej liczby naturalnej $n \\ge 1$. W tym ciągu $a_1 = -5$, $a_2 = 15$, $a_3 = -45$.\n\nDokończ zdanie. Zaznacz **dwie** odpowiedzi tak, aby dla każdej z nich dokończenie poniższego zdania było prawdziwe.\n\nWzór ogólny ciągu $(a_n)$ ma postać …",
      options: [
        { key: "A", text: "$a_n = -5 \\cdot (-3)^{n - 1}$" },
        { key: "B", text: "$a_n = -5 \\cdot (-3)^n$" },
        { key: "C", text: "$a_n = -5 \\cdot 3^{n - 1}$" },
        { key: "D", text: "$a_n = -5 \\cdot \\frac{(-3)^n}{3}$" },
        { key: "E", text: "$a_n = 5 \\cdot \\frac{(-3)^n}{3}$" },
        { key: "F", text: "$a_n = 5 \\cdot (-3)^n \\cdot 3$" },
      ],
      blanks: [{ label: "Wzory", answer: ["A", "E"] }],
      explanation: "$q = -3$, więc $a_n = -5 \\cdot (-3)^{n - 1}$ (A). Ponieważ $(-3)^{n - 1} = \\frac{(-3)^n}{-3}$, to samo daje $5 \\cdot \\frac{(-3)^n}{3}$ (E).",
    }),
  ],
  [
    "18",
    closed(
      "18",
      `Kąt $\\alpha$ jest ostry oraz $\\frac{1}{\\sin^2\\alpha} + \\frac{1}{\\cos^2\\alpha} = \\frac{64}{9}$.\n\n${FINISH}\n\nWartość wyrażenia $\\sin\\alpha \\cdot \\cos\\alpha$ jest równa`,
      ["$\\frac{8}{3}$", "$\\frac{3}{8}$", "$\\frac{64}{9}$", "$\\frac{9}{64}$"],
      "B",
      "$\\frac{\\cos^2\\alpha + \\sin^2\\alpha}{\\sin^2\\alpha\\cos^2\\alpha} = \\frac{1}{(\\sin\\alpha\\cos\\alpha)^2} = \\frac{64}{9}$, a iloczyn jest dodatni: $\\frac{3}{8}$.",
    ),
  ],
  [
    "19",
    closed(
      "19",
      `Punkty $A$, $B$, $C$ leżą na okręgu o środku $O$ (zobacz rysunek). Ponadto $|\\angle AOC| = 130^\\circ$ oraz $|\\angle BOA| = 110^\\circ$.\n\n${FINISH}\n\nMiara kąta wewnętrznego $BAC$ trójkąta $ABC$ jest równa`,
      ["$60^\\circ$", "$55^\\circ$", "$50^\\circ$", "$65^\\circ$"],
      "A",
      "$|\\angle BOC| = 360^\\circ - 130^\\circ - 110^\\circ = 120^\\circ$, a kąt wpisany $BAC$ to połowa: $60^\\circ$.",
      { figure: F19 },
    ),
  ],
  [
    "20",
    open(
      "20",
      "Do wyznaczenia trzech boków pewnego kąpieliska w kształcie prostokąta należy użyć liny o długości $200$ m. Czwarty bok tego kąpieliska będzie pokrywał się z brzegiem plaży, który w tym miejscu jest linią prostą (zobacz rysunek).\n\nOblicz wymiary $a$ i $b$ kąpieliska tak, aby jego powierzchnia była największa. Zapisz obliczenia.",
      ["50; 100"],
      [
        "Związek między wymiarami: $2a + b = 200$.",
        "Pole w zależności od jednej zmiennej: $P(a) = a(200 - 2a) = -2a^2 + 200a$.",
        "Dziedzina $a \\in (0, 100)$; ramiona paraboli w dół, wierzchołek $a = 50$.",
        "Największe pole dla $a = 50$ m i $b = 200 - 100 = 100$ m.",
      ],
      { answerLabel: "a;\\ b =", figure: F20 },
    ),
  ],
  [
    "21",
    closed(
      "21",
      `Dany jest kwadrat $ABCD$ o boku długości $8$. Z wierzchołka $A$ zakreślono koło o promieniu równym długości boku kwadratu (zobacz rysunek).\n\n${FINISH}\n\nPole powierzchni **części wspólnej** koła i kwadratu jest równe`,
      ["$16\\pi$", "$8\\pi$", "$4\\sqrt{2}\\pi$", "$16\\sqrt{2}\\pi$"],
      "A",
      "Częścią wspólną jest ćwiartka koła o promieniu $8$: $\\frac{1}{4}\\pi \\cdot 64 = 16\\pi$.",
      { figure: F21 },
    ),
  ],
  [
    "22",
    closed(
      "22",
      `Odcinki $AC$ i $BD$ przecinają się w punkcie $O$. Ponadto $|AD| = 4$ i $|OD| = |BC| = 6$. Kąty $ODA$ i $BCO$ są proste (zobacz rysunek).\n\n${FINISH}\n\nDługość odcinka $OC$ jest równa`,
      ["$9$", "$8$", "$2\\sqrt{13}$", "$3\\sqrt{13}$"],
      "A",
      "Trójkąty $ODA$ i $OCB$ są podobne (kąty proste i wierzchołkowe): $\\frac{|OC|}{|OD|} = \\frac{|BC|}{|AD|}$, więc $|OC| = 6 \\cdot \\frac{6}{4} = 9$.",
      { figure: F22 },
    ),
  ],
  [
    "23",
    open(
      "23",
      "Przekątne równoległoboku $ABCD$ mają długości: $|AC| = 16$ oraz $|BD| = 12$. Wierzchołki $E$, $F$, $G$ oraz $H$ rombu $EFGH$ leżą na bokach równoległoboku $ABCD$ (zobacz rysunek). Boki tego rombu są równoległe do przekątnych równoległoboku.\n\nOblicz długość boku rombu $EFGH$. Zapisz obliczenia.",
      ["48/7"],
      [
        "Z podobieństwa trójkątów $AFE \\sim ABD$ i $BFG \\sim BAC$: przy $|AF| = t|AB|$ jest $|EF| = 12t$ i $|FG| = 16(1 - t)$.",
        "Romb: $12t = 16(1 - t)$, czyli $t = \\frac{4}{7}$, a bok rombu $a = \\frac{48}{7}$.",
      ],
      { answerLabel: "a =", figure: F23 },
    ),
  ],
  [
    "24",
    open(
      "24",
      "Dany jest trójkąt $ABC$, w którym $|AC| = 4$, $|AB| = 3$, $\\cos\\angle BAC = \\frac{4}{5}$.\n\nOblicz pole trójkąta $ABC$. Zapisz obliczenia.",
      ["18/5"],
      ["$\\sin\\alpha = \\sqrt{1 - \\frac{16}{25}} = \\frac{3}{5}$.", "$P = \\frac{1}{2} \\cdot 4 \\cdot 3 \\cdot \\frac{3}{5} = \\frac{18}{5}$."],
      { answerLabel: "P =" },
    ),
  ],
  [
    "25.1",
    closed("25.1", `${T25}\n\n${FINISH}\n\nPole trójkąta $ABE$ jest równe`, ["$6$", "$4\\sqrt{3}$", "$2\\sqrt{3}$", "$4$"], "C", "$6 \\cdot \\frac{a^2\\sqrt{3}}{4} = 6\\sqrt{3}$ daje $a = 2$; $|AE| = a\\sqrt{3} = 2\\sqrt{3}$ i kąt $BAE$ jest prosty: $P = \\frac{1}{2} \\cdot 2 \\cdot 2\\sqrt{3} = 2\\sqrt{3}$.", { figure: F25 }),
  ],
  ["25.2", closed("25.2", `${T25}\n\n${FINISH}\n\nDługość odcinka $AE$ jest równa`, ["$2$", "$2\\sqrt{3}$", "$4\\sqrt{3}$", "$4$"], "B", "Bok sześciokąta $a = 2$, a krótsza przekątna to $a\\sqrt{3} = 2\\sqrt{3}$.", { figure: F25 })],
  [
    "26",
    closed(
      "26",
      `Dany jest trapez $ABCD$, w którym $AB \\parallel CD$ oraz przekątne $AC$ i $BD$ przecinają się w punkcie $O$ (zobacz rysunek). Wysokość tego trapezu jest równa $12$. Obwód trójkąta $ABO$ jest równy $39$, a obwód trójkąta $CDO$ jest równy $13$.\n\n${FINISH}\n\nWysokość trójkąta $ABO$ poprowadzona z punktu $O$ jest równa`,
      ["$3$", "$4$", "$9$", "$6$"],
      "C",
      "Trójkąty $ABO$ i $CDO$ są podobne w skali $\\frac{39}{13} = 3$, więc ich wysokości (sumujące się do $12$) są w stosunku $3 : 1$: $9$ i $3$.",
      { figure: F26 },
    ),
  ],
  [
    "27",
    closed(
      "27",
      `Na płaszczyźnie, w kartezjańskim układzie współrzędnych $(x, y)$, dany jest okrąg $\\mathcal{O}$ o równaniu\n\n$$(x - 3)^2 + (y - 3)^2 = 13$$\n\n${FINISH}\n\nOkrąg $\\mathcal{O}$ przecina oś $Oy$ w punktach o współrzędnych`,
      ["$(0, 1)$ i $(0, 5)$.", "$(0, 1)$ i $(0, -5)$.", "$(1, 0)$ i $(5, 0)$.", "$(0, -1)$ i $(0, 5)$."],
      "A",
      "Dla $x = 0$: $9 + (y - 3)^2 = 13$, czyli $y - 3 = \\pm 2$: $y = 1$ lub $y = 5$.",
    ),
  ],
  [
    "28",
    closed(
      "28",
      `Na płaszczyźnie, w kartezjańskim układzie współrzędnych $(x, y)$, dane są proste $k$ oraz $l$ o równaniach\n\n$$k\\colon\\ y = \\frac{1}{3}x - 1 \\qquad l\\colon\\ y = -3x + 6$$\n\n${FINISH}\n\nProste $k$ oraz $l$`,
      ["nie mają punktów wspólnych.", "są prostopadłe.", "przecinają się w punkcie $P = (0, -1)$.", "się pokrywają."],
      "B",
      "$\\frac{1}{3} \\cdot (-3) = -1$ – proste są prostopadłe.",
    ),
  ],
  [
    "29",
    closed(
      "29",
      `Na płaszczyźnie, w kartezjańskim układzie współrzędnych $(x, y)$, dane są punkty $A = (1, 2)$ i $B = (2m, m)$, gdzie $m$ jest liczbą rzeczywistą, oraz prosta $k$ o równaniu $y = -x - 1$.\n\n${FINISH}\n\nProsta przechodząca przez punkty $A$ i $B$ jest równoległa do prostej $k$, gdy`,
      ["$m = -1$", "$m = 1$", "$m = \\frac{1}{2}$", "$m = 2$"],
      "B",
      "Współczynnik prostej $AB$: $\\frac{m - 2}{2m - 1} = -1$, czyli $m - 2 = -2m + 1$ i $m = 1$.",
    ),
  ],
  ["30.1", closed("30.1", `${T30}\n\n${FINISH}\n\nObjętość $V$ ostrosłupa $ABCDW$ jest równa`, ["$243$", "$364{,}5$", "$489$", "$729$"], "A", "$V = \\frac{1}{3} \\cdot 9^2 \\cdot 9 = 243$.", { figure: F30 })],
  [
    "30.2",
    open(
      "30.2",
      `${T30}\n\nOblicz cosinus kąta nachylenia krawędzi bocznej ostrosłupa do płaszczyzny podstawy. Zapisz obliczenia.`,
      ["√3/3"],
      [
        "Rzut krawędzi bocznej na podstawę to połowa przekątnej: $|AO| = \\frac{9\\sqrt{2}}{2}$.",
        "$|AW| = \\sqrt{81 + \\frac{81}{2}} = \\frac{9\\sqrt{6}}{2}$, więc $\\cos\\alpha = \\frac{9\\sqrt{2}}{9\\sqrt{6}} = \\frac{\\sqrt{3}}{3}$.",
      ],
      { answerLabel: "\\cos\\alpha =", figure: F30 },
    ),
  ],
  [
    "31",
    closed(
      "31",
      `Dany jest sześcian $\\mathcal{F}$ o krawędzi długości $a$ i objętości $V$ oraz sześcian $\\mathcal{G}$ o krawędzi długości $3a$.\n\n${FINISH}\n\nObjętość sześcianu $\\mathcal{G}$ jest równa`,
      ["$3V$", "$9V$", "$18V$", "$27V$"],
      "D",
      "$(3a)^3 = 27a^3 = 27V$.",
    ),
  ],
  [
    "32",
    closed(
      "32",
      `Na loterii stosunek liczby losów wygrywających do liczby losów przegrywających jest równy $2 : 7$. Zakupiono jeden los z tej loterii.\n\n${FINISH}\n\nPrawdopodobieństwo zdarzenia polegającego na tym, że zakupiony los jest wygrywający, jest równe`,
      ["$\\frac{1}{9}$", "$\\frac{1}{2}$", "$\\frac{2}{9}$", "$\\frac{2}{7}$"],
      "C",
      "Na każde $2 + 7 = 9$ losów $2$ wygrywają: $\\frac{2}{9}$.",
    ),
  ],
  [
    "33",
    open(
      "33",
      "W eksperymencie badano kiełkowanie nasion w pięciu donicach. Na koniec eksperymentu policzono wykiełkowane nasiona w każdej z donic: w I donicy – $133$ nasiona, w II donicy – $140$ nasion, w III donicy – $119$ nasion, w IV donicy – $147$ nasion, w V donicy – $161$ nasion. Odchylenie standardowe liczby wykiełkowanych nasion jest równe $\\sigma = 14$.\n\nPodaj numery donic, w których liczba wykiełkowanych nasion mieści się w przedziale określonym przez jedno odchylenie standardowe od średniej. Zapisz obliczenia.\n\n(W aplikacji wpisz numery donic cyframi, oddzielone średnikiem.)",
      ["1; 2; 4"],
      [
        "Średnia: $\\frac{133 + 140 + 119 + 147 + 161}{5} = 140$.",
        "Przedział $[140 - 14, 140 + 14] = [126, 154]$ – mieszczą się donice I, II i IV.",
      ],
      { answerLabel: "\\text{donice}:" },
    ),
  ],
];

export const CKE_2022_GRUDZIEN_DIAGNOSTYCZNA: ExamSheet = {
  id: "cke-2022-grudzien-diagnostyczna",
  kind: "cke",
  series: "diagnostyczna",
  year: 2022,
  session: "grudzień",
  formula: "2023",
  title: "Arkusz diagnostyczny grudzień 2022",
  subtitle: "Test diagnostyczny CKE · poziom podstawowy",
  level: "podstawowy",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/diagnostyczne_12/matematyka/MMAP-P0-100-2212.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/diagnostyczne_12/matematyka/MMAP-P0-100-200-300-400-700-Q00-Z00-MMAU-2212-zasady.pdf",
  },
};

/** Działy zadań (numer → id działu) – do zakładki „Zadania”. */
export const TOPICS_2022_GRUDZIEN_DIAGNOSTYCZNA: Record<string, string> = {
  "1": "potegi-i-pierwiastki", "2": "ciagi", "3": "uklady-rownan", "4": "rownania-wymierne", "5": "kombinatoryka", "6": "logarytmy",
  "7.1": "funkcja-kwadratowa", "7.2": "funkcja-kwadratowa", "8": "nierownosci-kwadratowe", "9": "funkcja-kwadratowa", "10": "uklady-rownan",
  "11": "rownania-wymierne", "12": "rownania-wymierne", "13": "nierownosci-liniowe", "14": "wzory-skroconego-mnozenia", "15": "ciagi",
  "16": "ciagi", "17": "ciagi", "18": "trygonometria", "19": "okrag-i-kolo", "20": "optymalizacja", "21": "okrag-i-kolo",
  "22": "trojkaty-i-czworokaty", "23": "trojkaty-i-czworokaty", "24": "trygonometria", "25.1": "trojkaty-i-czworokaty",
  "25.2": "trojkaty-i-czworokaty", "26": "trojkaty-i-czworokaty", "27": "rownanie-okregu", "28": "punkty-i-proste",
  "29": "punkty-i-proste", "30.1": "geometria-przestrzenna", "30.2": "geometria-przestrzenna", "31": "geometria-przestrzenna",
  "32": "prawdopodobienstwo", "33": "statystyka",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

/** Podpowiedzi (bez wyniku) i pułapki – tylko w zakładce „Zadania”. */
export const HELP_2022_GRUDZIEN_DIAGNOSTYCZNA: Record<string, CkeHelp> = {
  [id("1")]: h(["$5 \\cdot 5^{\\frac{1}{2}} = 5^{1 + \\frac{1}{2}}$.", "Potęga $\\frac{1}{3}$ mnoży wykładnik przez $\\frac{1}{3}$."]),
  [id("2")]: h(["Co rok wartość rośnie o $7\\%$, czyli mnoży się przez $1{,}07$.", "Dwa lata – dwa razy to samo mnożenie."], "$7\\% = 0{,}07$, nie $0{,}7$."),
  [id("3")]: h(["Pierwsze równanie – koszt całych zakupów.", "Cena z marżą $50\\%$ to $1{,}5$ ceny hurtowej."]),
  [id("4")]: h(["Sprowadź do wspólnego mianownika $(x - y)(x + y)$.", "Dodaj liczniki."]),
  [id("5")]: h(["Pierwsza cyfra nie może być zerem.", "Druga cyfra może być zerem, ale nie może powtórzyć pierwszej."]),
  [id("6")]: h(["$\\sqrt{10} = 10^{\\frac{1}{2}}$.", "Nie zapomnij o minusie przed logarytmem."]),
  [id("7.1")]: h(["Odczytaj wierzchołek i kierunek ramion.", "Zbiór wartości zaczyna się od drugiej współrzędnej wierzchołka."]),
  [id("7.2")]: h(["Postać kanoniczna: $f(x) = a(x - p)^2 + q$, gdzie $(p, q)$ – wierzchołek.", "Wstaw punkt $(4, 0)$, by obliczyć $a$."]),
  [id("8")]: h(["Pierwiastki lewej strony: $x = 3$ i $x = -k$.", "Końce przedziału rozwiązań to te pierwiastki."]),
  [id("11")]: h(["Pogrupuj: $(x^3 - 2x^2) + (-3x + 6)$.", "Wyłącz $x - 2$."]),
  [id("12")]: h(["Ułamek jest zerem, gdy licznik jest zerem, a mianownik nie.", "Sprawdź, czy któryś pierwiastek licznika zeruje mianownik."]),
  [id("13")]: h(["Pomnóż obie strony przez $6$.", "Wyznacz $x$ i wybierz największą liczbę całkowitą."]),
  [id("15")]: h(["Porównaj kilka pierwszych wyrazów.", "Wstaw $n = 8$."]),
  [id("16")]: h(["Różnica: $r = \\frac{1}{2} - (-3)$.", "Dodawaj $r$ kolejno."]),
  [id("18")]: h(["Sprowadź do wspólnego mianownika i użyj jedynki trygonometrycznej.", "Dla kąta ostrego $\\sin\\alpha\\cos\\alpha > 0$."]),
  [id("19")]: h(["Kąty środkowe wokół $O$ sumują się do $360^\\circ$.", "Kąt wpisany to połowa kąta środkowego opartego na tym samym łuku."]),
  [id("20")]: h(["Lina tworzy trzy boki: $2a + b = 200$.", "Pole to funkcja kwadratowa jednej zmiennej – największa w wierzchołku."]),
  [id("21")]: h(["Jaka część koła leży w kwadracie?", "Kąt przy $A$ jest prosty."]),
  [id("22")]: h(["Trójkąty $ODA$ i $OCB$ mają kąty proste i wspólny kąt przy $O$.", "Ułóż proporcję odpowiadających boków."]),
  [id("23")]: h(["Oznacz $|AF| = t \\cdot |AB|$ i wyraź oba boki rombu przez $t$.", "Boki rombu są równe."]),
  [id("24")]: h(["Policz $\\sin$ kąta z jedynki trygonometrycznej.", "$P = \\frac{1}{2}ab\\sin\\alpha$."]),
  [id("25.1")]: h(["Z pola sześciokąta (sześć trójkątów równobocznych) policz bok.", "Kąt $BAE$ jest prosty."]),
  [id("25.2")]: h(["Najpierw bok sześciokąta.", "Krótsza przekątna sześciokąta foremnego: $a\\sqrt{3}$."]),
  [id("26")]: h(["Trójkąty $ABO$ i $CDO$ są podobne – skalę daje stosunek obwodów.", "Ich wysokości sumują się do wysokości trapezu."]),
  [id("27")]: h(["Na osi $Oy$ jest $x = 0$.", "Rozwiąż $9 + (y - 3)^2 = 13$."]),
  [id("28")]: h(["Porównaj współczynniki kierunkowe.", "Policz ich iloczyn."]),
  [id("29")]: h(["Proste równoległe mają ten sam współczynnik kierunkowy.", "Współczynnik prostej $AB$: $\\frac{y_B - y_A}{x_B - x_A}$."]),
  [id("30.1")]: h(["Podstawa ostrosłupa to podstawa sześcianu, a wysokość – krawędź sześcianu.", "$V = \\frac{1}{3}P_p \\cdot H$."]),
  [id("30.2")]: h(["Rzut krawędzi bocznej na podstawę to połowa przekątnej kwadratu.", "Krawędź boczną policz z twierdzenia Pitagorasa."]),
  [id("31")]: h(["Objętość sześcianu to krawędź do trzeciej potęgi.", "$(3a)^3 = 3^3 \\cdot a^3$."]),
  [id("32")]: h(["Ile jest wszystkich losów w jednej „paczce” $2 : 7$?", "Prawdopodobieństwo to losy wygrywające przez wszystkie."]),
  [id("33")]: h(["Policz średnią.", "Przedział: od średniej minus $\\sigma$ do średniej plus $\\sigma$."]),
};
